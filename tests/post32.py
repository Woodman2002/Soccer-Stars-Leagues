"""Offline nieuws, perskeuze en persoonlijke inbox op een smal scherm."""
from pathlib import Path
import json
import re
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from owner_office import import_fixture,fits
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap
from nieuws import check

def inbox(p):
    tap(p,'go15:Inbox:')
    root=p.locator('.postvak21')
    mail=root.locator('.letter14')
    expect(mail).to_have_count(12)
    text=root.locator('#mailFind32')
    text.fill('dossier')
    expect(mail).to_have_count(12)
    expect(root.locator('.newsPages')).to_contain_text('75 berichten')
    ordered=mail.all_text_contents()
    def page_button(value):
        return root.locator(f'[data-mail-page="{value}"]')
    page_button(1).tap()
    expect(root.locator('.newsPages')).to_contain_text('2/7')
    second=mail.first.inner_text()
    assert second not in ordered
    mail.first.tap()
    expect(p.locator('#sheet')).to_contain_text('Arsenal')
    tap(p,'close')
    expect(root.locator('.newsPages')).to_contain_text('2/7')
    expect(text).to_have_value('dossier')
    expect(mail.first).to_have_class(re.compile('read14'))
    page_button(-1).tap()
    root.locator('#mailSort32').select_option('old')
    expect(root.locator('.newsPages')).to_contain_text('1/7')
    dates=mail.locator('time').all_text_contents()
    assert dates[0]!=dates[-1]
    root.locator('#mailSort32').select_option('new')
    assert dates[0]!=mail.locator('time').first.inner_text()
    text.fill('dossier 999999')
    expect(mail).to_have_count(0)
    expect(root).to_contain_text('Geen berichten gevonden')
    text.fill('dossier')
    tap(p,'mailbox:Ongelezen')
    text.fill('dossier')
    expect(root.locator('.newsPages')).to_contain_text('74 berichten')
    check(p,'.mailTools32,.letters14')
    assert min(p.locator('.mailTop21 button').evaluate_all('xs=>xs.map(n=>n.getBoundingClientRect().height)'))>=44
    tap(p,'mailbox:Alles')
    text.fill('Tottenham')
    expect(mail.first).to_be_visible()
    mail.first.tap()
    tap(p,'report:'+p.locator('#sheet [data-act^="report:"]').first.get_attribute('data-act').split(':')[1])
    expect(p.locator('#sheet')).to_contain_text('Arsenal')
    tap(p,'close')
    expect(p.locator('#sheet .notice21')).to_contain_text('Tottenham')
    tap(p,'close')
    expect(p.locator('#sheet')).to_be_hidden()
    expect(text).to_have_value('Tottenham')
    fits(p,'na wedstrijdrapport')
    print('75 berichten, pagina 2, sorteren, ongelezen, wedstrijdverslag en terug',flush=True)

