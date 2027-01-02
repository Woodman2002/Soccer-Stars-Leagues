"""Controleer of een afgedekte schijf achter de knopbalk geen tik kan ontvangen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from coach_upgrade import install,DIST,ZIP,click
from taken49 import fixtures
from facilities import load
from contrast49 import measure

def test(p,root,shots):
    p.set_viewport_size(dict(width=320,height=568))
    p.emulate_media(reduced_motion='reduce')
    ax=p.context.new_cdp_session(p)
    load(p,root/'koop.json')
    click(p,'tab:Menu')
    click(p,'go15:Tactiek:')
    hidden=visible=0
    for width,height in [(320,380),(320,568),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        click(p,'go15:Tactiek:Opstelling')
        for n in [0,45,91,150,210,275]:
            p.evaluate('n=>scrollTo(0,n)',n)
            p.wait_for_timeout(145)
            key=f'schijf-{width}-{height}-{n}'
            info=measure(p,key,ax,shots)
            assert not info['failures'] and info['discs']==5 and not info['controls'] and not info['unnamed']
            records=p.locator('#formation .formdot').evaluate_all("""items=>items.map(e=>{
                const foot=document.querySelector('#coach22 .foot22');
                const menu=document.querySelector('.nav15');
                const b=e.getBoundingClientRect();
                const x=b.left+b.width/2,y=b.top+b.height/2;
                const hit=document.elementFromPoint(x,y);
                return {fixed:['sticky','fixed'].includes(getComputedStyle(foot).position),
                        hit:e.contains(hit),inside:y>=menu.getBoundingClientRect().top,
                        captured:menu.contains(hit),outside:y>=innerHeight||y<0};
            })""")
            for data in records:
                # The save controls now live below the pitch. Only the fixed
                # navigation should cover discs while scrolling.
                assert not data['fixed'],(key,data)
                if data['outside']:
                    assert not data['hit']
                    continue
                if data['inside']:
                    assert data['captured'] and not data['hit'],(key,data)
                    hidden+=1
                else:
                    assert data['hit'],(key,data)
                    visible+=1
    assert hidden>0 and visible>0,(hidden,visible)
    print(hidden,'afgedekt,',visible,'bereikbaar')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            fixtures(Path(temp))
            with install(browser,opt.archive,touch=True) as p:test(p,Path(temp),opt.shots)
        finally:browser.close()
