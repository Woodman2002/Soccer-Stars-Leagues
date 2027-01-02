"""Eerste aanraking na typen bij Min. duels, zonder extra Tab of tweede tik."""
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP
from trainer346 import fixture
from facilities import load,tap

def trial(p,width):
    p.set_viewport_size(dict(width=width,height=660 if width==320 else 900))
    ranks=p.locator('.ranks34')
    ranks.locator('[data-q32="metric"]').select_option('games')
    field=ranks.locator('[data-q32="minimum"]')
    row=ranks.locator('[data-act="bio32:me:Profiel"]')
    disclosure=ranks.locator('.rankHelp49')
    expect(row).to_contain_text('João da Conceição')
    issues=[]
    for value,target in [('1','naam'),('2','uitleg')]:
        field.tap()
        field.fill('')
        field.press_sequentially(value)
        expect(field).to_be_focused()
        expect(field).to_have_value(value)
        chosen=row if target=='naam' else disclosure.locator('summary')
        x,y=chosen.evaluate("""e=>{
          e.scrollIntoView({block:'center',behavior:'instant'})
          const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
          if(!e.contains(document.elementFromPoint(x,y)))throw Error('Doel ligt achter andere bediening')
          window.events346=[];
          return [x,y]
        }""")
        expect(field).to_be_focused()
        # Eén fysieke aanraking, zonder automatisch opnieuw te zoeken op de nieuwe DOM.
        p.touchscreen.tap(x,y)
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        expect(p.locator('body')).not_to_have_attribute('aria-busy','true')
        sheet=p.locator('#sheet[open] [data-coach32="me"]')
        shown=sheet.is_visible() if target=='naam' else disclosure.evaluate('e=>e.open')
        trace=p.evaluate('window.events346')
        print(width,target,'eerste tik',shown,'min.',field.input_value(),','.join(trace),flush=True)
        if not shown:
            issues.append((width,target))
            # Positieve controle. Exact dezelfde rij blijft met dit minimum geldig.
            chosen.tap()
        if target=='naam':
            expect(sheet.locator('.hero32')).to_contain_text('João da Conceição')
            tap(p,'close')
        else:
            expect(ranks.locator('.rankHelp49[open]')).to_be_visible()
            chosen.tap()
        expect(field).to_have_value(value)
    field.fill('3')
    field.press('Tab')
    expect(ranks).to_contain_text('Geen gemeten resultaten')
    expect(row).to_have_count(0)
    field.fill('')
    field.press('Tab')
    expect(row).to_be_visible()
    # Ongeldige invoer mag de uitslagen niet laten lijken op 'Alle'.
    for bad in ('2.1','-1','9007199254740993'):
        field.fill(bad)
        expect(field).to_be_focused()
        expect(row).to_have_count(0)
        expect(field).to_have_attribute('aria-invalid','true')
        expect(ranks.locator('.rankResults346')).to_contain_text('heel getal')
    field.fill('-1')
    ranks.locator('[data-q32="season"]').select_option('1')
    expect(field).to_have_value('-1')
    expect(field).to_have_attribute('aria-invalid','true')
    expect(row).to_have_count(0)
    field.fill('0')
    expect(field).to_have_attribute('aria-invalid','false')
    expect(row).to_be_visible()
    field.fill('')
    print(width,'op Tab: 3 duels sluit trainer uit, wissen herstelt rij',flush=True)
    return issues

def run(browser,location,path):
    context=browser.new_context(has_touch=True,is_mobile=True,locale='nl-NL',service_workers='block',viewport=dict(width=390,height=844))
    try:
        p=context.new_page()
        p.emulate_media(reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(location)
        p.evaluate("""()=>{
          for(const type of ['pointerdown','pointerup','mousedown','change','blur','click'])
            document.addEventListener(type,e=>{
              const t=e.target.closest('.rankRow34,summary,[data-q32]');
              if(window.events346)events346.push(type+':'+(t?.dataset.q32||t?.localName||e.target.localName))
            },true)
        }""")
        load(p,path,'Volendam')
        tap(p,'tab:Menu')
        tap(p,'go15:Trainer:')
        tap(p,'go15:Trainer:Ranglijst')
        issues=[]
        for width in (320,412):
            issues+=trial(p,width)
        assert not errors,errors
        assert not issues,('Eerste aanraking verloren',issues)
    finally:
        context.close()

if __name__=='__main__':
    site=DIST/'site'
    with ZipFile(ZIP) as z:
        for name in ('ui/game.js','world/game-worker.js'):
            assert (site/name).read_bytes()==z.read(name), name
    print('ZIP',sha256(ZIP.read_bytes()).hexdigest()[:8],flush=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        path=Path(tmp)/'twee-duels.json'
        fixture(path)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=site))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            run(browser,f'http://127.0.0.1:{server.server_port}/',path)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
