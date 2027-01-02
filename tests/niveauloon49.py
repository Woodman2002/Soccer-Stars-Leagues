"""Controleer de niveauclausule na offline import van een expliciete voorbeeldstand."""
from argparse import ArgumentParser
from gzip import decompress
from json import dumps,loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from lezen import LARGE

def sample(known):
    source=loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=source['w']
    club=w['club']
    t=w['teams'][club]
    first=t['roster'][0]
    first.update(week17=1.234,contract=3,terms20={'adjust':True})
    assert t['division']==0
    if known:
        # Geconstrueerde plaats, geen voorspelde werkelijke uitslag.
        country=t['country']
        tabs=[[key for key,v in w['teams'].items() if v['division']==k and v['country']==country] for k in range(5)]
        assert list(map(len,tabs))==[8,8,8,8,2]
        tabs[0].remove(club)
        tabs[0].append(club)
        w['pyramid'][country]=tabs
    return source

def run(browser,archive,folder,shots,known):
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(45000)
        p.set_viewport_size(dict(width=320,height=568))
        p.emulate_media(reduced_motion='reduce')
        source=sample(known)
        file=folder/'start.json'
        file.write_text(dumps(source))
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(file)
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=45000)
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        for name in ['Meerjarenbegroting','S2 ·']:
            summary=p.locator('summary:visible').filter(has_text=name).first
            summary.click()
        phrase='1 niveauclausule'+(' bij degradatie' if known else '')
        text='€ 7.696 minder loon' if known else 'Niveau nog open · huidig loon gebruikt'
        item=p.get_by_text(phrase,exact=True).locator('..').first
        expect(item).to_be_visible(timeout=5000)
        expect(item).to_contain_text(text)
        for width,height in [(320,568),(390,844)]:
            p.set_viewport_size(dict(width=width,height=height))
            for scale in [1,2]:
                if scale==2:p.evaluate(LARGE)
                dims=item.evaluate("""async e=>{
                    e.scrollIntoView({block:'center',behavior:'instant'});
                    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                    const elements=[e,...e.querySelectorAll('*')].filter(a=>a.clientWidth);
                    return [document.documentElement.scrollWidth-innerWidth,...elements.map(a=>a.scrollWidth-a.clientWidth)];
                }""")
                assert max(dims)<=1,(dims,known,width,scale)
                if shots:p.screenshot(path=shots/f'niveauloon-{known}-{width}-{scale}.png')
                print(known,width,scale,dims,flush=True)
                if scale==2:p.evaluate('normal()')
        click(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        first=after['teams'][after['club']]['roster'][0]
        assert first['week17']==1.234 and first['terms20']['adjust']

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for known in [False,True]:
                run(browser,opt.archive,Path(temp),opt.shots,known)
        finally:browser.close()
