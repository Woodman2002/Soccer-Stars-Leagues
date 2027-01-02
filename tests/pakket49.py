"""Meet de twee cachefasen, controleer gelijke opnamen en decodeer alle clips offline."""
from argparse import ArgumentParser
from collections import Counter
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlparse
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler, DIST, ZIP
from coach_upgrade import click

CHECK="""async decode=>{
 const names=(await caches.keys()).filter(n=>n.startsWith('ssl-table-v1:'+location.href+':'));
 if(names.length!==1)throw Error('Onverwacht aantal spelcaches');
 const cache=await caches.open(names[0]),keys=await cache.keys();
 const entries={},audio=[];
 const context=decode?new OfflineAudioContext(1,1,44100):null;
 for(const k of keys){
  const key=new URL(k.url).pathname.slice(1);
  const bytes=await (await cache.match(k)).arrayBuffer();
  entries[key]=bytes.byteLength;
  if(!decode||!key.endsWith('.mp3'))continue;
  const clip=await context.decodeAudioData(bytes);
  let longest=0,run=0,peak=0;
  const channels=Array.from({length:clip.numberOfChannels},(_,s)=>clip.getChannelData(s));
  for(let i=0;i<clip.length;i++){
   let level=Math.abs(channels[0][i]);
   for(let c=1;c<channels.length;c++)level=Math.max(level,Math.abs(channels[c][i]));
   peak=Math.max(peak,level);
   run=level<.001?run+1:0;longest=Math.max(longest,run)
  }
  audio.push({key,peak,seconds:clip.duration,kbps:entries[key]*.008/clip.duration,quiet:longest/clip.sampleRate});
 }
 await document.fonts.ready;
 const images=[...document.images].filter(el=>el.src);
 await Promise.all(images.map(el=>el.decode()));
 return {entries,audio,fonts:document.fonts.status}
}"""

def sound(source):
    return {f:sha256(source.read(f)).hexdigest() for f in source.namelist() if f.endswith('.mp3')}

def run(browser,archive,prior,root):
    counts=Counter()
    class Count(Handler):
        def do_GET(self):
            counts[urlparse(self.path).path.lstrip('/')]+=1
            super().do_GET()
    with ZipFile(archive) as source:
        source.extractall(root)
        files={i.filename:i.file_size for i in source.infolist()}
        sw=source.read('sw.js').decode()
        songs=[k[2:] for k in json.loads(re.search('const songs=(.*?);',sw).group(1))]
        clips=sound(source)
        if prior:
            with ZipFile(prior) as old:assert clips==sound(old)
    duplicates=[p for p,n in Counter(clips.values()).items() if n>1]
    core={f:n for f,n in files.items() if f not in songs+['sw.js','_headers']}
    print('ZIP',archive.stat().st_size,'uitgepakt',sum(files.values()),'geluid',sum(files[k] for k in clips),
          'basis incl. standaardgeluid',sum(core.values()),'optioneel',len(songs),sum(files[k] for k in songs),
          'dubbele opnamen',len(duplicates),flush=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Count,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        context=browser.new_context(locale='nl-NL')
        try:
            p=context.new_page()
            p.goto(f'http://127.0.0.1:{server.server_port}/')
            expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
            expect(p.locator('#sslSongs')).to_contain_text('Clubliederen downloaden')
            assert p.evaluate(CHECK,False)['entries']==core
            assert not any(counts[k] for k in songs)
            context.set_offline(True)
            assert p.reload().from_service_worker
            click(p,'setup:local')
            click(p,'newfree')
            click(p,'pause')
            click(p,'sound')
            expect(p.locator('#sheet [data-act=sound]')).to_have_text('Geluid uit')
            click(p,'exitlive')
            context.set_offline(False)
            p.locator('#sslSongs').click()
            expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=90000)
            assert p.reload().from_service_worker
            expect(p.locator('#sslSongs')).to_contain_text('beschikbaar')
            context.set_offline(True)
            assert p.reload().from_service_worker
            result=p.evaluate(CHECK,True)
            assert result['entries']=={**core,**{k:files[k] for k in songs}}
            assert all(counts[k]==1 for k in songs)
            clips=result['audio']
            assert len(clips)==len([f for f in files if f.endswith('.mp3')])
            assert all(a['peak']>0 and a['seconds']>0 for a in clips)
            print('Offline gedecodeerd',len(clips),'bereik kbit/s',
                  [round(fn(a['kbps'] for a in clips),1) for fn in (min,max)],
                  'langste stilte < -60 dB',max(clips,key=lambda a:a['quiet']),
                  'Roda-goaltune',next(a for a in clips if a['key'].endswith('/rodaGoal.mp3')),flush=True)
            click(p,'resumefree')
            click(p,'pause')
            expect(p.locator('#sheet [data-act=sound]')).to_have_text('Geluid uit')
            print('Voorkeur na offline hervatten behouden. Elk optioneel bestand één keer opgehaald.')
        finally:
            context.close()
            server.shutdown()


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--vorige',type=Path)
    args.add_argument('--zip',type=Path,default=ZIP)
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,options.zip,options.vorige,Path(tmp))
        finally:browser.close()
