"""Tik vanuit een verse offline carrière door naar brongegevens en weer terug."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from facilities import install,ZIP,tap,seed_next_draw
from coach_upgrade import export
from mobile import act
from schermen import CLIP

def euros(n):
    amount=round(abs(n)*1000)
    return ('−' if n<0 else '')+'€ '+f'{amount:,}'.replace(',','.')

def session(p,folder,shots):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=384,height=832))
    main=p.locator('#app')
    sheet=p.locator('#sheet')
    def picture(name):
        p.evaluate('document.fonts.ready')
        expect(p.locator('#toast')).not_to_be_visible(timeout=12000)
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        assert not errors,errors
        width=p.viewport_size['width']
        assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,(name,width)
        clipped=p.evaluate(CLIP)
        assert not clipped,(name,width,clipped[:3])
        if shots:
            p.screenshot(path=shots/f'{name}-{width}.png',animations='disabled')
        print(name,width,flush=True)
    act(p,'setup:career')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').nth(2).tap()
    act(p,'pickteam:c19')
    seed_next_draw(p,23903)
    act(p,'newcareer')
    act(p,'ct34:sign:c19')
    expect(main.locator('.bar15')).to_contain_text('Volendam',timeout=45000)
    if main.locator('[data-act=guideSkip]').count():tap(p,'guideSkip')
    before=export(p,folder/'voor.gz')
    own=before['club']
    team=before['teams'][own]
    for width,height in [(320,568),(384,832),(412,915),(440,956)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('scrollTo(0,0)')
        picture('Overzicht')
        # Also detect a split inside a word. scrollWidth alone misses a
        # last letter that fits on a new line beneath the rest of the name.
        defects=main.evaluate("""root=>{
            const panel=root.querySelector('.upcoming21 .fixture-pair');
            const bad=[];
            const labels=[...panel.querySelectorAll('b'),root.querySelector('.league346 .my22 .tableclub span')];
            for(const title of labels){
                const text=title.firstChild,range=document.createRange();
                for(const word of text.data.matchAll(/\\S+/g)){
                    range.setStart(text,word.index);
                    range.setEnd(text,word.index+word[0].length);
                    if(range.getClientRects().length!==1)bad.push(word[0]);
                }
            }
            const tag=panel.querySelector('.ground21').getBoundingClientRect();
            for(const disk of panel.querySelectorAll('.ticket-crest')){
                const r=disk.getBoundingClientRect();
                if(r.right>tag.left&&r.left<tag.right&&r.bottom>tag.top&&r.top<tag.bottom)bad.push('Logo onder locatie');
            }
            return bad;
        }""")
        assert not defects,(width,defects)

        expect(main.locator('.stat31').nth(2)).to_contain_text(euros(team['cash']))
        tap(p,'tab:Menu')
        expect(main.locator('.tile15')).to_have_count(16)
        picture('Menu')
        assert all(main.locator('.tile15 .art346').evaluate_all("aa=>aa.map(e=>getComputedStyle(e).backgroundImage.includes('menu346.webp'))"))
        tap(p,'tab:Overzicht')
    p.set_viewport_size(dict(width=412,height=915))
    league=main.locator('.league346')
    ids=league.locator('tbody .tableclub').evaluate_all("rows=>rows.map(b=>b.dataset.act.split(':')[1])")
    assert len(set(ids))==len(ids) and own in ids
    assert not league.locator('.zones49').count()
    expect(league).to_contain_text('Voorlopige volgorde')
    league.locator('.section346').tap()
    expect(main).to_have_attribute('data-hub','Competities')
    full=main.locator('.stand22 tbody .tableclub')
    expect(full.first).to_be_visible()
    all_ids=full.evaluate_all("rows=>rows.map(b=>b.dataset.act.split(':')[1])")
    assert ids[:3]==all_ids[:3] and set(ids)<=set(all_ids)
    assert all(before['teams'][c]['country']==team['country'] and before['teams'][c]['division']==team['division'] for c in all_ids)
    # A previous visit to a different league must not change the home table link.
    abroad=main.locator('.flags15 [aria-pressed=false]').first
    foreign=abroad.get_attribute('data-act').split(':',1)[1]
    abroad.tap()
    tap(p,'tier15:0')
    visited=full.evaluate_all("rows=>rows.map(b=>b.dataset.act.split(':')[1])")
    assert visited and not set(visited).intersection(ids)
    assert all(before['teams'][c]['country']==foreign and before['teams'][c]['division']==0 for c in visited)
    tap(p,'tab:Overzicht')
    league.locator('.section346').tap()
    expect(full.first).to_be_visible()
    assert full.evaluate_all("rows=>rows.map(b=>b.dataset.act.split(':')[1])")==all_ids
    print('Van',foreign,'divisie 1 via eigen overzicht terug naar',team['country'],team['division']+1,flush=True)
    target=next(c for c in ids if c!=own)
    tap(p,'clubview:'+target)
    expect(sheet.locator('.dossier345')).to_have_attribute('data-club',target)
    sheet.locator('.prTabs [data-key=squad]').tap()
    expect(sheet.locator('.dossier345')).to_have_attribute('data-tab','squad')
    pick=sheet.locator('.line345[data-person345]').first
    ident=pick.get_attribute('data-person345')
    player=next(x for x in before['teams'][target]['roster'] if x['id']==ident)
    pick.tap()
    expect(sheet.locator('.passport344')).to_contain_text(player['name'])
    picture('Speler')
    p.keyboard.press('Escape')
    expect(sheet.locator('.dossier345')).to_have_attribute('data-tab','squad')
    tap(p,'close')
    tap(p,'back15')
    expect(main).to_have_attribute('data-hub','Overzicht')
    news=main.locator('.headline346').first
    title=news.locator('b').inner_text()
    news.tap()
    expect(sheet.locator('.story346')).to_contain_text(title)
    sheet.locator('.story346 .club346').first.tap()
    expect(sheet.locator('.dossier345')).to_be_visible()
    p.keyboard.press('Escape')
    expect(sheet.locator('.story346')).to_contain_text(title)
    tap(p,'close')
    expect(sheet).not_to_be_visible()
    for pos,screen in [(0,'Bestuur'),(1,'Bestuur'),(2,'Geld'),(3,'Geld')]:
        main.locator('.core346 .stat31').nth(pos).tap()
        expect(main).to_have_attribute('data-hub',screen)
        if pos==0:picture('Clubbeheer')
        if pos==3:expect(main.locator('.dossier11')).to_be_visible()
        tap(p,'back15')
    main.locator('.core346 .stat31').nth(2).tap()
    picture('Financien')
    expect(main.locator('.treasury49 h2')).to_have_text(euros(team['cash']))
    main.locator('.balances346').tap()
    expect(main.locator('.explain49')).to_have_js_property('open',True)
    main.locator('.payment49').tap()
    expect(main.locator('.liquidity44')).to_be_visible()
    main.locator('.financeLinks346 [data-act="go15:Geld:Boekhouding"]').tap()
    expect(main.locator('.balance346')).to_contain_text('Eigen vermogen')
    tap(p,'back15')
    expect(main.locator('.liquidity44')).to_be_visible()
    tap(p,'back15')
    main.locator('.cashDoor346').tap()
    expect(main.locator('.balance346')).to_be_visible()
    tap(p,'tab:Overzicht')
    after=export(p,folder/'gelezen.gz')
    for key in ['day','year','club','offers','invitation','moves','news']:
        assert before.get(key)==after.get(key),key
    for key in ['cash','flows','roster']:
        assert team.get(key)==after['teams'][own].get(key),key
    print('Door alle profielen terug zonder tijd, contracten, post of kas te wijzigen.',flush=True)
    main.locator('[data-act=nextday]').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    expect(main.locator('.bar15')).to_contain_text('6 jul',timeout=60000)
    booked=export(p,folder/'betaald.gz')
    current=booked['teams'][own]
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    expect(main.locator('.treasury49 h2')).to_have_text(euros(current['cash']))
    expect(main.locator('.cashbook346')).to_contain_text(euros(current['cash']-current['opening']))
    summary=main.locator('.trend346 summary')
    summary.tap()
    expect(main.locator('.trend346 .money346')).to_contain_text(euros(current['cash']))
    expect(main.locator('.trend346 .money346')).to_contain_text(euros(current['opening']))
    main.locator('.volume346').tap()
    line=main.locator('.entry346').filter(has_text='Bondslicentie')
    expect(line).to_contain_text(euros(current['flows']['licence9']))
    line.tap()
    expect(sheet.locator('.balance346')).to_contain_text('Bondslicentie')
    expect(sheet.locator('.balance346')).to_contain_text(euros(current['flows']['licence9']))
    picture('Boeking')
    tap(p,'go15:Geld:Toezicht')
    expect(main.locator('.dossier11')).to_be_visible()
    tap(p,'back15')
    expect(line).to_be_visible()
    assert not errors,errors
    print('Boeking na één dag sluit aan op de carrière, uitgave, kasmutatie en meetpunten.',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:session(page,Path(temp),opt.shots)
        finally:browser.close()
