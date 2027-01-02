"""Eén afmelding tussen eenmalige keuze en aftrap, met eigen varianten en vaste basis."""
from gzip import decompress
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap

def trial(browser,folder):
    backup=folder/'wedstrijd.json'
    source=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=source['w']
    f=min((x for x in w['fixtures'] if x['type']=='league' and w['club'] in [x['h'],x['a']]),key=lambda x:x['day'])
    w['day']=w['prepared']=f['day']
    team=w['teams']['c0']
    group=team['roster']
    ids=[x['id'] for x in group]
    group[1]['injuredUntil']=w['day']+4
    form=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]]
    f['start17']=dict(club='c0',ids=ids[:5],points=form,name='Mijn flank')
    team['lineups']={'1':dict(players=[ids[x] for x in [2,0,4,3,5]],formation=form,name='Mijn flank')}
    backup.write_text(json.dumps(source))
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(12000)
        get=p.locator
        tap(p,'cplay')
        expect(get('#late49')).to_contain_text(group[1]['name'])
        expect(get('#late49')).to_contain_text('geblesseerd')
        expect(get('#sheet [data-act="cplay"]')).to_be_disabled()
        expect(get('#sheet [data-act="csim"]')).to_be_disabled()
        assert get('.match-selection').evaluate('e=>e.open')
        get('select[data-slot="1"]').select_option(ids[6])
        tap(p,'readyfive')
        expect(get('#late49')).to_have_count(0)
        expect(get('select[data-slot="1"]')).to_have_value(ids[6])
        expect(get('#sheet [data-act="cplay"]')).to_be_enabled()
        tap(p,'readygroup')
        expect(get('select[data-slot="1"]')).to_have_value(ids[0])
        tap(p,'tactics:prep')
        get('#diff49 summary').tap()
        expect(get('#diff49')).to_contain_text(group[2]['name'])
        get('#save22').tap()
        expect(get('#formname')).to_be_focused()
        get('#formname').fill('Flank origineel')
        get('#submit345').tap()
        expect(get('#current31')).to_contain_text('Flank origineel')
        get('#editTools17 [data-edit17=mirror]').tap()
        expect(get('#diff49')).to_contain_text('verplaatst')
        get('#new17').tap()
        get('#formname').fill('Niet bewaren')
        p.keyboard.press('Escape')
        expect(get('.libraryDialog345')).not_to_be_visible()
        expect(get('#sheet')).to_be_visible()
        get('#sheet > header .close').tap()
        expect(get('#confirm22')).to_contain_text('weggooien')
        get('#no22').tap()
        expect(get('#diff49')).to_contain_text('verplaatst')
        get('#new17').tap()
        get('#formname').fill('Flank kopie')
        get('#submit345').tap()
        expect(get('#current31')).to_contain_text('Flank kopie')
        get('#sheet > header .close').tap()
        expect(get('.fixture17')).to_contain_text('Mijn flank')
        tap(p,'tactics:prep')
        def choose(name):
            get('#choices22 [data-layout="'+name+'"]').first.tap()
        choose('Flank kopie')
        get('[data-manage="Flank kopie"]').tap()
        get('#rename345').tap()
        get('#formname').fill('Flank rechts')
        get('#submit345').tap()
        expect(get('#current31')).to_contain_text('Flank rechts')
        get('#once17').tap()
        expect(get('.fixture17')).to_contain_text('Flank rechts')
        tap(p,'close')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'klaar.gz')
        assert after['formationBook']['Flank origineel']==form
        mirror=after['formationBook']['Flank rechts']
        assert all(abs(q[1]+r[1]-1)<1e-10 and q[0]==r[0] for q,r in zip(mirror,form))
        assert 'Flank kopie' not in after['formationBook']
        assert 'Niet bewaren' not in after['formationBook']
        for k in ('Flank origineel','Flank rechts'):
            assert after['formationPlayers22'][k]==team['lineups']['1']['players']
        new=after['teams']['c0']
        assert new.get('formation')==team.get('formation')
        assert [x['id'] for x in new['roster']]==ids
        assert new['lineups']==team['lineups']
        plan=next(x for x in after['fixtures'] if x['id']==f['id'])['start17']
        assert plan==dict(name='Flank rechts',points=mirror,ids=team['lineups']['1']['players'],club='c0')
        assert p.reload().from_service_worker
        get('.hero31 [data-act^="load:"]').first.tap()
        tap(p,'tab:Menu')
        tap(p,'go15:Tactiek:')
        choose('Flank origineel')
        get('[data-manage="Flank origineel"]').tap()
        get('#delete22').tap()
        get('#yes22').tap()
        expect(get('#choices22 [data-layout="Flank origineel"]')).to_have_count(0)
        choose('Flank rechts')
        expect(get('#current31')).to_contain_text('Flank rechts')
        print('Eén duel gecontroleerd na afmelding, rotatie, kopie, spiegeling, hernoemen, sluiten, herladen en verwijderen.')

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp))
        finally:browser.close()