def press(p,folder):
    def front(scope):
        p.locator('[data-front="'+scope+'"]').tap()
    def news():
        tap(p,'tab:Menu')
        tap(p,'go15:Wereld:')
        expect(p.locator('#worldNews')).to_be_visible()
    news()
    root=p.locator('#worldNews')
    entry=root.locator('.newsSource summary').filter(has_text='Interview')
    expect(entry).to_contain_text('Noord-Londense derby')
    entry.tap()
    answers=root.locator('[data-act^="publish32:"]')
    expect(answers).to_have_count(3)
    key=answers.nth(1).get_attribute('data-act')
    quote=answers.nth(1).locator('small').evaluate("n=>n.parentElement.lastChild.textContent")
    tap(p,key)
    expect(answers).to_have_count(0)
    root.locator('[data-news=topic]').select_option('Interview')
    expect(root.locator('.newsList .newsItem')).to_have_count(1)
    item=root.locator('.newsList .newsItem').first
    expect(item).to_contain_text(quote)
    stamp=root.locator('[data-news=date]')
    stamp.select_option('1/34')
    item.tap()
    expect(p.locator('#sheet')).to_contain_text('Tottenham')
    tap(p,'close')
    front('Land')
    country=root.locator('[data-news=country]')
    country.select_option('Nederland')
    expect(root.locator('.newsList')).to_contain_text('Geen berichten')
    country.select_option('Engeland')
    expect(item).to_contain_text(quote)
    check(p,'#worldNews')
    tap(p,'tab:Overzicht')
    news()
    expect(stamp).to_have_value('1/34')
    expect(country).to_have_value('Engeland')
    expect(root.locator('[data-news=topic]')).to_have_value('Interview')
    expect(item).to_contain_text(quote)
    tap(p,'tab:Overzicht')
    saved=export(p,folder/'export.json.gz')
    assert len(saved['globe20']['interviews32'])==1
    assert saved['globe20']['interviews32'][0][-1].endswith(quote+'”')
    assert len(saved['news'])>=75
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    news()
    expect(entry).to_have_count(0)
    root.locator('[data-news=topic]').select_option('Interview')
    expect(item).to_contain_text(quote)
    front('Land')
    country.select_option('België')
    root.locator('[data-news=topic]').select_option('Competitie')
    expect(item).to_be_visible()
    foreign=item.get_attribute('data-act').split(':')[1]
    expected=saved['teams'][foreign]
    assert expected['country']=='België'
    item.tap()
    expect(p.locator('#sheet')).to_contain_text(expected['name'])
    tap(p,'close')
    expect(country).to_have_value('België')
    print('Buitenlandse club',expected['name'],flush=True)
    print('Perskeuze eenmaal gepubliceerd, filters na terugkeer, opnieuw openen en doorklik naar verslag',flush=True)

def loan(p,folder):
    import_fixture(p,folder,'huur',320)
    p.set_default_timeout(25000)
    w=json.loads((folder/'huur.json').read_text())['w']
    pid,club=w['news'][0]['loan27'][:2]
    suffix=':'+pid+':'+club
    tap(p,'go15:Inbox:')
    tap(p,'topics21')
    tap(p,'mailbox:Gesprekken')
    tap(p,'letter:0')
    expect(p.locator('#sheet')).to_contain_text('0% van de beschikbare minuten')
    tap(p,'contract27'+suffix)
    expect(p.locator('#sheet .chat27 button')).to_have_count(3)
    tap(p,'commit27'+suffix)
    expect(p.locator('#sheet .deal26')).to_have_count(3)
    last=p.locator('#sheet .deal26').last
    expect(last).to_be_in_viewport()
    answer=last.text_content()
    expect(p.locator('#sheet .chat27 button')).to_have_count(0)
    expect(p.locator('#sheet')).to_contain_text('Na nieuwe inzetbare wedstrijdminuten')
    fits(p,'bevestiging huurafspraak')
    tap(p,'close')
    tap(p,'letter:0')
    expect(p.locator('#sheet')).to_contain_text('Bekijk het huurgesprek')
    tap(p,'contract27'+suffix)
    expect(last).to_have_text(answer)
    tap(p,'close')
    tap(p,'tab:Overzicht')
    saved=export(p,folder/'afspraak.gz')
    contract=next(x for x in saved['teams'][club]['roster'] if x['id']==pid)['loan']['pact27']
    assert contract['pledge']==[0,180,90] and len(contract['log'])==3
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'go15:Inbox:')
    tap(p,'letter:0')
    expect(p.locator('#sheet')).not_to_contain_text('Reageer op de verhuurder')
    print('Huurcontract · 0 van 180 minuten, één toezegging van 90%, reactie blijft bewaard',flush=True)

def main():
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        path=folder/'pers.json'
        run(['node','--test','tests/redactie32.test.mjs'],env={**environ,'SSL_PERS32':str(path),'SSL_HUUR32':str(folder/'huur.json')},check=True)
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=which('chromium'))
            try:
                with install(b,ZIP,touch=True) as p:
                    import_fixture(p,folder,'pers',320)
                    p.set_default_timeout(25000)
                    inbox(p)
                    press(p,folder)
                with install(b,ZIP,touch=True) as p:loan(p,folder)
            finally:b.close()
if __name__=='__main__':main()
