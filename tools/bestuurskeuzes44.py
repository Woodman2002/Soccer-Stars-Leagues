"""Read the completed observer seasons after dossier43, markt43, marktkopie44 and markt44.
Use only your own trusted local simulation checkpoints. No game code is executed.
"""
from collections import Counter, defaultdict
import csv
import gzip
import json
from pathlib import Path
import re
import subprocess
import sys

src = Path(sys.argv[1] if len(sys.argv) > 1 else 'dist/sim-23901-20')
out = Path(sys.argv[2] if len(sys.argv) > 2 else '../Onderzoek-2.44/data')


def load(path):
    with gzip.open(path) as f:
        return json.load(f)


def rows(name):
    with (out / (name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter=';')


def amount(s):
    return float(s.replace(',', '.')) if s else None


def eur(x):
    return round(x * 1000, 2) if x is not None else None


def cash(v):
    return '€ ' + f'{v:,.0f}'.replace(',', '.') if v is not None else 'onbekend'


def num(v):
    return ('–' if v is None or v == '' else
            f'{v:.2f}'.rstrip('0').rstrip('.').replace('.', ',') if isinstance(v, float) else str(v))


def table(title, data):
    if not data:
        return 'Voor deze vergelijking ontbreekt een volledig vastgelegde casus.'
    lines = ['| ' + title.replace('|', ' | ') + ' |', '|' + '---|' * (title.count('|') + 1)]
    for row in data:
        assert len(row) == title.count('|') + 1, (title, row)
        lines.append('| ' + ' | '.join(num(v).replace('|', '/').replace('\n', ' ') for v in row) + ' |')
    return '\n'.join(lines)


# The finance event stream records a board only for selected cases under
# review. Extract the actual preferences for every club at the same instant.
read_board = """
const fs=require('node:fs'),z=require('node:zlib'),{deserialize}=require('node:v8');
const data=fs.readFileSync(process.argv[1]);
const {build,w}=deserialize(process.argv[1].endsWith('.gz')?z.gunzipSync(data):data);
if(w.year!==+process.argv[2]||w.day!==0||w.seed!==23901||build!==process.argv[3]||
 !w.unemployed20||w.owner21?.active||w.coach)throw Error('Onverwachte openingsstaat');
const records=Object.fromEntries(Object.entries(w.teams).map(([id,t])=>[id,t.board20||{}]));
process.stdout.write(JSON.stringify(records));
"""


def board(y, build):
    path = src / (f'after-{y-1}.v8' if y > 1 else 'before-1-0.v8.gz')
    return json.loads(subprocess.check_output(['node', '-e', read_board, str(path), str(y), build]))


def by_club(name):
    result = {}
    for r in rows(name):
        key = (int(r['seizoen']), r['club'])
        assert key not in result, key
        result[key] = r
    return result


def group(name, key):
    groups = defaultdict(list)
    for r in rows(name):
        groups[(int(r['seizoen']), r[key])].append(r)
    return groups


def games(y, build):
    info = load(src / f'season-{y}-lineups.json.gz')
    assert (info['year'], info['perHalf'], info['build'], info['missing']) == (y, 20, build, 0)
    minutes = defaultdict(Counter)
    count, last = Counter(), Counter()
    for game in info['games']:
        if game['type'] in ('intl', 'friendly'):
            continue
        for side in game['teams']:
            t = side['club']
            count[t] += 1
            last[t] = max(last[t], game['day'])
            assert sum(p['start'] for p in side['entries']) == 5
            for p in side['entries']:
                person = minutes[t, p['id']]
                person['starts'] += int(p['start'])
                person['sub'] += int(not p['start'] and p['minutes'] > 0)
                person['minutes'] += p['minutes']
    return count, minutes, last


obstacles = {'funding': 'financiering', 'budget': 'begroting', 'signing': 'tekengeld',
             'permit': 'toestemming', 'policy': 'loonbeleid', 'refused': 'spelersbezwaar',
             'negotiation': 'geen loonakkoord', 'player': 'speler', 'wage': 'loon', 'owner': 'mandaat',
             'exit': 'vertrek', 'scope': 'toegang', 'options': 'voorwaarden'}
marker = re.compile(rb'"event":"(?:negotiation|retention|renewal|signed|pre-decision|live-choices44|free-resolution)"')


def issue(r):
    key = r.get('decision') or r.get('rejection')
    return r.get('reason') or obstacles.get(key, key) or 'reden ontbreekt'


def variant(review):
    # This is the first actual failed variant of this particular discussion,
    # never the cheapest quote attached to someone else's refusal.
    item = next((v for v in review.get('variants44', []) if v.get('decision') not in ('possible', None)), None)
    if item:
        terms = f"{item['years']} jr, rol {item['role']}"
        if item.get('weekly') is not None:
            terms += f", {cash(eur(item['weekly']))}/week + {cash(eur(item.get('fee')))}"
        return terms + ' · ' + issue(item)
    reasons = ' / '.join(review.get(k + 'Reason') or desc for k, desc in obstacles.items() if review.get(k))
    return 'Alleen gespreksreden · ' + reasons if reasons else ''


def events(y, focus, purchases, labels):
    # Only ordinary years plus the previous year's closing batch. Do not
    # consume the next season's decisions as evidence about this season.
    seen, attempts = defaultdict(list), defaultdict(list)
    rejected, latest, candidates = {}, {}, defaultdict(list)
    alternatives = {}
    total = Counter()
    calls = {}
    bidder = {}
    signatures = set()
    for n in (y, y + 1):
        with gzip.open(src / f'season-{n}-events.jsonl.gz') as stream:
            for line in stream:
                if n != y and line.startswith(b'{"year":' + str(n).encode() + b',') and b'"day":0,' not in line[:38]:
                    break
                if not marker.search(line, 0, 100):
                    continue
                e = json.loads(line)
                if e['year'] != y:
                    continue
                tag, t, p, d = e['event'], e.get('club'), e.get('player'), e['day']
                if tag == 'negotiation' and t in focus:
                    total[t] += 1
                    if e['accepted']:
                        if p in purchases[t]:
                            calls[t, p, d] = e
                        continue
                    if p in purchases[t]:
                        continue
                    report = e.get('report') or []
                    key = (bool(e.get('reason')), report[0] if report else -1, -d)
                    if t not in rejected or key > rejected[t][0]:
                        rejected[t] = key, e
                elif tag == 'retention' and p in focus.get(t, ()):
                    seen[t, p].append(e)
                elif tag == 'signed' and p in focus.get(t, ()):
                    signatures.add((t, p, d, e.get('weekly'), e.get('years'), e.get('role'), e.get('signing')))
                elif tag == 'renewal' and p in focus.get(t, ()):
                    attempts[t, p].append(e)
                    text = variant(e['review'])
                    if text and (t, p) not in alternatives:
                        alternatives[t, p] = (e, text)
                elif tag == 'pre-decision' and p in focus.get(t, ()) and e.get('assessment'):
                    candidates[t, p].append(e)
                elif tag == 'live-choices44' and e.get('bids') and e['bids'][0]['owner'] == 'free':
                    latest[p, d] = {r['club'] for r in e['bids'] if r['valid']}
                elif tag == 'free-resolution' and e.get('winner'):
                    winner = e['winner']
                    valid = latest.get((p, d), set())
                    rivals = [v for v in e['offers'] if v[0] in valid]
                    if winner in valid and len(rivals) > 1 and winner in labels:
                        bidder[winner, p, d] = rivals
    return seen, attempts, alternatives, candidates, rejected, calls, bidder, total, signatures


dossiers = {v['year']: v['clubs'] for v in load(out / 'dossiers.json.gz')}
end = max(dossiers) - 1
if not 1 <= end <= 10:
    sys.exit('Nog geen volledige dossierreeks beschikbaar.')
books = by_club('markt43-clubs')
desks = by_club('markt44-trechter')
deals = group('markt43-transacties', 'naar')
sales = group('markt43-transacties', 'van')
agreements = group('markt43-afspraken', 'club')
losing = group('markt43-vrijgave', 'van')
promises = group('markt44-voorcontract', 'naar')
leases = group('markt44-huurkeuze', 'club')
cases = defaultdict(list)
names = {}
all_rows = []
build = None


def snapshot(y):
    global build
    data = load(src / f'season-{y}-opening.json.gz')
    plan = load(out / f'markt44-open-{y}.json.gz')
    build = build or data['build']
    assert build == data['build'] == plan['build']
    assert data['year'] == plan['year'] == y and data['seed'] == 23901 and data['day'] == 0
    assert len(data['clubs']) == 272 and set(data['clubs']) == set(plan['clubs']) == set(dossiers[y])
    for c in data['clubs'].values():
        names.update((p['id'], p['name']) for p in c['roster'])
    for k in ('external42', 'freeRegistration42', 'academy42'):
        names.update((p['id'], p['name']) for p in data.get(k, []) if p.get('name'))
    return data['clubs'], plan['clubs']


def tagged(p):
    return f"{names[p]} ({p})" if p in names else p


def found(x):
    return {p['id']: p for p in x['roster']}


def rival_names(items):
    return ', '.join(labels.get(r[0], r[0]) for r in items)


def description(rec):
    return f"S{rec['seizoen']} · {rec['clubnaam']} ({rec['club']})"


def funding(rec):
    return f"{cash(rec['beginkas'])} kas, {cash(rec['raming'])} geraamd, risico {num(rec['risico'])}"


def result(rec):
    return (f"{cash(rec['eindkas'])}, plaats {num(rec['positie'])}, "
            f"{rec['volgende_beschikbaar']} voorzien bij S{rec['seizoen']+1}")


follow = {}
clubs, plans = snapshot(1)
for y in range(1, end + 1):
    print(f'Bestuurskeuzes S{y}', flush=True)
    next_clubs, next_plans = snapshot(y + 1)
    labels = {t: c['name'] for t, c in clubs.items()}
    policy = board(y, build)
    played, minutes, last = games(y, build)
    # Count the actual first following season separately. Its opening alone
    # cannot prove a single minute. Do not match an appearance at another club.
    for t, (prev, people) in follow.items():
        prev['later_basis'] = sum(bool(minutes[t, p]['starts']) for p in people)
        prev['later_alleen_ingevallen'] = sum(not minutes[t, p]['starts'] and bool(minutes[t, p]['sub']) for p in people)
        prev['later_zonder_inzet'] = len(people) - prev['later_basis'] - prev['later_alleen_ingevallen']
        for p, arrival in people.items():
            use = minutes[t, p]
            charge = amount(arrival['som']) or 0
            status = 'late-start' if use['starts'] else 'late-sub' if use['sub'] else 'late-no'
            cases[status].append(((charge, use['minutes']), [description(prev), tagged(p),
                    prev['laatste_duel'], arrival['dag'], arrival['route'], cash(charge), 'S'+str(y),
                    f"{use['starts']} basis, {use['sub']} inval, {num(use['minutes'])} min"]))
    follow = {}
    focus, arrivals = {}, {}
    for t in clubs:
        own = set(plans[t]['owned'])
        focus[t] = [p for p in plans[t]['five'] if p in own]
        arrivals[t] = {a['speler'] for a in deals[y, t]}
        names.update((x['speler'], x['naam']) for x in deals[y, t])
    seen, attempts, alternatives, pre, rejected, calls, bidder, total, signatures = events(y, focus, arrivals, labels)
    for t, club in clubs.items():
        key = y, t
        start, nxt = plans[t], next_plans[t]
        before, after = dossiers[y][t]['opening'], dossiers[y + 1][t].get('prior') or {}
        book, market, b = books[key], desks[key], policy[t]
        assert total[t] == int(market['verkenning']) == int(book['overleg']), key
        assert int(market['aankomsten']) == len(deals[key]), key
        assert book['naam'] == club['name'] and int(book['divisie']) == club['division']
        assert abs(eur(before['cash']) - amount(book['kas_observatie_dag0'])) <= .02
        terms = {x[0]: x for x in start['wages']}
        assert set(focus[t]).issubset(terms)
        expiring = [p for p in focus[t] if terms[p][2] == 1]
        owned = set(nxt['owned'])
        kept = set(focus[t]) & owned
        secured = [x for x in agreements[key] if x['handeling'] in ('Verlenging', 'Optie gelicht')]
        extended = {x['speler'] for x in secured if x['speler'] in expiring}
        early = {x['speler'] for x in secured if x['speler'] in expiring and int(x['dag']) < 86}
        reviewed = [p for p in expiring if any(e['day'] < 86 for e in seen[t, p] + attempts[t, p])]
        outgoing = sorted((x for x in sales[key] if x['route'] == 'koop'), key=lambda x: int(x['dag']))
        incoming = sorted((x for x in deals[key] if x['route'] == 'koop'), key=lambda x: int(x['dag']))
        sale = next((x for x in outgoing if amount(x['som']) > 0 and x['speler'] in focus[t]), None)
        later = [x for x in incoming if int(x['dag']) > int(sale['dag']) and amount(x['som']) > 0] if sale else []
        same = [x for x in incoming if x['dag'] == sale['dag'] and amount(x['som']) > 0] if sale else []
        days_after = sum(int(x['dag']) > int(sale['dag']) for x in deals[key]) if sale else None
        # A player who changes contract type with the same club counts
        # only once for his recorded starts and substitute minutes.
        fresh = arrivals[t] - set(found(club))
        roles = [minutes[t, p] for p in fresh]
        # An action after a club's own last match need not be a missed opportunity.
        # Do not assume order within a day or physical availability of a player.
        inactive = {p for p in fresh if not minutes[t, p]['starts'] and not minutes[t, p]['sub']}
        first_day = {p: min((a for a in deals[key] if a['speler'] == p), key=lambda x: int(x['dag'])) for p in sorted(inactive)}
        joined_late = {p: a for p, a in first_day.items() if played[t] and int(a['dag']) > last[t]}
        same_day = sum(played[t] > 0 and int(a['dag']) == last[t] for a in first_day.values())
        later_games = sum(int(a['dag']) < last[t] for a in first_day.values())
        empty = 0 if played[t] else len(inactive)
        assert len(joined_late) + same_day + later_games + empty == len(inactive)
        assert len(inactive) + sum(bool(m['starts'] or m['sub']) for m in roles) == len(fresh)
        late = [e for e in promises[key] if e['afloop'] == 'registered']
        r = {'seizoen': y, 'club': t, 'clubnaam': club['name'], 'land': club['country'],
             'divisie': club['division'], 'risico': b.get('risk'), 'financieel': b.get('finance'),
             'geduld': b.get('patience'), 'jeugd': b.get('youth'), 'beginkas': eur(before['cash']),
             'opeisbaar_en_later': eur(before['due']), 'achterstand': eur(before['arrears']),
             'raming': eur(before['forecast']), 'verbod': int(start['ban']),
             'loon_per_jaar': eur(club['annualWages']), 'looncapaciteit': eur(club['annualCapacity']),
             'eigen_vijf': len(focus[t]), 'ervan_aflopend': len(expiring), 'advies_voor_d86': len(reviewed),
             'vastgelegd_voor_d86': len(early), 'vastgelegd_in_jaar': len(extended),
             'aflopend_nog_eigen': len(set(expiring) & owned), 'vijf_nog_eigen': len(kept),
             'verlies_vijf': ', '.join(p for p in focus[t] if p not in kept),
             'voorcontract_ingediend': market['voorcontract_bod'], 'voorcontract_getekend': len(promises[key]),
             'daarvan_aangesloten': len(late), 'personen_onderzocht': market['uniek'],
             'persoonlijke_akkoorden': market['positief'], 'koopbiedingen': market['koopbod'],
             'vrij_biedingen': market['vrij_bod'], 'extern_biedingen': market['extern_bod'],
             'gekocht': len(incoming), 'verkocht': len(outgoing),
             'vaste_koopsom': round(sum(amount(x['som']) for x in incoming), 2),
             'vaste_verkoopsom': round(sum(amount(x['som']) for x in outgoing), 2),
             'eerste_verkoop_vijf': sale and sale['speler'], 'verkoopdag': sale and sale['dag'],
             'vaste_som_ervoor': amount(sale['som']) if sale else None, 'op_die_dag_betaalde_koop': len(same) if sale else None,
             'latere_aansluitingen': days_after, 'latere_sommen_koop': sum(amount(x['som']) for x in later) if sale else None,
             'gehuurd': book['gehuurd'], 'vrij': book['vrij'], 'jeugdcontracten': sum(x['handeling'] == 'Jeugdcontract' for x in agreements[key]),
             'premies_boekjaar': amount(book['tekengeld']), 'projecten_excl_scouting': amount(book['projecten_training']),
             'scouting': amount(book['scouting']), 'nieuwe_personen': len(fresh), 'duels': played[t],
             'met_basisplaats': sum(bool(m['starts']) for m in roles), 'alleen_ingevallen': sum(not m['starts'] and bool(m['sub']) for m in roles),
             'nieuwe_starts': sum(m['starts'] for m in roles), 'nieuwe_invalbeurten': sum(m['sub'] for m in roles),
             'beschikbaar_d17': market['inzetbare_selectie'], 'vijf_begin': club['quality'], 'bank_begin': club['bench'],
             'positie': after.get('place'), 'eindkas': amount(book['eindkas']),
             'volgende_kas': eur(dossiers[y+1][t]['opening']['cash']), 'volgende_beschikbaar': nxt['available'],
             'volgende_vijf': next_clubs[t]['quality'], 'volgende_bank': next_clubs[t]['bench']}
        # Deterministic portrait, chosen using opening information only.
        p = next(iter(expiring or focus[t]), None)
        first = seen[t, p][0] if seen[t, p] else {}
        checks = attempts[t, p]
        trial = checks[-1] if checks else {}
        club_action = next((e for e in secured if e['speler'] == p), None)
        left = next((x for x in outgoing if x['speler'] == p), None)
        released = next((x for x in losing[key] if x['speler'] == p and x['aanleiding'] != 'Startvoorraad'), None)
        recipient = next((v['name'] for v in next_clubs.values() if any(a['id'] == p for a in v['roster'])), None) if p else None
        cause = 'geen eigen speler in prognose' if not p else 'nog eigendom' if p in owned else 'reden niet vastgesteld'
        if p and p not in owned:
            if left:
                cause = f"verkocht d{left['dag']} aan {left['nieuwe_werkgever']} voor {cash(amount(left['som']))}"
            elif released:
                cause = released['bron'] + ' · d' + released['dag']
        check = alternatives.get((t, p))
        current = pre[t, p][-1] if pre[t, p] else {}
        renewed = f"{club_action['handeling']} d{club_action['dag']}" if club_action else None
        intention = ('behoud' if first.get('retain') else 'overbrugging' if first.get('bridge') else
                     'vertrek' if first.get('exit') else 'geen behoud geadviseerd' if first else None)
        r.update(sleutel=p, naam_sleutel=names.get(p), looptijd_begin=terms[p][2] if p else None,
                 adviesdag=first.get('day'), advies=intention, dreigend_gat=first.get('shortage'),
                 gesprek_dag=trial.get('day'), kas_gesprek=eur(trial.get('cash')),
                 plan_aanvaard=trial.get('accepted'), contractdaad=renewed,
                 eerste_afgekeurde_variant='d' + str(check[0]['day']) + ' · ' + check[1] if check else None,
                 tegenpartijen=rival_names(current['offers']) if current else rival_names(trial.get('rivals', [])),
                 uitkomst_sleutel=cause, volgende_selectie=recipient)
        failed = rejected[t][1] if t in rejected else {}
        report = failed.get('report') or []
        r.update(afgewezen_dag=failed.get('day'), alternatief=failed.get('player'),
                 naam_alternatief=names.get(failed.get('player')), schatting=report[0] if report else None,
                 zekerheid=report[1] if len(report) > 1 else None, kas_toets=eur(failed.get('cash')),
                 prijs_toets=eur(failed.get('guaranteed')), loon_toets=eur(failed.get('proposedWeekly')),
                 reden=issue(failed) if failed else None)
        r.update(laatste_duel=last[t] if played[t] else None, na_laatste_duel=len(joined_late),
                 op_laatste_dueldag=same_day, latere_duels_zonder_inzet=later_games, geen_clubduel=empty,
                 later_basis=None, later_alleen_ingevallen=None, later_zonder_inzet=None)
        follow[t] = (r, joined_late)
        all_rows.append(r)
        club_id = description(r)
        if sale:
            demand = amount(sale['som'])
            onward = max(later, key=lambda x: amount(x['som']), default=None)
            purchase = ('d' + onward['dag'] + ' · ' + tagged(onward['speler']) + ' · ' + cash(amount(onward['som']))
                        if onward else 'geen latere betaalde koop')
            cases['reinvested' if later else 'no_later_fee'].append(
                ((int(sale['dag']) <= 26, demand), [club_id, funding(r),
                 'd' + sale['dag'] + ' · ' + tagged(sale['speler']) + ' · ' + cash(demand), len(same),
                 f"{days_after} aansluitingen · {purchase}", result(r)]))
        for q in expiring:
            for e in pre[t, q]:
                a = e['assessment']
                decision = a.get('choice')
                best = next((o for o in e['offers'] if o[0] == a.get('best')), None)
                if decision not in ('move', 'renew', 'wait') or not best:
                    continue
                call = next((m for m in reversed(attempts[t, q]) if m['day'] == e['day']), {})
                if decision == 'move' and not e.get('winner'):
                    continue
                home = a.get('renewal')
                choice = {'move': 'voorcontract', 'renew': 'verlengd', 'wait': 'gewacht'}[decision]
                basis = ('volgende opening eigendom' if q in owned else 'volgende opening geen eigendom')
                if decision == 'move':
                    resolution = next((x['afloop'] for x in promises[y, best[0]] if x['speler'] == q and x['van'] == t), None)
                    if resolution:
                        basis += ' · ' + {'registered': 'aangesloten', 'retired': 'gestopt'}.get(resolution, resolution)
                reason = a.get('reason') or ('pakketscore thuis ' + num(a['homeScore']) + ' en elders ' + num(a['score'])
                                              if a.get('homeScore') is not None else 'geen verlengaanbod in eindvergelijking')
                cases['pre_' + decision].append(((bool(call), bool(home), a.get('valid', 0)),
                    [club_id + f" d{e['day']}", tagged(q), cash(eur(call.get('cash'))),
                     cash(eur(home[0])) + f" / {home[1]} jr" if home else '–',
                     f"{labels.get(best[0],best[0])} · {cash(eur(best[1]))} / {best[2]} jr · {a.get('valid')} geldig",
                     choice + ' · ' + reason, basis]))
            if (t, q) not in alternatives:
                continue
            e, obstacle = alternatives[t, q]
            act = next((x for x in secured if x['speler'] == q and int(x['dag']) >= e['day']), None)
            lost = q not in owned
            actual = (f"{act['handeling']} d{act['dag']} · {cash(amount(act['loon_afspraak']))}/week" if act else
                      'geen latere optie of verlenging in jaar')
            cases['gone' if lost else 'saved'].append(((bool(act) != lost, bool(e.get('rivals')), bool(e.get('arrears'))),
                [club_id + f" d{e['day']}", tagged(q), f"{cash(eur(e['cash']))} / {cash(eur(e['arrears']))}",
                 obstacle, actual, 'vertrokken' if lost else 'nog eigendom', result(r)]))
        for q in expiring:
            for e in attempts[t, q]:
                if not e.get('accepted') or not any(a['speler'] == q and int(a['dag']) == e['day']
                      and a['handeling'] == 'Verlenging' and amount(a['loon_afspraak']) == eur(e['weekly']) for a in secured):
                    continue
                if (t, q, e['day'], e['weekly'], e.get('years'), e.get('role'), e.get('signing')) not in signatures:
                    continue
                chosen_offer = next((x for x in e['review'].get('variants44', []) if x.get('decision') == 'possible'
                                     and x.get('weekly') == e['weekly'] and x.get('years') == e['years']
                                     and x.get('fee') == e.get('signing') and x.get('role') == e.get('role')), None)
                if not chosen_offer:
                    continue
                projection = next((x for x in chosen_offer.get('balances', []) if x[0] == y), None)
                if not projection or projection[1] is None or projection[2] is None:
                    continue
                cases['deficit' if projection[1] < 0 else 'margin'].append(
                    ((-projection[2], -projection[1]),
                     [club_id + f" d{e['day']}", tagged(q), f"{cash(eur(e['cash']))} · {num(b.get('risk'))}",
                      f"{cash(eur(e['weekly']))}/week · {e['years']} jr · {cash(eur(e.get('signing')))}",
                      cash(eur(projection[1])), cash(eur(projection[2])), result(r)]))
        if failed:
            kind = 'afford' if failed.get('rejection') in ('permit', 'budget', 'owner') else 'conditions'
            cases[kind].append(((bool(failed.get('reason')), len(report) > 0, report[0] if report else -1),
                [club_id + f" d{failed['day']}", tagged(failed['player']), cash(eur(failed['cash'])),
                 num(r['schatting']) + ' / ' + num(r['zekerheid']), cash(r['prijs_toets']) + ' / ' + cash(r['loon_toets']),
                 r['reden'], result(r)]))
        for x in leases[key]:
            if not x['alternatief'] or x['huur'] != 'False' or x['alternatief'] == x['speler']:
                continue
            prefer = x['voorkeur_huur'] == 'True'
            selected = x['speler'] if prefer else x['alternatief']
            other = x['alternatief'] if prefer else x['speler']
            arrival = next((a for a in deals[key] if a['speler'] == selected and int(a['dag']) >= int(x['dag'])
                            and (a['route'] == 'huur') == prefer), None)
            # Later registrations can result from a different conversation.
            if arrival and selected in fresh:
                record = minutes[t, selected]
                cases['lease' if prefer else 'contract'].append(((int(x['dag']) == int(arrival['dag']), record['minutes']),
                    [club_id + ' d' + x['dag'], tagged(x['speler']) + ' · ' + x['score'],
                     tagged(x['alternatief']) + ' · ' + x['score_alternatief'],
                     'huur' if prefer else 'ander contract',
                     f"{arrival['route']} d{arrival['dag']} · {num(record['minutes'])} min",
                     'ook aangesloten' if other in arrivals[t] else 'geen instroom in jaar']))
        for x in deals[key]:
            pid, day = x['speler'], int(x['dag'])
            offers = bidder.get((t, pid, day))
            if x['route'] != 'vrij' or not offers or pid not in fresh:
                continue
            win = next((o for o in offers if o[0] == t), None)
            if not win:
                continue
            rival = max((o for o in offers if o[0] != t), key=lambda o: o[1], default=None)
            if not rival:
                continue
            stats = minutes[t, pid]
            def offer_text(o):
                return f"{labels.get(o[0], o[0])} · {cash(eur(o[1]))}/week · {o[2]} jr · rol {o[3]} · {cash(eur(o[4]))}"
            cases['lower' if win[1] < rival[1] else 'higher'].append(((len(offers), stats['minutes']),
                [club_id + f" d{day}", tagged(pid), len(offers), offer_text(win), offer_text(rival),
                 f"{stats['starts']} basis, {stats['sub']} inval, {num(stats['minutes'])} min"]))
        for x in incoming:
            q, day = x['speler'], int(x['dag'])
            if q not in fresh:
                continue
            quote = calls.get((t, q, day), {})
            report = quote.get('report') or []
            if not report or not quote.get('accepted'):
                continue
            stats = minutes[t, q]
            wager = amount(x['som'])
            cases['start' if stats['starts'] else 'sub' if stats['sub'] else 'unused' if last[t] > day else 'after-games'].append(
                ((wager, stats['minutes']), [club_id + f' d{day}', tagged(q), cash(eur(quote['cash'])),
                 f"{num(report[0])} / {x['rating']}", cash(wager), cash(amount(x['weekloon'])),
                 f"{stats['starts']} basis, {stats['sub']} inval, {num(stats['minutes'])} min", result(r)]))
    clubs, plans = next_clubs, next_plans


def chosen(*categories):
    return [max(cases[category], key=lambda x: x[0])[1] for category in categories if cases[category]]


def pair():
    # Contrast actual cases within the same year, country and competition.
    # Do not treat different boards as a randomized intervention.
    pool = defaultdict(list)
    for r in all_rows:
        if (r['beginkas'] > 0 and not r['verbod'] and r['duels'] and r['looncapaciteit'] > 0
                and r['eindkas'] is not None and r['vijf_begin'] is not None):
            pool[r['seizoen'], r['land'], r['divisie']].append(r)
    options = []
    for group in pool.values():
        for yes in group:
            if not yes['vaste_koopsom']:
                continue
            for no in group:
                if no['gekocht'] or not no['alternatief']:
                    continue
                use = lambda x: x['loon_per_jaar'] / x['looncapaciteit']
                options.append((abs(use(yes) - use(no)), yes, no))
    if not options:
        return []
    _, yes, no = min(options, key=lambda x: x[0])
    comparison = []
    for r in [yes, no]:
        x = f"{r['gekocht']} koop · {cash(r['vaste_koopsom'])}, {r['gehuurd']} huur, {r['vrij']} vrij"
        refusal = (f"d{r['afgewezen_dag']} · {tagged(r['alternatief'])} · {r['reden']}" if r['alternatief'] else 'geen geregistreerd bezwaar')
        comparison.append([description(r), funding(r), num(r['loon_per_jaar']/r['looncapaciteit']*100) + '%', x,
                           refusal, result(r)])
    return comparison


assert len(all_rows) == 272 * end == len(books) == len(desks)
def totals(group):
    def total(k):
        return sum(r[k] for r in group)
    paid = sum(r['vaste_koopsom'] > 0 for r in group)
    return [len(group), total('ervan_aflopend'), total('vastgelegd_voor_d86'), total('aflopend_nog_eigen'),
            total('voorcontract_getekend'), total('daarvan_aangesloten'), paid, total('met_basisplaats'),
            total('alleen_ingevallen'), sum(r['volgende_beschikbaar'] < 5 for r in group)]


def second(group):
    total = lambda k: sum(r[k] for r in group)
    line = [total(k) for k in ('na_laatste_duel', 'op_laatste_dueldag', 'latere_duels_zonder_inzet', 'geen_clubduel')]
    assert sum(line) == total('nieuwe_personen') - total('met_basisplaats') - total('alleen_ingevallen')
    if group[0]['seizoen'] == end:
        return line + ['–'] * 3
    later = [total(k) for k in ('later_basis', 'later_alleen_ingevallen', 'later_zonder_inzet')]
    assert sum(later) == line[0]
    return line + later


sample = pair()
with_sale = [r for r in all_rows if r['eerste_verkoop_vijf']]
with_spend = [r for r in with_sale if r['latere_sommen_koop'] > 0]
period = 'S1' if end == 1 else f'S1 tot en met S{end}'
summary = [f'# Wat de clubs op de spelersmarkt besloten in {period}', f"""
De {len(all_rows)} clubjaren staan in [clubbeleid-markt44.csv](clubbeleid-markt44.csv). Elke regel verbindt de opening, het echte overleg, de contracten, de officiële optredens en de opening erna. Kas en kenmerken van het bestuur zijn momentopnamen. De kalender bepaalt de volgorde. De verbanden bewijzen geen oorzakelijk effect van één speler of één bestuurskenmerk.

## Behoud en bezetting

{table('S|Clubs|Aflopend bij vijf|Vast vóór d86|Nog eigen|Voorcontracten|Aangesloten|Betaalde koop|Nieuwe starter|Alleen ingevallen|Volgende prognose onder vijf', [[y, *totals([r for r in all_rows if r['seizoen'] == y])] for y in range(1, end + 1)] + [['Samen', *totals(all_rows)]])}

De vijf komen uit de inschrijfprognose bij opening. We volgen alleen eigen spelers. De sleutelspeler in de CSV is de eerste daarvan met nog één contractjaar, anders de eerste eigen speler van die vijf. De vroege beoordeling en de getekende verlenging of optie vóór dag 86 tellen afzonderlijk. Nog eigen telt de aflopende spelers die bij de volgende opening onder contract staan, ook na een eventuele terugkeer. De kolommen over voorcontracten volgen de kopende club. Betaalde koop telt clubs met een positieve vaste transfersom. De twee gebruikskolommen tellen nieuwe personen per clubjaar. Alleen invallen vereist ten minste één invalbeurt met minuten en geen basisplaats. De laatste kolom is een prognose. De feitelijke inschrijving van S{end+1} valt buiten deze reeks.

## Vergelijkbare loonlast, andere besteding

{table('Clubjaar|Beginkas, einde geraamd en risicohouding|Loon / capaciteit|Markt|Eén afzonderlijke afwijzing|Afloop', sample)}

Het paar heeft binnen hetzelfde seizoen, land en niveau de kleinste afstand in de verhouding tussen de loonlast en de geraamde looncapaciteit. Beide hebben een positieve kas, gespeelde duels, vijf profs, een sluitend meetdossier en geen verbod bij opening. De ene betaalt een transfersom. De andere boekt geen aankoop en heeft ten minste één afgewezen kandidaat. Voorgestelde bedragen, feitelijke aankopen en uitgaven aan scouting, projecten en premies blijven afzonderlijk. Een afwijzing verklaart die kandidaat. De motieven achter het gehele jaar zonder koop zijn hiermee niet vastgesteld.

## Wat gebeurt er na de verkoop van een van de vijf?

In {len(with_sale)} clubjaren verkocht de club minstens één eigen speler van de openingsvijf voor een positieve vaste som. Na de eerste dergelijke verkoop volgde in {len(with_spend)} clubjaren nog een betaalde aankoop op een latere dag. In {sum(bool(r['op_die_dag_betaalde_koop']) for r in with_sale)} clubjaren was er op de verkoopdag ook een betaalde aankoop. De twee groepen kunnen overlappen. Aankopen op dezelfde dag tellen afzonderlijk omdat hun volgorde onzeker is.

{table('Clubjaar|Uitgangspositie|Eerste verkoop en prijs|Op die dag gekocht|Later dat seizoen|Afloop', chosen('reinvested', 'no_later_fee'))}

De voorbeelden geven per groep voorrang aan verkoop in de eerste transferperiode en daarna aan de grootste vaste verkoopprijs. Bij latere instroom staat de duurste betaalde aankoop vermeld, als die er is. Het aantal omvat alle vier marktroutes. De volgorde bewijst geen bestemming van het geld. Ook een later opgegeven aankoop kan al vóór de verkoop zijn overeengekomen. Een verkoop op de laatste dag laat geen latere dagen in dat seizoen over.

## Aflopende contracten en tegenvoorstellen

{table('Club en dag|Speler|Kas / open spelersloon|Eerste mislukte variant|Latere handeling|Volgende opening|Afloop', chosen('saved', 'gone'))}

De eerste waargenomen mislukte variant kan binnen hetzelfde gesprek alsnog worden gevolgd door akkoord op andere voorwaarden. De combinatie van verlenging en behoud krijgt voorrang, net als het ontbreken van beide. Daarna tellen gelijktijdige biedingen en openstaand loon. Een losse toestemmingscontrole is geen contract.

{table('Club en dag|Speler|Kas bij plan op die dag|Thuis per week|Beste andere aanbod per week|Besluit|Afloop', chosen('pre_renew', 'pre_move', 'pre_wait'))}

De beste externe optie is de keuze van de speler uit de geldige voorstellen bij de voorcontractronde. De beoordeling houdt ook rekening met rol, looptijd en perspectief. Bij vergelijkbare voorbeelden heeft een vastgelegd verlenggesprek op dezelfde dag voorrang, daarna een eigen tegenvoorstel en het aantal geldige alternatieven. Het publieke dossier geeft de werkgever geen toegang tot de vertrouwelijke voorwaarden.

## Welke financiële blootstelling werd aanvaard?

{table('Club en dag|Speler|Kas toen en risicohouding|Getekend inclusief premie|Einde geraamd|Verschil door voorstel|Afloop', chosen('deficit', 'margin'))}

Hier tellen alleen een werkelijk getekende verlenging van een van de vijf en een volledig gelogde begroting van dezelfde variant bij dezelfde club, speler, datum, looptijd, rol, premie en weekloon. De voorbeelden kiezen de grootste geraamde daling in het lopende jaar bij een negatief respectievelijk niet-negatief verwacht eindsaldo. De verschilkolom komt uit de contractbegroting. Latere resultaten en uitgaven kunnen de uiteindelijke kas veranderen. De onderzoeker kon alleen bij geselecteerde contractbesprekingen alle varianten volgen.

{table('Club en dag|Andere kandidaat|Kas toen|Schatting / zekerheid|Prijs / weekloon|Bezwaar|Afloop', chosen('afford', 'conditions'))}

Uit de afzonderlijke afwijzingen per clubjaar tonen we waar mogelijk zowel een financieel of bestuurlijk bezwaar als een andere reden. Een concrete reden en de hoogste schatting gaan voor. Een leeg loonbedrag is geen aanbod tegen nul salaris.

## Na het laatste duel getekend

Welke nieuwkomers bleven zonder officiële inzet in het jaar van binnenkomst? De eerste vier kolommen verdelen deze spelers naar de eerste registratiedag bij deze club. De laatste drie volgen alleen wie na het laatste duel kwam, bij dezelfde club in het direct volgende seizoen.

{table('S|Na laatste duel|Zelfde dag|Club speelde later|Geen officieel duel|Later basis|Later alleen ingevallen|Later geen inzet', [[y, *second([r for r in all_rows if r['seizoen'] == y])] for y in range(1, end + 1)])}

De dag van het laatste officiële duel kan per club verschillen. Als de club nog speelde, kan een speler alsnog ontbroken hebben door blessure, verhuur of vertrek. Een leeg vervolg betekent dat de volgende wedstrijdkalender nog niet is onderzocht.

{table('Clubjaar|Speler|Laatste duel|Ingeschreven|Route|Som|Vervolg|Inzet zelfde club', chosen('late-start', 'late-sub', 'late-no'))}

Per uitkomst heeft de hoogste vaste transfersom voorrang, daarna de meeste minuten. Een nieuwe overeenkomst of tussentijds vertrek kan het vervolg mede verklaren.

## Instroom, concurrerende clubs en minuten

{table('Club en dag|Speler|Kas bij overleg|Scout / rating|Transfersom|Weekloon|Gebruik in jaar|Afloop', chosen('start', 'sub', 'unused'))}

Dit zijn de duurste aankopen met dezelfde dag een genoteerde positieve onderhandeling per vorm van inzet. Bij de aankopen zonder inzet staat hier alleen een geval waarin de club daarna nog speelde. De scoutschatting is die uit het overleg. De rating komt uit de overdracht. Een late aankoop of blessure kan de beschikbare speeltijd beperken. Deze vergelijking bewijst geen foute aankoop.

{table('Club en dag|Vrije speler|Geldig|Keuze|Ander bod|Gebruik in jaar', chosen('lower', 'higher'))}

Per vergelijking met een lager respectievelijk minstens even hoog gekozen weekloon tonen we de beslissing met de meeste geldige partijen. Het andere bod is het hoogste vaste weekloon onder de overige geldige aanbiedingen. Na rol staat het tekengeld. Het motief voor de persoonlijke voorkeur is niet uit het weekloon afgeleid.

{table('Club en dag|Huur en score|Andere kandidaat en score|Voorkeur|Waargenomen aansluiting|Andere speler', chosen('lease', 'contract'))}

Voor elke betaalvorm gaat een aansluiting op dezelfde dag voor. Binnen die groep is het voorbeeld met de meeste speelminuten gekozen. De scores zijn die van de kopende club, geen objectieve maat van het talent. Een latere aansluiting bij dezelfde club kan uit een nieuw gesprek voortkomen.

## Controle en grenzen

Bronnen zijn de openingskopieën, dossiers.json.gz, de oorspronkelijke gebeurtenissen in season-N-events, de feitelijke opstellingen en markt43 en markt44. Bedragen in de CSV zijn euro’s. Vaste koopsommen omvatten latere termijnen. Doorverkoop en voorwaarden kunnen de netto-ontvangst veranderen. Het veld raming is de voorzichtige jaarprognose bij opening. Risico, geduld, jeugd en financieel zijn de bestuurskenmerken bij opening op een schaal van nul tot één. De latere coach, tegenwerking en uitslagen kunnen het beleid veranderen.

Het kandidaatvoorbeeld per regel betreft een geregistreerde afwijzing zonder instroom van dezelfde speler dat seizoen. De selectie geeft voorrang aan een concrete toelichting, daarna de hoogste clubschatting en de vroegste dag. Ratings en begrotingen die de waarnemer achteraf kent, zijn geen extra informatie voor de AI. De tegenpartijen zijn de deelnemers aan de laatst vastgelegde voorcontractafweging, anders de geregistreerde rivalen bij het laatste verlengplan. Hun aanwezigheid bewijst geen geldig bod. Een lege cel geeft ontbrekende of niet toepasselijke informatie aan.

Nieuwe personen zijn unieke instromers via de vier marktroutes die bij de opening buiten de selectie stonden. Een eigen jeugdcontract telt afzonderlijk. Minuten en starts komen uit officiële clubduels zonder oefen- of landenduels en zonder reglementaire uitslagen. De kwaliteitskolommen volgen de vijf hoogste ratings in de selectie en het gemiddelde van de rest bij beide openingen. Dit is een andere maat dan de voor inschrijving beschikbare groep. De openingsprognose kan een huurder, blessure of schorsing anders behandelen.
"""]
with (out / 'clubbeleid-markt44.csv').open('w', encoding='utf-8-sig', newline='') as f:
    fields = list(all_rows[0])
    writer = csv.writer(f, delimiter=';')
    writer.writerow(fields)
    for r in all_rows:
        assert list(r) == fields
        writer.writerow([str(round(x, 4)).replace('.', ',') if isinstance(x, float) else x for x in r.values()])


(out / 'beleid-markt44.md').write_text('\n'.join(summary), encoding='utf-8')
print(f'{len(all_rows)} clubjaren, {len(fields)} velden')
