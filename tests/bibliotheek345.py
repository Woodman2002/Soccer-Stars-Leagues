"""De eigen vijf bewerken via de echte offline Pages-ZIP, inclusief geannuleerde opslag."""
from gzip import decompress
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap


def trial(browser,folder):
    backup=folder/'elftal.json'
    source=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=source['w']
    club=w['teams']['c0']
    group=club['roster']
    ids=[p['id'] for p in group]
    points=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]]
    w['formationBook']['Flank']=points
    w['formationPlayers22']={'Flank':ids[:5]}
    backup.write_text(json.dumps(source))
    with install(browser,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=390,height=844))
        load(p,backup)
        p.set_default_timeout(12000)
        get=p.locator
        def enter():
            tap(p,'tab:Menu')
            tap(p,'go15:Tactiek:')
        enter()
        def choose(name):
            get('#choices22 [data-layout="'+name+'"]').tap()
        def manage(name):
            get('#choices22 [data-manage="'+name+'"]').tap()
        def shape():
            return get('#formation [data-slot]').evaluate_all('xs=>xs.map(e=>[e.style.left,e.style.top])')
        def team():
            return get('#starter22 .person345 span').evaluate_all('xs=>xs.map(e=>e.title)')
        def audit():
            size=p.viewport_size
            for width,height in [(320,568),(390,844),(412,915),(568,320),(1280,800)]:
                p.set_viewport_size(dict(width=width,height=height))
                p.wait_for_timeout(150)
                overflow=p.evaluate("""()=>[...document.querySelectorAll('html,.library345,.library345 dialog[open],.library345 button,.tpl345 span')]
                 .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.tagName,e.className,e.innerText.slice(0,35),e.clientWidth,e.scrollWidth])""")
                if overflow:
                    print(p.evaluate("""()=>[...document.querySelectorAll('body *')].filter(e=>e.clientWidth&&e.getBoundingClientRect().right>innerWidth&&!e.closest('.presets21,#choices22,.rail15')).map(e=>[e.id,e.className,e.getBoundingClientRect().right])""")[:25])
                assert not overflow,(width,overflow)
                tiny=get('.library345 :is(button,summary,label.bind17):visible').evaluate_all("""xs=>xs.filter(e=>Math.min(e.offsetWidth,e.offsetHeight)<44).map(e=>[e.innerText,e.offsetWidth,e.offsetHeight])""")
                assert not tiny,(width,tiny)
            p.set_viewport_size(size)
        choice=get('#current31')
        save=get('#save22')
        reset=get('#cancel22')
        mirror=get('#editTools17 [data-edit17=mirror]')
        undo=get('#editTools17 [data-edit17=undo]')
        dialog=get('dialog.libraryDialog345')
        name=get('#formname')
        confirm=get('#submit345')
        choose('Flank')
        before=shape()
        assert team()==[p['name'] for p in group[:5]]
        get('#display345').select_option('mass')
        mirror.tap()
        different=shape()
        assert different!=before
        get('#reserves22 .switch345').first.tap()
        lineup=team()
        assert lineup==[group[i]['name'] for i in [5,1,2,3,4]]
        reset.tap()
        assert shape()==before and team()==[p['name'] for p in group[:5]]
        expect(reset).to_be_disabled()
        undo.tap()
        assert shape()==different and team()==lineup
        get('#new17').tap()
        expect(name).to_be_focused()
        audit()
        name.fill('Annuleren')
        p.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()
        assert shape()==different and team()==lineup
        expect(reset).to_be_enabled()
        get('#new17').tap()
        name.fill('Terug')
        p.evaluate('history.back()')
        expect(dialog).not_to_be_visible()
        assert shape()==different and team()==lineup
        get('#new17').tap()
        name.fill('Breed')
        confirm.tap()
        expect(get('#libraryError345')).to_contain_text('gereserveerd')
        name.fill('fLAnK')
        confirm.tap()
        expect(get('#libraryError345')).to_contain_text('bestaat al')
        expect(dialog).to_be_visible()
        main='Flank met lange naam 1234567'
        assert len(main)==28
        name.fill(main)
        get('#start345').check()
        confirm.tap()
        expect(choice).to_have_text(main)
        expect(get('#apply22')).to_be_disabled()
        expect(get('#display345')).to_have_value('mass')
        assert shape()==different and team()==lineup
        audit()
        mirror.tap()
        expect(save).to_contain_text('Bijwerken')
        save.tap()
        expect(choice).to_have_text(main)
        expect(reset).to_be_disabled()
        expect(get('#display345')).to_have_value('mass')
        assert team()==lineup
        after_change=shape()
        assert after_change!=different
        mirror.tap()
        reset.tap()
        assert shape()==after_change and team()==lineup
        manage(main)
        audit()
        get('#favourite345').tap()
        expect(dialog).not_to_be_visible()
        manage(main)
        get('#duplicate22').tap()
        copy=name.input_value()
        assert len(copy)==28 and copy.endswith(' 2')
        confirm.tap()
        expect(choice).to_have_text(copy)
        expect(get('#apply22')).to_be_enabled()
        assert shape()==after_change and team()==lineup
        # The same five can be saved as positions only. Reusing these
        # positions must not unexpectedly reinstate the original starters.
        get('#new17').tap()
        name.fill('Zonder spelers')
        get('#remember345').uncheck()
        confirm.tap()
        expect(choice).to_have_text('Zonder spelers')
        get('#reserves22 .switch345').first.tap()
        revised=team()
        assert revised!=lineup
        get('#examples345 summary').tap()
        get('#presets345 [data-layout=Breed]').tap()
        assert revised==team()
        expect(reset).to_be_enabled()
        choose('Zonder spelers')
        assert team()==revised and shape()==after_change
        expect(reset).to_be_enabled()
        choose(main)
        expect(get('#confirm22')).to_contain_text('weggooien')
        get('#no22').tap()
        assert team()==revised
        reset.tap()
        assert team()==lineup and shape()==after_change
        choose(main)
        assert team()==lineup
        manage(copy)
        get('#delete22').tap()
        get('#no22').tap()
        expect(get('[data-manage="'+copy+'"]')).to_have_count(1)
        # Fail the final write after the career record, before the revision
        # check commits. The previous active shape must remain usable.
        p.evaluate("""()=>{
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(value,key){
            if(String(key).startsWith('meta/')){
              IDBObjectStore.prototype.put=put;
              throw Error('Gesimuleerde opslagfout');
            }
            return put.call(this,value,key);
          };
        }""")
        manage(main)
        get('#rename345').tap()
        name.fill('Mislukt')
        confirm.tap()
        expect(get('#rescueSave')).to_be_visible()
        tap(p,'close')
        expect(choice).to_have_text(main)
        expect(get('[data-manage="Mislukt"]')).to_have_count(0)
        expect(get('#apply22')).to_be_disabled()
        assert shape()==after_change and team()==lineup
        manage(main)
        get('#rename345').tap()
        name.fill('Thuis')
        confirm.tap()
        expect(choice).to_have_text('Thuis')
        manage(copy)
        get('#delete22').tap()
        get('#yes22').tap()
        expect(get('[data-manage="'+copy+'"]')).to_have_count(0)
        tap(p,'tab:Overzicht')
        after=export(p,folder/'klaar.gz')
        assert set(after['formationBook'])=={'Thuis','Flank','Zonder spelers'}
        assert after['stars17']==['Thuis']
        assert after['formationPlayers22']=={'Flank':ids[:5],'Thuis':[ids[i] for i in [5,1,2,3,4]]}
        assert after['formationBook']['Thuis']==after['formationBook']['Zonder spelers']
        assert all(abs(q[1]-r[1])<1e-10 and q[0]==r[0] for q,r in zip(after['formationBook']['Thuis'],points))
        team_save=after['teams']['c0']
        assert team_save['shapeName22']=='Thuis'
        assert team_save['formation']==after['formationBook']['Thuis']
        assert [x['id'] for x in team_save['roster'][:5]]==after['formationPlayers22']['Thuis']
        assert p.reload().from_service_worker
        get('.hero31 [data-act^="load:"]').first.tap()
        enter()
        expect(choice).to_have_text('Thuis')
        assert team()==lineup and shape()==after_change
        # Delete only the saved template. The selected five and the pitch
        # are still the club's starting lineup.
        manage('Thuis')
        get('#delete22').tap()
        get('#yes22').tap()
        expect(get('[data-manage="Thuis"]')).to_have_count(0)
        assert team()==lineup and shape()==after_change
        tap(p,'tab:Overzicht')
        deleted=export(p,folder/'zonder.gz')
        assert deleted['stars17']==[]
        assert 'Thuis' not in deleted['formationPlayers22']
        assert deleted['teams']['c0']['formation']==team_save['formation']
        assert deleted['teams']['c0']['roster']==team_save['roster']
        print('OK · vijf schermformaten, spelers en posities, herstellen, terug, nieuwe naam, start, bijwerken, favoriet, dupliceren, opslagfout, wissen en herladen.')


