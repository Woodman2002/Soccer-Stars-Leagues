"""Controleer per rol een kasboek van kaartverkoop tot herstel in dezelfde offline Pages-ZIP."""
from argparse import ArgumentParser
from decimal import Decimal
import gzip
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, export, install
from facilities import load, tap


def situations(archive, folder):
    # Gebruik de echte worker van de gekozen distributie. De tweede tak maakt
    # alleen de financiële noodsituatie kunstmatig, de bank beoordeelt die zelf.
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    return json.loads(check_output(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_market:M,world_finance:F,world_facilities:G,
       world_competitions:K,world_licence:V,world_prices:P}=await engine();
const sample=C.createWorld('c0',23901),out={};
for(const role of ['eigenaar','trainer']){
 const owner=role==='eigenaar',w=structuredClone(sample),t=w.teams.c0;
 const save=name=>writeFileSync(process.argv[1]+'/'+role+name+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
 if(owner){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+100,'Loopbaan',t.id);
  D.tradeOwner21(w,t,51,ask);
 }
 assert.equal(!!F.human9(w,t),owner);
 w.day=1;C.academy14.open(w);F.saleDay9(w);
 if(owner){
  F.sponsorAction42(w,t,'search');F.sponsorAction42(w,t,'sign',0);
  F.prices9(w,t,{ticket:17,pass:70,shirt:36,scarf:8,premium:0,activity:'service',ask:0,partner:'vast'});
 }
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 const sponsor=F.guaranteedSponsor11(w,t);
 assert.ok(sponsor>0);
 assert.equal(t.flows.sponsor20,F.round9(sponsor*6/52));

 // Werkelijke aankoop vlak voor de deadline. Controleer beide kassen.
 w.day=w.prepared=26;w.minute346=1350;
 const seller=w.teams.c4,p=seller.roster.find(a=>a.id==='pj2o5op-8');
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,seller,3),{});
 const before=[t.cash,seller.cash];
 assert.ok(M.offer(w,seller.id,p.id,245,3,0,q.role,1.65,{sign28:q.fee,today14:true}));
 M.clock346.send(w,w.offers[0]);
 C.advance(w,{interactive346:true,single:true,until:w.day+1,arrive:w.day+1});
 assert.equal(w.bidLog[0].state,'Afgerond');
 assert.equal(F.round9(t.cash-before[0]),-245-q.fee);
 assert.equal(F.round9(seller.cash-before[1]),245);
 assert.equal(t.flows.fees,q.fee);
 assert.equal(t.flows.signings,245);

 // Eerste thuisduel. Het verdiende deel van een abonnement is geen tweede betaling.
 const f=w.fixtures.filter(o=>o.type==='league'&&o.h===t.id&&!o.sc&&o.day>w.day).sort((a,b)=>a.day-b.day)[0];
 w.day=w.prepared=f.day;w.minute346=540;
 const start=t.cash;
 C.simulateFixture(w,f,true);
 const x=f.sales9,s=t.commerce9;
 assert.equal(s.money,s.members*s.pass/1000);
 assert.equal(x.net,x.single*x.price/1000);
 assert.equal(x.revenue,(x.shirts*s.shirt+x.scarves*s.scarf)/1000);
 assert.equal(x.cost,(x.shirts*23+x.scarves*6)/1000);
 assert.equal(s.deferred,F.round9(s.money-x.released));
 assert.equal(t.gateIncome,F.round9(s.money+x.net));
 assert.equal(F.round9(t.cash-start),F.round9(x.net+x.hospitality+x.revenue-x.cost-x.organisation));
 const once=t.cash;
 assert.equal(F.gameSales9(w,f,t,w.teams[f.a]),0);
 assert.equal(t.cash,once);
 save('');
 out[role]={sponsor,player:p.name,fee:q.fee,opponent:w.teams[f.a].name,price:G.policyCost(t,1),
            project:G.buildingProposal(w,t,'commerce','upgrade').cost};
 // Aparte stresstest vanaf ditzelfde dossier. Een eenmalige tegenvaller,
 // achterstallig loon en lage toekomstige salarissen maken overbrugging toetsbaar.
 for(const a of t.roster)a.week17=.1;
 t.flows.clubEvents=F.round9(-17-t.cash);t.cash=-17;
 t.playerDue11=3;t.flows.playerCost11=F.round9(t.flows.playerCost11+3);
 const r=V.report11(w,t),loan=V.agree11(w,t);
 assert.equal(r.shortfall,20);
 assert.equal(loan.ok,owner);
 out[role].loan=loan;
 out[role].report=r;
 save('-rood');
}
// Zelfde getekende afspraak op twee schermen. De boekhouding blijft
// ongemoeid tot de transfer. Eén club houdt zonder verkoop een tekort.
const transfers=[];
for(const [id,buyer,player] of [['c19','c0','pnf7wj2-6'],['c0','c35','pncpu87-3']]){
 const w=C.createWorld(id,123),s=w.teams[id],b=w.teams[buyer],p=s.roster.find(a=>a.id===player);
 w.day=w.prepared=35;
 const before=F.budgetForecast(w,s),balance=s.cash;
 const price=P.askingPrice(w,s,p,0,b),deal=D.aiDeal(w,b,p,s,price);
 assert.ok(M.schedule14(w,b,s,p,price,deal));
 const after=F.budgetForecast(w,s),supervision=V.report11(w,s).forecast;
 assert.equal(s.cash,balance);
 assert.equal(after.proceeds,price);
 assert.equal(supervision,before.prudent29);
 assert.ok(after.closing>supervision&&after.closing>0);
 assert.equal(supervision<0,id==='c19');
 writeFileSync(process.argv[1]+'/'+id+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
 transfers.push({id,club:s.name,balance,expected:after.closing,supervision});
}
console.log(JSON.stringify({roles:out,transfers}));
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}))


