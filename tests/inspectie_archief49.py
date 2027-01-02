"""Controleer een lokaal gegenereerde volledige testcarrière zonder de invoer te wijzigen."""
from pathlib import Path
import gzip,json,sys
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,ZIP,DIST

def check(browser,file):
    with TemporaryDirectory(dir=DIST) as temp,install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(120000)
        p.set_viewport_size(dict(width=320,height=568))
        folder=Path(temp)
        x=json.loads(gzip.decompress(file.read_bytes()))['w']
        h=x['history'][0]
        print('S',x['year'],'dag',x['day'],'vrije trainer',bool(x.get('unemployed20')),len(h['reports']),len(h['scores']),flush=True)
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(file)
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('Zonder club',timeout=30000)
        click(p,'tab:Menu')
        search=p.locator('#route49')
        search.fill('selectie planning')
        expect(p.locator('#routes49 button')).to_have_count(0)
        search.fill('historie seizoenen')
        p.locator('#routes49 button').first.tap()
        assert p.locator('#archiveyear').input_value()==str(h['year'])
        report=next((i for i,f in enumerate(h['reports']) if f.get('type')=='euro' and f.get('stage')==5),0)
        f=h['reports'][report]
        print('Verslag',report,f['type'],f['code'],f['sc'],f['h'],f['a'],flush=True)
        def go(club,action,score):
            p.locator('#archiveclub').select_option(club)
            button=p.locator('[data-act="'+action+'"]')
            button.tap()
            expect(p.locator('.fixture-pair>strong')).to_have_text(' – '.join(str(x) for x in score))
            for w,h in [(320,568),(390,844),(820,1180),(844,390),(1440,900)]:
                p.set_viewport_size(dict(width=w,height=h))
                result=p.evaluate("""()=>['html','#sheet','.sheetbody','.fixture-pair'].map(x=>document.querySelector(x)).map(e=>[e.className,e.scrollWidth-e.clientWidth]).filter(a=>a[1]>1)""")
                assert not result,(w,result)
            p.set_viewport_size(dict(width=320,height=568))
            p.evaluate('history.back()')
            expect(p.locator('#sheet')).to_be_hidden()
            expect(p.locator('#archiveclub')).to_have_value(club)
        go(f['h'],f"oldreport:{h['year']}:{report}",f['sc'])
        i=next((j for j,r in enumerate(h['scores']) if r[5]=='euro' and r[7]==5),0)
        r=h['scores'][i]
        print('Uitslag',i,r[:8],flush=True)
        go(r[0],f"archscore:{h['year']}:{i}",r[2:4])
        click(p,'tab:Wereld')
        p.evaluate('history.back()')
        expect(p.locator('#archiveclub')).to_have_value(r[0])
        click(p,'tab:Overzicht')
        a=export(p,folder/'na.json.gz')
        for key in ['reports','scores']:
            assert h[key]==a['history'][0][key]
        assert p.reload().from_service_worker
        click(p,'load:'+a['id'])
        b=export(p,folder/'herladen.json.gz')
        for key in ['reports','scores']:
            assert h[key]==b['history'][0][key]
        print('Gelijke verslagen en uitslagen na import, export, offline herladen en nieuwe export',flush=True)
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        check(browser,Path(sys.argv[1]))
        browser.close()
