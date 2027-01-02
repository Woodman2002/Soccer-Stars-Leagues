"""Controleer de actuele clubkas op de oude kalender en na import met centen."""
from argparse import ArgumentParser
from decimal import Decimal
from gzip import decompress
from json import dumps,loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from beslisagenda import SIZES
from lezen import LARGE
from contrast49 import measure

def run(browser,archive,folder,shots,amount):
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(45000)
        p.set_viewport_size(dict(width=320,height=568))
        p.emulate_media(reduced_motion='reduce')
        source=loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
        w=source['w']
        w['teams'][w['club']]['cash']=float(amount/1000)
        file=folder/'start.json'
        file.write_text(dumps(source))
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(file)
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=45000)
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        vault=p.locator('.vault31')
        heading=vault.locator('h2')
        digits=f'{abs(amount):,.2f}'.replace(',','_').replace('.',',').replace('_','.').removesuffix(',00')
        exact=('−' if amount<0 else '')+'€\xa0'+digits
        assert heading.text_content()==exact,(heading.text_content(),exact)
        expect(heading).to_have_accessible_name(exact.replace('\xa0',' '))
        expect(vault).not_to_contain_text('Verwacht saldo')
        expect(vault).to_contain_text('Gereserveerd')
        expect(vault).to_contain_text('Vrij na betaling' if amount>2000 else 'Tekort na betaling')
        expect(p.locator('.payRoutes49 [data-act="go15:Geld:Prognose"]')).to_be_visible()
        session=p.context.new_cdp_session(p)
        seen=[]
        for width,height in SIZES:
            p.set_viewport_size(dict(width=width,height=height))
            for scale in [1,2]:
                if scale==2:p.evaluate(LARGE)
                data=heading.evaluate("""async e=>{
                  e.scrollIntoView({block:'center',behavior:'instant'});
                  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                  const range=document.createRange(),lines=new Map();
                  const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
                  for(let child=walker.nextNode();child;child=walker.nextNode()){
                    range.selectNodeContents(child);
                    const rect=range.getBoundingClientRect();
                    if(range.getClientRects().length!==1)return {split:child.data};
                    lines.set(rect.top,(lines.get(rect.top)||'')+child.data);
                  }
                  return {lines:[...lines.values()],extra:e.scrollWidth-e.clientWidth,
                    page:document.documentElement.scrollWidth-document.documentElement.clientWidth};
                }""")
                assert not data.get('split') and data['extra']<=1 and data['page']<=1,(width,scale,data)
                assert data['lines']==[exact],(width,scale,data)
                for block in vault.locator('.cashSum49').all():
                    extra=block.evaluate('e=>e.scrollWidth-e.clientWidth')
                    if extra>1:
                        assert scale==2 and amount<0,(width,scale,extra)
                        assert block.evaluate('e=>{e.scrollLeft=e.scrollWidth;return e.scrollLeft>=e.scrollWidth-e.clientWidth-1}')
                        block.evaluate('e=>e.scrollLeft=0'),(width,scale,data)
                seen.append(len(data['lines']))
                if width in (320,390):
                    info=measure(p,f'kas-{amount}-{width}-{scale}',session,shots)
                    assert not info['unnamed'] and not info['failures']
                    print(width,scale,data,flush=True)
                if scale==2:p.evaluate('normal()')
        assert len(seen)==14
        click(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        assert Decimal(str(after['teams'][w['club']]['cash']))*1000==amount
        print('Kas, naam en bedrag bleven gelijk',exact,seen,flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for n in ['-12345678000.91','4350695']:
                run(browser,opt.archive,Path(temp),opt.shots,Decimal(n))
        finally:browser.close()