def money(text):
    assert '€' in text, text
    euros = ''.join(text.split()).replace('€', '').replace('−', '-').replace('.', '').replace(',', '.')
    return Decimal(euros) / 1000


def rows(scope, selector=':scope > .moneyrow'):
    pairs = scope.locator(selector).evaluate_all("""all=>all.map(e=>[
      e.firstElementChild.textContent.trim(),e.querySelector('b').textContent.trim()])""")
    assert pairs and len(dict(pairs)) == len(pairs), pairs
    return dict(pairs)


def amounts(data, expected):
    for name, value in expected.items():
        assert name in data and money(data[name]) == Decimal(str(value)), (name, value, data)


def open_detail(scope, title):
    summary = scope.locator('summary').filter(has_text=title).first
    detail = summary.locator('..')
    if detail.get_attribute('open') is None:
        summary.tap()
    expect(detail).to_have_attribute('open', '')
    return detail


def finance(p):
    tap(p, 'tab:Menu')
    tap(p, 'go15:Geld:')


def check_size(p):
    original = p.viewport_size
    for size in (dict(width=320, height=568), dict(width=412, height=915), original):
        p.set_viewport_size(size)
        p.evaluate('() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
        bad = p.evaluate("""() => [...document.querySelectorAll(
      'html,#sheet[open],.project37,.moneyrow,.moneyrow b,.amount11,.amount11 b,.fold11,.pair11 b,.biz9-form'
    )].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1)
    .map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
        assert not bad, (size, bad[:4])


def books(p, t):
    tap(p, 'go15:Geld:Boekhouding')
    book = rows(p, '.entries346 .entry346')
    assert sum(map(money, book.values())) == Decimal(str(t['cash']))-Decimal(str(t['opening'])), book
    f = t['flows']
    amounts(book, {'Aankoop en huur': -f['signings'], 'Contractkosten': -f['fees'],
                   'Sponsoring': f['sponsor20'], 'Losse verkoop en seizoenkaarten': t['gateIncome'],
                   'Horeca en hospitality': f['catering37'], 'Wedstrijdorganisatie': f['event9'],
                   'Winkelomzet': f['merch9'], 'Inkoop': f['goods9'], 'Spelersloon betaald': -f['playerPaid11']})
    check_size(p)
    return book


def commerce(p, t, x, info, owner):
    finance(p)
    if not owner:
        p.get_by_role('button', name='Jaarplan, sponsors en publiek', exact=True).tap()
    sponsor = p.locator('#sponsors42')
    expect(sponsor).to_be_visible()
    paid = t['flows']['sponsor20']
    amounts(rows(sponsor), {'Vastgelegd': info['sponsor'], 'Ontvangen': paid,
                            'Verwacht restant': round(info['sponsor']-paid, 3)})
    detail = open_detail(p, 'Verkoop en bezoekers')
    s = t['commerce9']
    amounts(rows(detail), {'Seizoenkaarten ontvangen': s['money'], 'Nog niet verdiend': s['deferred'],
                           'Losse verkoop': x['net'], 'Shirts en sjaals': x['revenue'],
                           'Horeca en hospitality': x['hospitality'], 'Inkoop': -x['cost'],
                           'Organisatie': -x['organisation']})
    game = open_detail(detail, info['opponent'])
    amounts(rows(game), {'Losse verkoop': x['net'], 'Verdiend uit abonnementen': x['released'],
                         'Winkelmarge': round(x['revenue']-x['cost'], 3), 'Organisatie': -x['organisation']})
    n, price = rows(game)['Los verkocht'].split(' × ')
    assert int(n.replace('.', '')) == x['single'] and money(price) == Decimal(x['price'])/1000
    check_size(p)
    policy = open_detail(p, 'Prijzen en sponsorcontract' if owner else 'Prijsbeleid en sponsorcontract')
    if owner:
        expect(policy.locator('#biz9pass')).to_be_disabled()
        expect(policy.locator('#biz9ticket')).to_have_value('17')
        policy.locator('#biz9ticket').fill('12')
        tap(p, 'business9')
    else:
        expect(policy).to_contain_text('vallen onder het bestuur')
        expect(p.locator('#biz9ticket,#biz9loan,[data-act="business9"],[data-act^="sponsor42:sign:"]')).to_have_count(0)
    books(p, t)
    p.locator('.entry346').filter(has_text='Aankoop en huur').tap()
    amounts(rows(p.locator('#sheet .balance346')), {'Netto geboekt': -245, 'Beginsaldo': t['opening'],
                                                   'Kasmutatie': round(t['cash']-t['opening'], 3), 'Clubkas nu': t['cash']})
    tap(p, 'go15:Geld:Transfers')
    amounts(rows(p.locator('.panel').filter(has=p.locator('.transferBreakdown49'))),
            {'Aankoop en huur': -245, 'Contractkosten': -info['fee'], 'Netto': -245-info['fee']})
    open_detail(p, 'Bedragen per soort transfer')
    check_size(p)
    tap(p, 'go15:Transfers:Transacties')
    expect(p.locator('#app')).to_contain_text(info['player'])


def parks(p, info, owner):
    tap(p, 'tab:Menu')
    tap(p, 'go15:Bestuur:')
    tap(p, 'go15:Bestuur:Accommodatie')
    expect(p.locator('.unit37')).to_have_count(6)
    tap(p, 'site37:policy')
    panel = p.locator('#sheet .project37')
    if owner:
        assert money(panel.locator('[data-act="site37:choose:1"] b').inner_text().split('/')[0]) == Decimal(str(info['price']))
        tap(p, 'site37:choose:1')
        tap(p, 'site37:set:1')
        tap(p, 'site37:policy')
        expect(panel.locator('[data-act^="site37:choose:"]')).to_have_count(0)
    else:
        expect(panel).to_contain_text('Het bestuur bepaalt het onderhoudsbudget.')
        expect(panel.locator('[data-act^="site37:choose:"]')).to_have_count(0)
    tap(p, 'close')
    tap(p, 'site37:view:commerce')
    tap(p, 'site37:quote:commerce:upgrade')
    check_size(p)
    key = 'site37:build:commerce:upgrade'
    expect(panel.locator('[data-act^="site37:ask:"]')).to_have_count(0 if owner else 2)
    if owner:
        tap(p, key)
    else:
        expect(panel.locator('[data-act="'+key+'"]')).to_have_count(0)
        tap(p, 'close')


def saved_team(p, folder):
    tap(p, 'tab:Overzicht')
    return export(p, folder/'saved.gz')['teams']['c0']


def reload_team(p, folder):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    return export(p, folder/'reload.gz')['teams']['c0']


def ordinary(p, folder, role, info):
    owner = role == 'eigenaar'
    path = folder/(role+'.gz')
    w = json.loads(gzip.decompress(path.read_bytes()))['w']
    t = w['teams']['c0']
    x = next(f['sales9'] for f in w['fixtures'] if f.get('sales9') and f['h']=='c0')
    load(p, path)
    commerce(p, t, x, info, owner)
    print(role, 'sponsor, stadion, winkel, transfer en kasboek sluiten aan', t['cash'], flush=True)
    parks(p, info, owner)
    now = saved_team(p, folder)
    if owner:
        assert now['site37']['mode'] == 1 and now['site37']['policyYear'] == 1
        assert now['facilities']['maintenance'] == info['price']
        assert now['cash'] == round(t['cash']-info['project'], 3)
        assert now['flows']['projects'] == now['construction']['cost'] == info['project']
        assert now['construction']['kind'] == 'commerce'
        assert now['commerce9']['ticket'] == 12
    else:
        assert now['cash'] == t['cash'] and now['site37']['mode'] == 0
        assert not now.get('construction') and now['commerce9']['ticket'] == t['commerce9']['ticket']
    assert now['gateIncome'] == t['gateIncome'] and now['commerce9']['deferred'] == t['commerce9']['deferred']
    again = reload_team(p, folder)
    for field in ('cash', 'flows', 'commerce9', 'site37', 'construction'):
        assert again.get(field) == now.get(field), field
    finance(p)
    book = books(p, again)
    if owner:
        amounts(book, {'Opleiding, training en bouw': -info['project']})
        # Na herladen mag de lagere prijs alleen op een nieuw thuisduel slaan.
        check_output(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F}=await engine();
const bytes=readFileSync(process.argv[1]);
const {w}=JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes),t=w.teams.c0;
const old=w.fixtures.find(o=>o.sales9&&o.h===t.id);
const next=w.fixtures.filter(o=>o.type==='league'&&o.h===t.id&&!o.sc&&o.day>w.day).sort((a,b)=>a.day-b.day)[0];
const previous=t.gateIncome;
w.day=w.prepared=next.day;C.simulateFixture(w,next,true);
assert.equal(old.sales9.price,17);
assert.equal(next.sales9.price,12);
assert.equal(t.gateIncome,F.round9(previous+12*next.sales9.single/1000));
""", str(folder/'reload.gz')], env={**environ, 'SSL_SITE': str(folder)})
    print(role, 'onderhoud en bouwbevoegdheid gecontroleerd na herladen', now['cash'], flush=True)


