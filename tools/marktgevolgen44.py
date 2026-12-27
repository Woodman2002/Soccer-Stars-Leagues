"""Koppel meetdata van markt44 en bestuurskeuzes44 aan latere betalings- en wedstrijdmomenten.
Gebruik vanuit de projectmap met de meetmap en de datamap als twee argumenten. Geen spelcode.
"""
from collections import defaultdict, Counter
import csv
import gzip
import json
from pathlib import Path
import sys


def read(folder, name):
    with (folder / f'{name}.csv').open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream, delimiter=';'))


def write(folder, name, columns, rows):
    with (folder / f'{name}.csv').open('w', encoding='utf-8-sig', newline='') as stream:
        fields = columns.split()
        out = csv.writer(stream, delimiter=';')
        out.writerow(fields)
        for row in rows:
            assert len(fields) == len(row), (name, row)
            out.writerow([str(round(x, 3)).replace('.', ',') if isinstance(x, float) else x for x in row])


def load(file):
    with gzip.open(file) as stream:
        return json.load(stream)


def num(v):
    return float(v.replace(',', '.')) if v else None


def euro(q):
    return 'onbekend' if q is None else ('−' if q < 0 else '') + '€ ' + f'{abs(q):,.0f}'.replace(',', '.')


def table(headers, rows):
    if not rows:
        return 'Voor deze vergelijking ontbreekt een volledig gekoppelde casus.'
    lines = ['| ' + headers.replace('|', ' | ') + ' |', '|' + '---|' * (headers.count('|') + 1)]
    for row in rows:
        assert len(row) == headers.count('|') + 1
        lines.append('| ' + ' | '.join(str(x).replace('|', '/') for x in row) + ' |')
    return '\n'.join(lines)


def history(src, y, build):
    games = load(src / f'season-{y}-lineups.json.gz')
    assert (games['build'], games['seed'], games['year'], games['perHalf'], games['missing']) == (build, 23901, y, 20, 0)
    fixtures, played = defaultdict(list), defaultdict(list)
    for game in sorted(games['games'], key=lambda g: g['day']):
        if game['type'] in ('intl', 'friendly'):
            continue
        d = game['day']
        for k, side in enumerate(game['teams']):
            t = side['club']
            other = game['teams'][1 - k]['club']
            goals = game['score']
            result = f'{goals[k]}–{goals[1-k]}'
            fixtures[t].append((d, other, result, game['id']))
            for person in side['entries']:
                if person['start'] or person['minutes'] > 0:
                    played[t, person['id']].append((d, other, result, game['id'], person['start'], person['minutes']))
    due, registered = {}, {}
    with gzip.open(src / f'continuity-{y}.jsonl.gz') as stream:
        for line in stream:
            yr, d, tag, t, cash, players, coach, debt, oversight, pending, fit, *_ = json.loads(line)
            if yr != y:
                continue
            if tag == 'day':
                due[t, d] = (round(1000 * players), round(1000 * coach), round(1000 * cash))
            elif tag == 'registration' and d == 17:
                registered[t] = not pending
    return fixtures, played, due, registered


def person_use(played, t, p, d):
    games = [g for g in played[t, p] if g[0] > d]
    return [sum(int(g[4]) for g in games), sum(not g[4] for g in games), round(sum(g[5] for g in games), 1)]


def match(risk, transfer):
    if risk['soort'] == 'loan':
        return (transfer['route'] == 'huur' and num(risk['aandeel']) is not None
                and num(risk['aandeel']) == num(transfer['huurder_loonaandeel'])
                and num(risk['direct']) == num(transfer['som']))
    if risk['soort'] != 'deal' or transfer['route'] not in ('koop', 'vrij'):
        return False
    if not all(transfer[x] for x in ('weekloon', 'tekengeld', 'contractjaren_inclusief_lopend', 'rol', 'som')):
        return False
    return (num(risk['weekloon']) == num(transfer['weekloon'])
            and risk['jaren'] == transfer['contractjaren_inclusief_lopend'] and risk['rol'] == transfer['rol']
            and num(risk['direct']) + num(risk['later']) == num(transfer['som']) + num(transfer['tekengeld']))


# The registration stores the localized role label (deals.roles17).
# An unknown role must fail the join rather than be inferred from the wage.
ROLES = ('Jeugdspeler', 'Toekomstig talent', 'Reserve', 'Rotatiespeler',
         'Belangrijke rotatiespeler', 'Basisspeler', 'Sleutelspeler', 'Sterspeler')


