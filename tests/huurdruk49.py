"""Controleer de waarschuwing voor bestaande afspraken vóór koop en huur."""
from shutil import which
from subprocess import run
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from huurvoorstel49 import application,site,ZIP
from beslisagenda import SIZES
from facilities import load,tap


def fixture():
    if site:
        worker=(site/'world/game-worker.js').read_bytes()
    else:
        with ZipFile(ZIP) as z:
            worker=z.read('world/game-worker.js')
    return run(['node','--input-type=module','-e',r"""
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self={};
const keys=JSON.parse(file('src/bundles.json'))['world/game-worker.js'];
const names=keys.map((path,i)=>'module'+i+' as '+path.split('.')[0].replace(/[/-]/g,'_'));
const {world_career:C,world_loans:L}=await import('data:text/javascript;base64,'+
 Buffer.from(file(0,'utf8')+'\nexport {'+names.join(',')+'};\n//# sourceURL=huurdruk49.js').toString('base64'));
const w=C.createWorld('c41',717);
assert.ok(L.borrow(w,'c36','pbfl10e-8',1,false));
assert.equal(w.teams.c41.roster.find(x=>x.id==='pbfl10e-8').loan.pact27.goal,80);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""],input=worker,capture_output=True,check=True).stdout


def verify(page,raw):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=360,height=740))
    page.emulate_media(reduced_motion='reduce')
    load(page,dict(name='Newcastle.json',mimeType='application/json',buffer=raw),'Newcastle United')
    tap(page,'tab:Menu')
    tap(page,'go15:Transfers:')
    page.locator('#markettext').fill('Gonzalo Gallego')
    tap(page,'findmarket')
    tap(page,'bid:c34:p3q66wq-6')
    sheet=page.locator('#sheet')
    sheet.locator('#skip17').tap()
    sheet.locator('[data-bid-step=review]:visible').first.tap()
    note=sheet.locator('.priorMinutes49:visible')
    expect(note).to_have_count(1)
    expect(note).to_contain_text('Moussa Traoré')
    expect(note).to_contain_text('Huurdoel 80%')
    expect(note).to_contain_text('77% → 50%')
    sheet.locator('.bidBack49 button').tap()
    sheet.locator('[data-bid-step=loan]').tap()
    expect(note).to_have_count(1)
    expect(note).to_contain_text('77% → 63%')
    expect(note).to_contain_text('Huurdoel 80%')
    expect(sheet.locator('[data-act^="borrow:"]')).to_be_enabled()
    for width,height in SIZES:
        page.set_viewport_size(dict(width=width,height=height))
        wrong=page.locator('html,#sheet,#rentPlan42,.priorMinutes49:visible').evaluate_all(
            'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
        assert not wrong,wrong
    page.set_viewport_size(dict(width=320,height=568))
    page.add_style_tag(content='#sheet .priorMinutes49{font-size:200% !important}')
    expect(note).to_be_visible()
    assert note.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.locator('#goal27').fill('0')
    expect(note).to_contain_text('Huurdoel 80%')
    assert not errors,errors
    print('Koop en korte huur tegenover bestaande belofte aan Traoré',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page,fixture())
        finally:
            browser.close()
