"""39-20. Twee gelijktijdige installatieadressen met eigen profiel. De bron blijft open."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import ZIP,DIST
from oud_duel import installation,original,import_saved,comparison,export,played,archive,shoot,save_live
from pakket49 import sound

AUDIO="""async()=>{
 const names=(await caches.keys()).filter(n=>n.startsWith('ssl-table-v1:'+location.href+':'));
 if(names.length!==1)throw Error('Geen eigen spelcache');
 const cache=await caches.open(names[0]);
 const result={};
 for(const k of await cache.keys()){
  const key=new URL(k.url).pathname.slice(1);
  if(!key.endsWith('.mp3'))continue;
  const bytes=await (await cache.match(k)).arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  result[key]=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
 }
 return result;
}"""


def install_songs(p,expected):
    initial=p.evaluate(AUDIO)
    assert 0<len(initial)<len(expected)
    p.context.set_offline(False)
    p.locator('#sslSongs').click()
    expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=90000)
    p.context.set_offline(True)
    assert p.reload().from_service_worker and p.evaluate(AUDIO)==expected
    print(len(initial),'basis en',len(expected)-len(initial),'optionele bestanden op',p.url,flush=True)


def move(browser,root,old):
    with ZipFile(old) as z:clips=sound(z)
    with installation(browser,root,old,'oud') as a:
        install_songs(a,clips)
        data,trace=original(a,root)
        target=root/'old.json'
        digest=sha256(target.read_bytes()).hexdigest()
        with installation(browser,root,ZIP,'nieuw') as b:
            assert a.url!=b.url and a.context!=b.context
            install_songs(b,clips)
            import_saved(b,target)
            imported=export(b,root/'nieuw.json')
            comparison(data,imported)
            source=data['w']
            assert {**imported['w'],'id':source['id']}==source
            assert archive(b,{k:played(imported)[k] for k in trace})==trace
            shoot(b,imported)
            later=save_live(b,root/'verder.json')
            old_shots=imported['match']['m']['shots20']
            shots=later['match']['m']['shots20']
            assert len(shots)>len(old_shots) and shots[:len(old_shots)]==old_shots
            assert b.evaluate(AUDIO)==clips
            a.bring_to_front()
            assert a.reload().from_service_worker and a.evaluate(AUDIO)==clips
            a.locator('.hero31 [data-act^="load:"]').tap()
            original_again=export(a,root/'oud-opnieuw.json')
            assert original_again==data and sha256(target.read_bytes()).hexdigest()==digest
            print('Bron na tweede installatie volledig gelijk. Aparte partij voortgezet van',
                  len(old_shots),'tot',len(shots),'zetten. Alle',len(clips),'geluidsbestanden gelijk.',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('oud',type=Path)
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:move(browser,Path(temp),options.oud)
        finally:browser.close()
