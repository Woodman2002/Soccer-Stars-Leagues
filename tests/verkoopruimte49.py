"""Toon één vaste speler en een nog open optie in de planning en op het verkoopformulier."""
from argparse import ArgumentParser
from json import dumps
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from niveauloon49 import sample
from lezen import LARGE

# De modale dialoog kan buiten het toepassingspaneel staan. Neem ook
# zichtbare inlinebedragen op die geen eigen clientWidth hebben.
DOUBLE=LARGE.replace('#app *',':is(#app,#sheet) *').replace('e=>e.clientWidth','e=>e.getClientRects().length')

def fit(page,block,title,images):
    for width,height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        number=block.locator('strong,b').first
        normal=number.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
        for size in (1,2):
            if size==2:
                page.evaluate(DOUBLE)
            measured=number.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
            assert abs(measured-normal*size)<.01,(title,width,size,measured,normal)
            cut=block.evaluate("""async e=>{
              e.scrollIntoView({block:'center',behavior:'instant'});
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
              return [document.documentElement.scrollWidth-innerWidth,...[e,...e.querySelectorAll('*')]
                .filter(x=>x.clientWidth).map(x=>x.scrollWidth-x.clientWidth)];
            }""")
            assert max(cut)<=1,(title,width,size,cut)
            if images:
                page.screenshot(path=images/f'{title}-{width}-{size}.png')
            print(title,width,size,max(cut),flush=True)
            if size==2:
                page.evaluate('normal()')

def check(browser,archive,tmp,images):
    source=sample(True)
    w=source['w']
    t=w['teams'][w['club']]
    player=t['roster'][0]
    for x in t['roster'][1:]:
        x.update(contract=1,terms20={'extend':True,'adjust':True})
    start=tmp/'begin.json'
    start.write_text(dumps(source))
    with install(browser,archive,touch=True) as page:
        page.set_default_timeout(90000)
        page.emulate_media(reduced_motion='reduce')
        page.on('dialog',lambda msg:msg.accept())
        with page.expect_file_chooser() as picker:
            click(page,'import')
        picker.value.set_files(start)
        page.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(page.locator('.bar15')).to_contain_text('PSV',timeout=90000)
        click(page,'tab:Selectie')
        click(page,'go15:Selectie:Planning')
        page.get_by_role('button',name='Na de transferperiode',exact=True).tap()
        topic=page.locator('#planning-0')
        line=lambda t: topic.locator('.plLine').filter(has_text=t).locator('b')
        expect(line('Doorlopend contract')).to_have_text('1 speler')
        expect(line('Vast weekloon')).to_have_text('€ 1.086')
        expect(line('Per volledig seizoen')).to_have_text('€ 56.472')
        expect(topic).to_contain_text('loonafspraak bij degradatie')
        fit(page,line('Vast weekloon').locator('../..'),'planning',images)
        click(page,'go15:Selectie:Contracten')
        click(page,'player:0:Beheer')
        click(page,'listplayer:'+player['id'])
        page.locator('#sheet .introduce49 summary').click()
        block=page.locator('#sheet .releasedWage49')
        expect(block.locator('strong').first).to_have_text('€ 64.168')
        expect(block.locator('strong').last).to_have_text('€ 56.472')
        expect(block).to_contain_text('Bij degradatie')
        fit(page,block,'verkopen',images)
        click(page,'close')
        click(page,'tab:Overzicht')
        after=export(page,tmp/'na.gz',download_timeout=90000)
        x=next(p for p in after['teams'][w['club']]['roster'] if p['id']==player['id'])
        assert x['week17']==1.234 and x['terms20']['adjust'] and x['contract']==3
        assert after['day']==w['day'] and after['year']==w['year']
        assert after['teams'][w['club']]['cash']==t['cash']

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    opt=args.parse_args()
    if opt.images:
        opt.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            check(browser,opt.archive,Path(temp),opt.images)
        finally:
            browser.close()
