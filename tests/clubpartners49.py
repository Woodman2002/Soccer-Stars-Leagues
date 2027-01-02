"""Gebruik een oude carrière en echte knoppen in de uitgepakte offline ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from os import environ
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,ZIP
from coach_upgrade import export
import gzip
import json

def picture(p,name):
    if out:=environ.get('SSL_BEELDEN'):
        expect(p.locator('#toast')).to_be_hidden(timeout=12000)
        p.screenshot(path=str(Path(out)/(name+'.png')))
    for w,h in [(320,568),(390,770),(812,374),(360,700)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert not p.locator('html,#sheet[open],.pairCard49,.pairPanel49,.pairClub49,.pairChoices49>button').evaluate_all(
            'els=>els.some(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1)'),(w,name)

def check(browser,folder,invitation):
    with install(browser,ZIP,touch=True) as p:
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_viewport_size(dict(width=360,height=700))
        p.emulate_media(reduced_motion='reduce')
        raw=gzip.decompress((Path(__file__).with_name('beginstanden')/'23901.json.gz').read_bytes())
        data=json.loads(raw)
        w=data['w']
        cash={k:v['cash'] for k,v in w['teams'].items()}
        key='c0/c3'
        if invitation:
            w['partners49']=dict(pairs={key:dict(invite=dict(from_='c3',user=False,year=1,day=0,expires=7))})
            q=w['partners49']['pairs'][key]['invite']
            q['from']=q.pop('from_')
        load(p,dict(name='clubs.json',mimeType='application/json',buffer=json.dumps(data).encode()))
        p.set_default_timeout(15000)
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Clubrelaties')
        if not invitation:
            p.fill('#pairQuery49','malaga')
            expect(p.locator('#pairResult49')).to_contain_text('Málaga')
            p.fill('#pairQuery49','AZ')
            picture(p,'partnerZoek')
        tap(p,'clubpair49:c3')
        panel=p.locator('#sheet .pairCard49')
        expect(panel).to_contain_text('PSV en AZ')
        if invitation:
            expect(panel).to_contain_text('Voorstel ontvangen')
            picture(p,'partnerUitnodiging')
            tap(p,'pairact49:c3:accept')
            expect(panel).to_contain_text('Samenwerking t/m seizoen 2')
            picture(p,'partnerSamen')
            tip=panel.locator('.pairIdea49')
            player=tip.locator('b').text_content().split(' · ')[0]
            assert tip.locator('button').get_attribute('data-act').startswith('bid:c3:')
            tip.locator('button').tap()
            expect(p.locator('#sheet')).to_contain_text(player)
            tap(p,'close')
            tap(p,'clubpair49:c3')
        else:
            tap(p,'pairact49:c3:propose')
            expect(panel).to_contain_text('Voorstel verstuurd')
            picture(p,'partnerWacht')
        tap(p,'close')
        tap(p,'tab:Overzicht')
        first=export(p,folder/'keuze.json')
        assert cash=={k:v['cash'] for k,v in first['teams'].items()}
        pair=first['partners49']['pairs'][key]
        if invitation: assert pair['until']==2 and 'invite' not in pair
        else: assert pair['invite']['from']=='c0' and pair['invite']['expires']==7
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Clubrelaties')
        tap(p,'clubpair49:c3')
        act='pairact49:c3:'+('end' if invitation else 'withdraw')
        tap(p,act)
        tap(p,'clubpair49:c3')
        expect(panel).to_contain_text('Samenwerking t/m' if invitation else 'Voorstel verstuurd')
        tap(p,act)
        tap(p,act)
        expect(panel).to_contain_text('Geen samenwerking')
        expect(panel.locator('[data-act$=":propose"]')).to_have_count(0)
        tap(p,'clubview:c3')
        profile=p.locator('#sheet[open] .dossier345[data-club="c3"][data-tab="identity"]')
        expect(profile).to_be_visible()
        tap(p,'clubpair49:c3')
        expect(panel).to_contain_text('Geen samenwerking')
        # Het kruis in de onderliggende relatie keert terug naar het clubprofiel.
        expect(p.locator('#sheet .sheetbody > .return345')).to_contain_text('Club · AZ')
        tap(p,'close')
        expect(profile.locator('[data-act="clubpair49:c3"]')).to_be_focused()
        p.locator('#sheet .backClub345').tap()
        expect(panel).to_contain_text('PSV en AZ')
        expect(panel).to_contain_text('Geen samenwerking')
        tap(p,'close')
        expect(p.locator('#sheet')).to_be_hidden()
        tap(p,'tab:Overzicht')
        last=export(p,folder/'laatste.json')
        assert cash=={k:v['cash'] for k,v in last['teams'].items()}
        assert 'closed' in last['partners49']['pairs'][key]
        assert not errors,errors
        print('Akkoord en beëindiging' if invitation else 'Oude carrière, zoeken, voorstel en intrekking','· herladen, clubprofiel en clubkassen gecontroleerd')

if __name__=='__main__':
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for invitation in [False,True]:
            check(browser,Path(temp),invitation)
        browser.close()