def school_terms(src, y, school, stats):
    """Match the actual answer to the last valid bid of this negotiation."""
    open_bids, accepted, results = defaultdict(dict), defaultdict(dict), {}
    with gzip.open(src / f'spelers44-{y}.jsonl.gz') as stream:
        for line in stream:
            # Skip large, unrelated logs such as complete youth cohorts.
            if not any(k in line[:38] for k in (b'"bod"', b'"keuze"', b'"antwoord"')):
                continue
            n, d, tag, *fields = json.loads(line)
            if n != y:
                continue
            if tag == 'bod':
                p, t, origin, weekly, years, due, error, *more = fields
                if not error:
                    fee = more[0] if more else None
                    open_bids[p][t] = d, origin, due, years, weekly, fee
            elif tag == 'keuze':
                p, t, years, weekly, fee, role, minutes, error, consent, *_ = fields
                if not error and consent:
                    accepted[p][t] = d, years, weekly, fee, role
            elif tag == 'antwoord':
                p, origin, t = fields[:3]
                # A refusal and a loss to a competitor both close the round.
                bid = open_bids.pop(p, {}).get(t)
                choice = accepted.pop(p, {}).get(t)
                contract = school.get((n, t, p, d))
                if not contract:
                    continue
                stats['answers'] += 1
                if not bid or not choice:
                    stats['incomplete'] += 1
                    continue
                day, source, due, years, weekly, fee = bid
                decision, duration, salary, bonus, role = choice
                if source != origin or decision != d or due is None or not day <= d <= due:
                    stats['date'] += 1
                    continue
                if (fee is None or (years, weekly, fee) != (duration, salary, bonus)
                        or (years, round(weekly * 1000), round(fee * 1000)) !=
                        (num(contract['jaren']), num(contract['loon_afspraak']), num(contract['tekengeld']))):
                    stats['terms'] += 1
                    continue
                if not isinstance(role, int) or not 0 <= role < len(ROLES) or ROLES[role] != contract['toelichting']:
                    stats['role'] += 1
                    continue
                assert (n, t, p, day) not in results
                results[n, t, p, day] = {**contract, 'rol': role, 'route': 'jeugd'}
                stats['same' if d == day else 'later'] += 1
    return results


