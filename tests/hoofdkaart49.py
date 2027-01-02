"""Controleer de actieve kaart uit 2.48, inclusief de rand van het embleem.

Het spel gebruikt een getekend veld. Een wit testvlak is een afzonderlijke
lichtproef voor de achtergrondlaag. De carrière en het logo blijven intact.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click
from contrast49 import measure
from beslisagenda import SIZES
from lezen import LARGE

def test(p,folder,source):
    if source:
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(source)
        expect(p.locator('.hero31')).to_contain_text('Middlesbrough',timeout=90000)
        expect(p.locator('.hero31')).to_contain_text('Sunderland')
    else:
        expect(p.locator('.hero31')).to_contain_text('Kies je club')
    prefix='actief' if source else 'eerste'
    ax=p.context.new_cdp_session(p)
    rows=[]
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        root=p.locator('.hero31')
        img=root.locator('img')
        expect(img).to_have_count(1 if source else 0)
        if source:
            assert img.evaluate("""async e=>{
              await e.decode();
              const matrix=e=>new DOMMatrix(getComputedStyle(e).transform);
              const total=matrix(e.closest('.disc31')).multiply(matrix(e));
              return e.naturalWidth>0&&getComputedStyle(e).objectFit==='contain'&&
                Math.abs(total.a-1)+Math.abs(total.d-1)+Math.abs(total.b)+Math.abs(total.c)<.001;
            }""")
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            data=measure(p,f'{prefix}-{width}-{scale}',ax,folder)
            check=p.evaluate("""()=>{
             const hero=document.querySelector('.hero31'),title=hero.querySelector('h1');
             const ball=hero.querySelector('.ball31'),event=hero.querySelector('.next31');
             const range=document.createRange();range.selectNodeContents(title);
             const lines=[...range.getClientRects()];
             const intersects=(a,b)=>a.top<b.bottom&&a.bottom>b.top&&a.left<b.right&&a.right>b.left;
             const target=(event||hero.querySelector('button')).getBoundingClientRect();
             const cuts=[...document.querySelectorAll('.hero31 .copy31 *,.hero31 button,.hero31 .next31')];
             const collisions=[...hero.querySelectorAll('.disc31,.ball31')].flatMap(d=>cuts.filter(e=>intersects(e.getBoundingClientRect(),d.getBoundingClientRect())).map(e=>[d.className,e.className||e.tagName]));
             const art=[...hero.querySelectorAll('.disc31,.ball31')].filter(e=>e.offsetWidth);
             for(let i=0;i<art.length;i++)for(let j=i+1;j<art.length;j++){
               if(intersects(art[i].getBoundingClientRect(),art[j].getBoundingClientRect()))collisions.push([art[i].className,art[j].className]);
             }
             const logo=collisions.length>0;
             const outside=[...document.querySelectorAll('#app *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1&&!e.closest('.art31')).map(e=>e.className||e.tagName);
             const tooWide=[document.documentElement,hero,...cuts,...document.querySelectorAll('.landing31 button,.landing31 .modes31 span')].filter(e=>e.scrollWidth-e.clientWidth>1||!e.matches('html')&&e.clientHeight>0&&e.scrollHeight-e.clientHeight>2).map(e=>[e.className||e.tagName,e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]);
             return {logo,ball:intersects(ball.getBoundingClientRect(),target),lines:lines.length,
                collisions,tooWide,outside,cut:tooWide.length>0||outside.length>0};
            }""")
            print(width,scale,check,flush=True)
            rows.append((data,check,scale))
            # The white background is tested at both sizes, leaving the
            # actual text, shadow, scrim, badges and foreground untouched.
            style=p.add_style_tag(content='.hero31 .turf31{background:white}')
            try:
                data=measure(p,f'{prefix}-licht-{width}-{scale}',ax,folder)
                rows.append((data,check,scale))
            finally:style.evaluate('e=>e.remove()')
            if scale==2:p.evaluate('normal()')
    bad=[]
    for data,check,scale in rows:
        if data['failures'] or data['unnamed'] or data['small'] or data['controls'] or any(check.get(k) for k in ['logo','ball','cut']) or scale==1 and check['lines']!=1:
            bad.append((data['page'],check))
    assert not bad,bad

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--source',type=Path,default=DIST/'oudvol.json.gz')
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:
                for source in [None,opt.source]:test(p,opt.shots,source)
        finally:browser.close()
