"""Twee gelijktijdige zoekopdrachten vanaf een nieuwe carrière tot herladen op de verlanglijst."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, click, export, install
from facilities import tap
from klok346 import clock, resume
from mobile import seed_next_draw


def widths(p):
    for width,height in ((320,568),(412,915),(390,844)):
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('document.fonts.ready')
        bad=p.locator('html, .reports346, .journey346, .ongoing49 summary, .advicePast21 summary, .discover346').evaluate_all(
            """nodes=>nodes.filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1)
                .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])""")
        assert not bad,(width,bad)


def send(p,priority):
    tap(p,'scout')
    p.select_option('#scope','Nederland')
    p.select_option('#attr',priority)
    quote=p.locator('#quote29')
    expect(quote).to_contain_text('11 jul')
    expect(quote).to_contain_text('€ 695')
    tap(p,'sendscout')


def assignments(p,folder):
    tap(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    tap(p,'pickteam:c0')
    seed_next_draw(p,123)
    click(p,'newcareer')
    click(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    start=export(p,folder/'start.gz')
    tap(p,'tab:Menu')
    tap(p,'go15:Scout:')
    p.locator('.find20 > summary').tap()
    p.locator('[data-find20="minage"]').fill('18')
    p.locator('[data-find20="age"]').fill('30')
    p.locator('[data-find20="country"]').select_option('Nederland')
    tap(p,'applyFind49')
    send(p,'aim')
    tap(p,'go15:Scout:Zoeken')
    tap(p,'wipe20')
    p.locator('[data-find20="text"]').fill('GeenKandidaatZZZ')
    send(p,'power')
    cards=p.locator('.ongoing49')
    expect(cards).to_have_count(2)
    expect(cards.first.locator('summary')).to_contain_text('Nederland · Precisie')
    expect(cards.last.locator('summary')).to_contain_text('Nederland · Schotkracht')
    cards.first.locator('summary').tap()
    expect(cards.first).to_contain_text('18–30 jaar')
    cards.last.locator('summary').tap()
    expect(cards.last).to_contain_text('GeenKandidaatZZZ')
    widths(p)
    tap(p,'tab:Overzicht')
    sent=export(p,folder/'onderweg.gz')
    team=sent['teams']['c0']
    first,=team['scouts42']
    second=sent['scout']
    assert first['attr']=='aim' and second['attr']=='power'
    assert first['study346']!=second['study346']
    assert first['due']==second['due']==6
    assert first['price29']==second['price29']==.695
    assert round((start['teams']['c0']['cash']-team['cash'])*1000)==1390
    assert team['flows']['missions29']==1.39
    print('PSV · twee reizen naar Nederland · € 695 per reis · vertrek, filters en clubkas gecontroleerd',flush=True)
    return first,second


def arrival(p,folder,first,second):
    for _ in range(first['due']):
        click(p,'nextday')
    clock(p,'11 jul · 09:00')
    morning=export(p,folder/'ochtend.gz')
    empty,full=morning['reports15']
    assert not empty['rows'] and full['rows']
    assert (full['study346'],empty['study346'])==(first['study346'],second['study346'])
    assert not any(n.get('study346') for n in morning['news'])
    queued=[n for n in morning['post346'] if n.get('study346')]
    assert sorted(n['study346'] for n in queued)==sorted([empty['study346'],full['study346']])
    assert all(n['at']==720 and n['club']=='c0' for n in queued)
    resume(p,'09:00')
    click(p,'nextday')
    clock(p,'11 jul · 12:00')
    noon=export(p,folder/'middag.gz')
    assert noon['reports15']==morning['reports15']
    assert not any(n.get('study346') for n in noon.get('post346',[]))
    for letter in queued:
        item,=[n for n in noon['news'] if n.get('study346')==letter['study346']]
        assert item['msg']==letter['msg'] and item['minute346']==720 and item['office32']=='c0'
    assert noon['teams']['c0']['cash']==morning['teams']['c0']['cash']
    assert noon['teams']['c0']['flows']['missions29']==1.39
    resume(p,'12:00')
    print('Na herladen · beide rapporten om 09:00 · twee brieven om 12:00 · geen extra betaling',flush=True)
    return full,empty


def open_report(p,title,report):
    tap(p,'go15:Inbox:')
    item=p.locator('.letters14 .letter14').filter(has_text=title)
    expect(item).to_have_count(1)
    expect(item).to_contain_text('Transfers')
    expect(item).to_contain_text('12:00')
    item.tap()
    sheet=p.locator('#sheet[open]')
    expect(sheet).to_contain_text(title)
    expect(sheet.locator('[data-act="go15:Scout:Rapporten"]')).to_have_attribute('data-study346',str(report['study346']))
    tap(p,'go15:Scout:Rapporten')
    card=p.locator('.reports346 .advicePast21[open]')
    expect(card).to_have_count(1)
    expect(card).to_have_attribute('data-study346',str(report['study346']))
    expect(card.locator('summary')).to_be_in_viewport()
    expect(p.locator('.reports346 .discover346:visible')).to_have_count(len(report['rows']))
    return card


def profile(p,folder,full,empty):
    card=open_report(p,'Scoutingrapport',full)
    expect(card.locator('summary')).to_contain_text('Precisie')
    widths(p)
    last=full['rows'][-1]
    row=card.locator('.discover346').last
    expect(row).to_contain_text(last['name'])
    rating=row.locator('.grade346').inner_text()
    meters=p.locator('.reports346 .meter346>b')
    original=meters.all_inner_texts()
    row.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    before=p.evaluate("scrollY")
    row.tap()
    expect(p.locator('#sheet .passport344')).to_contain_text(last['name'])
    expect(p.locator('#sheet .rating344')).to_contain_text(rating)
    wish=p.locator('#sheet .wish344')
    expect(wish).to_have_attribute('aria-pressed','false')
    for pressed in ('true','false','true'):
        wish.tap()
        expect(wish).to_have_attribute('aria-pressed',pressed,timeout=20000)
        expect(row.locator('.saved346')).to_have_count(int(pressed=='true'))
        assert meters.all_inner_texts()==original
    tap(p,'close')
    expect(row.locator('.saved346')).to_have_count(1)
    expect(row).to_be_focused()
    assert abs(p.evaluate('scrollY')-before)<=2
    print(last['name'],rating,'· juiste profiel en verlanglijst · terug naar dezelfde rij op',before,flush=True)
    tap(p,'tab:Overzicht')
    card=open_report(p,'Geen spelers gevonden.',empty)
    expect(card.locator('summary')).to_contain_text('Schotkracht')
    expect(card).to_contain_text('Geen spelers binnen deze opdracht.')
    resume(p,'12:00')
    saved=export(p,folder/'bewaard.gz')
    assert len([x for x in saved['watchlist'] if x['id']==last['id']])==1
    assert len([n for n in saved['news'] if n.get('study346') and n.get('read')])==2
    assert saved['teams']['c0']['flows']['missions29']==1.39
    card=open_report(p,'Scoutingrapport',full)
    expect(card.locator('.discover346').last.locator('.saved346')).to_have_count(1)
    print('Leeg tweede rapport, opnieuw openen, leesstatus en opgeslagen verlanglijst gecontroleerd',flush=True)


def main():
    parser=ArgumentParser()
    parser.add_argument('--zip',type=Path,default=ZIP)
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,args.zip,touch=True) as page:
                page.set_default_timeout(25000)
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size(dict(width=390,height=844))
                folder=Path(temp)
                orders=assignments(page,folder)
                reports=arrival(page,folder,*orders)
                profile(page,folder,*reports)
        finally:
            browser.close()


if __name__=='__main__':
    main()
