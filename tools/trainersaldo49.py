"""Vergelijk steeds dezelfde ploeg, ook na wisseling van beide trainers."""
import json
from argparse import ArgumentParser
from pathlib import Path
from statistics import mean, stdev
from math import sqrt


def read(files):
    rows = []
    matches, starters = set(), set()
    for path in files:
        for line in path.read_text().splitlines():
            row = json.loads(line)
            key = row['year'], row['id']
            assert key not in matches, key
            matches.add(key)
            for club in (row['h'], row['a']):
                key = row['year'], club
                assert key not in starters, key
                starters.add(key)
            for col in ('base', 'switched', 'opening', 'later', 'kick'):
                assert len(row[col]) == 2 and all(isinstance(n, int) and n >= 0 for n in row[col])
            assert row['first'] in (0, 1)
            rows.append(row)
    seasons = {r['year'] for r in rows}
    assert len(rows) == 128 * len(seasons) and len({r['worker'] for r in rows}) == 1
    assert len({r['input'] for r in rows}) == len(seasons)
    return rows


def gap(r):
    a, b = r['managers']
    return a - b


def diff(pair):
    return pair[0] - pair[1]


def sign(value):
    return (value > 0) - (value < 0)


def margin(d):
    return 1.96 * stdev(d) / sqrt(len(d)) if len(d) > 1 else None


def kickoff(rows):
    home = [diff(r['kick'] if r['first'] else r['base']) for r in rows]
    away = [diff(r['base'] if r['first'] else r['kick']) for r in rows]
    d = [a-b for a, b in zip(home, away)]
    return dict(n=len(d), home=sum(a > 0 for a in home), away=sum(b > 0 for b in away),
                changed=sum(sign(a) != sign(b) for a, b in zip(home, away)),
                diff=mean(d), margin=margin(d))


def measure(rows, minimum=1, ai=False):
    group = [r for r in rows if abs(gap(r)) >= minimum and (not ai or 'me' not in r['coaches'])]
    def scores(col):
        return [sign(gap(r))*diff(r[col]) for r in group]
    base, both, opening, later = map(scores, ('base', 'switched', 'opening', 'later'))
    d = [a-b for a, b in zip(base, both)]
    interaction = [a+b-o-l for a, b, o, l in zip(base, both, opening, later)]
    # Laat telkens alle wedstrijden van één betrokken club weg.
    # Dit meet gevoeligheid voor een uitschieter, geen dekkingskans.
    clubs = {r[k] for r in group for k in ('h', 'a')}
    omit = [mean(v for r, v in zip(group, d) if c not in (r['h'], r['a'])) for c in clubs]
    return dict(n=len(d), before=sum(base), after=sum(both), opening=sum(opening), later=sum(later),
                changed=sum(r['changed'] for r in group), wins=sum(v>0 for v in d),
                equal=sum(v==0 for v in d), losses=sum(v<0 for v in d),
                total=sum(d), mean=mean(d), margin=margin(d),
                interaction=mean(interaction), nonadditive=sum(i != 0 for i in interaction),
                leave_one_club_out=[min(omit), max(omit)])


def summary(rows):
    return dict(kick=kickoff(rows), unequal=measure(rows), ten=measure(rows, 10),
                ai=measure(rows, ai=True), ten_ai=measure(rows, 10, True))


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('files', nargs='+', type=Path)
    rows = read(args.parse_args().files)
    result = {str(year): summary([r for r in rows if r['year'] == year]) for year in sorted({r['year'] for r in rows})}
    result['all'] = summary(rows)
    print(json.dumps(result, indent=2))
