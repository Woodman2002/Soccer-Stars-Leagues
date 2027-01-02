"""Echte herstart rond een onvoltooide en een geslaagde kalenderopdracht."""
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,ZIP,DIST
from mobile import seed_next_draw

INTERRUPT="""()=>{
 window.starts38=0;
 window.Worker=class extends Worker{
  postMessage(data,...rest){
   if(data.job!=='advance'||++window.starts38>1)return super.postMessage(data,...rest);
   // Delay the task while two more taps, including home, are pending.
   // Return an explicit calculation error, not a transport failure.
   window.fail38=()=>this.dispatchEvent(new MessageEvent('message',
    {data:{error:'Proeffout <button id="verkeerd">niet tonen</button>'}}))
  }
 };
 document.querySelector('[data-act=freeDay20]').click();
}"""

def open_again(page):
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('[data-act=freeDay20]:visible').first).to_be_visible(timeout=90000)

with TemporaryDirectory(dir=DIST) as directory, sync_playwright() as pw:
    folder=Path(directory)
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    try:
        with install(browser,ZIP,touch=True) as page:
            page.set_default_timeout(120000)
            page.set_viewport_size({'width':320,'height':658})
            errors=[]
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            click(page,'setup:career')
            seed_next_draw(page,4711)
            click(page,'newavailable')
            # Run the actual open initialisers once on each side.
            open_again(page)
            initial=export(page,folder/'begin.gz')
            page.evaluate(INTERRUPT)
            page.wait_for_function('!!window.fail38')
            page.locator('#stopDay').tap()
            expect(page.locator('#stopDay')).to_be_disabled()
            page.evaluate("""()=>{
             const duplicate=document.createElement('button');
             duplicate.dataset.act='freeDay20';document.body.append(duplicate);
             duplicate.click();duplicate.click();duplicate.remove();
             document.querySelector('header.mast [data-act=home]').click();
             window.fail38();
            }""")
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true')
            expect(page.locator('#sheet')).to_contain_text('Verwerking onderbroken')
            assert page.evaluate('starts38===1&&!document.querySelector("#verkeerd")&&document.documentElement.scrollWidth<=innerWidth')
            assert len(errors)==1 and 'advance' in errors[0] and 'Proeffout' in errors[0],errors
            with page.expect_download() as save:
                click(page,'exportworld')
            saved=folder/'noodkopie.gz'
            save.value.save_as(saved)
            raw=saved.read_bytes()
            assert json.loads(gzip.decompress(raw) if raw[0]==31 else raw)['w']==initial
            click(page,'close')
            # Interrupt a real retry during market processing. There must
            # still be no partial day in the original career.
            page.locator('[data-act=freeDay20]:visible').first.tap()
            expect(page.locator('.busy')).to_contain_text('Clubs vergelijken',timeout=90000)
            open_again(page)
            assert export(page,folder/'herladen.gz')==initial
            page.evaluate("""()=>{
              document.querySelector('[data-act=freeDay20]').click();
              document.getElementById('stopDay').click();
            }""")
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=180000)
            second=export(page,folder/'afgerond.gz')
            assert second['day']==second['prepared']==initial['day']+1
            open_again(page)
            confirmed=export(page,folder/'bewaard.gz')
            assert confirmed['day']==second['day']
            assert confirmed['moves']==second['moves']
            assert {k:t['cash'] for k,t in confirmed['teams'].items()}=={k:t['cash'] for k,t in second['teams'].items()}
            print('Offline touch · dubbele tik en hoofdmenu, herstel en noodkopie gelijk, herladen tijdens markt, na nieuwe poging één dag, saldi gelijk',len(confirmed['teams']))
    finally:
        browser.close()
