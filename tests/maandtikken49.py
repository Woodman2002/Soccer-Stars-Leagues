"""Controleer de zeven dagkolommen, hun zichtbare betekenis en de grotere dagkeuze."""
from argparse import ArgumentParser
from pathlib import Path
from json import loads
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from facilities import load
from kalender import fixtures,SIZES
from lezen import LARGE

def test(p,folder,shots):
    load(p,folder/'busy.json')
    click(p,'tab:Kalender')
    click(p,'go15:Kalender:Maand')
    day=loads((folder/'dates.json').read_text())['day']
    issues=[]
    def cell(n):return p.locator('.month-grid [data-act="day:'+str(n)+'"]')
    expect(cell(day)).to_have_attribute('aria-current','date')
    expect(p.locator('#toast')).not_to_be_visible(timeout=6500)
    for width,height in [*SIZES[:-1],(1180,820),SIZES[-1]]:
        p.set_viewport_size(dict(width=width,height=height))
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            data=p.evaluate("""async()=>{
              const grid=document.querySelector('.month-grid');
              grid.scrollIntoView({block:'center',behavior:'instant'});
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
              const days=[...grid.querySelectorAll('button')],rect=days.map(b=>b.getBoundingClientRect());
              const overlap=rect.filter((r,i)=>i>0&&rect[i-1].top===r.top&&rect[i-1].right>r.left+.01);
              const distinct=new Set([...document.querySelectorAll('.key28 i')].map(e=>{
                 const s=getComputedStyle(e);
                 return [s.borderRadius,s.transform,s.clipPath].join('-');
              }));
              const sizes=e=>[e.offsetWidth,e.offsetHeight];
              const links=[...document.querySelectorAll('.stepDay49 button')];
              return {width:Math.min(...rect.map(r=>r.width)),height:Math.min(...rect.map(r=>r.height)),
                overlap:overlap.length,types:distinct.size,
                min:Math.min(...links.flatMap(sizes)),count:links.length,
                cut:[...grid.querySelectorAll('button,small,.date-crest,b,em')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>1).map(e=>[e.innerText,e.clientWidth,e.scrollWidth]).slice(0,4),
                font:Math.min(...[...grid.querySelectorAll('b,em,small')].map(e=>parseFloat(getComputedStyle(e).fontSize))),
                extra:Math.max(...[grid,grid.closest('.month28'),grid.closest('.cal28'),document.documentElement].map(x=>x.scrollWidth-x.clientWidth))};
            }""")
            print(width,scale,data,flush=True)
            if data['overlap'] or data['extra']>1 or data['width']<44 or data['height']<44 or data['count']!=2 or data['min']<44 or data['cut'] or data['types']!=4 or data['font']<12:issues.append((width,scale,data))
            if shots:p.screenshot(path=shots/('dagen-'+str(width)+'-'+str(scale)+'.png'),animations='disabled')
            if scale==2:p.evaluate('normal()')
        # A tap near either side of the chosen date must never select a neighbour.
        for n,right in [(day-1,False),(day,True)]:
            coord=cell(n).evaluate("""async(e,right)=>{
              e.scrollIntoView({block:'center',behavior:'instant'});
              await new Promise(r=>requestAnimationFrame(r));
              const b=e.getBoundingClientRect();return [right?b.right-4:b.left+4,b.y+b.height/2]
            }""",right)
            p.touchscreen.tap(*coord)
            expect(cell(n)).to_have_attribute('aria-pressed','true')
        larger=p.locator('.stepDay49 button')
        for n,b in [(day+1,larger.last),(day,larger.first)]:
            b.tap()
            expect(cell(n)).to_have_attribute('aria-pressed','true')
        expect(p.locator('#day28')).to_contain_text('Onderhandeling')
        expect(p.locator('#day28')).to_contain_text('Blessure')
    click(p,'tab:Overzicht')
    after=export(p,folder/'na-dagkeuze.gz')
    assert after['day']==day
    assert not issues,issues[:2]

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        fixtures(opt.archive,Path(temp))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:test(p,Path(temp),opt.shots)
        finally:browser.close()
