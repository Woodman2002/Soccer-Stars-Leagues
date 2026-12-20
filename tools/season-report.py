"""Summarize the per-season snapshots and progress log from simulate.mjs --audit."""
import argparse
import csv
from collections import defaultdict
from pathlib import Path
import gzip
import json
from statistics import mean


def records(folder, log):
    by_year = defaultdict(dict)
    for line in log.read_text().splitlines():
        step = json.loads(line)
        if 'day' in step:
            by_year[step['year']][step['day']] = step
    previous = {}
    original = {}
    academy = {}
    for year, progress in sorted(by_year.items()):
        closing = progress[max(progress)]
        if not closing['finished']:
            continue
        data = json.loads((folder / f'season-{year}.json').read_text())
        with gzip.open(folder / f'season-{year}-players.json.gz', 'rt') as f:
            raw = json.load(f)
        match, players, market, clubs, tech = (data[key] for key in
                                              ('matches', 'players', 'transfers', 'clubs', 'technical'))
        assert data['year'] == year == raw['year'] and data['seed'] == raw['seed'] == closing['seed']
        assert match['games'] == closing['games'] == sum(match['scores'].values())
        goals = sum(sum(map(int, key.split('-'))) * n for key, n in match['scores'].items())
        # Regulatory scores have no player events. Older measurements
        # only recorded the number of fixtures with physical statistics.
        if 'awardedGoals' in match or match['games'] == match['withStats']:
            assert goals == match['recordedGoals'] + match.get('awardedGoals', 0), year
        current = {p['id']: p for p in raw['rows']}
        if not original:
            original = {key for key, p in current.items() if p['status'] == 'active'}
        for key, p in current.items():
            if p['status'] == 'academy':
                academy.setdefault(key, year)
        # Keeping an identical player cohort separates improvement from changes in membership.
        retained = [key for key, p in current.items() if p['status'] == 'active'
                    and previous.get(key, {}).get('status') == 'active']
        changed = [current[k]['rating'] - previous[k]['rating'] for k in retained]
        active = {key for key, p in current.items() if p['status'] == 'active'}
        free = {key for key, p in current.items() if p['status'] == 'free'}
        old_free = {key for key, p in previous.items() if p['status'] == 'free'}
        through = [r for r in raw.get('retirements', []) if r[0] in academy and r[1] and not r[8]]
        types = market['types']
        final_market = closing.get('market', {})
        entry = {
            'seed': data['seed'], 'worker': data['build'][:12], 'jaar': year,
            'clubs': clubs['count'], 'wedstrijden': match['games'], 'goals': goals,
            'veldgoals': match['recordedGoals'], 'met_statistieken': match['withStats'],
            'reglementair': match.get('forfeits'), 'gem_goals': match['goals']['mean'], 'nul_nul': match['withoutGoals'],
            'eigen': match['own'], 'geduwd': match['pushed'], 'schoten': match['shots'],
            'op_doel': match['onTarget'], 'geblokkeerd': match['blocked'], 'reddingen': match['saves'],
            'xG_thuis': match['xg'][0], 'xG_uit': match['xg'][1],
            'strafschoppenseries': match['penalties'], 'verlengingen': match['extraTime'],
            'blessures': match['injuries']['n'], 'herstel_dagen': match['injuries'].get('mean'),
            'actief': players['status']['active'], 'jeugd': players['status'].get('academy', 0),
            'vrij': len(free), 'vrij_na': closing.get('freeAfter'), 'vrij_gebleven': len(old_free & free) if previous else None,
            'van_vrij_naar_club': len(old_free & active) if previous else None,
            'pensioen': players['retired'], 'pensioen_na': closing.get('retiredAfter'),
            'loopbaan': players['careerYears'].get('mean'), 'leeftijd': players['age']['mean'],
            'min_rating': players['rating']['min'], 'rating': players['rating']['mean'],
            'max_rating': players['rating']['max'], 'vaste_groep': len(retained),
            'vaste_groep_ratingverschil': round(mean(changed), 3) if changed else None,
            'actief_van_jaar_1': len(original & active), 'jeugd_potentie_90': players['topYouth'],
            'doorgestroomd_actief': players['promotedActive'], 'doorgestroomd_gespeeld': players['graduatesInAction'],
            'uit_waargenomen_jeugd_actief': len(academy.keys() & active),
            'jeugd_debuut_pensioen_vorig_jaar': len(through) if 'retirements' in raw else None,
            'transacties': market['all'], 'huur': types.get('Huur', 0), 'gratis': types.get('Transfervrij', 0),
            'grensovergangen': sum(market['borders'].values()), 'ingetrokken': market.get('withdrawn', market['activity'].get('withdrawn')),
            'verlengd_na': final_market.get('renew'), 'huur_na': final_market.get('loans'),
            'gem_som': market['fee'].get('mean'), 'max_som': market['fee'].get('max'),
            'waarde': market['value']['mean'], 'weekloon': market['salary']['mean'],
            'rekeningen': market['bills'], 'openstaand': market['amount'], 'voorwaardelijk': market['conditional'],
            'gem_kas': clubs['cash']['mean'], 'eigen_vermogen': clubs['equity']['mean'],
            'loonruimte': clubs['budget']['mean'], 'loonkosten_na': closing.get('paidWages'),
            'uitgaven': clubs['signings'], 'projecten': clubs['projects'],
            'jeugdniveau': clubs['youth']['mean'], 'scouting': clubs['scouting']['mean'],
            'achterstand': clubs['arrears'], 'negatieve_kas': clubs['negativeCash'],
            'failliet': clubs['bankrupt'], 'gesloten_na': closing.get('closures'),
            'validatie': tech['valid'], 'validatie_na': closing.get('afterValid'),
            'afwijkingen': len(tech['problems']), 'ongeldige_getallen': len(tech['nonfinite']),
            'minutenregels': tech.get('clock', {}).get('compared'),
            'minutenfouten': tech.get('clock', {}).get('errors'), 'ontbrekend': match['missing'],
            'seconde': sum(s['ms'] for s in progress.values()) / 1000,
            'piek_RSS_MB': round(max(s['rss'] for s in progress.values()) / 1e6, 3),
            'V8_MB': round(tech['bytes']/1e6, 3), 'bij_overgang_MB': round(closing['bytes']/1e6, 3),
            'lezen_ms': tech['readMs'], 'schrijven_ms': tech['writeMs'],
        }
        yield entry
        previous = current


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('log', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    years = list(records(args.folder, args.log))
    if not years:
        parser.error('Nog geen volledig seizoen')
    with args.output.open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=years[0].keys(), delimiter=';')
        writer.writeheader()
        writer.writerows(years)


if __name__ == '__main__':
    main()
