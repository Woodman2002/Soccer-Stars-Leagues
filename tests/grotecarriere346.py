"""Meet de offline ZIP met een bestaande carrière en controleer de aanraakzones.

Gebruik een bestaand (ingepakt) exportbestand uit een carrière met club.
De resultaten zijn browserwaarnemingen, geen hardware- of netwerkbenchmarks.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from time import perf_counter
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,ZIP


def inspect(page,session,name):
    report=page.evaluate("""async()=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const failed=[...document.images].filter(el=>el.complete&&!el.naturalWidth&&el.currentSrc);
      const sizes={};
      for(const e of document.querySelectorAll('.pages15 button, .pages15 input,.pages15 select,.pages15 summary')){
        const box=e.getBoundingClientRect();
        if(!box.width||!box.height||e.closest('details:not([open]) > :not(summary)'))continue;
        if(Math.min(box.width,box.height)>=43.9)continue;
        const label=e.closest('label');
        const rect=label?.control===e?label.getBoundingClientRect():box;
        const k=(e.classList[0]||e.tagName)+' '+Math.round(rect.width)+'×'+Math.round(rect.height);
        sizes[k]=(sizes[k]||0)+1;
      }
      return {images:document.images.length,failed:failed.map(e=>e.currentSrc.slice(0,100)),sizes,
         nodes:document.getElementsByTagName('*').length,
         overflow:document.documentElement.scrollWidth-window.innerWidth,
         ready:document.fonts.status};
    }""")
    report['js_mib']=round(session.send('Runtime.getHeapUsage')['usedSize']/2**20,1)
    print(name,json.dumps(report,ensure_ascii=False),flush=True)
    assert not report['failed'] and report['overflow']<=1


def exercise(p,save):
    p.set_default_timeout(90000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=384,height=832))
    session=p.context.new_cdp_session(p)
    with p.expect_file_chooser() as picker:click(p,'import')
    picker.value.set_files(save)
    load=p.locator('.hero31 [data-act^="load:"]')
    expect(load).to_be_visible(timeout=90000)
    key=load.get_attribute('data-act')
    start=perf_counter()
    assert p.reload().from_service_worker
    # Network emulation can leave navigator.onLine true. Probe an uncached URL.
    assert p.evaluate("async()=>fetch('./uncached-probe-346',{cache:'no-store'}).then(()=>false,()=>true)")
    expect(load).to_be_visible(timeout=90000)
    print('Offline naar startscherm',round(perf_counter()-start,2),'s')
    start=perf_counter()
    click(p,key)
    expect(p.locator('.bar15')).to_be_visible(timeout=90000)
    print('Carrière openen',round(perf_counter()-start,2),'s')
    inspect(p,session,'overzicht')
    for section,route in [
        ('menu',['tab:Menu']),('selectie',['tab:Selectie']),('contracten',['go15:Selectie:Contracten']),
        ('tactiek',['tab:Menu','go15:Tactiek:']),('kalender',['tab:Kalender']),
        ('maand',['go15:Kalender:Maand']),('transfers',['tab:Transfers']),
        ('competitie',['tab:Menu','go15:Competities:']),('europa',['tab:Menu','go15:Europa:']),
        ('ranglijst',['go15:Europa:Coëfficiënten']),('financiën',['tab:Menu','go15:Geld:']),
        ('boekhouding',['go15:Geld:Boekhouding']),('historie',['tab:Menu','go15:Historie:']),
        ('overzicht',['tab:Overzicht'])]:
        if len(route)>1:click(p,route[0])
        start=perf_counter()
        click(p,route[-1])
        inspect(p,session,section)
        print(section,'incl. wachten op lettertype en twee verversingen',round(1000*(perf_counter()-start)),'ms',flush=True)
    at_rest=session.send('Runtime.getHeapUsage')['usedSize']
    session.send('HeapProfiler.collectGarbage')
    cleaned=session.send('Runtime.getHeapUsage')['usedSize']
    print('JS voor en na opruimen',round(at_rest/2**20,1),round(cleaned/2**20,1),'MiB')


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('save',type=Path)
    opt=args.parse_args()
    with ZipFile(ZIP) as z:
        art=[a for a in z.infolist() if a.filename.startswith('ui/') and a.filename.endswith('.webp')]
        print(len(art),'WebP in ui/',sum(a.file_size for a in art),'bytes')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:exercise(page,opt.save)
        browser.close()
