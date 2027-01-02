"""Start every new club with the packed, offline game. Check names, badges and derby links."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from mobile import act,seed_next_draw
from identiteit49 import chart
from verkoopruimte49 import fit

cases=[
 ('c900066','Engeland','Ipswich Town','ipswich-town','Portman Road','30.500','c59','East Anglian derby'),
 ('c900067','Engeland','Hull City','hull-city','MKM Stadium','25.500','c48','Yorkshire-derby'),
 ('c900133','Spanje','Deportivo La Coruña','deportivo-la-coruna','ABANCA-Riazor','32.500','c110','O Noso Derbi')]

def all_lists(p):
    league=p.locator('#sheet [data-act^="pickleague:"]')
    division=p.locator('#sheet [data-act^="pickdivision:"]')
    options=p.locator('#sheet [data-act^="pickteam:"]')
    seen=set()
    expect(league).to_have_count(8)
    for i in range(8):
        league.nth(i).evaluate('e=>e.click()')
        expect(division).to_have_count(5)
        for d in range(5):
            division.nth(d).evaluate('e=>e.click()')
            expect(options).to_have_count(2 if d==4 else 8)
            rows=options.evaluate_all("els=>els.map(e=>[e.dataset.act,+e.querySelector('strong').textContent])")
            numbers=[n for _,n in rows]
            assert numbers==sorted(numbers,reverse=True),(i,d,rows)
            for club,number in rows:
                assert club not in seen and number>0,(i,d,club,number)
                seen.add(club)
            league.first.evaluate('e=>e.click()')
        p.locator('#sheet [data-act="pickroot"]').evaluate('e=>e.click()')
    assert len(seen)==272
    print('40 lijsten met aflopende ratings en 272 unieke keuzes',flush=True)

def check(browser,archive,tmp,images,case):
    id,country,name,logo,stadium,seats,opponent,derby=case
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(90000)
        p.set_viewport_size(dict(width=320,height=660))
        p.emulate_media(reduced_motion='reduce')
        act(p,'setup:career')
        if id==cases[0][0]:all_lists(p)
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text=country).tap()
        p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
        choices=p.locator('#sheet [data-act^="pickteam:"]')
        expect(choices).to_have_count(8)
        ratings=[int(x) for x in choices.locator('strong').all_text_contents()]
        assert ratings==sorted(ratings,reverse=True),ratings
        if country=='Engeland':
            assert choices.locator('span').all_text_contents()[-3:]==['Ipswich Town','Hull City','Middlesbrough']
        item=p.locator('#sheet [data-act="pickteam:'+id+'"]')
        expect(item).to_contain_text(name)
        expect(item.locator('img.crest')).to_have_attribute('src','./logos/'+logo+'.webp')
        if images:p.screenshot(path=images/(id+'-kiezen.png'))
        item.tap()
        seed_next_draw(p,23901)
        act(p,'newcareer')
        act(p,'ct34:sign:'+id)
        expect(p.locator('.bar15')).to_contain_text(name,timeout=90000)
        rows=chart(p)
        expect(rows).to_have_count(272)
        for old in ['Oxford United','Plymouth Argyle','Mirandés']:
            p.fill('#prFind',old)
            expect(rows).to_have_count(0)
        p.fill('#prFind','la coruna' if id=='c900133' else name.lower())
        expect(rows).to_have_count(1)
        expect(rows.first).to_have_attribute('data-team',id)
        rows.first.tap()
        sheet=p.locator('#sheet')
        expect(sheet).to_contain_text(stadium)
        expect(sheet).to_contain_text(seats+' plaatsen')
        expect(sheet).to_contain_text('Divisie 3')
        badge=sheet.locator('.prHead .club-emblem')
        expect(badge).to_have_attribute('src','./logos/'+logo+'.webp')
        assert badge.evaluate('async e=>{await e.decode();return e.naturalWidth===128&&e.naturalHeight===128}')
        fit(p,sheet.locator('.prHead'),id+'-profiel',images)
        p.set_viewport_size(dict(width=390,height=844))
        link=sheet.locator('[data-act="clubpage:'+opponent+':identity"]')
        link.evaluate("e=>{for(let n=e.parentElement;n;n=n.parentElement)if(n.matches('details'))n.open=true}")
        expect(link).to_contain_text(derby)
        link.scroll_into_view_if_needed()
        if images:p.screenshot(path=images/(id+'-derby.png'))
        link.tap()
        expect(sheet.locator('[data-act="clubpage:'+id+':identity"]')).to_contain_text(derby)
        act(p,'close')
        act(p,'tab:Overzicht')
        save=export(p,tmp/(id+'.gz'),download_timeout=90000)
        assert save['club']==id and len(save['teams'])==272
        assert save['teams'][id]['name']==name and save['teams'][id]['division']==2
        assert not {'c66','c67','c133'}.intersection(save['teams'])
        assert p.reload().from_service_worker
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text(name,timeout=90000)
        print(name,stadium,derby,'offline hervat',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    opt=args.parse_args()
    if opt.images:opt.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in cases:check(browser,opt.archive,Path(temp),opt.images,case)
        finally:
            browser.close()
