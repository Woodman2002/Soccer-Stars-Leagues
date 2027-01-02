"""Eerste signalen, herhaling en alle boedels uit eigen, vertrouwde meetreeksen.
python3 -B tools/insolventie334.py BRON UITVOER
Geschikt voor de afgesloten reeksen 121, 257 en kasmeting332 mét signalen334.
Geen simulatie. Node leest enkel het eigen binaire herstelpunt.
"""
import csv
import gzip
import io
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs/meting-3.0'
ACT = dict(warning='waarschuwing', plan='herstelplan', oversight='toezicht',
           limit='uitgavenbeperking', ban='verbod', points='puntenaftrek',
           drop='degradatie', refuse='hogere licentie geweigerd', bankrupt='failliet')
YEAR_DATES = 173  # d0 t/m d172, een kalender met 173 meetdatums per jaar
BLOCK = dict(loon='loon spelers trainer kas_loon bron', krediet='krediet toets tekort kas_toets loon_toets reden',
             maatregel='maatregel type grond', waarschuwing='waarschuwing')
HISTORY = """
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const path=process.argv[1],b=file(path),s=deserialize(path.endsWith('.gz')?unpack(b):b),w=s.w;
const games={};
for(const h of w.history){
 const n=games[h.year]={};
 function count(a,b,type,forfeit){
   if(type==='intl'||forfeit)return;
   for(const id of [a,b])n[id]=(n[id]||0)+1;
 }
 for(const r of h.scores)count(r[0],r[1],r[5],r[10]);
 for(const r of h.reports)count(r.h,r.a,r.type,r.forfeit14);
}
console.log(JSON.stringify({year:w.year,day:w.day,seed:w.seed,build:s.source?.build??s.build,
  solo:!!(w.unemployed20&&!w.coach&&!w.owner21?.active&&!w.custom&&!w.long16),
  games,decisions:w.decisions11||[],estates:w.estates22||[]}));
"""


def eur(x):
    return round((x or 0) * 1000)


def date(y, d):
    return f'S{y} d{d}'


def read(path):
    with gzip.open(path) as f:
        return json.load(f)


