"""Eén hulp en instellingenvenster met behoud van het actieve carrièredossier."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import load,tap

def test(browser,folder):
    with install(browser,ZIP,touch=True) as p:
        backup=folder/'spel.json'
        run(['node','--input-type=module','-e',"""
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const w=oudeBeginstand(23901);
w.news.push({msg:'Vriendschappelijke wedstrijd gespeeld',year:w.year,day:w.day});
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
        load(p,backup)
        before=export(p,folder/'voor.gz')
        p.set_viewport_size(dict(width=320,height=568))
        tap(p,'tab:Menu')
        field=p.locator('#route49')
        field.fill('spelregels')
        link=p.locator('#routes49 [data-act="manage49"]')
        expect(link).to_have_count(1,timeout=2000)
        link.tap()
        sheet=p.locator('#sheet')
        expect(sheet.locator('#manual49 summary')).to_contain_text('versie 3.0')
        assert not sheet.locator('#manual49').evaluate('e=>e.open')
        sheet.locator('#manual49 summary').tap()
        picker=sheet.locator('#helpTopic')
        words=[]
        for i in range(picker.locator('option').count()):
            picker.select_option(index=i)
            words.append(sheet.locator('#helpBody').inner_text())
            assert sheet.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        assert len(set(words))==len(words)>=8 and any('Spelen, kijken en simuleren' in t for t in picker.locator('option').all_text_contents()) and 'Opslaan en naar club' in ' '.join(words) and 'twee spelers wisselen' in ' '.join(words)
        sheet.locator('#controls49>summary').tap()
        tap(p,'motion')
        expect(sheet.locator('[data-act="motion"]')).to_contain_text('altijd')
        notice=sheet.locator('#backupNotice')
        notice.uncheck()
        badge=p.locator('.bar15 [data-mail-count]')
        expect(badge).to_be_visible()
        original=badge.inner_text()
        channel=sheet.locator('#inboxCount49')
        expect(channel).to_have_value('all')
        channel.select_option('actions')
        expect(badge).to_have_attribute('title','Actie nodig')
        assert int(badge.text_content() or 0)<int(original)
        tap(p,'close')
        expect(field).to_have_value('spelregels')
        tap(p,'go15:Competities:')
        tap(p,'country:Duitsland')
        tap(p,'tier15:2')
        state="""()=>[document.querySelector('.pages15').innerText, document.querySelector('.pages15').scrollTop,
            document.scrollingElement.scrollTop]"""
        beheer=p.locator('.mast [data-act="manage49"]')
        expect(beheer).to_have_text('Spelbeheer')
        expect(p.locator('.bar15 .crest')).to_be_visible()
        expect(p.locator('.bar15 .gear49,.bar15 button:has(.crest):not(.homeClub345[data-act^=clubpage])')).to_have_count(0)
        expect(beheer).to_have_accessible_name('Spelbeheer en uitleg')
        for w,h in [(320,568),(360,720),(375,812),(390,844),(412,915),(844,390),(1280,800)]:
            p.set_viewport_size(dict(width=w,height=h))
            for scale in [1,2]:
                p.evaluate("s=>document.documentElement.style.fontSize=16*s+'px'",scale)
                boxes=p.locator('.mast button').evaluate_all("""buttons=>buttons.map(b=>{
                    const r=b.getBoundingClientRect();return [r.left,r.right,r.top+r.height/2,r.width,r.height]
                })""")
                assert len(boxes)==3 and max(r[2] for r in boxes)-min(r[2] for r in boxes)<=1,(w,scale,boxes)
                assert all(0<=l<r<=w and min(width,height)>=44 for l,r,_,width,height in boxes),(w,scale,boxes)
                assert all(a[1]<=b[0] for a,b in zip(boxes,boxes[1:])),boxes
            p.evaluate("()=>document.documentElement.style.removeProperty('font-size')")
            assert p.locator('.mast').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert beheer.evaluate('e=>Math.min(e.offsetHeight,e.offsetWidth)>=44')
            assert p.locator('.bar15').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        p.set_viewport_size(dict(width=320,height=568))
        beheer.scroll_into_view_if_needed()
        initial=p.evaluate(state)
        assert 'Duitsland' in initial[0]
        beheer.tap()
        expect(notice).not_to_be_checked()
        expect(channel).to_have_value('actions')
        notice.check()
        sheet.locator('#controls49>summary').tap()
        expect(sheet.locator('[data-act="motion"]')).to_contain_text('altijd')
        tap(p,'motion')
        tap(p,'close')
        assert initial==p.evaluate(state)
        tap(p,'tab:Overzicht')
        assert before==export(p,folder/'erna.gz')
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap(timeout=30000)
        expect(badge).to_have_attribute('title','Actie nodig',timeout=20000)
        beheer.tap()
        expect(channel).to_have_value('actions')
        channel.select_option('all')
        expect(badge).to_have_text(original)
        tap(p,'close')
        print('Beheer uit zoekresultaat en vanuit Duitsland 2,',len(words),'onderwerpen, voorkeur, herinnering en terugkeer. Spel ongewijzigd.')

if __name__=='__main__':
    with sync_playwright() as pw,TemporaryDirectory() as d:
        b=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
        test(b,Path(d))
        b.close()
