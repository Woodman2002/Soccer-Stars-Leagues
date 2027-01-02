"""Meet de echte stereomix uit de Pages-ZIP, zonder luidspreker en zonder netwerk."""
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sys
from urllib.parse import urlparse
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JAVASCRIPT = r"""async ({zaad,club,capaciteit,publiek,gebeurtenis,intensiteit,modus,hz,uitvak,derby})=>{
 // Isoleer uitsluitend de tijd van de audiorandomisatie. De speler gebruikt deze
 // zelfde Web Audio-knooppunten, MP3-decodering, panoramakanalen en compressor.
 const performance={now:()=>zaad},localStorage={getItem:()=>null,setItem(){}};
 const ctx=new OfflineAudioContext(2,14*hz,hz);
 const starts=[],decodes=[],namen=new WeakMap();
 let verwacht=0;
 const bytes=Response.prototype.arrayBuffer;
 const fetch=async url=>{
   verwacht++;
   const bestand=await globalThis.fetch(url);
   if(!bestand.ok)throw Error('Ontbreekt '+url);
   return {ok:true,arrayBuffer:async()=>{
     const data=await bytes.call(bestand);
     namen.set(data,url.pathname.split('/').pop());return data;
   }};
 };
 const decode=ctx.decodeAudioData.bind(ctx),bron=ctx.createBufferSource.bind(ctx);
 ctx.decodeAudioData=data=>{
   const taak=decode(data).then(buf=>{namen.set(buf,namen.get(data));return buf});
   decodes.push(taak);
   return taak;
 };
 ctx.createBufferSource=()=>{
   const src=bron(),start=src.start.bind(src),connect=src.connect.bind(src);
   let amp;
   src.connect=node=>{amp=node;return connect(node)};
   src.start=(tijd,...rest)=>{
     starts.push([namen.get(src.buffer),tijd,amp.gain.value]);
     return start(tijd,...rest);
   };
   return src;
 };
 // Plan vóór het renderen op tijdstip 0, zoals een reeds geopende context.
 Object.defineProperty(ctx,'state',{configurable:true,value:'running'});
 const window={AudioContext:class {constructor(){return ctx}}};
 const document={hidden:false,addEventListener(){}};
 /*MODULE*/
 api.setClubAudio(modus!=='geen pakket');
 if(modus==='liederen uit')api.toggleSongs();
 if(modus==='publiek uit')api.cycleCrowd();
 if(modus==='zacht'){api.cycleCrowd();api.cycleCrowd()}
 api.homeCrowd({m:{teams:[{id:club},{id:'c0'}]}},{attendance:publiek,capacity:capaciteit,away:uitvak,atmosphere36:derby});
 api.unlockSound();
 await api.loadSamples(ctx);
 for(let t=0;t<500&&decodes.length<verwacht;t++)await new Promise(r=>setTimeout(r,5));
 if(decodes.length!==verwacht)throw Error('Decodering onvolledig');
 await Promise.all(decodes);
 api.crowdBed(true,1.3);
 api.stadium(gebeurtenis,intensiteit);
 if(modus==='tegengoal')api.stadium('awayGoal');
 if(modus==='pauze')api.stopStadium();
 delete ctx.state;
 const mix=await ctx.startRendering();
 let peak=0,energie=0,staart=0;
 for(let c=0;c<mix.numberOfChannels;c++){
   const data=mix.getChannelData(c);
   for(let i=0;i<data.length;i++){
     peak=Math.max(peak,Math.abs(data[i]));
     energie+=data[i]*data[i];
     if(i>10*hz)staart+=data[i]*data[i];
   }
 }
 return {starts,peak,rms:Math.sqrt(energie/(2*mix.length)),staart:Math.sqrt(staart/(8*hz))};
}"""


def proef(archive):
    with ZipFile(archive) as site, sync_playwright() as pw:
        print('SHA-256', sha256(archive.read_bytes()).hexdigest(), flush=True)
        ui = site.read('ui/game.js').decode()
        i = json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js'].index('ui/audio.js')
        code = ui[ui.index(f'const module{i}='):ui.index(f'const module{i+1}=')]
        code = code.replace('import.meta.url', "new URL('./ui/game.js',location.href).href")
        script = JAVASCRIPT.replace('/*MODULE*/', code+f'\nconst api=module{i};')
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        p = browser.new_page(service_workers='block')
        def serve(route):
            url = urlparse(route.request.url)
            assert url.netloc == 'spel.test'
            if url.path == '/':
                route.fulfill(body='<html></html>', content_type='text/html')
            else:
                route.fulfill(body=site.read(url.path[1:]), content_type='audio/mpeg')
        p.route('**/*', serve)
        p.goto('https://spel.test/')
        reacties = set()
        pieken = []
        def meet(zaad, club='c23', capaciteit=40000, publiek=40000, gebeurtenis='goal',
                 intensiteit=1, modus='aan', hz=44100, uitvak=0, derby=0):
            invoer = locals().copy()
            res = p.evaluate(script, {k: invoer[k] for k in ('zaad','club','capaciteit','publiek','gebeurtenis','intensiteit','modus','hz','uitvak','derby')})
            gepland = [s for s in res['starts'] if s[0]=='rodaGoal.mp3']
            verwacht = (club=='c23' and gebeurtenis=='goal' and publiek>0 and
                        modus not in ('geen pakket','liederen uit','publiek uit'))
            print(zaad, club, modus, gebeurtenis, publiek, hz, res, flush=True)
            assert len(gepland)==int(verwacht), res
            if gepland:
                _,start,gain = gepland[0]
                assert start==.35
                assert abs(gain-.06*10**(14/20)*(publiek/capaciteit)**.5*(.52 if modus=='zacht' else 1))<1e-6
            assert 0<=res['peak']<1, res
            if not publiek or modus in ('publiek uit','pauze'):
                assert not res['peak']
            else:
                assert res['rms']>0
            if verwacht and modus=='aan':
                assert res['staart']>.005
                reacties.add(res['starts'][-1][0])
            pieken.append(res['peak'])
            return res
        for n in range(1,21):
            meet(739*n,hz=44100 if n%2 else 48000)
        meet(270,intensiteit=1.3)
        for n in range(1,9):
            meet(n*739,publiek=2300,capaciteit=2800)
        meet(45,gebeurtenis='awayGoal')
        opnamen = set()
        for n in range(1,13):
            r = meet(n*171, gebeurtenis='awayGoal', uitvak=2000, derby=.85)
            opnamen.add(r['starts'][-1][0])
        assert opnamen=={'awayGoal.mp3','uit.mp3'}, opnamen
        print('Uitvak',sorted(opnamen))
        meet(47,club='c0')
        meet(90,publiek=0)
        for label in ('geen pakket','liederen uit','zacht','publiek uit','pauze','tegengoal'):
            meet(82,modus=label)
        print('Reacties',sorted(reacties),'mixen',len(pieken),'piek',max(pieken))
        assert len(reacties)==8, reacties
        browser.close()


if __name__ == '__main__':
    proef(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'dist/Soccer-Stars-Leagues-3.0-Pages.zip')
