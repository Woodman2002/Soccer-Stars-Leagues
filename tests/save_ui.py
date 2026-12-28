"""Offline op 320 px en groter. Optioneel met een echte oudere start van seizoen 2."""
import argparse
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import click,install,seed_next_draw
from browser import DIST, ZIP

def open_management(page):
    click(page,'rulesworld')
    expect(page.locator('#saveSize')).to_contain_text('Ongeveer',timeout=20000)
    expect(page.locator('#saveProtection')).not_to_have_text('Controleren…')
    assert ':' in page.locator('#saveTime').inner_text()

def check(page, folder, source):
    page.set_default_timeout(30000)
    page.on('console', lambda message: print(message.text[:160]) if message.type=='error' else None)
    assert page.evaluate('''() => {
      const policy=document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;
      return policy?.includes("script-src 'self';")&&policy.includes("object-src 'none'");
    }''')
    if source:
        with page.expect_file_chooser() as picker:
            click(page,'import')
        picker.value.set_files(source)
        page.locator('.hero31 [data-act^="load:"]').first.click(timeout=90000)
        expect(page.locator('.backupNudge')).to_contain_text('Seizoen 1')
        click(page,'backupLater')
        expect(page.locator('.backupNudge')).to_have_count(0)
    else:
        click(page,'setup:career')
        seed_next_draw(page,4711)
        click(page,'newavailable')
        expect(page.locator('.backupNudge')).to_have_count(0)
    open_management(page)
    print('Browser',page.locator('.saveStatus').inner_text(),flush=True)
    expect(page.locator('#saveDate')).to_contain_text('Nog niet')
    expect(page.locator('#sheet')).not_to_contain_text('Spelreputatie')
    # Never ask an actual user's browser for permissions in a test.
    page.evaluate("""()=>{
      window.asked=0;window.grant=false;
      Object.defineProperty(navigator,'storage',{configurable:true,value:{
       persisted:async()=>window.grant,persist:async()=>{asked++;return window.grant}
      }});
    }""")
    click(page,'close')
    open_management(page)
    page.locator('#protectSave').click()
    expect(page.locator('#saveProtection')).to_have_text('Geen toestemming')
    page.evaluate('window.grant=true')
    page.locator('#protectSave').click()
    expect(page.locator('#saveProtection')).to_have_text('Beschermd')
    assert page.evaluate('asked')==2
    for width,height in [(320,640),(390,844),(412,915),(568,320),(1280,800)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert page.evaluate("""()=>{
         const d=document.getElementById('sheet');
         return d.scrollWidth<=d.clientWidth+1&&
          [...d.querySelectorAll('.saveStatus button:not([hidden]),.saveStatus label')].every(b=>
           b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)
        }"""),width
        page.locator('#sheet').evaluate('d=>d.scrollTop=0')
        page.screenshot(path=folder/f'beheer-{width}.png')
    page.set_viewport_size(dict(width=320,height=640))
    assert page.evaluate("""()=>{
     const d=document.querySelector('.saveStatus'),items=[d,...d.querySelectorAll('*')];
     const sizes=items.map(e=>2*parseFloat(getComputedStyle(e).fontSize));
     items.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]+'px','important'));
     return d.scrollWidth<=d.clientWidth+1&&items.every(e=>!e.clientWidth||e.scrollWidth<=e.clientWidth+1)
    }""")
    page.locator('#sheet').evaluate('d=>d.scrollTop=0')
    page.screenshot(path=folder/'beheer-320-dubbel.png')
    page.locator('#backupNotice').scroll_into_view_if_needed()
    page.screenshot(path=folder/'beheer-320-dubbel-knoppen.png')
    page.locator('#backupNotice').uncheck()
    click(page,'close')
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.click()
    page.evaluate("Object.defineProperty(navigator,'storage',{configurable:true,value:undefined})")
    open_management(page)
    expect(page.locator('#protectSave')).not_to_be_visible()
    expect(page.locator('#saveProtection')).to_have_text('Onbekend')
    expect(page.locator('#backupNotice')).not_to_be_checked()
    page.locator('#backupNotice').check()
    if not source:
        page.evaluate("""()=>{
         window.originalClick=HTMLAnchorElement.prototype.click;
         HTMLAnchorElement.prototype.click=()=>{throw Error('download geblokkeerd')};
         window.originalStream=Blob.prototype.stream;
         Blob.prototype.stream=()=>{throw Error('geen stream')};
        }""")
        click(page,'exportworld')
        expect(page.locator('#saveResult')).to_contain_text('Export mislukt')
        expect(page.locator('#saveDate')).to_contain_text('Nog niet')
        page.evaluate('()=>{Blob.prototype.stream=originalStream}')
        click(page,'exportworld')
        expect(page.locator('#saveResult')).to_contain_text('De download kon niet starten')
        expect(page.locator('#saveDate')).not_to_contain_text('Nog niet')
        page.evaluate('()=>{HTMLAnchorElement.prototype.click=originalClick}')
    with page.expect_download() as save:
        click(page,'exportworld')
    expect(page.locator('#saveResult')).to_contain_text('Download aangevraagd')
    output=folder/'roundtrip.gz'
    save.value.save_as(output)
    raw=output.read_bytes()
    w=json.loads(gzip.decompress(raw) if raw[:2]==b'\x1f\x8b' else raw)['w']
    if source:
        original=json.loads(gzip.decompress(source.read_bytes()))['w']
        assert w['history']==original['history'] and w['fixtures']==original['fixtures']
    print('Export',w['seed'],w['year'],w['day'],len(w['history']),len(raw),flush=True)
    date=page.locator('#saveDate').inner_text()
    assert 'Nog niet' not in date
    click(page,'close')
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').first.click()
    expect(page.locator('.backupNudge')).to_have_count(0)
    open_management(page)
    expect(page.locator('#saveDate')).to_have_text(date)
    expect(page.locator('#backupNotice')).to_be_checked()
    click(page,'close')
    page.locator('header.mast [data-act=home]').click()
    with page.expect_file_chooser() as picker:
        click(page,'import')
    picker.value.set_files(output)
    expect(page.locator('#saves summary')).to_contain_text('2 carrières',timeout=90000)
    page.locator('.hero31 [data-act^="load:"]').first.click()
    open_management(page)
    expect(page.locator('#saveDate')).to_contain_text('Nog niet')
    expect(page.locator('#sheet')).not_to_contain_text('Spelreputatie')
    click(page,'close')
    click(page,'freeDay20')
    expect(page.locator('.bar15')).to_be_visible(timeout=90000)
    print('Offline hervat, back-up opnieuw geopend en doorgespeeld',page.locator('.bar15').inner_text())

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--season',type=Path)
    args.add_argument('--shots',type=Path)
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser,ZIP,touch=True) as page:
                folder=options.shots or Path(temp)
                folder.mkdir(parents=True,exist_ok=True)
                check(page,folder,options.season)
        finally:
            browser.close()
