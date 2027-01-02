"""Onderhandelen op een offline telefoon in een vers uitgepakte Pages-ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from facilities import load, tap

JENS = 'pgefsm-0'
RAFAEL = 'p5bjffl-0'
BRADLEY = 'p11iec7e-1'


def fixtures(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    # Isolate the last six months with unchanged players. No games are simulated.
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_licence:V,world_market:M,world_deals:D,world_abroad:B}=await engine();
const sample=oudeBeginstand(23901);
const save=(kind,w)=>writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
sample.teams.c0.cash=500000;
sample.day=85;save('early',sample);
sample.day=86;save('buyer',sample);
const w=structuredClone(sample),t=w.teams.c2;
t.owner20='Consortium';
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan','c1');
D.tradeOwner21(w,t,51,price);
if(w.owner21.active!==t.id||w.club===t.id)throw Error('Geen aparte eigenaar');
t.cash=500000;save('owner',w);
const other=w.teams.c1;other.cash=500000;
for(const a of t.roster.filter(p=>M.preOpen42(w,p))){
 const q=B.contract42(w,other,null,a,3);
 if(q?.willing&&M.preBid42(w,other,t,a,{years:3,weekly:q.weekly,sign:q.fee,role:q.role}).deal)break;
}
if(!w.preBids42?.length)throw Error('Geen voorstel van elders bij tweede club');
save('interest-owner',w);
const buyer=sample.teams.c1,seller=sample.teams.c0,p=seller.roster.find(a=>a.id==='p11iec7e-1');
buyer.cash=500000;
const d=B.contract42(sample,buyer,null,p,3);
const r=M.preBid42(sample,buyer,seller,p,{years:3,weekly:d.weekly,sign:d.fee,role:d.role});
if(!r.deal||r.due<86)throw Error(r.reason||'Geen concreet bod');
save('interest',sample);sample.day=r.due;
M.resolvePre42(sample);
if(!M.agreement14(sample,p)?.summer42||!seller.roster.includes(p))throw Error('Geen bindend akkoord');
save('signed',sample);
const release=oudeBeginstand(23901,'c35');release.day=86;
const old=release.teams.c0,next=release.teams.c35,b=old.roster.find(a=>a.id==='p11iec7e-1');
old.cash=-1e7;
const q=B.contract42(release,next,null,b,3);
const proposed=M.preBid42(release,next,old,b,{weekly:q.weekly,sign:q.fee,role:q.role,years:3});
release.day=proposed.due;M.resolvePre42(release);
for(const day of [91,98,105]){release.day=day;V.distress22(release)}
if(!M.agreement14(release,b)?.summer42||!release.free.includes(b))throw Error('Akkoord is verloren');
save('vrijgekomen',release);
const wait=oudeBeginstand(23901,'c35');wait.day=86;
const home=wait.teams.c0,city=wait.teams.c35,candidate=home.roster.find(a=>a.id==='p10ofj4h-4');
candidate.mood17.promise20={kind:'sale'};
const deal=B.contract42(wait,city,null,candidate,3);
const agreed=M.preBid42(wait,city,home,candidate,{weekly:deal.weekly,sign:deal.fee,role:deal.role,years:3});
wait.follow28={[candidate.id]:{c1:172,c2:172,c3:172}};
wait.day=agreed.due;
const refusal=M.resolvePre42(wait).get(candidate.id);
if(refusal.choice!=='wait'||!refusal.reason.includes('speeltijd'))throw Error('Geen eigen uitgesteld voorstel');
save('wait',wait);

""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def market(page):
    tap(page,'tab:Menu')
    tap(page,'go15:Transfers:')
    expect(page.locator('#markettext')).to_be_visible(timeout=30000)


def find(page,name,team,player):
    page.locator('#markettext').fill(name)
    tap(page,'findmarket')
    tap(page,'bid:'+team+':'+player)
    expect(page.locator('#sheet h2').first).to_contain_text(name)


def fits(page,tag,shots):
    failed=page.evaluate("""() => [...document.querySelectorAll('html,#sheet,.pendingDeal14,#preForm42,.terms29,.role42,.euros42,.bidLine42,.breakdown42,.bid17,.deal-quick,.offer16')]
      .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,42),e.scrollWidth,e.clientWidth])""")
    assert not failed,(tag,failed)
    if shots:
        page.screenshot(path=shots/f'{tag}.png',animations='disabled')


def trial(browser,archive,folder,shots):
    with install(browser,archive,touch=True) as page:
        load(page,folder/'vrijgekomen.json','Manchester City')
        page.set_viewport_size(dict(width=320,height=568))
        page.set_default_timeout(25000)
        market(page)
        card=page.locator('article.bid17').filter(has_text='Bradley Dupont')
        expect(card).to_contain_text('getekend')
        card.locator('[data-act="bid:free:'+BRADLEY+'"]').tap()
        expect(page.locator('#sheet')).to_contain_text('Zijn vorige club is failliet.')
        expect(page.locator('#sheet [data-act^="pre42:"],#sheet [data-act^="makebid:"]')).to_have_count(0)
        fits(page,'vrijgekomen-320',shots)
        tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.sqForward14 summary').first.tap()
        page.locator('.sqForward14 [data-act="bid:free:'+BRADLEY+'"]').first.tap()
        expect(page.locator('#sheet')).to_contain_text('Hij sluit volgend seizoen aan')
        print('OK dossier na faillissement van vorige club via markt en selectie bij de koper.',flush=True)
    with install(browser,archive,touch=True) as page:
        load(page,folder/'buyer.json')
        page.set_default_timeout(25000)
        page.set_viewport_size(dict(width=390,height=844))
        market(page)
        tap(page,'dealview:last')
        expect(page.locator('#marketfilter')).to_have_value('last')
        find(page,'Jens Postma','c1',JENS)
        expect(page.locator('#sheet')).to_contain_text('Zonder transfersom')
        tap(page,'pre42:c1:'+JENS)
        send=page.locator('#submitPre42')
        expect(send).to_be_enabled()
        contract=page.locator('#preQuote42')
        expect(page.locator('#stepsPre42')).to_have_text('Weekloon per hele euro. Tekengeld in stappen van € 1.000.')
        expect(contract).to_contain_text('Transfersom')
        expect(contract).to_contain_text('Vanaf volgend seizoen')
        for label in ('Over na tekengeld','Speler vraagt per week','Totaal inclusief tekengeld'):
            expect(contract).to_contain_text(label)
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            page.locator('#sheet').evaluate('el=>el.scrollTop=0')
            fits(page,f'voorstel-{width}',shots)
            contract.evaluate('el=>el.scrollIntoView({block:"center"})')
            fits(page,f'lasten-{width}',shots)
        pay,sign=page.locator('#prePay42'),page.locator('#preSign42')
        for invalid in ['','-1.000,00','50','€ 1.000,01','3,14']:
            sign.fill(invalid)
            expect(send).to_be_disabled()
            expect(sign).to_have_attribute('aria-invalid','true')
        sign.fill('60000')
        for invalid in ['','1e9','0','1.000,01']:
            pay.fill(invalid)
            pay.blur()
            expect(pay).to_have_attribute('aria-invalid','true')
            assert not pay.evaluate('e=>e.checkValidity()')
            expect(send).to_be_disabled()
        pay.fill('12000')
        expect(contract).to_contain_text('624.000')
        expect(send).to_be_enabled()
        send.tap()
        expect(page.locator('#sheet')).not_to_be_visible()
        expect(page.get_by_text('Voorcontracten',exact=True).first).to_be_visible()
        fits(page,'open-390',shots)
        tap(page,'pre42:c1:'+JENS)
        expect(pay).to_have_value('12.000')
        expect(sign).to_have_value('60.000')
        pay.fill('13000')
        send.tap()
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'tab:Overzicht')
        first=export(page,folder/'open.gz')
        offer,=first['preBids42']
        assert offer['from']=='c1' and offer['to']=='c0' and offer['weekly']==13 and offer['sign']==60
        assert offer['id']==JENS and first['teams']['c0']['cash']==500000
        print('OK persoonlijk voorstel, invoercontrole, wijziging en opslag zonder voortijdig tekengeld.')
    with install(browser,archive,touch=True) as page:
        with page.expect_file_chooser() as picker:
            tap(page,'import')
        picker.value.set_files(folder/'wait.json')
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator('.bar15')).to_contain_text('Manchester City')
        page.set_default_timeout(25000)
        market(page)
        player='p10ofj4h-4'
        find(page,'Nicolas Diomandé','c0',player)
        tap(page,'pre42:c0:'+player)
        details=page.locator('#preQuote42')
        submit=page.locator('#submitPre42')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            expect(details).to_contain_text('geloofwaardiger perspectief op speeltijd')
            expect(details).to_contain_text('9.100 per week')
            expect(details).to_contain_text('102.000 tekengeld')
            expect(details).to_contain_text('volgend seizoen 1 minuut speeltijd')
            expect(details).to_contain_text('9.300')
            expect(details).to_contain_text('Dit lijkt op je eerdere bod')
            expect(submit).to_be_enabled()
            fits(page,f'na-wachten-{width}',shots)
        page.locator('#preYears42').select_option('2')
        expect(details).not_to_contain_text('Dit lijkt op je eerdere bod')
        page.locator('#preYears42').select_option('3')
        page.locator('#prePay42').fill('9800')
        expect(details).to_contain_text('Je voorstel is veranderd')
        expect(submit).to_be_enabled()
        submit.tap()
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'tab:Overzicht')
        state=export(page,folder/'opnieuw.gz')
        second,=state['preBids42']
        assert second['weekly']==9.8 and second['to']=='c35' and second['id']==player
        print('OK eigen afwijzing met speeltijd, andere duur en gewijzigd voorcontract na wachten.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'open.gz')
        page.set_default_timeout(25000)
        market(page)
        tap(page,'dropPre42:'+JENS)
        expect(page.locator('[data-act="dropPre42:'+JENS+'"]')).to_have_count(0)
        page.locator('#marketfilter').select_option('last')
        find(page,'Rafael Nascimento','extBRA',RAFAEL)
        expect(page.locator('[data-act="expiry42:extBRA:'+RAFAEL+'"]')).to_contain_text('onder voorbehoud')
        tap(page,'pre42:extBRA:'+RAFAEL)
        expect(page.locator('#submitPre42')).to_be_enabled()
        page.locator('#submitPre42').tap()
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'tab:Overzicht')
        saved=export(page,folder/'extern.gz')
        external,=saved['preBids42']
        assert external['from']=='extBRA' and external['id']==RAFAEL
        assert not saved.get('expiring42') and saved['teams']['c0']['cash']==500000
        print('OK na herladen intrekken en een apart bindend aanbod doen aan een buitenlandse speler.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'early.json')
        page.set_default_timeout(25000)
        market(page)
        find(page,'Jens Postma','c1',JENS)
        expect(page.locator('#sheet')).to_contain_text('Een voorcontract kan vanaf')
        expect(page.locator('#sheet [data-act^="pre42:"]')).to_have_count(0)
        print('OK dag 85 alleen informatie, dag 86 onderhandelen.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'interest.json')
        page.set_default_timeout(25000)
        alert=page.locator('.tasks31 button').filter(has_text='Voorcontract van elders')
        expect(alert).to_contain_text('Bradley Dupont')
        alert.tap()
        item=page.locator('article.bid17').filter(has_text='Bradley Dupont')
        expect(item).to_contain_text('interesse van elders')
        assert '€' not in item.inner_text()
        item.locator('[data-act^="renew:"]').tap()
        expect(page.locator('#sheet h2').first).to_contain_text('Contract van Bradley Dupont')
        print('OK als huidige werkgever zelf verlenging openen zonder inzage in het tegenbod.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'signed.json')
        page.set_viewport_size(dict(width=390,height=844))
        page.set_default_timeout(25000)
        market(page)
        item=page.locator('article.bid17').filter(has_text='Bradley Dupont')
        expect(item).to_contain_text('getekend')
        assert '€' not in item.inner_text()
        item.locator('[data-act^="player:"]').tap()
        expect(page.locator('#sheet')).to_contain_text('Vertrekt volgend seizoen')
        expect(page.locator('#sheet')).to_contain_text('speelgerechtigd')
        expect(page.locator('#sheet [data-act^="renew:"],#sheet [data-act^="listplayer:"]')).to_have_count(0)
        expect(page.locator('#sheet [data-act^="reorder:"]')).to_have_count(1)
        fits(page,'getekend-390',shots)
        tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        expect(page.locator('.sqForward14')).to_contain_text('Voorcontracten · volgend seizoen')
        print('OK getekend voorcontract, speler beschikbaar voor opstelling en geen verlenging meer.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'owner.json')
        page.set_default_timeout(25000)
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        tap(page,'office42:Transfers:Markt')
        tap(page,'dealview:last')
        find(page,'Jens Postma','c1',JENS)
        tap(page,'pre42:c1:'+JENS)
        page.on('dialog',lambda dialog:dialog.accept())
        page.locator('#submitPre42').tap()
        expect(page.locator('#sheet')).not_to_be_visible()
        expect(page.locator('[data-act="dropPre42:'+JENS+'"]')).to_be_visible()
        fits(page,'eigenaar-412',shots)
        tap(page,'back15')
        expect(page.locator('.oa42')).to_be_visible()
        expect(page.locator('.oaQueue42')).to_contain_text('Voorcontract · Jens Postma')
        tap(page,'tab:Overzicht')
        state=export(page,folder/'owner.gz')
        offer,=state['preBids42']
        assert state['club']=='c0' and offer['to']=='c2' and state['teams']['c2']['cash']==500000
        print('OK tweede club via eigendom, eigen meldingen en gescheiden clubkassen.')
    with install(browser,archive,touch=True) as page:
        load(page,folder/'interest-owner.json')
        page.set_viewport_size(dict(width=390,height=844))
        page.set_default_timeout(25000)
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        alert=page.locator('.oaQueue42 button').filter(has_text='Voorcontract van elders')
        expect(alert).to_be_visible()
        assert '€' not in alert.inner_text()
        fits(page,'eigenaar-melding-390',shots)
        alert.tap()
        item=page.locator('article.bid17').filter(has_text='interesse van elders')
        expect(item).to_be_visible()
        assert '€' not in item.inner_text()
        fits(page,'eigenaar-verlengen-390',shots)
        item.locator('[data-act^="renew:"]').tap()
        expect(page.locator('#sheet h2').first).to_contain_text('Contract van')
        print('OK als eigenaar bericht ontvangen over voorcontract van elders, verlenging direct bereikbaar.')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder=Path(temp).resolve()
        fixtures(opt.archive,folder)
        chromium=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:trial(chromium,opt.archive,folder,opt.shots)
        finally:chromium.close()
