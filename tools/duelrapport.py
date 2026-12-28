"""Summarise the independent paired game logs from tools/duelmeting.mjs.

Placed at repository root with source manifests matching the unpacked releases:
git show f4699b8:src/bundles.json > old-bundles.json
node tools/duelmeting.mjs --reference old-bundles.json --control oud/site --site oud/site --manifest old-bundles.json --version 2.47 --out oud.jsonl --jobs 3
node tools/duelmeting.mjs --reference old-bundles.json --control oud/site --site nieuw/site --version 2.48 --out nieuw.jsonl --jobs 3
python3 tools/duelrapport.py oud.jsonl nieuw.jsonl --out rapport
Use --partial only for a provisional check, limited to complete rows.
"""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from csv import DictWriter
import json
from itertools import permutations
from math import ceil, prod, sqrt
from pathlib import Path
from statistics import mean, stdev


def check(ok, message):
    if not ok:
        raise ValueError(message)


def quantile(values, q):
    return values[max(0, ceil(len(values)*q)-1)]


def interval(xs):
    # One value per seed, not one observation per launch or match.
    if len(xs) < 2:
        return None
    df = len(xs)-1
    return (1.96 + 2.372 / df + 2.822 / df**2)*stdev(xs)/sqrt(len(xs))


def rate(xs):
    # Conservatively use the number of independent seed pairs even if
    # the two orientations are only weakly correlated. Boundaries stay finite.
    n, p, z = len(xs), mean(xs), 1.96
    d = 1+z*z/n
    midpoint = (p+z*z/(2*n))/d
    width = z*sqrt(p*(1-p)/n+z*z/(4*n*n))/d
    return max(0, midpoint-width)*100, min(1, midpoint+width)*100


def num(x, precision=2):
    return '—' if x is None else f'{x:.{precision}f}'.replace('.', ',')


def paired(before, after):
    differences = [b-a for a, b in zip(before, after, strict=True)]
    return mean(differences), interval(differences)


def percent(x):
    return num(x, 1)+'%'


