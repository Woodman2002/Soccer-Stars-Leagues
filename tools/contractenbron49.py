"""Breng de werkelijke handtekeningen, voorstellen en clubminuten bij elkaar.

python3 tools/contractenbron49.py SIMULATIEMAP UIT JAAR [...]
"""
from pathlib import Path
from collections import defaultdict, Counter
import gzip
import json
import sys


def load(path):
    with gzip.open(path,'rt',encoding='utf-8') as file:
        return json.load(file)


def lines(directory,year):
    # De overgang wordt weggeschreven nadat de kalender is doorgedraaid.
    # De eerste regels van het volgende bestand horen nog bij dit jaar.
    for index in (year,year+1):
        with gzip.open(directory/f'season-{index}-events.jsonl.gz') as stream:
            for line in stream:
                if index==year+1 and not line.startswith(f'{{"year":{year},'.encode()):
                    break
                yield line


def collect(directory,year,out):
    d=load(directory/f'season-{year}-lineups.json.gz')
    assert d['year']==year and d['perHalf']==20 and d['seed']==23901 and d['missing']==0
    teams=load(directory/f'season-{year}-opening.json.gz')
    assert teams['build']==d['build'] and teams['year']==year and teams['seed']==23901
    clubs=set(teams['clubs'])
    events=[]
    deals=[]
    tries=defaultdict(list)
    choices=[]
    for i,line in enumerate(lines(directory,year)):
        if b'"event":"renewal"' not in line and b'"event":"signed"' not in line and b'"event":"pre-decision"' not in line:
            continue
        e=json.loads(line)
        t=e.get('club')
        if t not in clubs:
            continue
        if e['year']==year-1 and e['day']==172:
            continue
        assert e['year']==year
        p=e['player']
        k=(e['day'],t,p)
        if e['event']=='renewal':
            if e['accepted']:
                tries[k].append(e)
        elif e['event']=='pre-decision':
            choices.append(e)
        elif e['event']=='signed':
            e['order']=i
            events.append(e)
            if e.get('prior')!=t or not e.get('previous') or not e.get('contract'):
                continue
            matches=[x for x in tries[k] if x['years']==e['years'] and x['weekly']==e['weekly'] and
                     x.get('signing')==e.get('signing') and x['role']==e['role'] and x['previous']==e['previous']]
            copy=dict(e)
            if matches:
                x=matches[-1]
                fields='oldRole oldYears cash arrears watch pressure rivals request listed review'.split()
                copy['match']={k:x.get(k)for k in fields}
            copy['possible']=len(matches)
            deals.append(copy)
    minutes=defaultdict(list)
    for game in d['games']:
        if game.get('type')in ('friendly','intl'):
            continue
        assert not game.get('quick')
        for side in game['teams']:
            club=side['club']
            for row in side['entries']:
                minutes[row['id']].append([club,game['day'],row['minutes'],int(row['start']),row['rating'],
                    row.get('goals49'),row.get('bonus49'),row.get('owner',club)])
    summary=Counter(e['possible'] for e in deals)
    print(d['build'][:9],year,len(events),len(deals),dict(summary),len(minutes),flush=True)
    job={'build':d['build'],'year':year,'deals':deals,'events':events,'choices':choices,'minutes':minutes}
    out.mkdir(parents=True,exist_ok=True)
    with gzip.open(out/f'contractenbron-{year}.json.gz','wt',compresslevel=2,encoding='utf-8')as file:
        json.dump(job,file,separators=(',',':'),ensure_ascii=False)


if __name__=='__main__':
    directory,out=map(Path,sys.argv[1:3])
    for year in map(int,sys.argv[3:]):
        collect(directory,year,out)
