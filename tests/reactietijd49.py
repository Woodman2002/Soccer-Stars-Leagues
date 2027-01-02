"""KV-05 · heropen dezelfde loopbaan vóór en na een vervallend tegenvoorstel."""
from argparse import ArgumentParser
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from vergelijkbediening49 import Check
from lezen import LARGE

def make(archive,root):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',root)
    run(['node','--input-type=module','-e',"""
import assert from 'node:assert/strict';
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync as write} from 'node:fs';
const {world_career:C}=await engine();
const w=oudeBeginstand(23901);
assert.equal(w.invitation.until,13);
assert.ok(C.planFriendly(w,'c2',5));
assert.ok(C.requestFriendly(w,'c1',8));
const planned=w.fixtures.find(f=>f.type==='friendly'&&f.day===5);
C.advance(w,{until:4});
assert.equal(w.day,1);
const [response]=w.friendlyRequests;
assert.equal(response.origin.day,8);
assert.equal(response.day,9);
assert.equal(response.until,8);
assert.ok(C.cancelFriendly(w,planned.id));
C.advance(w,{until:7,stop:false});
assert.equal(w.day,8);
assert.equal(w.invitation.until,13);
assert.equal(w.friendlyRequests.length,1);
write(process.argv[1]+'/reactie.json',JSON.stringify({format:'ssl-backup-1',w}));
""",root],env={**environ,'SSL_SITE':str(root)},check=True)

def trial(p,root,version,shots,accept=False):
    p.set_viewport_size(dict(width=320,height=660))
    p.set_default_timeout(14000)
    p.on('dialog',lambda a:a.accept())
    p.emulate_media(reduced_motion='reduce')
    path=root/'reactie.json'
    w=loads(path.read_text())['w']
    who=lambda id:w['teams'][id]['name']
    name=who('c1')
    r=Check(p,version,shots)
    def step(tag,key):
        r.start(tag)
        r.tap(key)
    with p.expect_file_chooser() as picker:
        p.locator('[data-act=import]').first.tap()
    picker.value.set_files(path)
    tile=p.locator('.hero31')
    expect(tile).to_contain_text(who(w['club']),timeout=45000)
    print(version,'hervatten',tile.inner_text().replace('\n',' '),flush=True)
    if version!='voor':
        expect(tile).to_contain_text('tegenvoorstel van '+name)
        expect(tile).to_contain_text('vandaag')
    if version=='inplannen':
        # Reproduce an already cached summary with a non-empty but obsolete
        # next31, as written by the old UI. Keep the actual game untouched.
        legacy="""async ([id,write])=>{
          const db=await new Promise((ok,no)=>{
            const r=indexedDB.open('soccer-stars-leagues-v1',1);
            r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
          });
          return new Promise((ok,no)=>{
            const tx=db.transaction('records',write?'readwrite':'readonly');
            const s=tx.objectStore('records'),key='meta/'+id,r=s.get(key);
            r.onsuccess=()=>{
              if(!write)return;
              const m=r.result;
              delete m.priority49;
              m.next31='Uitnodiging FC Twente · t/m 18 jul';
              s.put(m,key)
            };
            tx.oncomplete=()=>{db.close();ok(r.result)};
            tx.onabort=()=>no(tx.error)
          })
        }"""
        key=tile.locator('[data-act^="load:"]').get_attribute('data-act')[5:]
        cached=p.evaluate(legacy,[key,True])
        assert p.reload().from_service_worker
        expect(tile).to_contain_text('tegenvoorstel van '+name,timeout=14000)
        assert p.evaluate(legacy,[key,False])==cached
        print('Bestaande kaart herberekend zonder opslagwijziging',flush=True)
    r.photo('prioriteit')
    p.evaluate(LARGE.replace('e=>e.clientWidth','e=>e.getClientRects().length'))
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    r.photo('prioriteit-dubbel')
    p.evaluate('window.normal()')
    step('hervat',tile.locator('[data-act^="load:"]'))
    badge=p.locator('.bar15')
    expect(badge).to_contain_text('13 jul',timeout=45000)
    urgent=p.locator('.turnDesk [data-act="sparOffer:c1"]')
    expect(urgent).to_be_visible()
    expect(urgent).to_contain_text(name)
    r.end()
    step('open-kalender','tab:Kalender')
    expect(p.locator('.head15')).to_contain_text('Kalender')
    r.end()
    step('acties','agenda:actions')
    line=p.locator('.entry28 [data-act="sparOffer:c1"]')
    expect(line).to_be_visible()
    r.end()
    context=badge.inner_text(),p.locator('.schedule28').inner_text()
    step('omweg',p.locator('.bar15 .post15'))
    expect(p.locator('.head15')).to_contain_text('Inbox')
    r.end()
    step('herstel','back15')
    expect(p.locator('.head15')).to_contain_text('Kalender')
    restored=badge.inner_text(),p.locator('.schedule28').inner_text()
    print('context na omweg',context==restored,flush=True)
    if version!='voor':assert context==restored
    r.end(verloren=int(context!=restored))
    step('terug','back15')
    expect(urgent).to_be_visible()
    r.end()
    step('waarschuwing','nextday')
    dialog=p.locator('#sheet[open]')
    expect(dialog).to_contain_text(name)
    expect(badge).to_contain_text('13 jul')
    r.end()
    step('bekijken','sparOffer:c1')
    expect(dialog).to_contain_text('Tegenvoorstel')
    expect(dialog).to_contain_text(name)
    r.end()
    if accept:
        step('inplannen','sparYes:c1')
        expect(p.locator('.upcoming21').first).to_contain_text(name)
    else:
        step('sluiten','close')
        expect(urgent).to_be_visible()
        r.end()
        step('laten-verlopen','nextday')
        expect(dialog).to_contain_text(name)
        r.tap('expire21:nextday')
        expect(badge).to_contain_text('14 jul',timeout=60000)
    expect(urgent).to_have_count(0)
    r.end()
    saved=export(p,root/'na.gz')
    assert not saved.get('friendlyRequests')
    assert saved['invitation']==w['invitation']
    games=[f for f in saved['fixtures'] if f['type']=='friendly' and 'c1' in [f['h'],f['a']] and 'c0' in [f['h'],f['a']]]
    assert len(games)==int(accept)
    if accept:assert games[0]['day']==9
    assert p.reload().from_service_worker
    expect(tile).to_contain_text(name if accept else who('c4'),timeout=30000)
    expect(tile).not_to_contain_text('tegenvoorstel')
    print(version,'na herladen',tile.inner_text().replace('\n',' '),flush=True)
    r.photo('opnieuw')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--before',type=Path)
    args.add_argument('--only',nargs='+',default=['voor','verlopen','inplannen'])
    args.add_argument('--shots',type=Path,default=DIST/'reacties49')
    opt=args.parse_args()
    opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp:
        root=Path(temp)
        # Both exports must support counterproposals for friendlies.
        # The original comparison uses an earlier 3.0 build, not 2.48.
        make(opt.before or opt.archive,root)
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            try:
                failed=[]
                for key in opt.only:
                    archive=opt.before if key=='voor' else opt.archive
                    if not archive:continue
                    with install(browser,archive,touch=True) as p:
                        try:trial(p,root,key,opt.shots,key=='inplannen')
                        except Exception as e:
                            p.screenshot(path=opt.shots/(key+'-fout.png'))
                            print('Fout',key,str(e)[:330],p.locator('body').inner_text()[:460],flush=True)
                            failed.append(key)
                assert not failed,failed
            finally:browser.close()
