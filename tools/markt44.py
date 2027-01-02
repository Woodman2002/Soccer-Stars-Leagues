"""Read-only extension of markt43.py. Run marktkopie44.mjs first.
Arguments: observer folder, report folder. Money on CSV rows is in euros.
--prepare caches completed seasons off-site without requiring the CSV files.
"""
import csv
import gzip
import json
import math
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path

args = [x for x in sys.argv[1:] if x != '--prepare']
src = Path(args[0] if args else 'dist/sim-23901-20')
out = Path(args[1] if len(args) > 1 else '../Onderzoek-2.44/data')
out.mkdir(exist_ok=True, parents=True)
cache = src.parent / (src.name + '-markt44-cache')
cache.mkdir(exist_ok=True)
end = 0
while end < 10 and (src/f'after-{end+1}.v8').exists() and (src/f'season-{end+2}-opening.json.gz').exists():
    end += 1
years = range(1, end + 1)


def load(path):
    with gzip.open(path) as f:
        return json.load(f)


def read(key):
    with (out / ('markt43-' + key + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def write(key, fields, rows):
    with (out / ('markt44-' + key + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f, delimiter=';')
        names = fields.split()
        writer.writerow(names)
        for row in rows:
            assert len(row) == len(names), (key, row)
            writer.writerow([str(round(x, 4)).replace('.', ',') if isinstance(x, float) else x for x in row])


def eur(x):
    return round(x * 1000, 2) if x is not None else None


def number(x):
    return float(x.replace(',', '.')) if x else None


def fmt(x, digits=1):
    if x is None:
        return '–'
    if isinstance(x, str):
        return x
    if isinstance(x, int):
        digits = 0
    return f'{x:,.{digits}f}'.translate(str.maketrans(',.', '.,'))


def pct(x, y):
    return fmt(x * 100 / y) + '%' if y else '–'


def med(values):
    rows = [x for x in values if x is not None]
    return statistics.median(rows) if rows else None


def table(header, rows):
    output = ['| ' + header.replace('|', ' | ') + ' |', '|' + '---|' * len(header.split('|'))]
    for row in rows:
        assert len(row) == header.count('|') + 1, (header, row)
        output.append('| ' + ' | '.join(map(fmt, row)) + ' |')
    return '\n'.join(output)


def weeks(day):
    paydays = [math.floor(i * 172 / 52 + .5) for i in range(53)]
    a = max(i for i, d in enumerate(paydays) if d <= day)
    return 52 if a == 52 else a + (day - paydays[a]) / (paydays[a + 1] - paydays[a])


def reduce_year(year):
    # A worker may flush closing events after it has advanced the calendar.
    # Cache only the rows of the completed year and arrivals at the next opening.
    source = src / f'season-{year}-events.jsonl.gz'
    log = src / f'herstel-{year}.jsonl.gz'
    fingerprint = [3, source.stat().st_size, source.stat().st_mtime_ns, log.stat().st_size, log.stat().st_mtime_ns]
    target = cache / f'{year}.json.gz'
    if target.exists():
        result = load(target)
        if result.get('fingerprint') == fingerprint:
            return result
    print('Markt S' + str(year), flush=True)
    stats, dates = defaultdict(Counter), defaultdict(dict)
    seen, attention, last = defaultdict(set), defaultdict(dict), {}
    labels = ['entry', 'packages', 'priors', 'races', 'loans', 'free', 'regular', 'ends', 'renew', 'exits', 'pressure']
    data = {label: [] for label in labels}
    data['fingerprint'] = fingerprint
    opening = load(src / f'season-{year}-opening.json.gz')
    squads = {c: [[p['id'], p['rating']] for p in t['roster']] for c, t in opening['clubs'].items()}
    quotes, planned, renewal = {}, {}, {}
    with gzip.open(log) as stream:
        for line in stream:
            if b'"event":"entry"' not in line:
                continue
            e = json.loads(line)
            if e['year'] == year:
                pids = [p for p, contract, injury, suspended, owner, slot in e['roster']
                        if slot is None and (contract or 0) > 0 and owner != e['id'] and (injury or 0) <= e['day'] and (suspended or 0) <= e['day']]
                data['entry'].append([e['id'], e['day'], e.get('watch'), pids, e['pending'], e.get('venues')])
    for n in (year, year + 1):
        with gzip.open(src / f'season-{n}-events.jsonl.gz') as stream:
            for line in stream:
                if n == year + 1 and b'"year":' + str(year + 1).encode() + b',' in line[:20] and b'"event":"pre-arrival"' not in line:
                    if b'"day":0,' not in line[:35]:
                        break
                    continue
                e = json.loads(line)
                event, t, p, day = e['event'], e.get('club'), e.get('player'), e['day']
                if event == 'pre-arrival' and e['year'] == year + 1:
                    data['ends'].append(e)
                    continue
                if e['year'] != year:
                    continue
                if event == 'payment-risk44':
                    data['pressure'].append(e)
                    continue
                if 'squad' in e:
                    # A batch arrival is not an isolated change. Keep the complete
                    # preceding roster and the contemporaneous departures.
                    for arrival in e['arrive']:
                        data['free'].append([day, t, arrival[0], squads.get(t, []), [a[:2] for a in e['squad']],
                                             [a[:2] for a in e['out']], len(e['arrive'])])
                    squads[t] = [a[:2] for a in e['squad']]
                    continue
                s = stats[t]
                if event == 'negotiation':
                    person = seen[t]
                    s['calls'] += 1
                    s['before'] += day <= 17
                    s['positive'] += e['accepted']
                    s['early'] += e['accepted'] and day <= 17
                    if not e['accepted']:
                        s[e.get('rejection', 'unknown')] += 1
                    if p in person:
                        s['repeat'] += 1
                    key = (t, p)
                    terms = tuple(e.get(k) for k in ('plays', 'fee', 'duration', 'proposedWeekly', 'proposedSigning',
                                                     'rejection', 'reason', 'role', 'accepted'))
                    if key in last:
                        s['same'] += terms == last[key][0]
                        s['same_cash'] += terms == last[key][0] and e['cash'] == last[key][1]
                        s['turned'] += last[key][2] is False and e['accepted']
                    last[key] = (terms, e['cash'], e['accepted'])
                    person.add(p)
                    dates[t].setdefault('first', day)
                    dates[t]['last'] = day
                    if not e.get('plays'):
                        alternative = attention[p].setdefault(t, {})
                        alternative.update(day=day, ok=e['accepted'], fail=e.get('rejection'),
                                           reason=e.get('reason'), cash=e['cash'], wage=e.get('proposedWeekly'))
                elif event == 'follow':
                    s['seen'] += 1
                    if not e.get('plays'):
                        attention[p].setdefault(t, {}).setdefault('follow', day)
                elif event == 'signed' and p in attention and t != e.get('prior'):
                    data['priors'].append([day, p, t, attention.pop(p)])
                elif event == 'fee-opening':
                    key = (t, p, e['prior'])
                    if key not in quotes:
                        # A foreign host has no sale price for a borrowed player.
                        # Keep a missing quote distinct from an explicit zero.
                        quotes[key] = [day, e['marketValue'], e.get('ask'), e['openingFee'], e['estimate'], e['rating'], 0]
                    quotes[key][-1] += 1
                elif event in ('transfer-proposal', 'free-proposal'):
                    route = 'koop' if event == 'transfer-proposal' else 'vrij'
                    s[route] += 1
                    s['early_bid'] += day <= 17
                    if route == 'vrij':
                        attention[p].setdefault(t, {})['bid'] = day
                    else:
                        data['regular'].append(e)
                    if not e['held']:
                        data['races'].append([day, p, route, t, [[t, day, True, None]]])
                elif event == 'live-choices44' and e['bids']:
                    route = 'vrij' if e['bids'][0]['owner'] == 'free' else 'koop'
                    data['races'].append([day, p, route, t, [[x['club'], x.get('day'), x['valid'], None] for x in e['bids']]])
                elif event == 'cross-resolution':
                    bids = [[x['to'], x.get('day'), v['valid'], v.get('reason')] for x, v in zip(e['offers'], e['valid44'], strict=True)]
                    data['races'].append([day, p, 'extern', (e.get('flow') or {}).get('to'), bids])
                elif event == 'pre-offer':
                    s['pre'] += e['submitted']
                elif event == 'international-offer':
                    s['foreign'] += not e.get('refused') and not e.get('expiry')
                elif event == 'pre-decision' and e.get('winner'):
                    data['ends'].append(e)
                elif event == 'pre-cancel44':
                    data['ends'].append(e)
                elif event == 'loan-list':
                    data['loans'].append(e)
                elif event == 'package44':
                    data['packages'].append(e)
                elif event == 'renewal':
                    rec = renewal.setdefault((t, p), [day, day, 0, 0, 0, None, None, None, None, None])
                    rec[1] = day
                    rec[2] += 1
                    rec[3] += int(e['accepted'])
                    variants = e['review'].get('variants44', [])
                    rec[4] += len(variants)
                    rec[5] = dict(Counter(x.get('decision') for x in variants))
                    if e['accepted']:
                        rec[6:] = [e.get('oldRole'), e.get('role'), e['rivals'], day]
                elif event == 'retention':
                    rec = planned.setdefault((t, p), [day, None, 0, 0, 0, None, None, None, None, None])
                    rec[1] = day
                    rec[2] += 1
                    rec[3] += int(bool(e.get('retain')))
                    rec[4] += int(bool(e.get('exit')))
                    rec[5:] = [e.get(k) for k in ('request', 'cause', 'status', 'listed', 'promise')]
    data['exits'] = [[t, p, *r] for (t, p), r in planned.items()]
    data['renew'] = [[t, p, *r] for (t, p), r in renewal.items()]
    data['stats'] = {t: {**s, **dates[t], 'unique': len(seen[t])} for t, s in stats.items() if t}
    data['quotes'] = [[*k, *v] for k, v in quotes.items()]
    with gzip.open(target, 'wt', compresslevel=1) as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    return data


if '--prepare' in sys.argv:
    for y in years:
        reduce_year(y)
    sys.exit(0)
if end == 0:
    sys.exit('Nog geen volledige seizoenen')

starts = {y: load(out / f'markt44-open-{y}.json.gz') for y in range(1, end + 2)}
assert len({r['build'] for r in starts.values()}) == 1
clubs = {k: v['name'] for k, v in starts[1]['clubs'].items()}


def label(t):
    return clubs.get(t, t)


def short(ppl):
    return ', '.join(ppl)


def rated(ppl):
    return short(f'{p} ({r})' for p, r in sorted(ppl, key=lambda a: -a[1]))


def order(rows):
    return sorted(rows, key=lambda r: -r[1])


tx = read('transacties')
contracts = read('afspraken')
renewals = read('verlengingen')
spells = read('vrijgave')
books = {(int(b['seizoen']), b['club']): b for b in read('clubs')}
sales = {(int(x['seizoen']), x['speler'], x['naar'], x['van']): x for x in tx if x['route'] == 'koop'}
statuses = {(int(x['seizoen']), x['speler'], x['club'], int(x['dag'])): x for x in contracts if x['handeling'] == 'Voorcontract'}
moves = defaultdict(list)
for x in tx:
    moves[int(x['seizoen']), x['naar']].append(x)
funnel = []
panels = []
rosters = []
rivals = []
races = []
pre = []
packages = []
loans = []
repeat_buys = []
estimates = []
exits = []
timing = []
seen_risk = set()
transfers = {}
terms = {}
first_contact = {}
same_year = {}
for y in years:
    data = reduce_year(y)
    entry = {row[0]: row[1:] for row in data['entry']}
    for t, name in clubs.items():
        opening = starts[y]['clubs'][t]
        stats = Counter(data['stats'].get(t, {}))
        book = books[y, t]
        assert stats['calls'] == int(book['overleg']) and stats['positive'] == int(book['persoonlijk_akkoord']), (y, t)
        assert stats['calls'] == stats['unique'] + stats['repeat']
        s = moves[y, t]
        day, watch, people, pending, venues = entry.get(t, [None, None, [], None, None])
        predicted = opening['five'] + opening['bench']
        all_before = [x for x in s if int(x['dag']) <= 17]
        eligible = sum(x['speler'] in people for x in all_before) if day is not None else None
        funnel.append([y, t, name, opening['div'], len(opening['owned']), int(opening['ban']), opening['level'],
                       *[stats[k] for k in ('seen', 'calls', 'unique', 'positive', 'repeat', 'same', 'same_cash', 'turned',
                                            'player', 'wage', 'budget', 'permit', 'owner', 'before', 'early',
                                            'early_bid', 'koop', 'vrij', 'pre', 'foreign')],
                       len(s), len(all_before), eligible, day, len(people) if day is not None else None, watch,
                       stats.get('first'), stats.get('last')])
        panels.append([y, t, name, opening['year'], opening['venue'], short(opening['five']), short(opening['bench'][:2]),
                       short(opening['bench'][2:]), short(opening['injuries']), day, short(people), watch, pending, venues,
                       short(sorted(set(predicted)-set(people))) if day is not None else None,
                       short(sorted(set(people)-set(predicted))) if day is not None else None])
    for e in data['pressure']:
        # A negotiation can compare one proposal more than once.
        # Distinguish the day of the decision from the day of the peak.
        assert e['day'] <= e['first'] <= e['peakDay']
        assert e['extra'] > 0 and abs(e['peak'] - e['without'] - e['extra']) < .0001
        key = tuple(sorted(e.items()))
        if key in seen_risk:
            continue
        seen_risk.add(key)
        timing.append([y, e['day'], e['club'], label(e['club']), e['player'], e['route'], e.get('risk'), e.get('finance'),
                       eur(e['cash']), eur(e['fee']), eur(e.get('weekly')), e.get('role'), e.get('years'), e.get('share'),
                       e.get('mandatory'), eur(e.get('instalment', 0)), e.get('start'), e['first'], e['peakDay'],
                       eur(e['without']), eur(e['extra']), eur(e['peak']), e['penalty'], eur(e['reserved']), eur(e['reservedPay'])])
    for e in data['packages']:
        variants = e['alternatives']
        chosen = set(e.get('chosen', []))
        for candidate in variants or [{}]:
            selected = candidate.get('players', [])
            opts = [r for r in e['options'] if r[0] in selected]
            packages.append([y, e['day'], e['club'], label(e['club']), eur(e['cash']), eur(e['held']), eur(e['heldPay']),
                             len(e['options']), len(variants), short(selected), int(bool(selected) and set(selected) == chosen),
                             candidate.get('ok'), candidate.get('reason'), eur(candidate.get('weekly')),
                             eur(candidate.get('fee')), eur(candidate.get('instalment')), eur(candidate.get('room')),
                             candidate.get('day'), eur(candidate.get('cash')), eur(candidate.get('withoutEntry')),
                             ' / '.join(f'{r[0]} {r[1]} {eur(r[2])} {eur(r[3])} {r[4]} {eur(r[5])}' for r in opts),
                             eur(candidate.get('firstPay')), eur(candidate.get('promotion')),
                             ' / '.join(f"{r['day']} {eur(r['fee'])}" for r in candidate.get('payments', [])), candidate.get('warning'), eur(e.get('heldLater', 0))])
    for e in data['loans']:
        loan = e['options'][0]
        other = e['choices'][0] if e['choices'] else [None] * 6
        loans.append([y, e['day'], e['club'], label(e['club']), len(e['options']), e['chosen'],
                      len(e['choices']), loan[0], loan[1], eur(loan[2]), loan[3], loan[4], *loan[5:9],
                      other[0], other[1], eur(other[2]), eur(other[3]), other[4], other[5]])
    for day, pid, route, winner, bids in data['races']:
        dates = {d for _, d, ok, _ in bids if ok and d is not None}
        valid = {t for t, _, ok, _ in bids if ok}
        races.append([y, day, pid, route, len({r[0] for r in bids}), len(valid), len(dates), winner, label(winner),
                      short(f'{t} d{d if d is not None else "?"}' for t, d, ok, _ in bids if ok),
                      short(f'{t} d{d} {why or ""}' for t, d, ok, why in bids if not ok)])
    signed = {e['player']: e for e in data['ends'] if e['event'] == 'pre-decision'}
    ended = {e['player']: e for e in data['ends'] if e['event'] != 'pre-decision'}
    for pid in sorted(set(signed) | set(ended)):
        a, b = signed.get(pid, {}), ended.get(pid, {})
        winner = a.get('winner', b.get('to'))
        prior = a.get('club', b.get('prior', b.get('from')))
        day = a.get('day', b.get('signed'))
        status = 'faillissement' if b.get('event') == 'pre-cancel44' else b.get('why', 'onbekend')
        row = next((x for x in a.get('offers', []) if x[0] == winner), [None]*5)
        pre.append([y, day, pid, prior, label(prior), winner, label(winner), eur(row[4] if row[4] is not None else b.get('signing')),
                    eur(row[1] if row[1] is not None else b.get('weekly')), row[2] or b.get('years'), status,
                    b.get('year'), b.get('day'), label(b.get('club')), int((y, pid, winner, day) in statuses)])
    for t, p, seller, day, signal, ask, offered, estimate, rating, n in data['quotes']:
        deal = sales.get((y, p, t, seller))
        estimates.append([y, day, p, t, seller, estimate, rating, n, eur(signal), eur(ask), eur(offered),
                          number(deal['som']) if deal else None, deal and deal['dag']])
    for e in data['regular']:
        transfers[y, e['player'], e['club'], e['prior']] = e
    for day, p, t, records in data['priors']:
        first_contact[y, p, t, day] = records
    for t, p, *r in data['renew']:
        terms[y, t, p] = r
    for t, p, *r in data['exits']:
        exits.append([y, t, label(t), p, *r, *terms.get((y, t, p), [None] * 10)])
    arrivals = defaultdict(list)
    for row in data['free']:
        arrivals[row[1], row[2]].append(row)
    for t in clubs:
        for x in moves[y, t]:
            if x['route'] != 'vrij':
                continue
            d, p = int(x['dag']), x['speler']
            trace = first_contact.get((y, p, t, d), {})
            for rival, record in trace.items():
                if rival == t:
                    continue
                old = starts[y]['clubs'].get(rival, {}).get('quality')
                new = starts[y]['clubs'][t]['quality']
                stronger = int(old > new) if old and new else None
                rivals.append([y, d, p, t, rival, stronger, record.get('follow'), record.get('day'), record.get('ok'),
                               record.get('fail'), record.get('reason'), eur(record.get('cash')), eur(record.get('wage')), record.get('bid')])
            event = next((r for r in arrivals[t, p] if r[0] >= d), None)
            old, after, outgroup = [order(r) for r in event[3:6]] if event else [[], [], []]
            fifth = old[4] if len(old) >= 5 else [None, None]
            rank = next((i + 1 for i, row in enumerate(after) if row[0] == p), None)
            # Controlled removal holds all contemporaries fixed. With fewer
            # than six players the comparison lacks a complete replacement.
            peers = [r for pid, r in after if pid != p]
            change = (sum(r for _, r in after[:5]) - sum(peers[:5]))/5 if len(peers) >= 5 else None
            rosters.append([y, d, p, x['naam'], t, label(t), event and event[0], event and event[-1],
                            *fifth, rated(old[5:7]), rated(outgroup), rated(after[:7]), rank, change,
                            x['pakket_euro'], x['minuten_club_in_seizoen'], len(trace)])
    for x in [r for r in tx if int(r['seizoen']) == y]:
        p, t, d = x['speler'], x['naar'], int(x['dag'])
        if x['route'] == 'vrij':
            same_year[y, p, t] = x
        elif x['route'] == 'koop':
            former = same_year.pop((y, p, x['van']), None)
            if not former:
                continue
            joined = int(former['dag'])
            contact = first_contact.get((y, p, x['van'], joined), {}).get(t, {})
            old = number(former['weekloon'])
            bonus = number(former['tekengeld'])
            fee = number(x['som'])
            exposure = (weeks(d)-weeks(joined))*old if old is not None else None
            offer = transfers.get((y, p, t, x['van']), {})
            split = offer.get('split')
            immediate = fee - (math.floor(fee/2000)*1000 if split else 0) if split is not None else None
            net = fee-bonus-exposure if None not in [bonus, exposure] else None
            repeat_buys.append([y, p, x['naam'], x['van'], label(x['van']), joined, old, bonus, former['contractjaren_inclusief_lopend'],
                                t, label(t), d, d - joined, x['weekloon'], x['tekengeld'], fee, immediate, exposure, net,
                                x['pakket_euro'], contact.get('follow'), contact.get('day'), contact.get('ok'), contact.get('fail'),
                                contact.get('reason'), contact.get('bid'), offer.get('day'), offer.get('held')])
write('trechter', 'seizoen club naam divisie eigen verbod niveau contact verkenning uniek positief herhaald gelijk gelijk_en_zelfde_kas nee_naar_ja speler loon budget toestemming eigenaar tot_17 ja_tot_17 koop_vrij_bod_tot_17 koopbod vrij_bod voorcontract_bod extern_bod aankomsten tot_17_aankomsten daarvan_inzetbaar inschrijfdag inzetbare_selectie toezicht_dan eerste_toets laatste_toets', funnel)
write('inschrijving', 'seizoen club naam prognose_jaar locatie vijf eerste_twee_overig overige_bank afwezig dag beschikbaar toezicht wacht opstal alsnog_afwezig erbij', panels)
write('plan', 'seizoen dag club naam kas eerder_besproken eerder_weekloon kandidaten vergelijkingen pakket gekozen uitvoerbaar obstakel loon tekengeld_en_directe_sommen latere_sommen ruimte volgend_betaalmoment eindsaldo zonder_deelname_en_bij_tegenvallers speler_werkgever_loon_tekengeld_jaren_som eerste_loonbetaling bij_promotie dag_en_garantie bestuurswaarschuwing eerder_later', packages)
write('betaalrisico', 'seizoen dag club naam speler soort risico financieel kas direct weekloon rol jaren aandeel plicht later start eerst piekdag zonder extra tekort aftrek gereserveerd gereserveerd_per_week', timing)
write('huurkeuze', 'seizoen dag club naam huuropties voorkeur_huur andere_opties speler eigenaar huursom aandeel score schatting zekerheid minuten_thuis minuten_huur alternatief van koopsom weekloon score_alternatief huur', loans)
write('besluit', 'seizoen dag speler route bieders geldig dagen_geldig winnaar club gelijktijdig_geldig overige', races)
write('voorcontract', 'seizoen dag speler van werkgever naar nieuwe_werkgever tekengeld weekloon jaren afloop eindseizoen einddag betrokken_club overeenkomend_contractlog', pre)
write('prijs', 'seizoen dag speler koper verkoper schatting rating gesprekken indicatie vraagprijs opening koopsom koopdag', estimates)
write('afloop', 'seizoen club naam speler advies_eerst advies_laatst adviezen behoud vertrek wens aanleiding status lijst belofte gesprek_eerst gesprek_laatst gesprekken aanvaard varianten slotuitkomsten vorige_rol nieuwe_rol rivalen akkoorddag', exits)
write('vrije_instroom', 'seizoen dag speler naam club nieuwe_werkgever waarneming groepsgrootte vijfde rating bank vertrokken zeven_na rang directe_bijdrage pakket minuten waargenomen_clubs', rosters)
write('belangstelling', 'seizoen dag speler winnaar andere_club sterker volgdag laatste_overleg aanvaard probleem toelichting kas weekloon boddag', rivals)
write('doorverkoop', 'seizoen speler naam verkoper eerste_club getekend weekloon tekengeld contractjaren koper tweede_club verkocht dagen nieuw_loon nieuw_tekengeld som som_meteen verschuldigd_loon saldo_vast tweede_pakket gevolgd overleg ja afwijzing reden vrij_bod koopbod gewacht', repeat_buys)

remaining = {r['speler']: r for r in spells if r['status'] == 'nog vrij'}
supply = []
for p, r in starts[end+1]['free'].items():
    origin = remaining.get(p, {})
    asks = [eur(x[2]) for x in r['asks'] if x[2] is not None]
    day, year = origin.get('dag'), origin.get('seizoen')
    wait = (end + 1 - int(year))*173 - int(day) if day is not None else None
    supply.append([p, r['name'], origin.get('bron', 'onbekend'), year, day, origin.get('vorige_werkgever'),
                   r['age'], r['rating'], wait, len(asks), med(asks),
                   ' / '.join(f'{label(t)} ({role}) {eur(ask) if ask else reason}' for t, role, ask, reason in r['asks'])])
write('vrij', 'speler naam bron seizoen dag werkgever leeftijd rating kalenderstappen bereid mediane_vraag tweejarige_rol_en_loon_of_weigering', supply)

changes = []
first_contracts = {(t, r[0]): r for t, club in starts[1]['clubs'].items() for r in club['wages']}
arrivals = defaultdict(list)
for x in tx:
    if x['route'] != 'huur':
        arrivals[x['naar'], x['speler']].append((int(x['seizoen']), int(x['dag'])))
entered = set()
open_ratings = {}
for y in years:
    opening = load(src/f'season-{y}-opening.json.gz')
    for t, c in opening['clubs'].items():
        for p in c['roster']:
            open_ratings[y, p['id']] = p['rating']
for x in sorted(renewals, key=lambda a: (int(a['seizoen']), int(a['dag']))):
    y, d, p, t = int(x['seizoen']), int(x['dag']), x['speler'], x['club']
    if t not in clubs:
        continue
    initial = (t, p) in first_contracts and (t, p) not in entered and not any(a <= (y, d) for a in arrivals[t, p])
    entered.add((t, p))
    before = number(x['oud_weekloon'])
    after = number(x['nieuw_weekloon'])
    full = number(x['loon_met_premie'])
    value = number(x['referentie'])
    age, level = int(x['leeftijd']), int(x['rating'])
    change = level - open_ratings[y, p] if (y, p) in open_ratings else None
    rival = int(x['tegenbod_voorcontract'])
    years_left = int(x['nieuw_contract'])
    changes.append([y, d, p, t, int(initial), age, level, change, int(x['rol']), years_left, rival,
                    before, after, full, before/value if value else None, int(after < before), int(full < before) if full else None])
write('loon', 'seizoen dag speler club bij_start_en_ongewijzigde_werkgever leeftijd rating sinds_opening rol jaren voorcontractbod oud nieuw met_tekengeld oud_tov_schaal lager inclusief_tekengeld_lager', changes)
cohorts = defaultdict(lambda: defaultdict(list))
for r in changes:
    if r[7] is not None:
        cohorts[tuple(r[i] for i in [5, 7, 8, 9, 10])][r[0]].append(r[15])
matched = [(k, v[1], v[2]) for k, v in cohorts.items() if v[1] and v[2]]
write('loonparen', 'leeftijd stijging rol jaren voorcontractbod s1_n s1_lager s2_n s2_lager',
      ([*k, len(a), sum(a), len(b), sum(b)] for k, a, b in matched))
weights = sum(min(len(a), len(b)) for k, a, b in matched)
adjusted = [pct(sum(min(len(a), len(b))*statistics.mean((a, b)[i]) for k, a, b in matched), weights) for i in range(2)]


def level(i):
    return 'D'+str(i) if i < 5 else 'Wachtkamer'


def group(rows, i):
    return {k: [r for r in rows if r[i] == k] for k in sorted({r[i] for r in rows})}


def total(rows, i):
    return sum(r[i] or 0 for r in rows)


def renew_group(title, xs):
    return [title, len(xs), total(xs, 15), pct(total(xs, 15), len(xs)), total(xs, 16),
            pct(total(xs, 16), sum(x[16] is not None for x in xs)), fmt(med(x[14] for x in xs), 2), total(xs, 10)]


def report():
    report = []
    def add(text):
        report.append(text.strip())

    add(f"""# Van belangstelling tot inzetbare speler

Deze uitsplitsing volgt {len(funnel)} clubjaren in dezelfde loopbaan. Per club en seizoen horen de aantallen berekeningen en positieve uitkomsten exact bij de twee kolommen van de clubboeken in markt43-clubs.csv. Een berekening is de route aiDeal. Positief betekent dat de kandidaat, clubvoorwaarden en betaaltoets op dat moment ruimte gaven. Een bod kan daarna afvallen. Er is geen selectie op clubs die het jaar overleefden.

{table('Opening|Berekeningen|Unieke club-spelerparen¹|Positief|Herhaald|Koop/vrij bod|Aankomsten²|Op dag 17 inzetbaar³',
       [[level(div), *[total(rows, i) for i in (8, 9, 10, 11)], total(rows, 23)+total(rows, 24), total(rows, 27), total(rows, 29)]
        for div, rows in group(funnel, 3).items()] +
       [['Alle', *[total(funnel, i) for i in (8, 9, 10, 11)], total(funnel, 23)+total(funnel, 24), total(funnel, 27), total(funnel, 29)]])}

¹ Iedere club telt een naam per seizoen één keer. ² Getekende registraties bij de acht landen, inclusief huur, voorcontracten en grensoverschrijdende aankomsten. ³ Spelers van die aankomsten die uiterlijk bij de controle onder contract stonden en toen inzetbaar waren. De kolommen volgen verschillende deelroutes. Een huur vereist geen gewone koopverkenning. Voor {sum(r[30] is None for r in funnel)} clubjaren ontbreekt een inschrijfmeting.

{fmt(total(funnel, 12))} herbeoordelingen gaven dezelfde vergoeding, duur, loonsom, tekenpremie en uitkomst als de vorige meting per speler en club. Bij {fmt(total(funnel, 13))} bleef ook de gemeten kas gelijk. Deze velden kunnen ontbreken bij een vroeg bezwaar. Wedstrijddata, bereidheid, bezetting en andere kandidaten kunnen ondertussen veranderen. {fmt(total(funnel, 14))} keer volgde direct op een afwijzing voor dezelfde speler bij die club een positieve berekening. Er waren {sum(r[10]==0 for r in funnel)} clubjaren zonder positieve berekening. In {sum(r[8]>0 and r[10]==0 for r in funnel)} daarvan waren er wel gesprekken. In {sum(r[8]==0 for r in funnel)} clubjaren kwam het op deze route tot geen enkel gesprek. Van die laatste groep begonnen er {sum(r[8]==0 and r[5] for r in funnel)} met een verbod en kregen er {sum(r[8]==0 and r[27]>0 for r in funnel)} toch minstens één speler via een andere route. De andere zoekroutes en de laatste datum staan apart in markt44-trechter.csv.""")
    booked = [p for p in panels if p[9] is not None and p[0] == p[3]]
    strong = [r for r in packages if r[10]]
    compared = {(r[0],r[1],r[2]) for r in packages if r[8]}
    add(f"""## Bezetting en uitvoerbare plannen

Bij {sum(not r[14] and not r[15] for r in booked)} van de {len(booked)} vergelijkbare inschrijvingen waren de bij de opening voorziene spelers nog precies de inzetbare groep. Bij {sum(bool(r[14]) for r in booked)} ontbrak minstens één verwachte naam, bij {sum(bool(r[15]) for r in booked)} kwam er minstens één bij. Die groepen overlappen. In markt44-inschrijving.csv staan de vijf, twee reserves, overige bank, afwezigen en wijzigingen op persoonscode. Het betreft de controle vóór de inschrijving. Speelminuten en werkelijke basisplaatsen staan afzonderlijk bij de transacties en duels.

In {len(compared)} zoekrondes lag er meer dan één echte kandidaat voor een groep. Van de {sum(bool(p[8]) for p in packages)} beoordeelde combinaties doorstonden er {sum(p[11] is True for p in packages)} de gezamenlijke raming en kregen er {len(strong)} de voorkeur boven los bieden. Dit is een voornemen. De speler kan weigeren, verder zoeken of elders tekenen. Een aantrekkelijker huur kan alsnog voorrang krijgen. Bij te weinig besproken kandidaten voor alle vacatures ontstaat geen vergelijkbaar pakket. Bedragen per speler, uitgaven nu en later, eerste vrije ruimte en eindsaldo zonder deelname bij tegenvallers staan in markt44-plan.csv. De gezamenlijke berekening schrijft niemand in.""")
    pre_out = Counter(r[10] for r in pre)
    add(f"""## Wie kon kiezen?

{table('Route|Besluiten|Met geldige bieder|Meerdere geldig|Daarvan over meerdere dagen|Geen geldige meer',
       [[route, len(g), sum(r[5]>0 for r in g), sum(r[5]>1 for r in g), sum(r[5]>1 and r[6]>1 for r in g), sum(r[5]==0 for r in g)] for route,g in group(races,3).items()])}

De club moet de laatste controles doorstaan, inclusief tijdstip, toestemming en dekking. Een direct bod zonder bedenktijd had één geldige partij. Een aangehouden voorstel telt bij de echte beslissing. De inzenddagen staan in markt44-besluit.csv. Een onbekende inzenddag levert geen bewijs voor verschillende dagen. Bij internationale voorstellen zijn koop en huur meegenomen. Voorcontracten vallen buiten deze drie routes.

Er zijn {len(pre)} voorcontracten aan de afwikkeling gekoppeld. De contractlog bevestigt er {total(pre,14)}. Daarvan zijn er in de aansluitingscontrole {pre_out['registered']} uitgevoerd, {pre_out['retired']} gestopt wegens pensioen, {pre_out['faillissement']} vervallen door een faillissement en {len(pre)-pre_out['registered']-pre_out['retired']-pre_out['faillissement']} anders geëindigd. Het verschil met de {len(statuses)} afzonderlijke contractmeldingen en de uitkomsten per persoon zijn controleerbaar in markt44-voorcontract.csv en markt43-afspraken.csv. Tekengeld blijft bij de speler, het nieuwe loon gaat pas bij aansluiting in. Uitval maakt geen plek of contract bij de beoogde werkgever definitief.""")
    paired = [r for r in loans if r[6]]
    missing = [r for r in loans if not r[6]]
    add(f"""## Huur tegenover vaste versterking

{table('Op de dag van het overleg|Vergelijkingen|Voorkeur voor huur|Aandeel',
       [[k, len(rows), total(rows,5), pct(total(rows,5),len(rows))] for k,rows in [('Zonder ander voorstel',missing),('Met ander voorstel',paired),('Totaal',loans)]])}

De noemer is de eerste werkelijke shortlist van de dag met minimaal één huurder en een beoordeelde kandidaat. Het alternatief kan ook een andere huur zijn. Voor {sum(r[-1] is True for r in paired)} vergelijkingen was dat zo. De uitgesproken voorkeur geeft geen recht op een handtekening. De twee minutenramingen, loondracht, huursom, eerste alternatief en diens score staan in markt44-huurkeuze.csv. De latere bestemming en gespeelde minuten zijn te koppelen via speler, club en seizoen aan markt43-transacties.csv.""")
    booked = [r for r in rosters if r[14] is not None]
    lower = [r for r in booked if starts[1]['clubs'][r[4]]['quality']<55]
    stronger = [r for r in rivals if r[5]]
    add(f"""## Vrije instroom en vervanging

{table('Herkomst bij de laatste opening|Spelers|Mediane leeftijd|Rating|Dagen¹|Loonvraag²',
       [[k, len(rows), *[med(r[i] for r in rows) for i in [6,7,8,10]]] for k,rows in group(supply,2).items()])}

¹ Kalenderovergangen vanaf de laatst bekende vrijgave. Dag 172 en de nieuwe dag 0 gelden als opeenvolgende beslismomenten. Een recente vrijgave had nog geen volledig zoekvenster. ² Mediaan van de persoonlijke medianen van gevraagde euro's per week bij vijf concrete werkgevers, elk met de middelste vijfsterkte van zijn divisie en zonder actueel verbod. Looptijd twee seizoenen, rol en belangstelling per werkgever bepaald in een kopie. {sum(not r[9] for r in supply)} spelers wilden bij geen van deze werkgevers tekenen. In markt44-vrij.csv blijven zij apart zichtbaar. Het gaat om mogelijke gesprekken, geen ingediende offertes.

Voor {len(booked)} van {len(rosters)} vrije aankomsten in de acht landen bleef bij weglating van precies die speler een compleet vijftal over. De directe bijdrage is het verschil tussen de vijf hoogste ratings in de eerste gemeten groep met en zonder zijn aanwezigheid. Onder de 39 kleinste starters gaat het om {len(lower)} vergelijkbare aankomsten. Bij {sum(r[14]>0 for r in lower)} daarvan lag de bijdrage boven nul. De vorige nummer vijf, de daaropvolgende twee, gelijktijdige vertrekkers en de zeven hoogste nieuwe ratings zijn met speler-ID te zien in markt44-vrije_instroom.csv. Meerdere aankomsten in één meting blijven gemarkeerd. Deze vergelijking rekent geen latere ontwikkeling of verkoop als acquisitiewinst.

Vóór deze vrije aansluitingen waren {len(stronger)} contacten met een bij opening sterkere ploeg in de acht landen gedocumenteerd. Daarvan hebben er {sum(r[7] is not None for r in stronger)} een geregistreerde berekening, {sum(r[8] is True for r in stronger)} een laatste positieve uitkomst en {sum(r[13] is not None for r in stronger)} een ingediend voorstel. Alleen de echte signalen tellen. Het ontbreken van een registratie bewijst geen voorkennis of weigering.""")
    placed = [r for r in estimates if r[3] in clubs and r[4] in clubs]
    sold = [r for r in placed if r[11] is not None and int(r[12])>=r[1]]
    dx = [r for r in repeat_buys if r[12]<=26]
    add(f"""## Vraagprijs, bieding en snelle verkoop

Voor {fmt(len(placed))} afzonderlijke binnenlandse combinaties van speler, koper, verkoper en seizoen is een eerste verkenning van de prijs vastgelegd. {fmt(len(sold))} daarvan zijn ook aan een koop door diezelfde club op die dag of later te koppelen. De mediane verhouding tussen het berekende openingsbedrag en de indicatie was {fmt(med(r[10]/r[8] for r in placed if r[8] and r[10] is not None),3)}. De betaling bij de gekoppelde aankopen tegenover die eerste indicatie was {fmt(med(r[11]/r[8] for r in sold if r[8]),3)}. Markt44-prijs.csv bewaart de inschatting van de koper naast de echte rating. Een berekening zonder uiteindelijke koop levert geen kasdekking op. Bij {fmt(sum(r[9] is None for r in estimates))} van alle eerste prijsverkenningen ontbreekt een vraagprijs. Een lege cel blijft onderscheiden van een uitdrukkelijk genoemde prijs van € 0. Een buitenlandse huurder kan bijvoorbeeld geen verkoopprijs noemen voor een speler die bij een andere club onder contract staat.

Van {len(repeat_buys)} verkopen na een vrije handtekening in hetzelfde seizoen kwamen er {len(dx)} binnen 26 kalenderstappen. Bij {sum(r[21] is not None for r in dx)} daarvan was ook de latere koper eerder in onderhandeling over een vrij contract. In markt44-doorverkoop.csv wordt de ontvangen contractsom verminderd met het eerste tekengeld en het verschuldigde loon volgens de werkelijke betaalweken. Openstaande termijnen, voorwaardelijke premies en de uitkomst van het volgende contract kunnen kas en eindresultaat verder veranderen. De tweede club krijgt daarom een eigen bedragenkolom en looptijdpakket. Zonder een herkende offerte blijft de splitsing leeg.""")
    add(f"""## Verlengingen en beloning

{table('Groep|Aantal|Lager|Aandeel|Ook lager met tekengeld|Aandeel|Oud/anker|Voorcontractbod',
       [renew_group(f'S{k}', rows) for k,rows in group(changes,0).items()] +
       [renew_group('S2, nog eerste overeenkomst', [r for r in changes if r[0]==2 and r[4]]),
        renew_group('S2, ander contract', [r for r in changes if r[0]==2 and not r[4]]),
        renew_group('Alle',changes)])}

Voor iedere verlenging geldt het laatst verdiende loon, het nieuwe vaste loon en de resterende looptijd. Het gegarandeerde tekengeld is gespreid over de nog te betalen weken. Een onzekere premie is geen vast inkomen. De kolom oud/anker geeft de mediane verhouding tot het interne referentiebedrag, geen onafhankelijke norm. Een voorcontractbod telt alleen wanneer een geldig voorstel aantoonbaar tegelijk werd beoordeeld.

Bij gelijke leeftijd, ratingverandering sinds die seizoensopening, rol, looptijd en een gelijke indicator voor een geldig voorcontractbod zijn er {len(matched)} vergelijkbare groepen tussen S1 en S2. Iedere groep krijgt in beide seizoenen hetzelfde gewicht, de kleinere van de twee aantallen. Bij dat gewicht van {weights} bedraagt het aandeel lagere vaste lonen {adjusted[0]} in S1 en {adjusted[1]} in S2. Zie markt44-loonparen.csv. Startlonen zijn via initialWage12 bepaald, latere contracten ook via werkgever, marktkrapte, rol en onderhandeling. Het samenstellingseffect en de verandering binnen vergelijkbare groepen zijn onderscheiden. Ongemeten persoonlijke voorkeuren en verschillen in middelen blijven bestaan. Er is geen looncorrectie voor een gewenst aandeel ingevoerd.""")
    return '\n\n'.join(report) + '\n'


(out / 'markt44.md').write_text(report(), encoding='utf-8')
print(end, 'seizoenen', len(funnel), 'clubjaren', len(pre), 'voorcontracten', len(supply), 'vrije spelers')
