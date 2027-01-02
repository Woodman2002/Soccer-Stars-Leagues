"""Clubdossier en wereldnieuws. Gebruik de ingebouwde markthistorie en twee gesimuleerde derby's."""
from argparse import ArgumentParser
from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import install, export, ZIP
from facilities import tap
from identiteit49 import chart
from interface346 import euros
from spelbeheer346 import imported
from terugroute49 import finish, android


def prepare(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    # Gecontroleerde beginsituaties. Een interim-aanstelling, een in- en een uitgaande
    # transfer en een onbetaalbare schuld bij een andere club. Geen voorspelling
    # van transferbedragen, ontslag- of faillissementskansen in een gewone carrière.
    # De wedstrijdmotor kiest de uitslagen. Er wordt geen nieuwsbericht ingevoegd.
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_jobs:J,hall32:H,world_deals:D,world_licence:V,world_finance:F}=await engine();
const w=C.createWorld('c1',23903),Ajax=w.teams.c2,PSV=w.teams.c0;
w.day=2;
J.cover(w,Ajax); H.sync(w);
function trade(from,to,fee){
 const p=from.roster.findLast(p=>!p.loan);
 assert(p);
 from.roster.splice(from.roster.indexOf(p),1);
 to.roster.push(p);
 from.cash+=fee;to.cash-=fee;
 D.recordDeal(w,p,from.id,to.id,fee,'Transfer');
 D.sign17(p,to,w,{years:2,weekly:3,role:4,options20:{}});
}
trade(Ajax,w.teams.c3,1200);
trade(PSV,Ajax,9500);
w.day=18;F.saleDay9(w);
const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].every(id=>id==='c1'||id==='c2')).sort((a,b)=>a.day-b.day);
assert.equal(games.length,2);
const stressed=w.teams.c271;
stressed.cash=-1e7;
for(const day of [21,35,...games.map(x=>x.day)].sort((a,b)=>a-b)){
 w.day=day;
 if(day===21||day===35)V.distress22(w);
 for(const f of games.filter(f=>f.day===day))assert(C.simulateFixture(w,f,true));
}
assert(stressed.insolvent22);
assert(Ajax.pulse49.some(row=>row[2]==='match'&&row[9]));
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""",str(folder/'besluit.gz')],env={**environ,'SSL_SITE':str(folder)},check=True)


def num(value,decimals=0):
    return format(Decimal(str(value)).quantize(Decimal(1).scaleb(-decimals),rounding=ROUND_HALF_UP),'f').replace('.',',').removesuffix(',0')


def nl(day,year=False):
    dt=date(1970,1,1)+timedelta(days=day)
    month='jan feb mrt apr mei jun jul aug sep okt nov dec'.split()[dt.month-1]
    return f'{dt.day} {month}'+(f' {dt.year}' if year else '')


def article_return(p):
    expect(p.locator('#sheet .back26:visible,#sheet .return345:visible,#sheet .backClub345:visible')).to_have_count(1)
    android(p)
    expect(p.locator('#sheet .story346')).to_be_visible()


def controlled(p,folder,shots=None):
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=700))
    started=imported(p,folder/'besluit.gz')
    w=export(p,folder/'voor.gz')
    t=w['teams']['c2']
    jobs=[s for s in w['hall32']['spells'] if s['c']==t['id'] and not s.get('owner') and not s.get('national')]
    assert len(jobs)==2 and jobs[-1]['id']==t['boss20']['id']
    fixtures=sorted([f for f in w['fixtures'] if f.get('sc') and {f['a'],f['h']}=={'c1','c2'}],key=lambda f:-f['day'])
    assert len(fixtures)==2
    trades=[r for r in w['globe20']['transfers'] if 'c2' in r[4:6]]
    assert len(trades)==2
    sheet=p.locator('#sheet[open]')
    dossier=sheet.locator('.dossier345')

    def validate(id):
        expect(dossier).to_have_attribute('data-club',id)
        expect(dossier.locator('.clubName345 strong')).to_have_text(w['teams'][id]['name'])
        expect(dossier).to_have_attribute('data-tab','identity')

    def restored():
        android(p)
        validate('c2')
        expect(sheet.locator('details[open]')).to_have_count(5)

    def photograph(locator,name):
        if not shots:return
        locator.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        expect(p.locator('#toast')).not_to_be_visible(timeout=12000)
        p.screenshot(path=shots/(name+'.png'),animations='disabled')

    chart(p)
    p.fill('#prFind','Ajax')
    p.locator('.prRow[data-team=c2]').tap()
    validate('c2')
    for title in ['Verloop en reacties','Trainersgeschiedenis','Stadion en faciliteiten','Clubhistorie en rivalen','Transfers']:
        sheet.locator('summary').filter(has_text=title).first.tap()
    for width in [320,390,412]:
        p.set_viewport_size(dict(width=width,height=740))
        finish(p)
        clips=sheet.evaluate("""s=>[s,...s.querySelectorAll('.home345,.prFans,.prCoaches,.prLine,.pulse49 li,.prLink,.trade345,.trade345 b,.prBody button,.newsFollow')]
        .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.textContent.slice(0,40),el.clientWidth,el.scrollWidth])""")
        assert not clips,(width,clips[:4])

    fans=dossier.locator('.prFans')
    expect(fans.locator('meter')).to_have_attribute('value',num(t['support20']))
    expect(fans.locator('li')).to_have_count(len(fixtures))
    for i,(f,event) in enumerate(zip(fixtures,reversed(t['pulse49']),strict=True)):
        own=f['h']=='c2'
        first,second=f['sc'] if own else f['sc'][::-1]
        assert event[1]==f['day'] and event[2]=='match' and event[5:8]==['c1',first,second]
        li=fans.locator('li').nth(i)
        expect(li.locator('small')).to_have_text('S1 · '+nl((date(2026,7,5)-date(1970,1,1)).days+f['day']))
        expect(li.locator('span')).to_contain_text(f'Rivalenduel · {first}–{second} tegen Feyenoord')
        expect(li.locator('b')).to_have_text(' → '.join(num(v/100,1) for v in event[3:5]))
    photograph(fans.locator('li').first,'reactie')
    for s in jobs:
        button=dossier.locator('.prCoaches [data-act="bio32:'+s['id']+'"]')
        name=w['hall32']['names'][s['id']]
        expect(button).to_have_text(name+' ›')
        tenure=nl(s['start'],True)+' – '+(nl(s['end'],True) if s.get('end') else 'nu')
        expect(button.locator('..')).to_contain_text(tenure)
        button.tap()
        expect(sheet.locator('.hero32')).to_contain_text(name)
        restored()
    tap(p,'boss20:c2')
    expect(sheet.locator('.hero32')).to_contain_text(t['boss20']['name'])
    restored()
    print('Ajax · beide trainersprofielen en perioden, twee reacties met datum, stand en werkelijk vertrouwen',flush=True)

    ground=sheet.locator('details.fold345').filter(has_text='Stadion en faciliteiten').first
    fields=['stand','training','medical','academy','scouting','commerce']
    captions=['Stadion','Trainingsveld','Medisch centrum','Jeugdopleiding','Scouting','Commercie']
    expect(ground.locator('.prLine span')).to_have_text(captions)
    for i,k in enumerate(fields):
        level=1+(t['academy'] if k=='academy' else t['facilities'][k])
        expect(ground.locator('.prLine b').nth(i)).to_have_text(f"{level}/10 · staat {num(t['site37'][k]['state'])}%")
    expect(dossier).to_contain_text(f"{t['site37']['seats']:,}".replace(',','.')+' plaatsen')
    expect(ground.locator('button')).to_have_count(0)
    ground.locator('.kit49 summary').tap()
    assert ground.locator('canvas').evaluate_all("els=>els.length===2&&els.every(e=>e.getContext('2d').getImageData(56,56,1,1).data[3]>0)")
    ground.locator('.kit49 summary').tap()
    photograph(ground,'accommodatie')
    rival=sheet.locator('.prLink[data-act="clubpage:c1:identity"]')
    expect(rival).to_contain_text('De Klassieker')
    results=[(f['sc'][0]-f['sc'][1])*(1 if f['h']=='c2' else -1) for f in fixtures]
    won=sum(x>0 for x in results)
    drawn=results.count(0)
    lost=len(results)-won-drawn
    expect(rival).to_contain_text(f'{won} gewonnen · {drawn} gelijk · {lost} verloren')
    rival.tap()
    validate('c1')
    sheet.locator('summary').filter(has_text='Clubhistorie en rivalen').tap()
    reverse=sheet.locator('.prLink[data-act="clubpage:c2:identity"]')
    expect(reverse).to_contain_text('De Klassieker')
    expect(reverse).to_contain_text(f'{lost} gewonnen · {drawn} gelijk · {won} verloren')
    restored()

    expect(dossier.locator('.trade345')).to_have_count(len(trades))
    for i,(year,day,id,name,seller,buyer,fee,*_) in enumerate(trades):
        row=dossier.locator('.trade345').nth(i)
        other=seller if buyer=='c2' else buyer
        direction='Van ' if buyer=='c2' else 'Naar '
        expect(row).to_contain_text(direction+w['teams'][other]['name'])
        expect(row.locator('.cashSum49')).to_have_text(euros(fee))
        player=row.locator('[data-act="clubplayer345:'+id+'"]')
        expect(player).to_have_text(name)
        player.tap()
        expect(sheet.locator('.passport344')).to_contain_text(name)
        expect(sheet.locator('.passport344')).to_contain_text(w['teams'][buyer]['name'])
        restored()
        tap(p,'clubview:'+other)
        validate(other)
        restored()
    follow=sheet.locator('.newsFollow')
    expect(follow).to_have_attribute('aria-pressed','false')
    follow.tap()
    expect(follow).to_have_attribute('aria-pressed','true')
    photograph(follow,'transfers')
    tap(p,'close')
    expect(p.locator('#prFind')).to_have_value('Ajax')
    print('Zes faciliteiten met niveau en staat, beide tenues, wederzijdse balans, inkomende en uitgaande transfer en terug',flush=True)
    p.reload()
    tap(p,'load:'+started)
    tap(p,'tab:Menu')
    tap(p,'go15:Wereld:')
    p.locator('[data-front=Gevolgd]').tap()
    expect(p.locator('.newsFollowed button')).to_have_text('Ajax')
    stories=p.locator('#front346 .lead346')
    entry=sheet.locator('.story346')

    def article(topic,word):
        p.select_option('[data-news=topic]',topic)
        p.fill('#findNews346',word)
        expect(stories).to_contain_text(word)
        headline=stories.locator('b').inner_text()
        stories.tap()
        expect(entry.locator('h3')).to_have_text(headline)
        expect(entry.locator('strong')).to_have_text(topic)
        return headline

    def back():
        article_return(p)
        tap(p,'close')
    transfer=trades[0]
    article('Transfers',transfer[3])
    expect(p.locator('.edition346 .newsBadge346')).to_have_text('Uitgelicht')
    expect(entry).to_contain_text(euros(transfer[6]))
    expect(entry.locator('[data-act="clubview:c0"]')).to_have_text('PSV')
    expect(entry.locator('[data-act="clubview:c2"]')).to_have_text('Ajax')
    tap(p,'clubview:c2')
    validate('c2')
    article_return(p)
    tap(p,'story20:'+transfer[2])
    expect(sheet.locator('.story26')).to_contain_text(transfer[3])
    back()
    p.fill('#findNews346','')
    expect(p.locator('.newsList .edition346')).to_have_count(2)
    f=fixtures[0]
    title=article('Competitie','Ajax')
    assert w['teams'][f['h']]['name']+' '+'–'.join(map(str,f['sc']))+' '+w['teams'][f['a']]['name'] in title
    tap(p,'report:'+str(f['id']))
    expect(sheet.locator('.result346')).to_contain_text('Feyenoord')
    back()
    tap(p,'clubview:c2')
    tap(p,'followClub:c2')
    expect(follow).to_have_attribute('aria-pressed','false')
    tap(p,'close')
    expect(p.locator('.newsList')).to_contain_text('Volg club in Nieuws')
    p.locator('[data-front=Wereld]').tap()
    ruling=next(r for r in w['decisions11'] if r['id']=='c271' and r['action']=='bankrupt')
    for topic in ['Financiën','Toezicht']:
        p.select_option('[data-news=topic]',topic)
        p.fill('#findNews346',ruling['title'])
        expect(p.locator('.edition346 [data-act="toezicht11:club:c271"]')).to_have_count(1)
    article('Toezicht',ruling['title'])
    expect(entry).to_contain_text(ruling['reason'])
    expect(entry).to_contain_text('Licentiecommissie')
    expect(p.locator('.edition346 [data-act="toezicht11:club:c271"] .newsBadge346')).to_have_text('Faillissement')
    photograph(entry,'openbaar-besluit')
    tap(p,'toezicht11:club:c271')
    expect(sheet).to_contain_text(ruling['name'])
    expect(sheet).to_contain_text('Faillissement')
    back()
    tap(p,'tab:Overzicht')
    assert export(p,folder/'na.gz')==w
    print('Volgen en ontvolgen na herladen, transfer naar loopbaan, Klassieker naar uitslag, faillissement naar publiek rapport. Spelstanden gelijk.',flush=True)


def championship(p,save,shots=None):
    # Optioneel oud testbestand van de seizoensafsluiting. De wedstrijd,
    # transfer en het ontslag staan in de import. Verwerk het nieuwe jaar
    # via de gewone knop en kijk opnieuw naar diezelfde gebeurtenissen.
    p.set_default_timeout(120000)
    p.set_viewport_size(dict(width=390,height=844))
    p.emulate_media(reduced_motion='reduce')
    with p.expect_file_chooser() as picker:
        tap(p,'import')
    picker.value.set_files(save)
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('FC Utrecht',timeout=120000)
    front=p.locator('#front346 .lead346')
    sheet=p.locator('#sheet[open]')

    def news():
        tap(p,'tab:Menu')
        tap(p,'go15:Wereld:')
        p.locator('[data-front=Wereld]').tap()

    def report(topic,word,badge):
        p.select_option('[data-news=topic]',topic)
        p.fill('#findNews346',word)
        expect(front.locator('small')).to_contain_text(badge+' · ')
        expect(p.locator('.edition346').first.locator('.newsBadge346')).to_have_text(badge)
        return front.locator('b').inner_text()

    news()
    dismissal=report('Trainers','Sint-Truiden ontslaat','Ontslag')
    assert 'Morten Andersen' in dismissal and 'Jonas Pauwels' in dismissal
    front.tap()
    sheet.locator('.story346 [data-act^=bio32]').filter(has_text='Morten Andersen').tap()
    expect(sheet.locator('.hero32')).to_contain_text('Morten Andersen')
    article_return(p)
    tap(p,'close')
    trade=report('Transfers','Kostić','Uitgelicht')
    front.tap()
    expect(sheet.locator('.story346')).to_contain_text('9.667.000')
    expect(sheet.locator('.story346 [data-act^=clubview]')).to_have_text(['Bayer Leverkusen','Brentford'])
    tap(p,'close')
    # De duurste transfer viel al buiten de laatste 180 krantenkoppen.
    # Het openbare register en de beide clubperioden bewaren hem wel.
    report('Transfers','Andreas Knudsen','Uitgelicht')
    expect(p.locator('.edition346')).to_have_count(1)
    expect(front).to_contain_text('€ 10.076.000')
    if shots:
        front.scroll_into_view_if_needed()
        p.screenshot(path=shots/'transferregister.png',animations='disabled')
    front.tap()
    expect(sheet.locator('.story346')).to_contain_text('€ 10.076.000')
    for club in ['Crystal Palace','Paris Saint-Germain']:
        expect(sheet.locator('.story346 [data-act^=clubview]').filter(has_text=club)).to_have_count(1)
    sheet.locator('.story346 .primary').tap()
    sheet.locator('[data-part26="2"]').tap()
    expect(sheet.locator('#part26')).to_contain_text('Crystal Palace → Paris Saint-Germain')
    expect(sheet.locator('#part26')).to_contain_text('€ 10.076.000')
    article_return(p)
    tap(p,'close')
    print('S1 · twee grote transfers, inclusief € 10.076.000 buiten de laatste 180 krantenkoppen',flush=True)
    title=report('Competitie','Excelsior','Prijs')
    assert 'Excelsior 5–3 Go Ahead Eagles' in title and 'Bekerwinnaar · Excelsior' in title,title
    expect(front).to_contain_text('Finale')
    print('S1 · ontslag, transfer en finale met juiste spelers, trainers en clubs',flush=True)

    tap(p,'tab:Overzicht')
    p.locator('.pages15 [data-act=season]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('S2',timeout=150000)
    news()
    assert report('Transfers','Kostić','Uitgelicht')==trade
    report('Competitie','Landskampioen','Prijs')
    expect(p.locator('.edition346 .newsBadge346')).to_have_count(8)
    assert 'Beker van Duitsland en Landskampioen' in report('Competitie','Bayer Leverkusen','Prijs')
    assert report('Competitie','FC Utrecht','Prijs')=='FC Utrecht · Landskampioen'
    for label in ('Promotie','Degradatie'):
        report('Competitie',label+' naar',label)
        all_rows=[]
        while True:
            rows=p.locator('.edition346')
            assert rows.count()
            expect(rows.locator('.newsBadge346')).to_have_text([label]*rows.count())
            all_rows.extend(rows.locator('b').all_inner_texts())
            if not p.locator('[data-front=next]').count():break
            p.locator('[data-front=next]').tap()
        assert len(all_rows)==len(set(all_rows)) and len(all_rows)>=32
        print('S2 ·',label,len(all_rows),'unieke, gemarkeerde berichten',flush=True)
    assert report('Competitie','Excelsior','Prijs')==title
    expect(p.locator('.edition346').filter(has_text=title)).to_have_count(1)
    expect(front).to_contain_text('Beker van Nederland')
    if shots:
        front.scroll_into_view_if_needed()
        p.screenshot(path=shots/'titel-s2.png',animations='disabled')
    front.tap()
    expect(sheet.locator('.story346 h3')).to_have_text(title)
    sheet.locator('.story346 .primary').tap()
    expect(sheet.locator('.result346')).to_contain_text('Excelsior wint de nationale beker')
    expect(sheet.locator('.result346')).to_contain_text('Go Ahead Eagles')
    expect(sheet.locator('.result346')).to_contain_text('5 – 3')
    article_return(p)
    expect(sheet.locator('.story346 h3')).to_have_text(title)
    print('S2 · 8 landskampioenen, Duitse dubbel en hetzelfde Nederlandse finalerapport met één terugweg',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--champion',type=Path,help='Bestaand slotbestand dist/champion.json.gz van FC Utrecht')
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as td,sync_playwright() as pw:
        folder=Path(td)
        prepare(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                controlled(page,folder,opt.shots)
            if opt.champion:
                with install(browser,opt.archive,touch=True) as page:
                    championship(page,opt.champion,opt.shots)
        finally:browser.close()