def recovery(p, folder, role, info):
    owner = role == 'eigenaar'
    path = folder/(role+'-rood.gz')
    t = json.loads(gzip.decompress(path.read_bytes()))['w']['teams']['c0']
    load(p, path)
    finance(p)
    tap(p, 'go15:Geld:Toezicht')
    report = p.locator('.dossier11')
    expect(report).to_contain_text('Herstelmogelijkheden')
    amounts(rows(report, '.control11 > .pair11 > div'), {'Clubkas': -17, 'Loonachterstand': 3})
    expect(report.locator('.liquidity44 h3')).to_have_text('Achterstallig loon')
    for section in report.locator('details.fold11').all():
        if section.get_attribute('open') is None:
            section.locator(':scope > summary').tap()
        expect(section).to_have_attribute('open', '')

    def section_amounts(title, data):
        detail = open_detail(report, title)
        amounts(rows(detail, ':scope > .amount11'), data)

    r = info['report']
    section_amounts('Bedragen en betaaldata', {'Nodig voor openstaand loon en roodstand': 20,
                                                'Eindkas volgens de bond': r['forecast']})
    section_amounts('Loonbetalingen', {'Spelersloon open': 3, 'Spelersloon betaald': t['flows']['playerPaid11'],
                                       'Sponsorgeld ontvangen': t['flows']['sponsor20']})
    section_amounts('Dekking van betalingen', {'Roodstand': 17, 'Nodig voor loon en roodstand': 20,
                                              'Vrije kas na lonen': 0, 'Inbaar op korte termijn': r['near'],
                                              'Kredietruimte volgens de bond': r['credit'],
                                              'Ongedekt tekort': r['uncovered']})
    section_amounts('Bezittingen en verplichtingen', {'Boekwaarde bezittingen': r['assets'],
                                                     'Eigen vermogen': r['equity'], 'Lening': r['debt'],
                                                     'Jaarlijkse aflossing': r['service'], 'Rente': r['interest'],
                                                     'Verkoopbare gebouwen': r['recovery43']['property']})
    section_amounts('Vooruitzichten', {'Eindkas volgens de bond': r['forecast'],
                                        'Vaste inkomsten en sponsoring': r['income'],
                                        'Terugkerende kosten': r['expenses'], 'Ruimte na vaste lasten': r['recurring']})
    expect(open_detail(report, 'Rood staan')).to_contain_text('4%')
    expect(open_detail(report, 'Hoe beoordeelt de bond')).to_contain_text('jaarafsluiting')
    check_size(p)
    for act in ('go15:Selectie:Contracten', 'go15:Bestuur:Accommodatie'):
        expect(report.locator('[data-act="'+act+'"]')).to_be_visible()
    for act in ('go15:Eigendom:Organisatie', 'go15:Eigendom:Beleid', 'toezicht11:quote:c0'):
        expect(report.locator('[data-act="'+act+'"]')).to_have_count(int(owner))
    if owner:
        loan = info['loan']
        tap(p, 'toezicht11:quote:c0')
        panel = p.locator('#sheet .agreements11')
        amounts(rows(panel, ':scope > .amount11'), {'Roodstand vóór opname': 17, 'Loonachterstand': 3,
                'Eerste aflossing · S1': loan['due'], 'Leenrente · S1': loan['interest'],
                'Totale leenrente': loan['totalInterest'], 'Totaal terug te betalen': round(20+loan['totalInterest'], 3)})
        check_size(p)
        tap(p, 'close')
        before = saved_team(p, folder)
        assert before['cash'] == -17 and before['playerDue11'] == 3 and not before.get('arrangement11')
        finance(p)
        tap(p, 'go15:Geld:Toezicht')
        tap(p, 'toezicht11:quote:c0')
        tap(p, 'toezicht11:sign:c0')
        expect(p.locator('#sheet')).to_contain_text('Regeling afgesloten')
        tap(p, 'toezicht11:club:c0')
        active = p.locator('#sheet .dossier11')
        amounts(rows(active, '.control11 > .pair11 > div'), {'Clubkas': 0, 'Loonachterstand': 0})
        expect(active).to_contain_text('Laatste overbruggingslening')
        expect(active.locator('[data-act="toezicht11:quote:c0"]')).to_have_count(0)
        tap(p, 'close')
    else:
        expect(report).to_contain_text('Het bestuur beslist over leningen')
        tap(p, 'toezicht11:history:c0')
        expect(p.locator('.book11')).to_contain_text('PSV')
    now = saved_team(p, folder)
    if owner:
        assert now['cash'] == now['playerDue11'] == 0
        assert now['debt20'] == now['flows']['principal20'] == now['arrangement11']['amount'] == 20
        assert now['flows']['playerPaid11'] == round(t['flows']['playerPaid11']+3, 3)
    else:
        assert now['cash'] == -17 and now['playerDue11'] == 3
        assert not now.get('arrangement11') and now['flows'] == t['flows']
    again = reload_team(p, folder)
    for field in ('cash', 'flows', 'playerDue11', 'debt20', 'arrangement11'):
        assert again.get(field) == now.get(field), field
    finance(p)
    book = books(p, again)
    if owner:
        amounts(book, {'Leningen en aflossingen': 20})
        tap(p, 'go15:Geld:Toezicht')
        history = open_detail(p, 'Besluiten bij deze club')
        expect(history.locator('.record11').filter(has_text='Betalingsregeling')).to_have_count(1)
        tap(p, 'toezicht11:history:c0')
        entry = p.locator('.results11 .record11').filter(has_text='Betalingsregeling')
        expect(entry).to_have_count(1)
        expect(entry).to_contain_text('PSV')
        entry.locator('[data-act="toezicht11:club:c0"]').tap()
        expect(p.locator('#sheet .dossier11')).to_contain_text('Laatste overbruggingslening')
    else:
        assert 'Leningen en aflossingen' not in book
    print(role, 'roodstand, achterstallig loon, toezicht en bevoegdheden', again['cash'], flush=True)


