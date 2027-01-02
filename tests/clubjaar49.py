"""Controleer de opgeslagen opening na seizoen vijf uit marktproef 121 in een offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap
from historie49 import open_file
from identiteit49 import chart

def archive(path,target,proof):
    # Use the normal backup writer on a copy. Nothing is written near the source.
    run(['node','--input-type=module','-e',"""
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {w,build}=deserialize(readFileSync(process.argv[1]));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
assert.equal(w.year,6);assert.equal(w.day,0);
// The old record didn't keep the inscription. Only in this second
// fixture can we prove it from the real morning after registration.
if(process.argv[3]){
 const data=deserialize(gunzipSync(readFileSync(process.argv[3])));
 assert.equal(data.build,build);
 const morning=data.w;
 assert.deepEqual([morning.year,morning.day,morning.registered42,morning.seed],[5,19,5,w.seed]);
 assert.ok(morning.teams.c232.pending22&&!morning.teams.c232.insolvent22);
 assert.equal(w.history[0].clubs.c232.withdrawn11,35);
 w.history[0].clubs.c232.unregistered49=true;
}
const b=await S.backupFile({format:'ssl-backup-1',w});
writeFileSync(process.argv[2],new Uint8Array(await b.arrayBuffer()));
""",path,target,str(proof or '')],check=True)

def layout(p,scope,label,shots):
    if label in ('vitesse','heist','lange-naam'):
        scope+=',.archivePick49,.archivePick49 label,.summary33 h3,.archiveFacts49 li,.summary33 details'
    for w,h in [(320,568),(390,844),(820,1180),(844,390),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        bad=p.evaluate("""scope=>[...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody,'+scope)]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])""",scope)
        assert not bad,(w,label,bad[:5])
        if shots and w in (320,390):p.screenshot(path=shots/f'{label}-{w}.png',animations='disabled')
        if w==320 and label in ('vitesse','heist','lange-naam'):
            year=p.locator('#archiveyear').bounding_box()
            club=p.locator('#archiveclub').bounding_box()
            assert abs(year['y']-club['y'])<2 and min(year['height'],club['height'])>=44
            style=p.add_style_tag(content='html{font-size:200%!important}')
            try:
                assert not p.evaluate('document.documentElement.scrollWidth>innerWidth')
                issues=p.evaluate('''scope=>[...document.querySelectorAll(scope)]
                  .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
                  .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])''',scope)
                assert not issues,(label,issues[:5])
                if shots:p.screenshot(path=shots/f'{label}-dubbel.png',animations='disabled')
            finally:
                style.evaluate('e=>e.remove()')
    p.set_viewport_size(dict(width=390,height=844))
    print(label,'past op vijf breedten',flush=True)

def inspect(p,file,folder,shots,proof):
    p.set_default_timeout(120000)
    p.emulate_media(reduced_motion='reduce')
    open_file(p,file)
    expect(p.locator('#toast')).to_be_hidden(timeout=30000)
    tap(p,'tab:Menu')
    tap(p,'go15:Historie:')
    expect(p.locator('#archiveyear')).to_have_value('5')
    p.select_option('#archiveclub','c26')
    card=p.locator('.summary33')
    expect(card).to_contain_text('Vitesse · S5')
    expect(card).to_contain_text('Niet ingeschreven')
    expect(card).to_contain_text('Failliet verklaard op 24 dec')
    expect(card).to_contain_text('Doorstart in seizoen 6')
    expect(p.locator('.standing33')).to_have_count(0)
    card.locator('details > summary').filter(has_text='Jaarcijfers').tap()
    expect(card).to_contain_text('Jaarresultaat')
    expect(card).to_contain_text('Verkoop en verhuur')
    expect(card).to_contain_text('Aankoop en huur')
    layout(p,'.summary33,.summary33 .item15','vitesse',shots)
    p.select_option('#archiveclub','c232')
    expect(card).to_contain_text('Heist · S5')
    if proof:
        expect(card).to_contain_text('Niet ingeschreven')
        expect(card).to_contain_text('Failliet verklaard op')
        expect(card).not_to_contain_text('teruggetrokken')
        expect(p.locator('.standing33')).to_have_count(0)
        layout(p,'.summary33,.archiveFacts49 li','heist',shots)
    else:
        expect(card).to_contain_text('teruggetrokken op dag 35')
        expect(card).not_to_contain_text('Niet ingeschreven')
    for key in ('c33','c230'):
        p.select_option('#archiveclub',key)
        expect(card).to_contain_text('Geen tegenstander in de wachtcompetitie')
        expect(card).not_to_contain_text('Failliet')
    long=max(p.locator('#archiveclub option').evaluate_all('xs=>xs.map(x=>[x.value,x.text])'),key=lambda x:len(x[1]))
    p.select_option('#archiveclub',long[0])
    expect(card.locator('h3').first).to_contain_text(long[1])
    layout(p,'.summary33,.summary33 h3,.summary33 .item15','lange-naam',shots)
    p.select_option('#archiveclub','c230')
    p.select_option('#archiveyear','4')
    expect(card).to_contain_text('Virton · S4')
    expect(card).to_contain_text('Failliet')
    expect(card).to_contain_text('Plaats')
    print('Historie Heist, geen tegenstander Helmond Sport en Virton, echte plaats van Virton in S4',flush=True)
    chart(p)
    p.fill('#prFind','vitesse')
    p.locator('.prRow[data-team=c26]').tap()
    sheet=p.locator('#sheet[open]')
    tap(p,'clubpage:c26:prestige')
    expect(sheet).to_contain_text('Seizoen 5')
    expect(sheet).to_contain_text('Doorstart in seizoen 6')
    layout(p,'.prBody,.prBody p','prestige',shots)
    tap(p,'clubpage:c26:schedule')
    item=sheet.locator('details').filter(has=p.locator('summary').filter(has_text='Seizoen 5'))
    item.locator('summary').tap()
    expect(item).to_contain_text('Niet ingeschreven')
    expect(item).to_contain_text('Failliet verklaard')
    layout(p,'#sheet[open] details,#sheet[open] details p','clubarchief',shots)
    tap(p,'close')
    tap(p,'tab:Overzicht')
    w=export(p,folder/'controle.json.gz',download_timeout=180000)
    h=w['history'][0]
    assert w['year']==6 and w['day']==0
    assert len(h['clubs'])==271 and 'c26' not in h['clubs']
    assert h['unrankedMoney22']['c26']==[17,8.577,0,110,0,0,0] and h['profit44']['c26']==16.84
    assert h['prestige36']['c26']==[19.342,.429,11.991,28]
    assert h['clubs']['c232']['withdrawn11']==35 and h['clubs']['c232']['place'] is None
    assert bool(h['clubs']['c232'].get('unregistered49'))==bool(proof)
    print('Geëxporteerd zonder nieuwe rang of gewijzigde jaarcijfers en waardering',flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path,help='after-5.v8 uit meetreeks 121')
    args.add_argument('--shots',type=Path)
    args.add_argument('--inschrijving',type=Path,help='before-5-19.v8.gz uit dezelfde proef')
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        path=Path(temp)
        file=path/'test.json.gz'
        archive(opt.bron,file,opt.inschrijving)
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as p:inspect(p,file,path,opt.shots,opt.inschrijving)
        finally:
            browser.close()
