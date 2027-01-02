"""Controleer vooral acties die zonder voorgaande wijziging al geselecteerd zijn."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from owner_office import fixtures,import_fixture
from coach_upgrade import install,ZIP
from jaarboek346 import menu

def choices(page):
    # A first tap on an already selected filter has no visible effect.
    # Switch to an alternative, then return to the original.
    pages=page.locator('.pages15')
    def item(key):
        if key.startswith('@'):
            return pages.get_by_role('button',name=key[1:], exact=True).first
        if key.startswith('['):
            return pages.locator(key).first
        return pages.locator(f'[data-act="{key}"]').first
    def state():
        return pages.evaluate("""a=>[a.innerText,...[...a.querySelectorAll('button[aria-pressed=true],button.on,button.active,[aria-selected=true]')].map(e=>e.innerText)]""")
    def activate(key):
        button=item(key)
        button.tap()
        selected='button[aria-pressed=true], button.sel, button.active, button.primary'
        expect(button).to_be_visible()
        assert button.evaluate('(button,selector)=>button.matches(selector)',selected),key

    def check(first,last):
        activate(first)
        before=state()
        activate(last)
        assert before!=state(),(first,last)
        print(first,'→',last,flush=True)

    def query(field,apply):
        search=pages.locator(field)
        search.fill('Xyzgeenbestaandenaam')
        item(apply).tap()
        page.wait_for_timeout(280)
        before=state()
        search.fill('')
        item(apply).tap()
        page.wait_for_timeout(280)
        assert before!=state(),apply
        print(apply,'zoeken en wissen',flush=True)
    queue=[
      ('Selectie','Prestaties',[('@Spelerskaarten','@Tabel')]),
      ('Inbox',None,[('mailbox:Archief','mailbox:Alles')]),
      ('Transfers','Markt',[('dealview:loan','dealview:all')]),
      ('Transfers','Bodarchief',[('bid15:Afgewezen','bid15:')]),
      ('Geld','Premies',[('cup15:1','cup15:0')]),
      ('Geld','Clubs',[('country:Engeland','country:Nederland'),('part15:1','part15:0')]),
      ('Competities','Competitie',[('tier15:1','tier15:0'),('roundtab:Programma','roundtab:Stand')]),
      ('Competities','Cijfers',[('tier15:1','tier15:0')]),
      ('Competities','Kampioenen',[('tier15:1','tier15:0')]),
      ('Interlands','Toernooien',[('tour15:1','tour15:0'),('group15:1','group15:0'),('part15:1','part15:0')]),
      ('Interlands','Landen',[('region15:UEFA','region15:'),('rank15:1','rank15:0')]),
      ('Interlands','Ranglijst',[('region15:UEFA','region15:'),('rank15:1','rank15:0')]),
      ('Europa','Poule & KO',[('cup15:1','cup15:0')]),
      ('Wereld','Clubranglijst',[('filter20:Boekwaarde','filter20:Clubkas')]),
      ('Wereld','Toezicht',[('filter20:Uitgaven','filter20:')]),
      ('Wereld','Reputatie',[('filter20:Historie','filter20:')]),
      ('Wereld','Spelers',[('filter20:Talent','filter20:')]),
      ('Wereld','Transfers',[('filter20:Huur','filter20:')]),
      ('Statistieken','Spelers',[('@Spelerskaarten','@Tabel')]),
      ('Kalender','Agenda',[('agenda:games','agenda:upcoming')]),
      ('Eigendom','Spelers',[('desk22:filter:buy','desk22:filter:free')]),
      ('Eigendom','Staf',[('coach22:stars','coach22:all')]),
      ('Eigendom','Clubhistorie',[('[data-ha=year]','[data-ha=home]')]),
      ('Wereld','Nieuws',[('[data-front=claims]','[data-front=stories]'),('@Divisie','@Mijn club')]),
    ]
    for hub,tab,rows in queue:
        menu(page,hub,tab)
        for first,last in rows:
            check(first,last)
        if tab=='Markt':
            query('#markettext','findmarket')
        if tab=='Clubranglijst':
            query('#query20','query20')
        if hub=='Eigendom' and tab=='Spelers':
            query('#search22','desk22:search')
    # Een land in het eigen programma brengt de gebruiker terug bij de
    # kop van die selectie. Controleer alle drie de wedstrijden afzonderlijk.
    menu(page,'Interlands','Selecties')
    matches=pages.locator('[data-act="focus15:nNED"]')
    expect(matches).to_have_count(3)
    coach=pages.locator('[data-act]').filter(has_text='Bondscoach').first
    expect(coach).to_be_visible()
    initial=coach.inner_text()
    for i in range(3):
        matches.nth(i).tap()
        expect(pages).to_have_attribute('data-page','Selecties')
        expect(pages.locator('.contest346 h2').first).to_contain_text('Nederland')
        expect(coach).to_have_text(initial)
        expect(pages.locator('[data-act="landRecords49:nNED"]')).to_be_visible()
        expect(pages.locator('.contest346 h2').first).to_be_in_viewport()
    print('Nederland · drie terugwegen vanuit het programma',flush=True)
    menu(page,'Kalender','Maand')
    def day(n):
        return pages.locator(f'[data-act="day:{n}"][aria-controls="agenda346"]')
    expect(day(1)).to_have_attribute('aria-current','date')
    for today in (day(1), pages.locator('.today28[data-act="day:1"]')):
        day(0).tap()
        expect(day(0)).to_have_attribute('aria-pressed','true')
        today.tap()
        expect(day(1)).to_have_attribute('aria-pressed','true')
        expect(day(0)).to_have_attribute('aria-pressed','false')
        expect(day(1)).to_have_attribute('aria-current','date')
        expect(pages.locator('#agenda346')).to_be_focused()
    print('Maand · beide ingangen naar vandaag, datum en focus',flush=True)
    # The two shortcuts must agree, even when a search hid the only player.
    menu(page,'Transfers','Markt')
    star=pages.locator('.star346[aria-pressed=false]').first
    action=star.get_attribute('data-act')
    star.tap()
    expect(item(action)).to_have_attribute('aria-pressed','true')
    for section in ['Transfers','Scout']:
        menu(page,section,'Shortlist')
        expect(item(action)).to_have_attribute('aria-pressed','true')
        query('#markettext','findmarket')
        expect(item(action)).to_be_visible()
    item(action).tap()
    expect(item(action)).to_have_count(0)
    menu(page,'Scout','Zoeken')
    query('[data-find20="text"]','find20')
    menu(page,'Scout','Tegenstander')
    pick=pages.locator('#opp29')
    old=pick.input_value()
    nextclub=pick.evaluate('e=>[...e.options].find(o=>!o.disabled&&!o.selected).value')
    for key in [nextclub,old]:
        pick.select_option(key)
        item('opp29').tap()
        expect(pick).to_have_value(key)
        expect(pages.locator(f'[data-act^="clubpage:{key}:"]').first).to_be_visible()
    print('Tegenstander en terug',old,nextclub,flush=True)
    menu(page,'Eigendom','Beleid')
    item('own21:vision:Jeugd').tap()
    expect(pages.locator('.ownNote21')).to_contain_text('Nieuwe koers · Jeugd')
    for policy in ('Resultaat','Balans','Herstel'):
        item('own21:vision:'+policy).tap()
        expect(pages.locator('.ownNote21')).to_contain_text('De koers is dit seizoen al vastgesteld.')
        expect(item('own21:vision:Jeugd')).to_have_class('primary')
    page.reload()
    page.locator('[data-act^="load:"]:visible').first.tap(timeout=30000)
    expect(page.locator('.bar15')).to_be_visible(timeout=20000)
    menu(page,'Eigendom','Beleid')
    expect(item('own21:vision:Jeugd')).to_have_class('primary')
    print('Koers behouden na drie geweigerde wijzigingen en hervatten',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    archive=args.parse_args().archive
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(archive,Path(tmp))
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in (320,390):
                with install(b,archive,touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    import_fixture(p,Path(tmp),'office',width)
                    p.set_default_timeout(12000)
                    print(width,'pixels',flush=True)
                    choices(p)
        finally:b.close()
