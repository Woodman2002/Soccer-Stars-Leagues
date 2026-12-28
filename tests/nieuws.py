"""Offline nieuws, publieke belangstelling, clubprofielen en de prestigesprong."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def check(p,root):
    bad=p.evaluate("""root=>{
      const nodes=[...document.querySelectorAll(root)].flatMap(n=>[n,...n.querySelectorAll('*')]);
      return [document.documentElement,...nodes].filter(n=>n.getClientRects().length&&n.clientWidth&&(
        n.scrollWidth>n.clientWidth+1||
        n.matches('input,button,summary,select')&&n.getBoundingClientRect().height<44||
        [...n.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())&&parseFloat(getComputedStyle(n).fontSize)<12
      )).map(n=>[n.nodeName,n.id,n.className,n.innerText?.slice(0,40),n.clientWidth,n.scrollWidth,n.clientHeight,getComputedStyle(n).fontSize]);
    }""",root)
    assert not bad,(root,bad[:6])

def phone(browser,archive,folder,save,width,height):
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(17000)
        p.set_viewport_size(dict(width=width,height=height))
        def shot(name):
            p.screenshot(path=DIST/(name+'-'+str(width)+'.png'),animations='disabled')
        def tab(s):
            p.locator('[data-front="'+s+'"]').tap()
        def news():
            tap(p,'tab:Menu')
            tap(p,'go15:Wereld:')
            expect(p.locator('#worldNews')).to_be_visible()
        with p.expect_file_chooser() as picker:
            tap(p,'import')
        picker.value.set_files(save)
        load=p.locator('.hero31 [data-act^="load:"]').first
        load.tap()
        # Reading the first page must not initialize a recovery day for
        # the user's club. Compare the entire save before navigation as well.
        original=export(p,folder/'start.gz')
        assert original['day']==0 and 'lastDay' not in original['teams']['c0']
        tap(p,'tab:Menu')
        tap(p,'tab:Overzicht')
        before=export(p,folder/'voor.gz')
        assert original==before,[k for k in original if original[k]!=before.get(k)]
        news()
        newsrows=p.locator('.newsList .newsItem')
        expect(newsrows.first).to_contain_text('PSV')
        expect(newsrows.first).to_contain_text('Gepland')
        check(p,'#worldNews')
        expect(p.locator('#toast')).to_be_hidden()
        p.locator('#worldNews').scroll_into_view_if_needed()
        shot('mijn-nieuws')
        newsrows.first.tap()
        expect(p.locator('#sheet')).to_contain_text('Komend programma')
        tap(p,'close')
        tab('Divisie')
        check(p,'#worldNews')
        p.select_option('[data-news=country]','Nederland')
        p.select_option('[data-news=tier]','4')
        assert newsrows.count()>0
        tab('Land')
        p.select_option('[data-news=country]','België')
        expect(p.locator('.newsList')).not_to_contain_text('PSV')
        p.select_option('[data-news=topic]','Transfers')
        expect(p.locator('.newsList')).to_contain_text('Geen berichten')
        p.select_option('[data-news=topic]','')
        tab('Wereld')
        assert newsrows.count()==12
        first=newsrows.first.text_content()
        tab('next')
        assert first!=newsrows.first.text_content()
        tab('back')
        assert first==newsrows.first.text_content()
        tab('Gevolgd')
        expect(p.locator('.newsList')).to_contain_text('Volg club in Nieuws')
        tab('Mijn club')
        tab('claims')
        expect(p.locator('.newsVerdict')).to_have_text('Onbevestigd')
        name=before['teams']['c0']['roster'][1]['name']
        expect(p.locator('.newsList')).to_contain_text(name)
        expect(p.locator('.newsList')).to_contain_text(before['teams']['c1']['name'])
        p.locator('.newsSource summary').tap()
        expect(p.locator('.newsSource')).to_contain_text('Nog geen uitslag')
        check(p,'#worldNews')
        p.locator('.newsVerdict').scroll_into_view_if_needed()
        shot('gerucht')
        tap(p,'go15:Wereld:Clubprestige')
        rows=p.locator('.prRow:visible')
        expect(rows).to_have_count(272)
        check(p,'.pr36')
        p.locator('#prRows').scroll_into_view_if_needed()
        shot('clubprestige')
        p.select_option('#prCountry','Nederland')
        expect(rows).to_have_count(34)
        p.select_option('#prTier','4')
        expect(rows).to_have_count(2)
        p.select_option('#prTier','')
        p.fill('#prFind','Kerkrade')
        expect(rows).to_have_count(1)
        rows.first.tap()
        expect(p.locator('#sheet')).to_contain_text('Roda JC')
        expect(p.locator('.prFans')).to_contain_text(str(round(before['teams']['c23']['support20']))+'/100')
        p.locator('.prCoaches summary').tap()
        expect(p.locator('.prCoaches')).to_contain_text(before['teams']['c23']['boss20']['name'])
        expect(p.locator('.prCoaches')).to_contain_text('nu')
        tap(p,'followClub:c23')
        expect(p.locator('.newsFollow')).to_have_attribute('aria-pressed','true')
        check(p,'.prBody,.prTabs,.prHead,.newsFollow')
        shot('clubtrainer')
        tap(p,'clubpage:c23:staff')
        expect(p.locator('#sheet')).to_contain_text('Trainersprofiel')
        tap(p,'close')
        p.locator('#prMine').tap()
        expect(rows).to_have_count(272)
        expect(p.locator('.prSelf')).to_be_in_viewport()
        expect(p.locator('.prSelf')).to_contain_text('PSV')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        assert before==after,[k for k in before if before[k]!=after.get(k)]
        p.locator('header.mast [data-act=home]').tap()
        assert p.reload().from_service_worker
        load.tap();news();tab('claims')
        expect(p.locator('.newsVerdict')).to_have_text('Onbevestigd')
        expect(p.locator('.newsList')).to_contain_text(name)
        tab('stories');tab('Gevolgd')
        expect(newsrows.first).to_contain_text('Roda JC')
        tap(p,'clubview:c23');tap(p,'followClub:c23');tap(p,'close')
        expect(p.locator('.newsList')).to_contain_text('Volg club in Nieuws')
        print(width,height,'offline · 5 nieuwsfilters, onderwerp, bron, volgen en hervatten, 272 → 34 → 2, Kerkrade en eigen plek, exports identiek')

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            folder=Path(temp)
            save=folder/'belangstelling.json'
            run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_prices:P}=await engine();
const w=C.createWorld('c0',24802009);
P.follow28(w,w.teams.c1,w.teams.c0.roster[1],{insight:1,pressure:0},4,'aim');
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(save)],check=True)
            for width,height in [(320,568),(390,844)]:
                phone(browser,ZIP,folder,save,width,height)
        finally:
            browser.close()