def main(src, data, out):
    out.mkdir(exist_ok=True, parents=True)
    byclub = {(int(r['seizoen']), r['club']): r for r in read(data, 'clubbeleid-markt44')}
    end = max(y for y, t in byclub)
    assert 1 <= end <= 10 and len(byclub) == 272 * end
    build = load(data / 'markt44-open-1.json.gz')['build']
    assert load(data / f'markt44-open-{end + 1}.json.gz')['build'] == build
    admitted = {(int(r['seizoen']), r['club']): r for r in read(data, 'markt44-inschrijving') if r['dag'] == '17'}
    tx = defaultdict(list)
    renewals, deals, risks = defaultdict(list), defaultdict(list), defaultdict(list)
    for x in read(data, 'markt43-transacties'):
        y, t, p, d = int(x['seizoen']), x['naar'], x['speler'], int(x['dag'])
        if (y, t) in byclub:
            tx[y, t].append(x)
            deals[y, t, p, d].append(x)
    for x in read(data, 'markt43-verlengingen'):
        renewals[int(x['seizoen']), x['club'], x['speler'], int(x['dag'])].append(x)
    school = {}
    for x in read(data, 'markt43-afspraken'):
        if x['handeling'] == 'Jeugdcontract' and (int(x['seizoen']), x['club']) in byclub:
            school[int(x['seizoen']), x['club'], x['speler'], int(x['dag'])] = x
    for x in read(data, 'markt44-betaalrisico'):
        risks[int(x['seizoen']), x['club'], x['speler'], int(x['dag'])].append(x)
    contests = {}
    for x in read(data, 'markt44-besluit'):
        y, d, p, t = int(x['seizoen']), int(x['dag']), x['speler'], x['winnaar']
        if x['route'] not in ('koop', 'vrij') or int(x['geldig']) < 2:
            continue
        candidate = [r for r in deals.get((y, t, p, d), []) if r['route'] == x['route']]
        if len(candidate) != 1:
            continue
        bidders = dict(b.rsplit(' d', 1) for b in x['gelijktijdig_geldig'].split(', ') if b)
        if t in bidders:
            contests[y, t, p, d] = candidate[0], bidders
    linked, changed, rivals, registrations = [], [], [], []
    missing, offers = Counter(), Counter()
    school_stats = Counter(contracts=len(school))
    for y in range(1, end + 1):
        print(f'Koppelingen S{y}', flush=True)
        fixtures, played, due, enrolled = history(src, y, build)
        names = {t: r['clubnaam'] for (n, t), r in byclub.items() if n == y}
        assert len(names) == 272
        actual_bids = school_terms(src, y, school, school_stats)
        for (n, t, p, d), choices in risks.items():
            if n != y:
                continue
            offers.update(q['soort'] for q in choices)
            exact, other = [], []
            for q in choices:
                if q['soort'] == 'academy':
                    r = actual_bids.get((n, t, p, d))
                    if (r and num(r['loon_afspraak']) == num(q['weekloon'])
                            and num(r['jaren']) == num(q['jaren']) and num(r['tekengeld']) == num(q['direct'])):
                        if r['rol'] == num(q['rol']):
                            exact.append((q, r))
                        else:
                            school_stats['different_role'] += 1
                elif q['soort'] == 'renew':
                    for r in renewals[n, t, p, d]:
                        if q['rol'] != r['rol'] or q['jaren'] != r['nieuw_contract']:
                            continue
                        if num(q['direct']) == num(r['tekenpremie']) and num(q['weekloon']) == num(r['nieuw_weekloon']):
                            exact.append((q, r))
                        elif num(q['direct']) > 0 and num(r['tekenpremie']) == 0:
                            other.append((q, r))
                else:
                    exact.extend((q, r) for r in deals[n, t, p, d] if match(q, r))
            if len(exact) != 1:
                missing['ambigu' if exact else 'unmatched'] += 1
                if len(other) == 1 and not exact:
                    q, r = other[0]
                    changed.append([y, d, names[t], r['naam'], q['jaren'], q['rol'], num(q['direct']), num(q['weekloon']),
                                    num(r['nieuw_weekloon']), num(q['extra']), q['piekdag']])
                continue
            q, r = exact[0]
            peak = int(q['piekdag'])
            signed = int(r['dag'])
            assert d <= signed
            observed = due.get((t, peak), (None, None, None))
            risk = None if observed[0] is None else observed[0] + observed[1]
            linked.append([y, d, t, names[t], p, r['naam'], r.get('route', 'verlenging'), num(q['risico']),
                           num(q['kas']), num(q['direct']), num(q['weekloon']), num(q['aandeel']), num(q['aftrek']),
                           peak, num(q['zonder']), num(q['extra']), num(q['tekort']), *observed, risk,
                           *person_use(played, t, p, signed), byclub[n, t]['volgende_beschikbaar'], signed, q['rol'], q['jaren'], int(signed <= peak and risk is not None)])
        for (n, t, p, d), (deal, bidders) in contests.items():
            if n != y:
                continue
            for b in sorted(set(bidders) - {t}):
                if b not in names:
                    continue
                games = [g for g in played[t, p] if g[1] == b and g[0] > d]
                face = games[0] if games else None
                later = [r for r in tx[y, b] if int(r['dag']) > d]
                first = min((int(r['dag']) for r in later), default=None)
                next_names = ', '.join(r['naam'] for r in later if int(r['dag']) == first)
                rivals.append([n, d, p, deal['naam'], deal['route'], t, names[t], bidders[t], b, names[b], bidders[b],
                               len(bidders), *person_use(played, t, p, d), first, next_names,
                               face and face[0], face and face[2], face and face[3],
                               ('basis' if face[4] else 'inval') if face else None, face and face[5],
                               byclub[y, t]['positie'], byclub[y, b]['positie']])
        for t in names:
            r = admitted.get((y, t))
            if not r or int(r['prognose_jaar']) != y or t not in enrolled:
                continue
            old = {a for k in ('vijf', 'eerste_twee_overig', 'overige_bank') for a in r[k].split(', ') if a}
            if len(old) >= 5:
                continue
            ready = {p for p in r['beschikbaar'].split(', ') if p}
            bought = {x['speler']: x for x in tx[y, t] if int(x['dag']) <= 17 and x['speler'] in ready - old}
            vital = enrolled[t] and len(ready) >= 5 and len(ready - bought.keys()) < 5
            first = next((f for f in fixtures[t] if f[0] > 17), None)
            used = [p for p in bought if first and any(g[3] == first[3] for g in played[t, p])]
            entrants = ', '.join(x['naam'] + ' (' + x['route'] + ')' for x in bought.values())
            registrations.append([y, t, names[t], len(old), len(ready), int(enrolled[t]), int(vital), len(bought), entrants,
                                  first and first[0], names.get(first[1]) if first else None, first and first[2], first and first[3],
                                  ', '.join(bought[p]['naam'] for p in used), byclub[y, t]['volgende_beschikbaar']])
    write(out, 'marktrisico44', 'seizoen dag club clubnaam speler naam route risicobereidheid kas direct weekloon aandeel aftrek piekdag zonder extra tekort spelersachterstand trainerachterstand saldo achterstand starts invalbeurten minuten volgende_opening tekendag rol jaren piek_vergeleken', linked)
    write(out, 'marktpremie44', 'seizoen dag club speler jaren rol overwogen_premie overwogen_weekloon getekend_weekloon geraamd_extra piekdag', changed)
    write(out, 'marktduels44', 'seizoen dag speler naam route winnaar club indiening concurrent andere indiening_andere bieders starts invalbeurten minuten volgende_dag volgende_instroom onderling uitslag duel plaats gespeeld eindpositie eindpositie_andere', rivals)
    write(out, 'marktinschrijving44', 'seizoen club naam opening dag17 toegelaten nodig aantal personen eerste_duel tegenstander uitslag duel ingezet volgende_opening', registrations)
    report(out, end, offers, linked, changed, rivals, registrations, missing, school_stats)


