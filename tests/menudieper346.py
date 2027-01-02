"""Alle menutegels, zoekresultaten en onderlinge links met gecombineerde voorkeuren."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from bediening346 import HIT_TEST
from coach_upgrade import ZIP, install
from facilities import tap
from spelbeheer346 import examples, imported, manage, save, badges, device
from terugroute49 import finish, android, position, restored


LANDING = {
    'Selectie':'Spelers', 'Tactiek':'Opstelling', 'Kalender':'Agenda', 'Inbox':'Post',
    'Transfers':'Markt', 'Scout':'Zoeken', 'Bestuur':'Bestuur', 'Geld':'Overzicht',
    'Competities':'Competitie', 'Europa':'Poule & KO', 'Interlands':'Toernooien',
    'Wereld':'Nieuws', 'Trainer':'Profiel', 'Eigendom':'Mijn club',
    'Statistieken':'Team', 'Historie':'Seizoenen',
}


def configure(p):
    sheet=manage(p)
    sheet.locator('#careerlength').select_option('25')
    sheet.locator('#exact').select_option('exact')
    sheet.locator('#inboxCount49').select_option('actions')
    sheet.locator('#backupNotice').uncheck()
    sheet.locator('#controls49 > summary').tap()
    for key in ('effects','terrace','motion','sensitivity','sound'):
        tap(p,key)
    current=device(p)
    tap(p,'setworld')
    expect(sheet).not_to_be_visible()
    tap(p,'tab:Transfers')
    tap(p,'marketStats')
    expect(p.locator('.viewMarket')).to_have_attribute('aria-pressed','true')
    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    tap(p,'country:Duitsland')
    tap(p,'tier15:2')
    tap(p,'pin49:league:GER%2F2')
    team=p.locator('.pages15 [data-act^="clubview:"]').first
    ident=team.get_attribute('data-act').split(':')[1]
    team.tap()
    tap(p,'followClub:'+ident)
    tap(p,'close')
    tap(p,'tab:Menu')
    tap(p,'go15:Wereld:')
    tap(p,'go15:Wereld:Spelers')
    lead=p.locator('.pages15 [data-act^="story20:"]').first
    who=lead.get_attribute('data-act').split(':')[1]
    lead.tap()
    tap(p,'pin49:player:'+who)
    tap(p,'close')
    tap(p,'tab:Menu')
    p.locator('#pins49 > summary').tap()
    expect(p.locator('.pin49')).to_have_count(3)
    assert current['sound']=='Geluid uit' and current['effects']=='Effecten uit'
    assert current['terrace']=='Publiek uit' and current['sensitivity'].endswith('hoog')
    assert current['motion'].endswith('altijd')
    return current, ident, who


def pinned(p, club, player):
    pins=p.locator('#pins49[open]')
    expect(pins.locator('.pin49')).to_have_count(3)
    for act in ('clubview:'+club,'story20:'+player,'openLeague49:GER%2F2'):
        expect(pins.locator('[data-act="'+act+'"]')).to_be_visible()


def preferences(p, current):
    sheet=manage(p)
    expect(sheet.locator('#careerlength')).to_have_value('25')
    expect(sheet.locator('#exact')).to_have_value('exact')
    expect(sheet.locator('#inboxCount49')).to_have_value('actions')
    expect(sheet.locator('#backupNotice')).not_to_be_checked()
    sheet.locator('#controls49 > summary').tap()
    assert device(p)==current


def destination(p, key):
    _,hub,route,*_=key.split(':')
    # De volglijst van de scouting en de transfermarkt delen één bestemming.
    if (hub,route)==('Scout','Shortlist'):
        hub='Transfers'
    route=route or LANDING.get(hub,'')
    expect(p.locator('#app')).to_have_attribute('data-hub',hub)
    expect(p.locator('.pages15')).to_have_attribute('data-page',route)
    team='Magdeburg' if hub=='Eigendom' else 'PSV'
    expect(p.locator('.bar15 .clubTitle49 b')).to_have_text(team)
    badges(p,2,True)
    if (hub,route)==('Transfers','Markt'):
        expect(p.locator('.viewMarket')).to_have_attribute('aria-pressed','true')
        expect(p.locator('.full346 .abilities16').first).to_be_visible()


def inspect(p):
    # Meet ook de verborgen bediening. Open hiervoor de details zonder
    # gevaarlijke knoppen te activeren en herstel de oorspronkelijke staat.
    opened=p.locator('.pages15').evaluate_handle("""root=>{
        const opened=[];
        for (const e of root.querySelectorAll('details:not([open])')) {
            if(e.offsetWidth && !e.closest('details:not([open]) > :not(summary)')) {
                e.open=true;opened.push(e);
            }
        }
        return opened
    }""")
    try:
        controls=p.evaluate(HIT_TEST)
        blocked=[b for b in controls if b.get('obstructed')]
        assert not blocked,blocked
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        return opened.evaluate('a=>a.length'),len(controls)
    finally:
        opened.evaluate('a=>a.forEach(e=>e.open=false)')
        opened.dispose()


def keep_search(p,club,player):
    # De instellingen worden ook via de zoekresultaten geopend. Bewaren
    # mag de gebruiker niet terugzetten in een leeg en ingeklapt menu.
    query=p.locator('#route49')
    result=p.locator('#routes49 [data-act="manage49"]')
    query.fill('backup')
    for length in ('6','25'):
        y=position(p,result)
        result.tap()
        sheet=p.locator('#sheet[open]')
        expect(sheet.locator('#careerlength')).to_have_value('25' if length=='6' else '6')
        sheet.locator('#careerlength').select_option(length)
        tap(p,'setworld')
        finish(p)
        expect(sheet).not_to_be_visible()
        expect(query).to_have_value('backup')
        pinned(p,club,player)
        restored(p,y)
    query.fill('')


def scenario(p):
    # De invulkeuzes blijven ook bewaard wanneer je even naar een ander
    # onderdeel van de planning kijkt en dan het scherm verlaat.
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Planning')
    what=p.locator('[aria-controls="planning-1"]')
    future=p.locator('[aria-controls="planning-3"]')
    what.tap()
    p.select_option('#plType','loan')
    p.select_option('#plShare','0.5')
    p.select_option('#plMove','euro')
    addition=p.select_option('#plAdd',index=1)[0]
    p.locator('#plTest > details > summary').tap()
    option=p.locator('#plTest [data-pl-id]:enabled').first
    ident=option.get_attribute('data-pl-id')
    option.tap()
    expect(p.locator('#plCount')).to_have_text('1')
    for via in ('kalender','contracten','actief','verborgen'):
        if via!='actief':
            future.tap()
        if via in ('kalender','contracten'):
            if via=='kalender':
                tap(p,'tab:Kalender')
                expect(p.locator('#app')).to_have_attribute('data-hub','Kalender')
            else:
                p.locator('.plView .actions [data-act="go15:Selectie:Contracten"]').first.tap()
                expect(p.locator('.pages15')).to_have_attribute('data-page','Contracten')
            android(p)
        else:
            sheet=manage(p)
            sheet.locator('#careerlength').select_option('6' if via=='actief' else '25')
            tap(p,'setworld')
            finish(p)
        if via!='actief':
            expect(future).to_have_attribute('aria-pressed','true')
            what.tap()
        expect(what).to_have_attribute('aria-pressed','true')
        expect(p.locator('#plType')).to_have_value('loan')
        expect(p.locator('#plShare')).to_have_value('0.5')
        expect(p.locator('#plMove')).to_have_value('euro')
        expect(p.locator('#plAdd')).to_have_value(addition)
        expect(p.locator('#plCount')).to_have_text('1')
        expect(p.locator('#plTest > details[open] [data-pl-id="'+ident+'"]')).to_be_checked()
    tap(p,'tab:Menu')
    print('Planning · verhuurconcept, loon, versterking en sportief vooruitzicht behouden',flush=True)


def walk(p,club,player):
    locate=p.locator
    search=locate('#route49')
    hubs=locate('.hub15 .tile15').evaluate_all("bs=>bs.map(b=>b.dataset.act.split(':')[1])")
    assert hubs==list(LANDING)
    keep_search(p,club,player)
    for hub in hubs:
        key='go15:'+hub+':'
        tile=locate('.hub15 .tile15[data-act="'+key+'"]')
        y=position(p,tile)
        tile.tap()
        finish(p)
        destination(p,key)
        android(p)
        pinned(p,club,player)
        restored(p,y)
    print('16 tegels · open favorieten, juiste club, postteller en terugkeer',flush=True)
    total=views=details=buttons=links=0
    for hub in hubs:
        search.fill(hub)
        keys=locate('#routes49 [data-act^="go15:'+hub+':"]').evaluate_all("bs=>bs.map(b=>b.dataset.act)")
        assert len(set(keys))==len(keys)>0
        total+=len(keys)
        for key in keys:
            button=locate('#routes49 [data-act="'+key+'"]')
            initial=position(p,button)
            button.tap()
            finish(p)
            destination(p,key)
            sections=locate('.pages15 [data-topics] button[aria-controls]:visible').evaluate_all(
                "bs=>bs.map(b=>b.getAttribute('aria-controls'))")
            for topic in sections or ['']:
                if topic:
                    tab=locate('[data-topics] button[aria-controls="'+topic+'"]')
                    tab.tap()
                    expect(tab).to_have_attribute('aria-pressed','true')
                    expect(locate('[id="'+topic+'"]')).to_be_visible()
                views+=1
                added,controls=inspect(p)
                details+=added
                buttons+=controls
                # De horizontale tabbalk wisselt tussen buren. Een link onder
                # de balk moet een stap dieper gaan en zijn eigen terugweg hebben.
                actions=locate('.pages15 button[data-act^="go15:"]:not(.rail15 button):visible').evaluate_all(
                    "bs=>[...new Set(bs.map(b=>b.dataset.act))]")
                for action in actions:
                    target=locate('.pages15 button[data-act="'+action+'"]:not(.rail15 button):visible').first
                    y=position(p,target)
                    target.tap()
                    finish(p)
                    links+=1
                    destination(p,action)
                    if action=='go15:Overzicht:':
                        # Overzicht wist de geschiedenis en is de thuispagina.
                        tap(p,'tab:Menu')
                        search.fill(hub)
                        initial=position(p,button)
                        button.tap()
                        finish(p)
                        destination(p,key)
                        continue
                    android(p)
                    destination(p,key)
                    if topic:
                        expect(tab).to_have_attribute('aria-pressed','true')
                    restored(p,y)
            android(p)
            expect(search).to_have_value(hub)
            pinned(p,club,player)
            restored(p,initial)
        print(hub,len(keys),'bestemmingen',flush=True)
    assert total>=114 and views>=120 and links>=160 and details>=190
    print(total,'bestemmingen,',views,'weergaven,',details,'opengeklapte details,',
          buttons,'bedieningselementen,',links,'vervolgkoppelingen',flush=True)


def run(archive,width):
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        folder=Path(tmp)
        examples(archive,folder)
        chrome=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(chrome,archive,touch=True) as p:
                p.set_viewport_size(dict(width=width,height=700))
                p.emulate_media(reduced_motion='reduce')
                account=imported(p,folder/'office.gz')
                prefs,club,person=configure(p)
                assert p.reload().from_service_worker
                tap(p,'load:'+account)
                expect(p.locator('.bar15')).to_be_visible(timeout=35000)
                preferences(p,prefs)
                before=save(p,folder/'voor.gz')
                tap(p,'close')
                tap(p,'tab:Menu')
                p.locator('#pins49 > summary').tap()
                pinned(p,club,person)
                scenario(p)
                pinned(p,club,person)
                walk(p,club,person)
                preferences(p,prefs)
                after=save(p,folder/'na.gz')
                # Alleen het rugnummerregister van een voor het eerst geopende
                # selectie mag ontstaan. Ook die nieuwe nummers moeten kloppen.
                for code,team in after['teams'].items():
                    original=before['teams'][code]
                    if 'shirts14' not in original and 'shirts14' in team:
                        assert code in ('c0','c95'),code
                        assert team.pop('shirts14')=={
                            player['id']:n for n,player in enumerate(original['roster'],1)
                        },code
                different=[k for k in before.keys() | after.keys() if before.get(k)!=after.get(k)]
                assert not different,different
                print('Rugnummers gecontroleerd, overige wereldgegevens en voorkeuren ongewijzigd.')
        finally:
            chrome.close()


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--width',type=int,default=320)
    options=args.parse_args()
    run(options.archive,options.width)
