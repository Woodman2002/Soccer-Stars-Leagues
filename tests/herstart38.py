"""Herhaalde warme starts na één volledige installatie per ZIP.

Geef de bestanden in de gewenste volgorde. Profielen blijven gescheiden.
De volgorde wisselt per reeks zodat de eerste en laatste plek rouleren.
"""
from argparse import ArgumentParser
from contextlib import ExitStack
from os import getloadavg
from pathlib import Path
from statistics import median
from shutil import which
from time import monotonic
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install

def warm(page):
    start=monotonic()
    assert page.reload().from_service_worker
    expect(page.locator('.hero31')).to_be_visible(timeout=60000)
    menu=monotonic()
    page.locator('[data-act="setup:quick"]').tap()
    expect(page.locator('#length')).to_be_visible(timeout=30000)
    end=monotonic()
    data=page.evaluate("""()=>{
        const t=performance.getEntriesByType('navigation')[0];
        const bundle=performance.getEntriesByType('resource').find(r=>r.name.includes('ui/game.js'));
        return {begin:Math.round(t.responseStart),html:Math.round(t.responseEnd),
            scriptStart:Math.round(bundle?.startTime), script:Math.round(bundle?.responseEnd),
            klaar:Math.round(t.domContentLoadedEventEnd), heapMB:Math.round(performance.memory.usedJSHeapSize/1e4)/100,
            belast:Math.round(t.loadEventEnd)};
    }""")
    page.locator('#sheet .close').tap()
    expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=20000)
    return dict(**data,menu=round(1000*(menu-start)),actie=round(1000*(end-menu)),
                totaal=round(1000*(end-start)),load=round(getloadavg()[0],2))

def run(browser,files,repeats):
    log={k.name:[] for k in files}
    assert len(log)==len(files)
    with ExitStack() as stack:
        pages={f.name:stack.enter_context(install(browser,f,touch=True)) for f in files}
        for p in pages.values():p.set_viewport_size(dict(width=360,height=780))
        labels=list(pages)
        for i in range(repeats):
            for name in labels:
                row=warm(pages[name])
                log[name].append(row)
                print(json.dumps(dict(zip=name,ronde=i,**row)),flush=True)
            labels=labels[1:]+labels[:1]
    for name,rows in log.items():
        data={k:[median(r[k] for r in rows),max(r[k] for r in rows)] for k in rows[0]}
        print(json.dumps(dict(zip=name,mediaanEnMax=data)),flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('bron',nargs='+',type=Path)
    args.add_argument('--herhaal',type=int,default=10)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
        print(browser.version,flush=True)
        try:run(browser,opt.bron,opt.herhaal)
        finally:browser.close()