def examples(groups, key):
    for group in groups:
        rows = list(group)
        if rows:
            yield max(rows, key=key)


def report(out, end, offers, linked, changed, rivals, registrations, missing, school_stats):
    material = [r for r in linked if r[20] is not None and r[25] <= r[13]]
    early = [r for r in linked if r[25] > r[13]]
    academy = [r for r in linked if r[6] == 'jeugd']
    later = [r for r in academy if r[25] > r[1]]
    overdue = [r for r in material if r[20] > 0]
    clear = [r for r in material if r[20] == 0]
    overlaps = Counter((r[0], r[2], r[13]) for r in material)
    risk_cases = list(examples([overdue, clear], lambda r: r[15]))
    nearby = [r for r in rivals if r[17] is not None]
    pair_cases = list(examples([[x for x in nearby if x[4] == route] for route in ['koop', 'vrij']],
                               lambda r: (r[7] != r[10] and '?' not in [r[7], r[10]], r[11], r[21])))
    admitted = [r for r in registrations if r[5]]
    needed = [r for r in admitted if r[6]]
    marginal = [r for r in registrations if not r[5]]
    reg_cases = list(examples([needed, marginal], lambda r: (bool(r[13]), r[7], -r[3])))
    decided = sum(offers.values())
    parts = {'renew': ('Verlengen', ['verlenging']), 'deal': ('Vaste komst', ['koop', 'vrij']), 'loan': ('Huur', ['huur']), 'academy': ('Eerste profcontract', ['jeugd'])}
    routes = [[title, offers[k], sum(r[6] in kinds for r in linked), sum(r[6] in kinds for r in material),
               sum(r[6] in kinds for r in overdue), sum(r[6] in kinds for r in clear)] for k, (title, kinds) in parts.items()]
    registrations_won = len({(r[0], r[1], r[2], r[5]) for r in rivals})
    seasons = f'S1 tot en met S{end}' if end > 1 else 'alleen S1'
    lines = [f'# Van een marktbeslissing naar de volgende betaaldag en wedstrijd',
             f'De meting omvat {seasons}. De volgende opening is S{end+1}. De laatste kolom over die opening vermeldt het beschikbare aantal in de prognose. De feitelijke inschrijving ligt dan nog voor de club.',
             '## Wanneer twee echte bieders elkaar later treffen',
             f'Bij {registrations_won} registraties op de beslisdag vonden we {len(rivals)} koppelingen tussen de nieuwe werkgever en een andere geldige bieder uit de acht landen. Bij {len(nearby)} van die koppelingen speelde de aanwinst datzelfde seizoen tegen de andere gegadigde. Eén transfer met meer dan twee clubs kan meerdere koppelingen opleveren.',
             table('Jaar en dag|Speler|Nieuwe club en boddag|Concurrent en boddag|Volgende instroom concurrent|Eerste onderlinge optreden|Gebruik en uitslag', [
                 [f'S{r[0]} d{r[1]}', r[3] + ' · ' + r[4], r[6] + f' d{r[7]}', r[9] + f' d{r[10]}',
                  f'd{r[15]} · {r[16]}' if r[15] is not None else 'geen latere aansluiting',
                  f'd{r[17]} · {r[20]}', f'{r[21]:.0f} min · {r[18]}'] for r in pair_cases]),
             'De uitslag staat vanuit de nieuwe club. Per route gaat een onderling optreden bij biedingen op verschillende dagen voor, daarna de meeste geldige partijen en de meeste minuten in dat duel. De eerstvolgende instroom laat zien wie de andere partij daarna vastlegde. De club kan die speler al langer gevolgd hebben. Een ontbrekende aansluiting zegt niets over afgewezen of ingetrokken plannen.',
             '## Wanneer een te kleine selectie alsnog meedoet',
             f'Van {len(registrations)} clubjaren met minder dan vijf voorziene spelers en een bijbehorende controle op dag 17 werden er {len(admitted)} toegelaten. Bij {len(needed)} zou de inzetbare groep onder vijf zijn gebleven als alleen de extra, inmiddels inzetbare marktaanwinsten uit die groep worden weggelaten. In {sum(bool(r[13]) for r in needed)} van deze gevallen speelde ten minste één van hen in het eerstvolgende daadwerkelijk gespeelde officiële duel na die dag.',
             table('Jaar en club|Voorzien → dag 17|Toegelaten|Extra instroom|Eerste duel na d17|Daarvan ingezet|Volgende opening', [
                 [f'S{r[0]} · {r[2]}', f'{r[3]} → {r[4]}', 'ja' if r[5] else 'nee', r[8] or 'geen',
                  f'd{r[9]} · {r[10]} · {r[11]}' if r[9] else 'geen', r[13] or 'geen', r[14]] for r in reg_cases]),
             'De werkelijke toelating komt uit de status ná controle. De vergelijking laat andere gebeurtenissen ongemoeid. Ze voorspelt geen alternatieve spelerskeuzes. Het verschil tussen de opening en de feitelijke controle bewijst op zichzelf geen verbetering ten opzichte van een oudere versie. Uit toelating en mislukking tonen we waar mogelijk het geval met inzet in de eerste wedstrijd en de meeste extra marktaanwinsten.',
             '## Wat de club bij het voorstel al kon voorzien',
             f'Voor {decided} verschillende voorstellen met extra druk op een betaaldag registreerde de waarnemer zowel het oude tekort als de meerlast. Deze voorstellen beslaan {len(linked) + sum(missing.values())} combinaties van club, speler en dag. Daarvan sluiten er {len(linked)} eenduidig aan op een overeenkomst met dezelfde voorwaarden. Bij {missing["ambigu"]} bleven meerdere mogelijke koppelingen over en bij {missing["unmatched"]} ontbreekt een overeenkomst die aan alle koppelvoorwaarden voldoet.',
             f'Voor {len(material)} eenduidige koppelingen is ook de toestand op de geraamde piekdag bewaard en lag de ondertekening uiterlijk op die dag. Daarvan hadden {len(overdue)} toen een openstaand spelers- of trainersloon en {len(clear)} geen van beide. Het aantal afzonderlijke clubdagen is {len(overlaps)}. De voorbeelden kiezen de grootste geraamde meerlast per afloop.',
             table('Route|Varianten met extra tekort|Eenduidig gekoppeld|Piekdag vanaf tekenen|Loon open|Geen loon open', routes),
             'Het aantal varianten en het aantal overeenkomsten hebben verschillende eenheden. Voorcontracten vallen buiten deze vergelijking. Een eerste profcontract mag later zijn getekend dan de dag waarop de club het voorstel beoordeelde.',
             f'De gevolgde clubs sloten {school_stats["contracts"]} eerste profcontracten. Het aantal overeenkomsten met een bod van dezelfde dag was {school_stats["same"]}, met een eerder bod {school_stats["later"]}. Bij {school_stats["contracts"]-school_stats["same"]-school_stats["later"]} ontbreekt een volledige overeenkomst tussen laatste geldige bieding, keuze, antwoord en vastlegging. Deze telling omvat ook voorstellen zonder betaaldruk.',
             f'Bij {len(academy)} eenduidig gekoppelde eerste contracten met geraamde betaaldruk werd {len(later)} keer pas later getekend. Het aantal varianten dat afviel wegens een andere rol bij gelijk loon, premie en duur was {school_stats["different_role"]}. Het aantal koppelingen met een geraamde piek vóór ondertekening was {len(early)}. Die uitkomsten ontbreken in de vergelijking met werkelijk achterstallig loon.',
             table('Jaar en club|Speler|Bod → handtekening|Jaren en rol|Weekloon en premie|Piekdag|Inzet na tekenen', [
                 [f'S{r[0]} · {r[3]}', r[5], f'd{r[1]} → d{r[25]}', f'{r[27]} · {ROLES[int(r[26])]}',
                  euro(r[10]) + ' en ' + euro(r[9]), f'd{r[13]}', f'{r[23]:.0f} min']
                 for r in sorted(later, key=lambda a: -a[15])[:2]]),
             table('Club en dag|Speler|Kas toen|Piekdag|Tekort zonder + extra|Openstaand loon op die dag|Latere inzet', [
                  [f'S{r[0]} d{r[1]} · {r[3]}', r[5] + ' · ' + r[6], euro(r[8]), r[13],
                   euro(r[14]) + ' + ' + euro(r[15]), euro(r[20]), f'{r[21]} basis · {r[22]} inval · {r[23]:.0f} min']
                  for r in risk_cases]),
             'Het geraamde tekort omvat ook andere verplichtingen. De feitelijke loonachterstand kan andere oorzaken hebben. Tussentijdse inkomsten, nieuwe uitgaven of een tweede contract kunnen het resultaat veranderen. Alleen waarnemingen aan het einde van de piekdag tellen mee, na de markt en de wedstrijden. De eerdere stand bij de zitting staat apart. De inzet omvat uitsluitend officiële wedstrijden van die club na de dag van ondertekening.',
             f'Bij {len(changed)} andere besprekingen lag op dezelfde dag en bij dezelfde rol en duur precies één gelogde variant met premie die de betalingsdruk verhoogde. De getekende verlenging had geen premie.',
             table('Club en dag|Speler|Duur|Overwogen premie en weekloon|Weekloon zonder premie|Geraamde extra behoefte met premie', [
                 [f'S{r[0]} d{r[1]} · {r[2]}', r[3], f'{r[4]} jr', euro(r[6]) + ' en ' + euro(r[7]), euro(r[8]), euro(r[9])]
                 for r in sorted(changed, key=lambda x: -x[9])[:2]]),
             'Bij een eerste profcontract telt de laatste geldige bieding in de ronde die tot de handtekening leidde. De raming van de club moet van de bieddag zijn. Het akkoord moet uiterlijk op de toenmalige deadline vallen. Speler, club, weekloon, looptijd, premie en rol komen overeen tussen raming en vastlegging. De raming gebruikt de vroegst mogelijke aanvaarding. Uitstel kan de feitelijke kosten verlagen. Bij verlenging en vaste komst moeten ook de twee dagen gelijk zijn. Voor huur koppelen we op dezelfde speler, dag, club, directe som en loonaandeel. Die laatste koppeling bewijst geen identieke koopclausules. Een afweging kan meermalen aan de orde komen. De telling voegt identieke waarnemingen samen. Voor de causale werking bij verder gelijke omstandigheden blijven de afzonderlijke tegenproeven nodig.',
             'De koppelingen zijn na te lopen in marktduels44.csv, marktinschrijving44.csv, marktrisico44.csv en marktpremie44.csv. In marktrisico44 is dag de dag van de raming en tekendag die van de vastlegging. Alleen rijen met piek_vergeleken gelijk aan 1 tellen mee voor de vergelijking met achterstallig loon. De voorwaarden staan in markt44-betaalrisico.csv en de bijbehorende contract- en transactietabellen. Voor eerste profcontracten leveren de oorspronkelijke regels bod, keuze en antwoord in spelers44 de volgorde. Geld in de tabellen is in euro’s.']
    (out / 'marktgevolgen44.md').write_text('\n\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('dist/sim-23901-20')
    folder = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('../Onderzoek-2.44/data')
    main(source, folder, Path(sys.argv[3]) if len(sys.argv) > 3 else folder)