def unavailable(browser,folder,bound):
    source=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=source['w']
    club=w['teams']['c0']
    group=club['roster']
    ids=[pl['id'] for pl in group]
    group[1]['injuredUntil']=w['day']+4
    points=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]]
    club['shapeName22']='Vast'
    club['formation']=w['formationBook']['Vast']=points
    w['formationPlayers22']={'Vast':ids[:5]} if bound else {}
    backup=folder/'afwezig.json'
    backup.write_text(json.dumps(source))
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        p.emulate_media(reduced_motion='reduce')
        get=p.locator
        def enter():
            tap(p,'tab:Menu')
            tap(p,'go15:Tactiek:')
            expect(get('#current31')).to_have_text('Vast')
        def team():
            return get('#starter22 .person345 span').evaluate_all('xs=>xs.map(e=>e.title)')
        def check_saved():
            expect(get('#current31')).to_have_text('Vast')
            expect(get('#cancel22')).to_be_disabled()
            tap(p,'tab:Overzicht')
            return export(p,folder/'opgeslagen.gz')
        enter()
        shown=[group[i]['name'] for i in [0,5,2,3,4]]
        assert team()==shown
        # The temporary reserve is shown in slot two. Editing positions
        # alone cannot sign him up as the permanent replacement.
        mirror=get('#editTools17 [data-edit17=mirror]')
        save=get('#save22')
        mirror.tap()
        save.tap()
        after=check_saved()
        t=after['teams']['c0']
        assert [pl['id'] for pl in t['roster']]==ids,'Tijdelijke invaller werd een vaste basisspeler'
        assert t['formation']==after['formationBook']['Vast']!=points
        assert t['shapeName22']=='Vast'
        assert after['formationPlayers22']==w['formationPlayers22']
        enter()
        assert team()==shown
        if bound:
            get('#settings345 summary').tap()
            get('#bind17').uncheck()
            save.tap()
            unbound=check_saved()
            assert 'Vast' not in unbound['formationPlayers22']
            assert [pl['id'] for pl in unbound['teams']['c0']['roster']]==ids
            enter()
        # A deliberate new five is a different operation. The first
        # cancellation leaves the editor open with its changes intact.
        get('#starter22 .switch345').nth(1).tap()
        get('#reserves22 .switch345').first.tap()
        replacement=[group[i]['name'] for i in [0,6,2,3,4]]
        assert team()==replacement
        save.tap()
        expect(get('#confirm22')).to_be_visible()
        get('#no22').tap()
        assert team()==replacement
        save.tap()
        get('#yes22').tap()
        final=check_saved()
        assert [pl['id'] for pl in final['teams']['c0']['roster'][:5]]==[ids[i] for i in [0,6,2,3,4]]
        assert 'Vast' not in final['formationPlayers22']
        print('Tijdelijke invaller en bewuste basiswijziging gecontroleerd, spelers gekoppeld bij start',bound,flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,Path(temp))
            for bound in [False,True]:unavailable(browser,Path(temp),bound)
        finally:browser.close()
