"""Spelerscontracten op het kantoor van de eigenaar, inclusief loondeling."""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from owner_office import fixtures,import_fixture,tap
from beslisagenda import layout


def check(browser,opt,folder):
    fixtures(opt.archive,folder)
    path=folder/'office.json'
    data=json.loads(path.read_text())
    w=data['w']
    club=w['owner21']['active']
    t=w['teams'][club]
    assert club=='c95' and w['club']!=club
    # Three loan shares, one expiring contract and an actual existing offer.
    for i,share in enumerate([.75,0,1]):
        p=t['roster'][i]
        p['loan']=dict(owner='c1',year=w['year'],start=w['day'],share=share,fee=8,option=None)
        p['week17']=10
        p['contract']=3
    t['roster'][3]['contract']=1
    path.write_text(json.dumps(data))
    with install(browser,opt.archive,touch=True) as page:
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.emulate_media(reduced_motion='reduce')
        import_fixture(page,folder,'office',320)
        tap(page,'office42:Selectie:Contracten')
        first=page.locator('[data-act="player:0:Beheer"]')
        expect(first).to_be_visible(timeout=20000)
        if not opt.baseline:
            page.evaluate('scrollTo(0,0)')
            expect(page.locator('#toast')).to_be_hidden()
            expect(page.locator('.mast [data-act="manage49"]')).to_have_text('Spelbeheer')
            expect(page.locator('.bar15 .crest')).to_be_visible()
            expect(page.locator('.bar15 .gear49,.bar15 button:has(.crest):not(.homeClub345[data-act^=clubpage])')).to_have_count(0)
            if opt.shots:page.screenshot(path=opt.shots/'magdeburg-320.png',animations='disabled')
        first.evaluate("el=>el.scrollIntoView({block:'center'})")
        print('Contracten',first.inner_text(),flush=True)
        scope='.panel:has([data-act="player:0:Beheer"])'
        layout(page,opt.shots,'contracten',scope,opt.baseline)
        if opt.baseline:
            expect(first).to_contain_text('€ 10.000 per week')
            return
        for i,pay in enumerate(['7.500','0','10.000']):
            card=page.locator(f'[data-act="player:{i}:Beheer"]')
            expect(card).to_contain_text('Gehuurd van '+w['teams']['c1']['name'])
            expect(card).to_contain_text('€ '+pay+' per week')
            expect(card.locator('.loanShare49')).to_have_text(f"({[75,0,100][i]}% van het loon)")
            expect(card).to_contain_text('Huur t/m 24 dec 2026')
            for width in [320,390,844]:
                page.set_viewport_size(dict(width=width,height=660))
                assert card.locator('.contractPay49').evaluate("""e=>{
                    const r=document.createRange();r.selectNodeContents(e);
                    return new Set([...r.getClientRects()].map(b=>b.y)).size==1;
                }""")
        expiring=page.locator('[data-act="player:3:Beheer"]')
        expect(expiring).to_contain_text('Loopt af')
        expect(expiring).to_contain_text('24 dec 2026')
        page.set_viewport_size(dict(width=320,height=660))
        first.tap()
        expect(page.locator('#sheet')).to_be_visible()
        expect(page.locator('#sheet [data-act^="train:"],#sheet [data-act^="reorder:"]')).to_have_count(0)
        tap(page,'close')
        home='go15:Eigendom:Mijn club'
        tap(page,home if page.locator(f'[data-act="{home}"]:visible').count() else 'back15')
        expect(page.locator('.oa42')).to_be_visible()
        after=export(page,folder/'na.gz')['teams'][club]
        assert after['cash']==t['cash']
        for a,b in zip(after['roster'],t['roster'],strict=True):
            for key in ['id','contract','week17','loan','role42']:
                assert a.get(key)==b.get(key),(a['name'],key)
        assert not errors,errors
        print('Huur, volledig loon, afloopdatum, bevoegdheid en export gecontroleerd')


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--baseline',action='store_true')
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,opt,Path(temp))
        finally:browser.close()
