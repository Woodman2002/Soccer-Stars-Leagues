"""Eigen spelers beheren vanaf de mobiele selectie. Controleer bevoegdheden en de offline opslag."""
from argparse import ArgumentParser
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
from clubselectie345 import pair, pick, settle
from facilities import load, tap
from profielpad346 import part, same, snapshot


def examples(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    return json.loads(check_output(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {world_career:C,world_deals:D,world_training:T,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901),out={};
for(const role of ['kantoor','achterstand','trainer','beide']){
 const w=structuredClone(sample),t=w.teams.c0,club=role==='kantoor'?w.teams.c95:t;
 w.day=w.prepared=2;
 if(role==='beide'||role==='kantoor'){
  club.owner20='Consortium';
  const ask=D.shareQuote22(w,club,51).ask;
  D.payPrivate21(w,ask+100,'Loopbaan',t.id);D.tradeOwner21(w,club,51,ask);
  assert.equal(w.owner21.active,club.id);
 }
 // Staande optie, revalidatie en betalingsachterstand zijn bewuste testinvoer.
 const option=club.roster[4];
 option.terms20={...option.terms20,extend:true};
 T.health21.injury(w,t.roster[0],{days:29,kind:'Peesletsel'},t,'Training');
 if(role==='achterstand')t.playerDue11=10;
 if(role==='kantoor')club.roster[0].loan={owner:'c1',year:w.year,start:2,end42:L.halfLoanEnd42(w),share:.75,fee:8,option:null};
 const desk=role==='kantoor'?D.office42(w,club):w;
 assert.ok(L.canLend29(desk,club,club.roster[6]));
 out[role]=T.trainingFee(t.roster[6]);
 writeFileSync(process.argv[1]+'/'+role+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
}
console.log(JSON.stringify(out));
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}))


def state(p, folder, reload=False):
    if reload:
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV')
    else:
        if p.locator('.nav15 [data-act="tab:Eigendom"]').count():
            tap(p, 'tab:Eigendom')
        tap(p, 'tab:Overzicht')
    return export(p, folder/'checked.gz', download_timeout=90000)


def line(p, q):
    return p.locator('#app .line345[data-person345="'+q['id']+'"]')


def profile(p, q, section):
    row = line(p, q)
    row.tap()
    expect(p.locator('.passport344 > b')).to_have_text(q['name'])
    part(p, section)
    return row


def verify_size(p):
    settle(p)
    bad = p.evaluate("""() => [...document.querySelectorAll(
       'html,#sheet[open],#sheet[open] .sheetbody,.sqActions345,.sqAdjust,.blockBook49,.slots49,.plView,.line345'
    )].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1)
    .map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
    assert not bad, bad[:4]


def extra(p, people, blocked):
    tap(p, 'tab:Selectie')
    tap(p, 'training49')
    expect(p.locator('#sheet [data-act^="trainPage49:"]')).to_have_count(len(people))
    tap(p, 'trainPage49:0')
    expect(p.locator('#sheet')).to_contain_text('Tijdens revalidatie')
    expect(p.locator('#trainattr,.blockBook49')).to_have_count(0)
    tap(p, 'training49')
    tap(p, 'trainPage49:6')
    if blocked:
        expect(p.locator('#sheet')).to_contain_text('financieel niet aangaan')
        expect(p.locator('#trainattr,.blockBook49')).to_have_count(0)
        tap(p, 'close')
        profile(p, people[6], 'Groei')
        expect(p.locator('#pd12-Groei')).to_contain_text('financieel niet aangaan')
        expect(p.locator('.blockBook49')).to_have_count(0)
        tap(p, 'close')
        return
    slots = p.locator('.slots49 input')
    expect(slots).to_have_count(7)
    for attr in ('power', 'stamina', 'mass', 'aim'):
        p.select_option('#trainattr', attr)
        expect(p.locator('.yield49')).to_contain_text(p.locator('#trainattr option:checked').inner_text().lower())
    for slot in slots.all():
        slot.tap()
    expect(p.locator('.blockBook49')).to_be_disabled()
    for pos in (0, 2, 4, 6):
        slots.nth(pos).tap()
    expect(p.locator('.dose49')).to_contain_text('4 sessies gepland')
    verify_size(p)
    tap(p, 'train:6')
    expect(p.locator('.trainLink49')).to_contain_text(people[6]['name'])
    tap(p, 'training49')
    expect(p.locator('#sheet [data-act^="trainPage49:"]')).to_have_count(1)
    tap(p, 'trainPage49:6')
    expect(p.locator('.blockPrice49')).to_contain_text('Betaald')
    expect(p.locator('.slots49 input:checked')).to_have_count(4)
    slots.nth(1).tap()
    tap(p, 'train:6:dose')
    profile(p, people[2], 'Groei')
    expect(p.locator('.blockBook49')).to_have_count(0)
    tap(p, 'player:6:Groei')
    expect(p.locator('[data-learner49]')).to_have_attribute('data-learner49', people[6]['id'])
    expect(p.locator('.slots49 input:checked')).to_have_count(5)
    tap(p, 'close')


def set_group(p, people):
    root = p.locator('#app .roster345')
    pair(p, 'age', 'rating')
    root.locator('[data-toggle345]').tap()
    for value, n in [('injured', 1), ('Afwezig', 1), ('base', 5), ('bench', len(people)-6), ('Inzetbaar', len(people)-1)]:
        pick(p, 'filter').select_option(value)
        expect(root.locator('.line345')).to_have_count(n)
    root.locator('[data-sort345="age"]').tap()
    for index, key, control, value in [(6, 'role', 'sqRole', '5'), (6, 'shirt', 'sqKit', '98'),
                                       (6, 'cap', 'sqCaptain', '1'), (2, 'cap', 'sqCaptain', '2'),
                                       (3, 'cap', 'sqCaptain', '3')]:
        q = people[index]
        row = line(p, q)
        old = snapshot(p, root, row, False)
        profile(p, q, 'Groep')
        p.select_option('#'+control, value)
        verify_size(p)
        tap(p, 'squad14:'+key+':'+q['id'])
        same(p, root, row, old, False)
    pick(p, 'filter').select_option('Aanvoerders')
    expect(root.locator('.line345')).to_have_count(3)
    for idx, badge in [(6, 'C'), (2, 'VC'), (3, '3e')]:
        expect(line(p, people[idx]).locator('.captain345')).to_have_text(badge)
    pick(p, 'filter').select_option('')
    row = profile(p, people[6], 'Beheer')
    p.select_option('#pos', '1')
    tap(p, 'reorder:6')
    expect(row).to_be_focused()
    expect(row).to_contain_text('Basis')
    expect(row.locator('.sqShirt b')).to_have_text('98')
    expect(pick(p, 'first')).to_have_value('age')
    expect(line(p, people[1])).to_contain_text('Bank')
    profile(p, people[6], 'Groei')
    expect(p.locator('[data-act="train:1:dose"]')).to_be_visible()
    tap(p, 'close')


def choose(p, key):
    summary = p.locator('.sqChoose49')
    if summary.get_attribute('open') is None:
        summary.locator('summary').tap()
    tap(p, key)


def selection(p, people):
    choose(p, 'lineups')
    tap(p, 'storelineup:2')
    tap(p, 'uselineup:2')
    expect(p.locator('#replace49')).to_contain_text(people[0]['name'])
    expect(p.locator('#sub49-0 option[value="'+people[0]['id']+'"]')).to_have_count(0)
    p.locator('#leave49').tap()
    tap(p, 'uselineup:2')
    p.select_option('#sub49-0', people[8]['id'])
    p.locator('#start49').tap()
    expect(p.locator('#sheet')).to_be_hidden()
    expect(line(p, people[8])).to_contain_text('Basis')
    choose(p, 'suggest14')
    p.locator('#choose14 button').last.tap()
    expect(p.locator('#advice14 .pick14:visible')).to_have_count(5)
    expect(p.locator('#advice14 .out14')).to_contain_text(people[0]['name'])
    p.locator('#copy14').tap()
    expect(p.locator('#feedback14')).to_contain_text('Bewaard')
    p.locator('#leave14').tap()
    choose(p, 'tactics')
    expect(p.locator('#sheet .library345')).to_be_visible()
    p.locator('#sheet > header .close').tap()


def planning(p, people):
    tap(p, 'go15:Selectie:Planning')
    expect(p.locator('.plView')).to_contain_text('8 / 9')
    choices = p.locator('[data-topics="planning"] .topicChoices button')
    choices.nth(1).tap()
    p.select_option('#plType', 'loan')
    p.select_option('#plShare', '0.5')
    p.locator('#plTest summary').first.tap()
    q = people[6]
    field = p.locator('[data-pl-id="'+q['id']+'"]')
    field.tap()
    expect(p.locator('#plResult')).to_contain_text(q['name'])
    for idx in (0, 2, 3, 4, 1):
        choices.nth(idx).tap()
        expect(p.locator('#planning-'+str(idx))).to_be_visible()
    expect(field).to_be_checked()
    expect(p.locator('#plShare')).to_have_value('0.5')
    tap(p, 'go15:Selectie:Vergelijken')
    p.select_option('#plLeft', q['id'])
    p.select_option('#plRight', people[4]['id'])
    p.select_option('#plRival', 'c16')
    p.locator('#plDuel .compareLink346').filter(has_text=q['name']).first.tap()
    expect(p.locator('.passport344 > b')).to_have_text(q['name'])
    tap(p, 'close')
    expect(p.locator('#plLeft')).to_have_value(q['id'])
    expect(p.locator('#plRival')).to_have_value('c16')
    tap(p, 'go15:Selectie:Kleedkamer')
    tap(p, 'staff21')
    expect(p.locator('#sheet')).to_contain_text('Aanvoerder · '+q['name'])
    tap(p, 'close')
    tap(p, 'speech21')
    p.locator('#sheet [data-act^="speech21:"]').first.tap()
    expect(p.locator('.voice21').first).to_be_visible()
    tap(p, 'close')
    tap(p, 'speech21')
    expect(p.locator('#sheet')).to_contain_text('al gehoord')
    tap(p, 'close')
    tap(p, 'go15:Selectie:Spelers')


def players(p, role, group, remove=False):
    office = role == 'kantoor'
    def open_player(index):
        if office:
            tap(p, 'player:'+str(index)+':Beheer')
            expect(p.locator('.passport344 > b')).to_have_text(group[index]['name'])
            expect(p.locator('#pos,#sqCaptain,#sqRole,#sqKit,#trainattr,.talk31,.blockBook49')).to_have_count(0)
        else:
            profile(p, group[index], 'Beheer')
    if not remove:
        open_player(4)
        option = 'extend20:'+group[4]['id']
        if role == 'kantoor':
            # De eigenaar ziet het risico van de extra loonlasten en kan eerst weigeren.
            messages = []

            def warning(dialog):
                messages.append(dialog.message)
                if len(messages) == 1:
                    dialog.dismiss()
                else:
                    dialog.accept()

            p.on('dialog', warning)
            tap(p, option)
            expect(p.locator('#sheet [data-act^="extend20:"]')).to_be_visible()
            tap(p, option)
            p.remove_listener('dialog', warning)
            assert len(messages) == 2 and messages[0] == messages[1] and 'Toch akkoord gaan?' in messages[0], messages
        else:
            tap(p, option)
        expect(p.locator('#sheet')).to_be_hidden()
        open_player(4)
        expect(p.locator('#sheet [data-act^="extend20:"]')).to_have_count(0)
        expect(p.locator('.money12 b').last).to_have_text(str(group[4]['contract']+1)+' seizoenen')
        tap(p, 'close')
    ad = group[5]['id']
    open_player(5)
    tap(p, 'listplayer:'+ad)
    if remove:
        expect(p.locator('#listask')).to_have_value('825.000')
        tap(p, 'unlist:'+ad)
    else:
        p.locator('#listask').fill('825001')
        button = p.locator('[data-act="confirmlist:'+ad+'"]')
        expect(button).to_be_disabled()
        p.locator('#listask').fill('825000')
        expect(p.locator('#listask')).to_have_value('825.000')
        button.tap()
    expect(p.locator('#sheet')).to_be_hidden()
    open_player(6)
    tap(p, 'loanout:'+group[6]['id'])
    option = p.locator('[data-act="advertiseRent49"]')
    expect(option).to_have_text('Van huurlijst halen' if remove else 'Aanbieden voor verhuur')
    option.tap()
    expect(option).to_have_text('Aanbieden voor verhuur' if remove else 'Van huurlijst halen')
    verify_size(p)
    tap(p, 'close')


def office_screen(p):
    tap(p, 'tab:Menu')
    tap(p, 'go15:Eigendom:')
    tap(p, 'go15:Eigendom:Spelers')
    tap(p, 'office42:Selectie:Contracten')
    expect(p.locator('.bar15')).to_contain_text('Magdeburg')
    expect(p.locator('.ownerContract49')).to_have_count(8)
    expect(p.locator('[data-act="training49"],[data-act="lineups"],[data-act="suggest14"]')).to_have_count(0)


def check(p, folder, role, w, fee):
    office = role == 'kantoor'
    club = 'c95' if office else 'c0'
    before = w['teams'][club]
    group = before['roster']
    q = group[6]
    if office:
        office_screen(p)
        tap(p, 'player:0:Beheer')
        expect(p.locator('#pd12-Beheer')).to_contain_text('Gehuurd van')
        contact = p.locator('#sheet [data-act^="contract27:"]:visible')
        expect(contact).to_have_count(1)
        expect(contact).to_have_attribute('data-act', 'contract27:'+group[0]['id']+':'+club)
        expect(contact).to_have_text('Huurafspraken en contact')
        expect(p.locator('#sheet [data-act^="renew:"],#sheet [data-act^="proposeExit:"],'
                         '#sheet [data-act^="loanout:"],#sheet [data-act^="listplayer:"]')).to_have_count(0)
        part(p, 'Groei')
        expect(p.locator('.blockBook49,#trainattr,#sqRole,#sqKit,.talk31,#pos')).to_have_count(0)
        part(p, 'Beheer')
        expect(contact).to_have_count(1)
        contact.tap()
        expect(p.locator('#sheet .story26')).to_contain_text('75% van het weekloon voor Magdeburg')
        expect(p.locator('#sheet .story26 h3').first).to_have_text(
            group[0]['name']+' · '+w['teams'][group[0]['loan']['owner']]['name'])
        expect(p.locator('#sheet [data-act^="buyloan:"]')).to_have_count(0)
        verify_size(p)
        tap(p, 'close')
        expect(p.locator('.bar15')).to_contain_text('Magdeburg')
        expect(p.locator('.ownerContract49')).to_have_count(8)
    elif role == 'achterstand':
        extra(p, group, True)
        after = state(p, folder)
        assert not after.get('training') and after['teams'][club]['cash'] == before['cash']
        print('Revalidatie en loonachterstand sluiten ongeldige trainingsaanvragen uit.', flush=True)
        return
    else:
        extra(p, group, False)
        set_group(p, group)
        selection(p, group)
        planning(p, group)
        print(role, 'training, rugnummer, aanvoerders, rol, advies, vervanging, planning, vergelijking en kleedkamer', flush=True)
    players(p, role, group)
    paid = 0 if office else fee
    for reload in (False, True):
        save = state(p, folder, reload)
        assert save['club'] == 'c0' and save['day'] == w['day']
        t = save['teams'][club]
        assert round(before['cash']-t['cash'], 3) == paid
        saved = {a['id']: a for a in t['roster']}
        for a in group:
            player = saved[a['id']]
            assert a['week17'] == player['week17'] and a['mood17']['role'] == player['mood17']['role']
            assert player['contract'] == a['contract']+int(a==group[4])
        assert not saved[group[4]['id']]['terms20'].get('extend')
        listing = save['saleListings'][group[5]['id']]
        assert listing['ask'] == 825 and listing['owner'] == club
        assert saved[q['id']]['rentList49'] == dict(club=club, year=w['year'])
        assert not saved[q['id']].get('loan')
        if office:
            assert not save.get('training') and not t.get('course12')
            assert t['boss20']['id'] == before['boss20']['id']
            for field in ('cash','roster','captain21','lineups','course12'):
                assert w['teams']['c0'].get(field) == save['teams']['c0'].get(field), field
            continue
        training = save['training']
        assert training['id'] == q['id'] and training['attr'] == 'aim'
        assert training['slots49'] == '+++-+-+' and training['paid49'] == t['flows']['projects'] == fee
        assert saved[q['id']]['mood17']['plan14'] == 5 and t['shirts14'][q['id']] == 98
        assert [t[k] for k in ('captain21','vice14','third14')] == [group[i]['id'] for i in (6,2,3)]
        assert t['lineups']['2']['players'] == [group[i]['id'] for i in (0,6,2,3,4)]
        assert [q['id'] for q in t['roster'][:5]] == [group[i]['id'] for i in (8,6,2,3,4)]
        assert group[0]['id'] not in t['lineups']['1']['players'] and t.get('meeting21')
    if office:
        office_screen(p)
    else:
        tap(p, 'tab:Selectie')
        expect(p.locator('.trainLink49')).to_contain_text(q['name'])
        profile(p, q, 'Groep')
        expect(p.locator('#sqRole')).to_have_value('5')
        expect(p.locator('#sqCaptain')).to_have_value('1')
        expect(p.locator('#sqKit')).to_have_value('98')
        tap(p, 'close')
    players(p, role, group, remove=True)
    cleaned = state(p, folder)
    assert group[5]['id'] not in cleaned.get('saleListings', {})
    now = cleaned['teams'][club]
    assert not next(a for a in now['roster'] if a['id']==q['id']).get('rentList49')
    assert now['cash'] == t['cash']
    print(role, 'cluboptie eenmaal, geen verdere looptijd of loon gewijzigd, verkoop- en huurstatus na hervatting ingetrokken, kosten in euro’s', paid*1000, flush=True)


def run(archive):
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp)
        cases = examples(archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for role, fee in cases.items():
                with install(browser, archive, touch=True) as page:
                    page.emulate_media(reduced_motion='reduce')
                    page.set_viewport_size(dict(width=320 if role in ('trainer','kantoor') else 412, height=800))
                    path = folder/(role+'.gz')
                    w = json.loads(gzip.decompress(path.read_bytes()))['w']
                    load(page, path)
                    page.set_default_timeout(20000)
                    check(page, folder, role, w, fee)
        finally:
            browser.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('archive', nargs='?', default=ZIP, type=Path)
    run(parser.parse_args().archive)
