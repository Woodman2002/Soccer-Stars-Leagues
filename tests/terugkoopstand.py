"""Controleer de ondertekende en de afgerekende terugkoop op een offline telefoon."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from json import loads
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from verkoopruimte49 import DOUBLE

def fit(page,block,title):
    for width,height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        number=block.locator('b,small').first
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
            page.screenshot(path=DIST/f'{title}-{width}-{size}.png')
            print(title,width,size,max(cut),flush=True)
            assert max(cut)<=1,(title,width,size,cut)
            if size==2:
                page.evaluate('normal()')

def check(browser,tmp,stage):
    data=loads((tmp/'getallen.json').read_text())
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(120000)
        p.emulate_media(reduced_motion='reduce')
        p.on('dialog',lambda msg:msg.accept())
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(tmp/(stage+'.json.gz'))
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=90000)
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        click(p,'go15:Geld:Prognose')
        label='Aandeel in de doorverkoopwinst'
        p.locator('summary').filter(has_text='Alle inkomsten en uitgaven').first.tap()
        row=p.locator('.moneyrow').filter(has_text=label)
        if stage=='voor':
            expect(row).to_have_count(1)
            expect(row.locator('b')).to_have_text('€ 500')
            fit(p,row,'raming')
        else:
            expect(row).to_have_count(0)
        click(p,'financial14')
        expect(p.locator('.report16')).to_contain_text('Weekloon van de selectie')
        files=[]
        for i in range(2):
            with p.expect_download() as job:
                click(p,'export16:c0:0')
            files.append(job.value.path().read_bytes())
        assert files[0]==files[1]
        html=files[0].decode('utf-8')
        assert html.count(label)==(stage=='voor')
        if stage=='na':
            detail=html.split('<h2>Transfers dit seizoen</h2>')[-1].split('<h2>Weekloon van de selectie</h2>')[0]
            for k,n in [('Aankoop en huur',data['amount']),('Verkoop en verhuur',data['share'])]:
                assert detail.count(k+'</td><td>'+n)==1
            click(p,'go15:Geld:Transfers')
            click(p,'go15:Transfers:Transacties')
            active=p.locator('.row').filter(has_text=data['name']).filter(has_text='Aandeel in de winst').first
            expect(active.locator('.moneyrow').filter(has_text='Transfersom').locator('b')).to_have_text(data['amount'])
            expect(active.locator('.moneyrow').filter(has_text='Aandeel in de winst').locator('b')).to_have_text(data['share'])
            fit(p,active,'terugkoop')
        click(p,'tab:Overzicht')
        after=export(p,tmp/'export.gz',download_timeout=90000)
        assert after['day']==(35 if stage=='voor' else data['day'])
        assert after['teams']['c0']['cash']==data['cash']-(.5 if stage=='voor' else 0)
        print(stage,'kas, dag en dubbele download akkoord',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        run(['node','tests/terugkoopstand.mjs',temp],check=True)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for stage in ['voor','na']:
                check(browser,Path(temp),stage)
        finally:
            browser.close()