def write_table(directory, name, rows):
    if not rows:
        return
    with open(directory/(name+'.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        writer = DictWriter(f, fieldnames=rows[0], delimiter=';')
        writer.writeheader()
        for row in rows:
            writer.writerow({k: num(v, 6) if isinstance(v, float) else v for k, v in row.items()})


def read(path, partial):
    series = defaultdict(dict)
    ends = []
    with path.open() as stream:
        header = json.loads(next(stream))
        m = header['meta']
        m['prior'] = header.get('earlier')
        marker = False
        for line in stream:
            if partial and not line.endswith('\n'):
                continue
            r = json.loads(line)
            marker = 'end' in r and not r.get('partial')
            if 'end' in r:
                ends.append(r)
                continue
            dest = series[r['row']]
            check(r['seed'] not in dest, 'Dubbel seedpaar')
            a, b = r['games']
            check((a['side'], b['side']) == (0, 1) and a['first'] == b['first'], 'Kantwisseling of aftrap')
            dest[r['seed']] = r
    rows = {r['name']: r for r in m['series']}
    check(not (set(series)-set(rows)), 'Onbekende reeks')
    expected = set(range(m['first'], m['first']+m['pairs']))
    complete = [name for name in rows if set(series[name]) == expected]
    if not partial:
        check(marker and len(complete) == len(rows), 'Afsluiting of seedparen ontbreken')
    for name in complete:
        check(sum(len(x['games']) for x in series[name].values() if x['verify']) ==
              (2 if rows[name]['level'] is None else 0), 'Verificaties ontbreken')
    return m, {k: [series[k][i] for i in sorted(expected)] for k in complete}, ends


def buckets(x):
    yield 'alles'
    if 50 <= x <= 950:
        yield '5–95'
    if 50 < x < 950:
        yield '5–95 exclusief'
    limits = [0, 50, 200, 400, 600, 800, 951, 1001]
    for i, hi in enumerate(limits[1:]):
        if x < hi:
            yield f'{limits[i]}–{hi-1}‰'
            break


class Calibration:
    def __init__(self):
        self.by_seed = defaultdict(Counter)

    def add(self, seed, x, goal):
        r = self.by_seed[seed]
        r['n'] += 1
        r['goals'] += goal
        r['x'] += x
        r['squared'] += (x-goal)**2

    def summary(self, version, kind, bucket, seeds):
        total = sum(self.by_seed.values(), Counter())
        n = total['n']
        diff = (total['goals']-total['x'])/n
        # Ratio-estimator linearisation. A seed can supply multiple paired rows.
        score = []
        for seed in seeds:
            t = self.by_seed.get(seed, Counter())
            score.append((t['goals']-t['x']-diff*t['n'])*len(seeds)/n)
        # A normal approximation around a zero count wrongly suggests very high precision.
        enough = len(self.by_seed) >= 30 and min(total['goals'], n-total['goals']) >= 5
        margin = interval(score) if enough else None
        return dict(versie=version, groep=kind, kans=bucket, seeds_met_acties=len(self.by_seed),
                    acties=n, goals=total['goals'], verwacht=total['x'],
                    xg_pct=total['x']*100/n, raak_pct=total['goals']*100/n,
                    verschil_pp=diff*100, marge95_pp=None if margin is None else 100*margin,
                    brier=total['squared']/n)


def match_series(version, spec, pairs, col, chances, times, execution):
    name, assisted = spec['name'], spec['level'] is not None
    counts = Counter()
    wins, goals, attack, firing = [], [], [], []
    strengths, draws, losses, scored, against = [], [], [], [], []
    for pair in pairs:
        seed, games = pair['seed'], pair['games']
        strengths.append(pair['quality'])
        counts['links'] += int(games[0]['score'][0] > games[0]['score'][1])
        counts['rechts'] += int(games[1]['score'][0] > games[1]['score'][1])
        ws, gs, shots, attempts = 0, 0, 0, 0
        for g in games:
            a, b = g['score']
            ws += a > b
            gs += a+b
            counts['draw'] += a == b
            counts['nil'] += a+b == 0
            counts['a'] += a
            counts['b'] += b
            counts['turns'] += g['turns']
            counts['limits'] += len(g['limits'])
            counts['skips'] += len(g['skips'])
            for side, search, prep, budget in g['skips']:
                if not assisted or side:
                    times[name].append((search, 0, prep, budget))
            for s in g['shots']:
                check(len(s) == len(col), 'Onverwachte actiekolommen')
                side, kick, x, goal = (s[col[k]] for k in ('side', 'kick', 'xg1000', 'for'))
                active = not assisted or side
                group = 'clubtrainers' if not assisted else 'tegenstander' if side else 'hand'
                if active:
                    times[name].append(tuple(s[col[k]] for k in
                                             ('searchUs', 'shootUs', 'prepareTicks', 'budgetTicks')))
                counts['shots'] += 1
                if kick:
                    check(x == 0 and not goal, 'Aftrap met xG of een punt')
                    continue
                shots += 1
                attempts += s[col['attempt']]
                counts['open'] += 1
                counts['x'] += x
                counts['middle'] += 50 <= x <= 950
                counts['own'] += s[col['own']]
                counts['made'] += goal
                counts['hit'] += s[col['attempt']] and goal
                counts['converted'] += s[col['on']] and goal
                if active:
                    rush = (s[col['budgetTicks']]-s[col['prepareTicks']])/120 < 2.5
                    fit = s[col['fit']]
                    band = 'fit' if fit >= 95 else 'midden' if fit >= 80 else 'vermoeid'
                    bucket = execution[group,band,rush]
                    bucket['count'] += 1
                    degrees = abs(s[col['actualAngleDelta']])
                    pull = abs(s[col['launchPower']]-s[col['chosenPower']])
                    bucket['degrees'] += degrees
                    bucket['power'] += pull
                    bucket['step'] += s[col['aimStep']]
                    bucket['same'] += degrees == 0
                    bucket['intent'] += s[col['chosenPower']]
                    bucket['shots'] += s[col['attempt']]
                    bucket['goals'] += goal
                for k in ('attempt', 'on', 'miss', 'bank', 'blocked', 'speed', 'aimStep', 'fit',
                          'cover', 'distance', 'chosenPower', 'launchPower'):
                    counts[k] += s[col[k]]
                if not side or not assisted:
                    counts['input'] += 1
                    counts['delta'] += abs(s[col['actualAngleDelta']])
                    counts['pull'] += abs(s[col['launchPower']]-s[col['chosenPower']])
                for bucket in buckets(x):
                    chances[group, bucket].add(seed, x/1000, goal)
                    if bucket == '5–95':
                        chances[name+(' / '+group if assisted else ''), bucket].add(seed, x/1000, goal)
        wins.append(ws/2)
        draws.append(mean(a == b for a,b in (g['score'] for g in games)))
        losses.append(1-wins[-1]-draws[-1])
        scored.append(mean(g['score'][0] for g in games))
        against.append(mean(g['score'][1] for g in games))
        goals.append(gs/2)
        attack.append(attempts/2)
        firing.append(shots/2)
    n = 2*len(pairs)
    low, high = rate(wins)
    dl, dh = rate(draws)
    ll, lh = rate(losses)
    nonkick = counts['open']
    summary = dict(versie=version, reeks=name, duels=n, kwaliteit_a=mean(x[0] for x in strengths),
                   kwaliteit_b=mean(x[1] for x in strengths), winst=int(2*sum(wins)), gelijk=counts['draw'],
                   verlies=n-int(2*sum(wins))-counts['draw'], winst_pct=100*mean(wins),
                   laag95_pct=low, hoog95_pct=high, gelijk_laag95_pct=dl, gelijk_hoog95_pct=dh,
                   verlies_laag95_pct=ll, verlies_hoog95_pct=lh, winst_links=counts['links'], winst_rechts=counts['rechts'],
                   nul_nul=counts['nil'], voor=counts['a']/n, tegen=counts['b']/n,
                   marge95_voor=interval(scored), marge95_tegen=interval(against),
                   goals=mean(goals), marge95_goals=interval(goals), beurten=counts['turns'],
                   klokmomenten=counts['limits'], overgeslagen=counts['skips'], acties=counts['shots'],
                   open_spel=nonkick, raak_eigen_beurt=counts['made'], eigen_goals=counts['own'],
                   xg=counts['x']/1000, midden=counts['middle'], pogingen=mean(attack),
                   op_doel=counts['on']/n, blokken=counts['blocked']/n,
                   contact_pct=100*(1-counts['miss']/nonkick),
                   goals_per_100_pogingen=100*counts['hit']/counts['attempt'] if counts['attempt'] else None,
                   speelsituaties=mean(firing), raak_op_doel=counts['converted'],
                   richting_afwijking_graden=counts['delta']/counts['input'],
                   kracht_afwijking_pp=100*counts['pull']/counts['input'],
                   **{k:counts[k]/nonkick for k in ('speed','aimStep','fit','cover','distance','chosenPower','launchPower')})
    return summary, wins, goals


def timing(version, name, times, hz):
    search, shoot = (sorted(row[k]/1000 for row in times) for k in (0, 1))
    total = sorted((a+b)/1000 for a,b,_,_ in times)
    worst = max((a+b)*hz/(1e6*budget) for a,b,_,budget in times)
    return dict(versie=version, reeks=name, beslissingen=len(times),
                zoeken_p50_ms=quantile(search, .5), zoeken_p95_ms=quantile(search, .95), zoeken_max_ms=search[-1],
                afgeven_p50_ms=quantile(shoot,.5), afgeven_p95_ms=quantile(shoot,.95), afgeven_max_ms=shoot[-1],
                samen_p50_ms=quantile(total,.5), samen_p95_ms=quantile(total,.95),
                samen_p99_ms=quantile(total,.99), samen_max_ms=total[-1], zwaarste_pct=100*worst,
                zoeken_na_planning=sum(a*hz >= 1e6*p for a,b,p,h in times),
                zoeken_na_limiet=sum(a*hz >= 1e6*h for a,b,p,h in times),
                samen_na_limiet=sum((a+b)*hz >= 1e6*h for a,b,p,h in times))


def goals_by_level(results):
    # For equal teams G = A * (T/A) * (S/T) * (F/S) + other goals.
    # Average contributions over all 4! change orders to avoid picking a
    # favourable base. This partitions the observed difference, not causes.
    def factors(r):
        games = r['duels']
        shots, target = r['pogingen']*games, r['op_doel']*games
        scored = r['raak_op_doel']
        if not (shots and target):
            return
        return ([r['open_spel']/games, shots/r['open_spel'], target/shots, scored/target],
                r['goals']-scored/games)
    output = []
    for version in dict.fromkeys(r['versie'] for r in results):
        levels = {r['reeks']:r for r in results if r['versie']==version}
        start = levels.get('sterkte45-45')
        if not start or not factors(start):
            continue
        a, extra = factors(start)
        for level in (60,70,75,90):
            end = levels.get(f'sterkte{level}-{level}')
            if not end or not factors(end):
                continue
            b, other = factors(end)
            effect = [0.]*4
            for order in permutations(range(4)):
                trial = a.copy()
                for k in order:
                    before = prod(trial)
                    trial[k] = b[k]
                    effect[k] += (prod(trial)-before)/24
            delta = end['goals']-start['goals']
            check(abs(sum(effect)+other-extra-delta) < 1e-8, 'Doelpunten sluiten niet aan')
            output.append(dict(versie=version, basis=45, sterkste=level, verschil=delta,
                               acties=effect[0], pogingen_per_actie=effect[1], op_doel_per_poging=effect[2],
                               raak_per_bal_op_doel=effect[3], overige=other-extra))
    return output


def render(out, partial, sample, scenarios, results, calibration, timing_rows, breakdown):
    lines = ['# Gepaarde duels', '']
    if partial:
        lines += ['**Tussenmeting. Alleen volledig verwerkte reeksen zijn opgenomen.**', '']
    ref = sample[0][0]
    for m, rows, ends in sample:
        games = len(scenarios)*2*m['pairs']
        replay = 2*sum(x['level'] is None for x in m['series'] if x['name'] in scenarios)
        duration = f"{num(sum(r['elapsed'] for r in ends)/1000,1)} s" if ends and not partial else 'nog niet bepaald'
        lines += [f"- {m['version']} · {games} duels, {replay} losse gelijkheidscontroles, {duration}. "
                  f"Node {m['node']}, {m['jobs']} werkdraden op {m['cpu']}. Werkbundel `{m['worker']}`."]
        if m['prior']:
            lines.append(f"  De eerste {2*m['prior']['pairs']} duels draaiden zonder periodieke vernieuwing van de werkdraden. "
                         "De complete paren zijn onveranderd overgenomen. De meetcode voor iedere actie bleef gelijk.")
    lines += ['',f"Per reeks {ref['pairs']} seeds van {ref['first']} tot en met {ref['first']+ref['pairs']-1}, "
              "elk met beide kantindelingen en dezelfde aftrapzijde. Standaardklok, twee keer 120 seconden. "
              "De clubs en de vaste uitdager komen uit 2.47. Clubtrainers kiezen hun eigen niveau. "
              "In de andere reeksen kiest de uitdager met het vaste leesniveau 65 uit 2.47. "
              "De krachtfout is relatief aan de gekozen kracht en begrensd door de spelregels. "
              "De hoek en de kracht krijgen onafhankelijke normale afwijkingen. Dit is geen meting van mensen. De AI krijgt de gewone uitvoering van de gemeten versie. De synthetische hand krijgt alleen haar eigen invoerafwijking.",
              '', '## Wedstrijduitslagen', '',
              '| Versie | Reeks | W–G–V | Winst en 95%-interval | Voor–tegen | Goals samen ± marge | 0–0 |',
              '|---|---|---:|---:|---:|---:|---:|']
    for s in results:
        lines.append(f"| {s['versie']} | {s['reeks']} | {s['winst']}–{s['gelijk']}–{s['verlies']} | "
                     f"{percent(s['winst_pct'])} ({num(s['laag95_pct'],1)}–{num(s['hoog95_pct'],1)}) | "
                     f"{num(s['voor'])}–{num(s['tegen'])} | {num(s['goals'])} ± {num(s['marge95_goals'])} | {s['nul_nul']} |")
    lines += ['', 'Het eerste team is de gevolgde partij. Bij de handproef betekent het getal de hoekspreiding in graden '
              'tegen niveau 65. De bijbehorende krachtspreidingen zijn 0%, 2%, 4%, 8% en 12%. '
              'Bij de niveaureeksen is de spreiding van de uitdager telkens 1° en 4%. De rij hand1 hoort dus ook bij niveau 65. '
              'De teststerkte is de gevraagde startwaarde. Door de grenzen op individuele kenmerken is de gemeten '
              'gemiddelde kwaliteit van de beste vijf soms iets lager, zie duels.csv. '
              'Het menu van 2.48 gebruikt 40, 52, 65, 80 en 92. De andere waarden zijn extra meetpunten.',
              '', '## xG bij twee clubtrainers', '',
              '| Versie | Geschatte kans | Acties | Verwacht | Goals | Kans gemiddeld | Werkelijk | Verschil ± marge in procentpunten |',
              '|---|---|---:|---:|---:|---:|---:|---:|']
    for s in calibration:
        if s['groep'] == 'clubtrainers':
            confidence = (' ± '+num(s['marge95_pp'])) if s['marge95_pp'] is not None else ' (beperkt)'
            lines.append(f"| {s['versie']} | {s['kans']} | {s['acties']} | {num(s['verwacht'])} | {s['goals']} | "
                         f"{percent(s['xg_pct'])} | {percent(s['raak_pct'])} | "
                         f"{num(s['verschil_pp'])}{confidence} |")
    lines += ['', 'De xG is vastgelegd vóór de eerste beweging. De referentie is een doelpunt voor de partij aan zet, '
              'ook bij een afketsende bal. Een actie telt ook zonder balcontact. Aftrappen en overgeslagen beurten zijn uitgesloten. '
              'Het midden omvat 5 tot en met 95 procent en overlapt de fijnere intervallen in promille. '
              'De rij exclusief laat beide grenswaarden weg. De aparte hand en haar tegenstander staan los in xg.csv. Een persoonlijke kans voor echte spelers volgt hier niet uit.',
              '', '## Tijd op de meetmachine', '',
              '| Versie | AI-besluiten | Zoeken p50 / p95 / max (ms) | Zoeken + schot p95 / max (ms) | Voorbereiding overschreden | Samen buiten de tijd |',
              '|---|---:|---:|---:|---:|---:|']
    for t in timing_rows:
        if t['reeks'] == 'alleAI':
            lines.append(f"| {t['versie']} | {t['beslissingen']} | "
                         f"{num(t['zoeken_p50_ms'])} / {num(t['zoeken_p95_ms'])} / {num(t['zoeken_max_ms'])} | "
                         f"{num(t['samen_p95_ms'])} / {num(t['samen_max_ms'])} | {t['zoeken_na_planning']} | {t['samen_na_limiet']} |")
    lines += ['', 'Zoeken omvat de wisselkeuze en de berekening van de AI-zet. Schot omvat het vastleggen van de actie met xG. '
              'De vergelijking gebruikt de kleinste van de resterende spelperiode en de resterende beurttijd aan het begin van de voorbereiding. '
              'Een gepland einde van de helft vóór een schot levert geen zoekopdracht op. De tijd voor tekenen, invoer, '
              'berichtverkeer naar de browser en het uitrollen van de bal zit hier niet in. Er liepen gelijktijdige taken. Deze tijden meten de beschikbare ruimte op de meetmachine en zeggen weinig over een telefoon.',
              '', '## Onzekerheid', '',
              'De winstintervallen gebruiken de Wilson-benadering met het aantal onafhankelijke seedparen als voorzichtige steekproefomvang. '
              'Andere marges zijn benaderende tweezijdige 95%-marges rond gemiddelden of gepaarde verschillen per seed. '
              'Bij xG bepalen we de afwijking per actie, met de onzekerheid over de onafhankelijke seeds. '
              'Elke seed omvat beide kanten en in de gezamenlijke tabel alle sterkteparen. Zeer kleine aantallen en cellen '
              'zonder variatie geven weinig zekerheid. Bij xG vervalt de benadering met minder dan 30 bijdragende seeds, '
              'vijf treffers of vijf mislukkingen. De intervallen gelden per vergelijking, zonder correctie voor meerdere toetsen. '
              'Verschillen in treffers en winst bij identieke invoerblokken staan in verschillen.csv. '
              'De ruwe meetbestanden bevatten de begincontrole, alle scores, berekentijden en afzonderlijke acties.']
    lines += ['', '## Aanval en verdediging bij gelijke sterkte', '',
              '| Versie | Sterkte | Beurten met schot | Pogingen | Op doel | Geblokkeerd | Raak per 100 pogingen | Maximale snelheid | Richtstap |',
              '|---|---:|---:|---:|---:|---:|---:|---:|---:|']
    for s in results:
        if s['reeks'].startswith('sterkte') and len(set(s['reeks'][7:].split('-'))) == 1:
            lines.append(f"| {s['versie']} | {s['reeks'][7:].split('-')[0]} | {num(s['acties']/s['duels'])} | "
                         f"{num(s['pogingen'])} | {num(s['op_doel'])} | {num(s['blokken'])} | {num(s['goals_per_100_pogingen'])} | "
                         f"{num(s['speed'],0)} | {num(s['aimStep'])}° |")
    lines += ['', 'De frequenties zijn gemiddelden per duel over beide ploegen. Beurten met een uitgevoerde actie omvatten '
              'ook aftrappen. Een poging op doel kan geblokkeerd worden. De laatste twee kolommen zijn gemiddelden over '
              'de gekozen schutters in open spel. Snelheid is de bovengrens bij volledige kracht in veldeenheden per seconde. '
              'De richtstap is de hoek tussen twee naastliggende toegestane richtingen. De verschillen hangen samen met '
              'andere selecties, fitheid, beschikbare tijd en keuzes. De tabel is geen geïsoleerde causale ontleding.']
    if breakdown:
        lines += ['', '## Opbouw van het verschil in doelpunten', '',
                  '| Versie | Twee ploegen van | Verschil t.o.v. 45 | Aantal acties | Pogingen per actie | Op doel per poging | Raak per bal op doel | Overig |',
                  '|---|---:|---:|---:|---:|---:|---:|---:|']
        for r in breakdown:
            lines.append(f"| {r['versie']} | {r['sterkste']} | {num(r['verschil'])} | {num(r['acties'])} | "
                         f"{num(r['pogingen_per_actie'])} | {num(r['op_doel_per_poging'])} | "
                         f"{num(r['raak_per_bal_op_doel'])} | {num(r['overige'])} |")
        lines += ['', 'Alle bijdragen zijn in doelpunten per duel. Het aantal acties in open spel maal het aandeel pogingen, '
                  'het aandeel daarvan op doel en het aandeel daarvan raak geeft de treffers op een schot op doel. '
                  'Overig telt de resterende doelpunten. De vier bijdragen zijn gemiddeld over alle 24 volgordes '
                  'waarin de factoren van de ene naar de andere rij kunnen worden vervangen. Dit is een uitsplitsing '
                  'van gemeten verschillen. Ze bewijst geen oorzaak en kan aanval en verdediging niet apart waarderen.']
    (out/'duelrapport.md').write_text('\n'.join(lines)+'\n')


def main():
    parser = ArgumentParser()
    parser.add_argument('logs', nargs='+', type=Path)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--partial', action='store_true')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    sample = [read(file, args.partial) for file in args.logs]
    ref = sample[0][0]
    check(len(set(m['version'] for m, _, _ in sample)) == len(sample), 'Dubbele versie')
    for m, _, _ in sample:
        for field in ('series','first','pairs','seconds','hz','reference','actionColumns','controlMap','script'):
            check(m[field] == ref[field], 'Niet dezelfde meetopzet voor '+field)
    selected = [s for s in ref['series'] if all(s['name'] in rows for _,rows,_ in sample)]
    check(selected, 'Nog geen volledige gezamenlijke rij')
    names = [s['name'] for s in selected]
    results, calibration, timing_rows, differences, execution_rows = [], [], [], [], []
    moments = {}
    seeds = list(range(ref['first'],ref['first']+ref['pairs']))
    check(len(seeds) >= 2, 'Ten minste twee seeds nodig voor marges')
    col = {k: i for i, k in enumerate(ref['actionColumns'])}
    for m, rows, _ in sample:
        v = m['version']
        group = defaultdict(Calibration)
        times = defaultdict(list)
        execution = defaultdict(Counter)
        for spec in selected:
            name = spec['name']
            for r, old in zip(rows[name], sample[0][1][name], strict=True):
                for key in ('row','seed','original','clubs','quality'):
                    check(r[key] == old[key], 'Verschillende beginsituatie voor '+key)
                check(r['games'][0]['first'] == old['games'][0]['first'], 'Verschillende aftrap')
            summary, wins, goals = match_series(v, spec, rows[name], col, group, times, execution)
            results.append(summary)
            moments[v,name] = (wins,goals)
        limits = ['alles','5–95','5–95 exclusief','0–49‰','50–199‰','200–399‰','400–599‰','600–799‰','800–950‰','951–1000‰']
        for k,bucket in sorted(group, key=lambda x:(x[0],limits.index(x[1]))):
            calibration.append(group[k,bucket].summary(v,k,bucket,seeds))
        for (kind, band, rush), hits in sorted(execution.items()):
            n = hits['count']
            execution_rows.append(dict(versie=v,groep=kind,fitheid=band,minder_dan_2500ms_over=int(rush),
                                       acties=n,stap_graden=hits['step']/n,hoek_fout_abs_graden=hits['degrees']/n,
                                       zelfde_richting_pct=hits['same']*100/n,kracht_fout_abs_pp=hits['power']*100/n,
                                       beoogde_kracht_pct=hits['intent']*100/n,
                                       pogingen=hits['shots'],doelpunten=hits['goals']))
        for name, entries in [*times.items(), ('alleAI',[t for r in times.values() for t in r])]:
            timing_rows.append(timing(v,name,entries,m['hz']))

    def compare(kind,v0,k0,v1,k1):
        a,b = moments[v0,k0], moments[v1,k1]
        dw, ew = paired([x*100 for x in a[0]], [x*100 for x in b[0]])
        dg, eg = paired(a[1],b[1])
        differences.append(dict(vergelijking=kind, versie_eerst=v0, reeks_eerst=k0,
                                versie_daarna=v1, reeks_daarna=k1, verschil_winst_pp=dw, marge95_pp=ew,
                                verschil_goals=dg, marge95_goals=eg))

    for m, _, _ in sample:
        version = m['version']
        if version != ref['version']:
            for key in names:
                compare('versie',ref['version'],key,version,key)
        for label, sequence in [
            ('menu',['niveau40','niveau52','hand1','niveau80','niveau92']),
            ('leesniveau',['niveau28','niveau40','niveau48','niveau52','hand1','niveau68','niveau80','niveau90','niveau92']),
            ('meetpunten',['niveau28','niveau48','niveau68','niveau90']),
            ('hand',['hand0','hand0.5','hand1','hand2','hand4']),
            ('sterker',['sterkte70-70','sterkte72-68','sterkte75-65','sterkte80-60','sterkte85-55']),
            ('gelijk',['sterkte45-45','sterkte60-60','sterkte70-70','sterkte75-75','sterkte90-90'])
        ]:
            for a,b in zip(sequence,sequence[1:]):
                if a in names and b in names:
                    compare(label,version,a,version,b)

    write_table(args.out,'duels',results)
    write_table(args.out,'xg',calibration)
    write_table(args.out,'tijd',timing_rows)
    write_table(args.out,'verschillen',differences)
    write_table(args.out,'uitvoering',execution_rows)
    decomposition = goals_by_level(results)
    write_table(args.out,'doelpunten',decomposition)
    render(args.out,args.partial,sample,names,results,calibration,timing_rows,decomposition)
    print(len(names),'complete reeksen van',ref['pairs']*2,'duels per versie')


if __name__ == '__main__':
    main()