def table(file):
    with (DOCS / file).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def write(folder, name, rows, header=None):
    text = io.StringIO(newline='')
    writer = csv.DictWriter(text, fieldnames=header or rows[0], delimiter=';', lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    buf = text.getvalue().encode()
    (folder / name).write_bytes(gzip.compress(buf, mtime=0) if name.endswith('.gz') else buf)


def readings(src, y, old, code):
    """Sorteer waarnemingen met gelijke datum volgens de historische bronvolgorde.
    Dagsaldo en kortdurende waarnemingen houden elk hun eigen functie.
    """
    fees, loans, day, forecast, boundary = {}, {}, defaultdict(dict), {}, defaultdict(int)
    opening_pay = {}

    def pay(i, d, phase, row, rank, snapshot=False):
        c, p, t = [eur(row[k]) for k in ('cash', 'players', 'coach')]
        assert 0 <= d < YEAR_DATES and min(p, t) >= 0
        if p + t and (i not in fees or (d, rank) < fees[i][:2]):
            fees[i] = (d, rank, phase, c, p, t)
        if snapshot:
            day[i][d] = bool(p + t)
            if phase == 'opening':
                assert i not in opening_pay
                opening_pay[i] = p, t

    def bank(i, d, phase, row, q):
        c, p, t = [eur(row[k]) for k in ('cash', 'players', 'coach')]
        gap = p + t - c
        if gap > 0:
            assert q is not None, (y, i, d)
            if not q['ok'] and i not in loans:
                assert q['reason']
                loans[i] = (d, phase, gap, c, p+t, q['reason'])
        elif not old and p+t and q and not q['ok']:
            boundary[i] += 1

    if old:
        with gzip.open(src / f'continuity-{y}.jsonl.gz') as f:
            for line in f:
                year, d, phase, i, c, p, t, *_ = json.loads(line)
                assert year == y
                pay(i, d, phase, dict(cash=c, players=p, coach=t), 0 if phase == 'opening' else 5, True)
        with gzip.open(src / f'herstel-{y}.jsonl.gz') as f:
            for line in f:
                q = json.loads(line)
                i, d, phase = q['id'], q['day'], q['event']
                assert q['year'] == y
                if phase == 'opening':
                    assert d == 0 and i not in forecast
                    forecast[i] = eur(q['years'][0]['cash'])
                    bank(i, d, 'opening', q, q['bank'])
                if phase == 'review':
                    r = q['report']
                    assert not r['settlement45'], (y, i, 'geblokkeerde afkoopsom')
                    if eur(r['shortfall']) > 0:
                        assert eur(r['shortfall']) == eur(r['playerDue'])+eur(r['coachDue'])-eur(r['cash'])
                        bank(i, d, 'toezicht', dict(cash=r['cash'], players=r['playerDue'],
                                                  coach=r['coachDue']), q['credit'])
                if q.get('before'):
                    pay(i, d, phase+'-voor', q['before'], 1)
                pay(i, d, phase, q, 2 if phase == 'review' else 3)
        assert forecast.keys() == day.keys()
    else:
        journal = read(src / f'kas-{y}.json.gz')
        if not journal.get('signalen334'):
            raise ValueError(f'Geen volledige dagpeilingen in kas-{y}.json.gz. Niet combineren met dit dossier.')
        assert journal['year'] == y and journal['last'] in (171, 172)
        assert journal['source']['build'] == code and journal['source']['seed'] == 23901
        for q in journal['signalen334']:
            i, d, phase = q['id'], q['day'], q['phase']
            if i not in day:
                assert d == 0 and phase == 'opening'
                opening = journal['opening']['clubs'][i]
                assert [eur(q[k]) for k in ('cash','players','coach')] == [
                    eur(opening[k]) for k in ('cash','playerDue','salaryDue')]
            assert not day[i] or max(day[i]) <= d
            pay(i, d, phase, q, 0, True)
            if not q['insolvent']:
                bank(i, d, phase, q, q['credit'])
        # Laatste stand wordt alleen bij een statuswijziging opnieuw bewaard.
        for i, t in journal['slot']['clubs'].items():
            assert day[i][max(day[i])] == bool(eur(t['playerDue']) + eur(t['salaryDue'])), (y, i)
    return fees, loans, day, forecast, boundary, opening_pay


def signals(y, i, events, book, fees, loans):
    row = {k: '' for names in BLOCK.values() for k in names.split()}
    if i in fees:
        d, _, phase, cash, p, t = fees[i]
        row.update(loon=date(y, d), spelers=p, trainer=t, kas_loon=cash, bron=phase)
    elif book and (p := book.get('balance9')):
        t, w = eur(p['salaryDue']), eur(p['playerDue'])
        if w+t:
            row.update(loon=date(y, 172), spelers=w, trainer=t, kas_loon=eur(book['closing']), bron='jaarafrekening')
    if i in loans:
        d, phase, gap, cash, pay, reason = loans[i]
        row.update(krediet=date(y, d), toets=phase, tekort=gap, kas_toets=cash, loon_toets=pay, reden=reason)
    for q in events:
        if q['action'] in ACT and not row['maatregel']:
            row.update(maatregel=date(y, q['day']), type=ACT[q['action']], grond=q['reason'])
        if q['action'] == 'warning' and not row['waarschuwing']:
            row['waarschuwing'] = date(y, q['day'])
    return row


def describe(row):
    if not row['loon']:
        return ''
    if row['bron'] == 'jaarafrekening':
        return 'Voor het eerst bij de jaarafrekening gemeten'
    if row['bron'] == 'opening':
        return 'Al bij opening onbetaald'
    return ('Roodstand bij de meting' if row['kas_loon']<0 else
            'Kas uitgeput bij de meting' if row['kas_loon']==0 else 'Positieve kas tijdens openstaande betaling')


def activity(book):
    # Zelfde gewone kosten als economie44.py. Vervang betaald loon door opgebouwd spelersloon.
    def total(names):
        return sum(eur(book.get(k)) for k in names.split())
    income = total('income merit sponsor20 gate merch9 goods9 catering37 event9')
    cost = total('operating maintenance playerCost11') - total('repairs37 licence9 coach21 staff20 bonus clubEvents serviceExit44')
    return dict(opbrengst=income, spelerskosten=total('playerCost11'), gewoon=income-cost)


def previous(code, register, cases, years):
    """Aparte aansluiting op reeds gepubliceerde dossiercijfers per rechtspersoon."""
    if code.startswith('99e825dc'):
        labels, end = 'signalen121', 10
        ref = table('signalen121/eerste.csv') + table('signalen121/opvolgers.csv')
        bankrupt = table('duur121/jaren/faillissementen.csv')
        assert {(x['id'], x['uitspraak']) for x in cases} == {
            (x['id'],date(x['seizoen'],x['failliet_dag'])) for x in bankrupt}
    elif code.startswith('b361f12f'):
        labels, end = 'signalen257', 6
        ref = table('duur257/tien/eerste.csv')
        by_case = {(x['id'],x['uitspraak']):x for x in table('duur257/oorzaken/verloop.csv')}
        assert len(by_case) == len(cases)
        for case in cases:
            row = by_case[case['id'],case['uitspraak']]
            for k, old in [('laatste_reeks','laatste_reeks'), ('dagen','dagen'), ('duels_start','duels'),
                           ('gewoon','resultaat_opbouw'), ('opbrengst','gewone_opbrengst'),
                           ('spelerskosten','werkelijk_spelersloon'), ('raming','raming_slot')]:
                assert str(case[k]) == row[old], (case['club'], k, case[k], row[old])
    else:
        raise ValueError('Onbekende historische meetreeks.')
    old_years = table(labels+'/clubjaren.csv')
    assert len(old_years) == sum(y <= end and any(x[k] for k in BLOCK) for (y, i),x in years.items())
    for row in old_years:
        y = int(row['jaar'])
        check = years[y, row['id']]
        for field in [k for names in BLOCK.values() for k in names.split()]:
            value = row[field]
            if field in BLOCK and value:
                value = date(y, value)
            assert str(check[field]) == value, (y, row['club'], field, check[field], value)
    target = {(x['id'], x['vanaf']):x for x in ref}
    assert len(target) == len(ref) == len(register)
    for x in register:
        prior = target[x['id'],str(x['vanaf'])]
        # In signalen121 is 'tot' de meetgrens (S10), 'failliet' het laatste eigen jaar.
        if code.startswith('99e825dc') and prior['failliet']:
            assert prior['tot'] == '10'
            prior = dict(prior, tot=prior['failliet'])
        for k, value in x.items():
            if k in prior:
                assert str(value) == prior[k], (x['club'], k, value, prior[k])
        # Pas na aansluiting op datum, bron en bedragen de oude verklaring
        # voor de loonpost overnemen. Het latere dagboek geeft geen premiesoort.
        if x['bron']=='jaarafrekening':
            assert x['spelers']==0 and sum(map(int,re.findall(r'\d+',prior['grond_loon'])))==x['trainer']
        x['grond_loon'] = prior['grond_loon']


CASE = ('jaar id club vanaf uitspraak loon krediet maatregel waarschuwing laatste_reeks dagen '
        'duels_start raming opbrengst spelerskosten gewoon duels spelers_d0 kas_d0 loon_d0 '
        'krediet_d0 termijn jaarlijks tekort dekking slottekort slotdekking '
        'spelers trainer roodstand hoofdsom termijnen claims betaald open herstart').split()


def report(record, x, streak, years, warnings, n):
    y, i, d = x['year'], x['id'], x['day']
    r = x['review43']
    current = years[y, i]
    start = years.get((streak[0], i), {}) if streak else {}
    gap, cover = eur(r['shortfall']), eur(r.get('eligible44', r['total']))
    assert r['failed'] and gap > cover
    assert eur(r['playerDue'])+eur(r['coachDue'])-eur(r['cash']) == gap
    gross = sum(eur(r[k]) for k in ('property', 'cancel44', 'freed44', 'forced44', 'players',
                                   'secured44', 'receipts', 'near', 'credit'))
    assert gross == eur(r['total'])
    reduction = eur(r['players'])-eur(r['supported44']) if r.get('stalled44') else 0
    assert cover == gross - reduction
    final, final_cover = eur(r['finalShortfall']), ''
    if r['annual']:
        final_cover = eur(r['finalCoverage44'])
        assert final > final_cover
    else:
        assert warnings and warnings[-1][0] + warnings[-1][1] <= d, (i, y, d, warnings)
    claims = defaultdict(int)
    for line in x['creditors11']:
        claims[line['kind']] += eur(line['amount'])
    assert not set(claims) - {'players','salary','overdraft','principal','transfer'}
    total, paid = eur(x['claims11']), eur(x['paid11'])
    assert total == sum(claims.values()) == paid + eur(x['unpaid11'])
    assert total == final + claims['principal'] + claims['transfer'], (y, i, total, final)
    assert paid == sum(eur(p['amount']) for p in x['payments11']) <= eur(x['received'])
    paid = sum(eur(p['amount']) for p in x['payments11'] if p['year'] <= n)
    return dict(jaar=y, id=i, club=record['club'], vanaf=record['vanaf'], uitspraak=date(y,d),
                **{k:record[k] for k in BLOCK}, laatste_reeks=date(*streak) if streak else '',
                dagen=YEAR_DATES*(y-streak[0])+d-streak[1] if streak else 0,
                duels_start=start.get('duels',''),
                **{k:start.get(k,'') for k in ['raming','opbrengst','spelerskosten','gewoon']},
                **{k:current[k] for k in ['duels','spelers_d0','kas_d0','loon_d0']},
                krediet_d0=int(current['krediet']==date(y,0) and current['toets']=='opening'),
                termijn=warnings[-1][0] if warnings else '', jaarlijks=int(r['annual']),
                tekort=gap, dekking=cover, slottekort=final, slotdekking=final_cover,
                spelers=claims['players'], trainer=claims['salary'], roodstand=claims['overdraft'],
                hoofdsom=claims['principal'], termijnen=claims['transfer'], claims=total,
                betaald=paid, open=total-paid, herstart=int(bool(x.get('restarted43'))))


def groups(years):
    """Vergelijk uitkomsten zonder dezelfde club kunstmatig één keer te tellen."""
    data = list(years.values())
    credit = [x for x in data if x['toets']=='opening']
    tiny = [x for x in credit if x['spelers_d0'] < 5]
    tests = {
        'alle clubjaren': data,
        'opening met tekort': [x for x in data if x['loon_d0']>x['kas_d0']],
        'opening met loonachterstand': [x for x in data if x['loon_d0']],
        'opening met 0–4 spelers': [x for x in data if x['spelers_d0']<5],
        'opening met negatieve banktoets': credit,
        'negatief en 0–4 spelers': tiny,
        'negatief en 5+ spelers': [x for x in credit if x['spelers_d0']>=5],
        'negatief en 0–4 spelers, daarna gespeeld': [x for x in tiny if x['duels']],
        'negatief en 0–4 spelers, daarna geen duel': [x for x in tiny if not x['duels']],
        'opgebouwd spelersloon boven gewone opbrengst': [x for x in data if x['spelerskosten']>x['opbrengst']],
        'laatste hersteltermijn': [x for x in data if x['termijn']],
    }
    return [dict(groep=key, clubjaren=len(rows),
                 failliet=sum(x['failliet'] for x in rows),
                 loon_open_zonder_boedel=sum(bool(x['loon_slot']) for x in rows),
                 loon_voldaan_zonder_boedel=sum(x['loon_slot']==0 for x in rows))
            for key,rows in tests.items()]


def run(src, out):
    if not __debug__:
        raise ValueError('Laat alle controles actief, dus geen -O.')
    old = (src / 'continuity-1.jsonl.gz').is_file()
    if old:
        n = 10
        path = src / 'after-10.v8'
    else:
        data = json.loads((src / 'jaren.json').read_text())
        n = data['year']-1
        assert n and len(data['years']) == n and not data.get('ingreep')
        path = src / f'opening-{n+1}.v8.gz'
        if not path.is_file():
            path = src / 'laatste.v8.gz'
    state = json.loads(subprocess.check_output(['node','--input-type=module','-e',HISTORY,str(path)]))
    code = state['build']
    assert state['year'] == n+1 and state['seed'] == 23901 and state['solo']
    if not old:
        assert data['build'] == code
    events, estates = defaultdict(list), {}
    for q in state['decisions']:
        if q['year']>n:
            continue
        assert 1 <= q['year'] <= n and 0 <= q['day'] < YEAR_DATES
        events[q['year'],q['id']].append(q)
    for x in state['estates']:
        if x['year']>n:
            continue
        key = x['year'], x['id']
        assert key not in estates
        estates[key] = x
    assert sorted((q['year'],q['id'],q['day']) for q in state['decisions'] if q['year']<=n and q['action']=='bankrupt') == sorted(
        (y, i, x['day']) for (y, i), x in estates.items())
    years, current, streak, incoming = {}, {}, {}, {}
    register, cases, summary = [], [], []
    supervision = set()
    for y in range(1, n+1):
        a, b = [read(src / f'season-{y}-{k}.json.gz') for k in ('opening','cash')]
        assert all(q['build'] == code and q['year'] == y and q['seed'] == state['seed'] for q in (a,b))
        assert not b['issues'] and len(a['clubs']) == 272 and a['clubs'].keys() == b['clubs'].keys()
        fees, loans, day, forecast, boundary, opening_pay = readings(src,y,old,code)
        assert a['clubs'].keys() == day.keys()
        this = []
        for i, t in a['clubs'].items():
            key = y, i
            led = b['clubs'][i]
            book = led['ledger']
            assert led['name'] == t['name']
            kas, owed = eur(t['cash']), eur(t['arrears'])
            if y > 1:
                assert incoming[i] == (kas, owed), (key, incoming[i], kas, owed)
            incoming[i] = eur(led['cash']), eur(led['arrears'])
            decisions = events[key]
            assert all(q['name']==t['name'] for q in decisions)
            assert [q['day'] for q in decisions] == sorted(q['day'] for q in decisions)
            row = signals(y, i, decisions, book, fees, loans)
            if i not in current:
                record = dict(id=i, club=t['name'], land=t['country'], vanaf=y, tot=y,
                              **{k:'' for k in row}, failliet='')
                register.append(record)
                current[i] = record
            record = current[i]
            assert record['club'] == t['name']
            record['tot'] = y
            for k, group in BLOCK.items():
                if row[k] and not record[k]:
                    record.update({field:row[field] for field in group.split()})
            estate = estates.get(key)
            warnings = [(q['day'], int(re.search(r'van (\d+) dagen', q['reason'])[1]))
                        for q in decisions if q['action']=='oversight' and
                        q['reason'].startswith('Hersteltermijn van')]
            carry = i in supervision
            for q in decisions:
                if q['action'] in ACT:
                    supervision.add(i)
                if q['action'] in ('clear','bankrupt'):
                    supervision.discard(i)
            balance = book['balance9']
            players, coach = opening_pay[i]
            assert players+coach == owed, (y, i, players, coach, owed)
            end_pay = eur(estate['unpaidPlayers11'] if estate else balance['playerDue'])
            paid = eur(book.get('payroll'))
            assert players+eur(book.get('playerCost11')) == paid+end_pay, (key, 'spelersloon')
            annual = dict(jaar=y, id=i, club=t['name'], vanaf=record['vanaf'], **row,
                          eerder_toezicht=int(carry), termijn=int(bool(warnings)), toetsgrens=boundary[i],
                          duels=state['games'][str(y)].get(i,0), spelers_d0=len(t['roster']),
                          kas_d0=kas, loon_d0=owed, raming=forecast.get(i,''), **activity(book),
                          spelerloon_d0=players, spelerloon_betaald=paid, spelerloon_open=end_pay,
                          loon_slot=eur(balance['playerDue'])+eur(balance['salaryDue']) if not estate else '',
                          failliet=int(bool(estate)))
            years[key] = annual
            this.append(annual)
            # Laatste stand van een meetdag, niet het hoogste bedrag binnen die dag.
            assert 0 in day[i]
            pending = False
            for d in range(estate['day'] if estate else YEAR_DATES):
                pending = day[i].get(d, pending)
                if pending:
                    streak.setdefault(i, (y, d))
                else:
                    streak.pop(i, None)
            if estate:
                record['failliet'] = y
                cases.append(report(record, estate, streak.get(i), years, warnings, n))
                del current[i]
                streak.pop(i, None)
                assert i not in supervision
        summary.append(dict(jaar=y, clubs=len(this),
                            **{k:sum(bool(x[k]) for x in this) for k in BLOCK},
                            krediet_door_jaarslot=sum(x['reden']=='De jaarafsluiting is begonnen.' for x in this),
                            met_signaal=sum(any(x[k] for k in BLOCK) for x in this),
                            alleen_voortgezet=sum(x['eerder_toezicht'] and not x['maatregel'] for x in this),
                            **{k:sum(bool(x[k]) for x in this) for k in ('termijn','loon_slot','failliet','toetsgrens')}))
    assert len(cases) == len(estates) and len(years) == 272*n and events.keys() == years.keys()
    if old:
        previous(code, register, cases, years)
    else:
        for x in register:
            x['grond_loon'] = describe(x)
    out.mkdir(parents=True, exist_ok=True)
    write(out, 'eerste.csv', sorted(register, key=lambda x:(x['club'], x['vanaf'])))
    write(out, 'faillissementen.csv', sorted(cases, key=lambda x:(x['jaar'], x['club'])), CASE)
    write(out, 'clubjaren.csv.gz', list(years.values()))
    write(out, 'seizoenen.csv', summary)
    write(out, 'groepen.csv', groups(years))
    meta = dict(build=code, seed=state['seed'], jaren=n, bron='continuity en herstel' if old else 'signalen334',
                rechtsopvolgers=len(register)-272, uitspraken=len(cases), clubs=len({x['id'] for x in cases}))
    (out / 'meting.json').write_text(json.dumps(meta, indent=2)+'\n')
    print(meta)


if __name__ == '__main__':
    run(*map(Path,sys.argv[1:]))

