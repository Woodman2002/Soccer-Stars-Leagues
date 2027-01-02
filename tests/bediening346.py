"""Controleer de aanraakbaarheid in een echte offline carrière.

Meet per scherm ook de delen onder de vouw en binnen horizontale lijsten.
Deze test activeert de navigatie maar wijzigt geen spelgegevens. De uitwerking
van knoppen, gevaren en bevestigingen vergt afzonderlijke routeproeven.
"""
import argparse
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from coach_upgrade import install, ZIP
from owner_office import fixtures, import_fixture
from schermen import walk

HIT_TEST = r"""() => {
  const root = document.querySelector('.pages15');
  const all = [...root.querySelectorAll('button,select,input:not([type=hidden]),textarea,summary,a[href]')];
  const out = [];
  for (const e of all) {
    if (!e.getClientRects().length || e.closest('details:not([open]) > :not(summary)')) continue;
    const style = getComputedStyle(e);
    if (style.visibility !== 'visible' || !e.offsetWidth || !e.offsetHeight) continue;
    const act = e.dataset.act || e.id || e.getAttribute('aria-label') || e.innerText.trim().slice(0,55);
    const o = {act, tag:e.localName, width:e.offsetWidth, height:e.offsetHeight};
    out.push(o);
    if(e.matches(':disabled,[aria-disabled=true]')) { o.disabled = true; continue; }
    // A rendered rectangle can still be behind the bottom navigation or a
    // fixed table column. Inspect the event target in the live hit-test tree.
    e.scrollIntoView({block:'center', inline:'center', behavior:'instant'});
    const r = e.getBoundingClientRect();
    let overlap;
    for(const [x,y] of [[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]) {
      const t = document.elementFromPoint(r.left+r.width*x, r.top+r.height*y);
      if(t && (e.contains(t) || t.closest('label')?.control === e)) {
        o.hit=[x,y];break;
      }
      overlap ||= t;
    }
    if(!o.hit) o.obstructed=overlap ? [overlap.tagName,overlap.className?.baseVal ?? overlap.className,overlap.closest('[data-act]')?.dataset.act] : ['buiten beeld'];
  }
  return out;
}"""


def measure(page, folder, width, key):
    rows = page.evaluate(HIT_TEST)
    data = dict(page=key,width=width,controls=rows)
    with (folder/'bereik.jsonl').open('a') as f:
        print(json.dumps(data,ensure_ascii=False),file=f)
    for row in rows:
        if 'obstructed' in row:
            print(width,key,row,flush=True)
    return data


def run(folder, archive, widths):
    folder.mkdir(exist_ok=True,parents=True)
    (folder/'bereik.jsonl').write_text('')
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(archive,Path(tmp))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,archive,touch=True) as page:
                page.emulate_media(reduced_motion='reduce')
                import_fixture(page,Path(tmp),'office',390)
                rows=[]
                for width in widths:
                    results=walk(page,folder,width,visit=measure)
                    items=[c for r in results for c in r['controls']]
                    print(width,len(results),'weergaven,',len(items),'bedieningselementen,',
                          sum('disabled' in c for c in items),'uitgeschakeld,',
                          sum('hit' in c for c in items),'bereikbaar.',flush=True)
                    rows.extend(items)
                missing=[c for c in rows if 'obstructed' in c]
                assert not missing, f'{len(missing)} elementen nader onderzoeken in bereik.jsonl'
        finally:
            browser.close()


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('folder',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--widths',nargs='+',type=int,default=[390,320])
    a=args.parse_args()
    run(a.folder,a.archive,a.widths)