def forecast_comparison(p, folder, scenario, shots):
    load(p, folder/(scenario['id']+'.gz'), scenario['club'])
    finance(p)
    stat = p.locator('.financial346 .ledgerStat346').filter(has_text='Verwachte eindkas')
    expect(stat).to_be_visible()
    assert money(stat.locator('b').text_content()) == Decimal(str(scenario['expected']))
    if shots:
        expect(p.locator('#toast')).not_to_be_visible(timeout=12000)
        stat.evaluate("e=>e.closest('.financial346').scrollIntoView({block:'center'})")
        p.screenshot(path=shots/(scenario['id']+'-begroting.png'), animations='disabled')
    p.locator('.financial346 .ledgerStat346').filter(has_text='Licentie').tap()
    report = p.locator('.dossier11')
    amounts(rows(report, '.control11 > .pair11 > div'), {'Clubkas': scenario['balance']})
    for title in ('Bedragen en betaaldata', 'Vooruitzichten'):
        detail = open_detail(report, title)
        amounts(rows(detail, ':scope > .amount11'), {'Eindkas volgens de bond': scenario['supervision']})
    amounts(rows(detail, ':scope > .amount11'), {'Eindkas volgens de begroting': scenario['expected']})
    expect(detail).to_contain_text('Opbrengsten van nog uit te voeren verkopen tellen nog niet mee')
    check_size(p)
    if shots:
        detail.evaluate("e=>e.scrollIntoView({block:'center'})")
        p.screenshot(path=shots/(scenario['id']+'-bond.png'), animations='disabled')
    tap(p, 'tab:Overzicht')
    saved = export(p, folder/'getekend.gz')['teams'][scenario['id']]
    assert saved['cash'] == scenario['balance']
    print('Getekende verkoop', scenario, flush=True)


def run(archive, shots=None):
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp)
        cases = situations(archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for scenario in cases['transfers']:
                with install(browser, archive, touch=True) as page:
                    page.set_viewport_size(dict(width=384, height=800))
                    forecast_comparison(page, folder, scenario, shots)
            for check in (recovery, ordinary):
                for role, info in cases['roles'].items():
                    with install(browser, archive, touch=True) as page:
                        page.set_viewport_size(dict(width=320 if role=='eigenaar' else 390, height=800))
                        check(page, folder, role, info)
        finally:
            browser.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('archive', nargs='?', default=ZIP, type=Path)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    run(opt.archive, opt.shots)
