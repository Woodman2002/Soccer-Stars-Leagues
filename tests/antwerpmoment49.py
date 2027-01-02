"""H-M02 en 12-04. Lees de werkelijke marktroute van 284, apart van 2.43."""
import json
from pathlib import Path
from collections import Counter
import sys


def load(path):
    return [json.loads(line) for line in path.read_text().splitlines()]


def check(folder):
    motor = 'c4143a887b009dba012b67cc396a022b1d5385838612eb939384fc3bf5358ba2'
    actual = load(folder/'gesprekken.jsonl')
    earlier = load(folder.parent/'nieuwer.jsonl')
    assert len(actual) == len(earlier) == 20
    assert actual == [{**row,'build':motor} for row in earlier]
    assert Counter(row['reason'] for row in actual) == {'budget':12,'player':8}
    assert not any(row['accepted'] for row in actual)

    trial, user = load(folder/'opening.jsonl')
    assert trial['fingerprint']['user'] is None and user['fingerprint']['user']=='c211'
    for sample in trial, user:
        assert sample['fingerprint']['build']==motor and sample['fingerprint']['seed']==23901
        rows = sample['clubs']
        assert len({c['id'] for c in rows})==len(rows)==272
        assert all(c['gestart']==1 and c['actief']<=c['bevoegd']<=c['mandaat']<=1 for c in rows)
        assert all(c['akkoord']<=c['gesprek'] for c in rows)
        antwerp, = (c for c in rows if c['id']=='c211')
        assert (antwerp['naam'],antwerp['kas'],antwerp['spelers'])==('Antwerp',835687,8)
    idle, = [c for c in user['clubs'] if not c['mandaat']]
    assert idle['rol']=='gebruiker' and idle['id']=='c211' and not idle['verbod']
    assert all(idle[k]==0 for k in ('actief','bekeken','gesprek','akkoord','positief','bod','huur'))
    assert not user['register'] and not idle['lopend'] and not idle['aankomst']
    by_club = {x['id']:x for x in trial['clubs']}
    desks = list(by_club.values())
    assert all(q['mandaat']==q['bevoegd']==1 for q in desks)
    assert [sum(c[k] for c in desks) for k in ('actief','bekeken','gesprek','akkoord','positief','bod')]==[
        97,11798,1103,746,307,56]
    quiet = [x for x in desks if not x['actief']]
    silent = [x for x in desks if x['actief'] and not x['gesprek']]
    refused = [x for x in desks if x['gesprek'] and not x['akkoord']]
    unranked = [x for x in desks if x['akkoord'] and not x['positief']]
    alternative = [x for x in desks if x['positief'] and not x['bod']]
    bids = [x for x in desks if x['bod']]
    assert list(map(len,(quiet,silent,refused,unranked,alternative,bids)))==[175,15,12,5,9,56]
    assert len({x['id'] for group in (quiet,silent,refused,unranked,alternative,bids) for x in group})==272
    assert Counter((c.get('nietGepland',0),c.get('geenInitiatief',0)) for c in quiet)=={(1,0):159,(0,1):16}
    assert all(c['kas']<0 and c['bekeken'] and c['vrijeKas'] and not c.get('voorstelruimte')
               and not c['verbod'] for c in silent)
    assert sum(c['vrijeKas'] for c in silent)==163
    mvv=by_club['c32']
    assert mvv in silent and (mvv['kas'],mvv['bekeken'],mvv['vrijeKas'])==(-26373,93,10)
    assert all(c['afweging']==c['akkoord'] for c in unranked)
    assert not any(c['aankomst'] for c in quiet+silent+unranked)
    assert [c['naam'] for c in refused if c['aankomst']]==['Parma']
    assert by_club['c151']['aankomst']==[['pc6o2rd-7','Huur']]
    assert by_club['c151']['gesprek']==7 and by_club['c151']['huurEerst']==1
    assert all(c['huurEerst']==1 and len(c['aankomst'])==1 and c['aankomst'][0][1]=='Huur' for c in alternative)
    assert Counter(v[1] for c in bids for v in c['aankomst'])=={'Transfervrij':3,'Transfer':1}
    assert sum(len(c['lopend']) for c in bids)==52
    a = by_club['c211']
    assert (a['rol'],a['bekeken'],a['gesprek'],a['akkoord'],a['positief'],a['bod'])==('club',104,14,13,6,1)
    log = trial['register']
    assert Counter(r[0] for r in log)=={'gesprek':14,'positief':6,'bod':1}
    assert len({r[1] for r in log if r[0]=='gesprek'})==12
    assert len({r[1] for r in log if r[0]=='gesprek' and r[3]})==11
    people=Counter(r[2] for r in log if r[0]=='gesprek' and r[3])
    assert sum(people.values())==13
    assert {name:n for name,n in people.items() if n>1}=={'Tim Koch':2,'David Méndez':2}
    assert [(r[2],r[4]) for r in log if r[0]=='gesprek' and not r[3]]==[('David Gutiérrez','player')]
    assert a['afweging']==7 and a['afweging']+a['positief']==a['akkoord']
    decision, = load(folder/'keuze.jsonl')
    assert decision['build']==motor and decision['bron']==trial['fingerprint']['slot']
    subject = decision['id']
    assert [r for r in log if r[0]=='bod']==[['bod',subject,'Aurélien Coulibaly',True,3800,21000]]
    assert not a['aankomst'] and a['lopend']==by_club['c76']['lopend']==[[subject,1]]
    proposals = {q['club']:q for q in decision['voorstellen']}
    assert set(proposals)=={'c211','c76'} and len(decision['voorstellen'])==2
    assert Counter(r['club'] for r in decision['toets'])=={'c211':2,'c76':2}
    assert all(p['tot']==1 for p in proposals.values())
    assert [(p['naam'],p['loon'],p['jaren'],p['teken']) for p in (proposals['c211'],proposals['c76'])]==[
        ('Antwerp',3800,3,21000),('Werder Bremen',3100,2,5000)]
    assert all(r['geldig'] and all(r[k]==v for k,v in proposals[r['club']].items()) for r in decision['toets'])
    scores = {r['club']:r['voorkeur'] for r in decision['toets']}
    assert scores['c211']>scores['c76']
    assert not decision['open']
    assert decision['ingeschreven']==[dict(club='c211',naam='Antwerp',loon=3800,jaren=3,teken=21000)]
    tx, = decision['transacties']
    assert tx[:8]==[1,1,subject,'Aurélien Coulibaly','free','c211',0,'Transfervrij']


if __name__=='__main__':
    check(Path(sys.argv[1] if len(sys.argv)>1 else 'docs/meting-3.0/markt/antwerp/heden'))
    print('H-M02 • Tweede controle van 20 voorstellen, tweemaal 272 clubs en de werkelijke toewijzing op dag 1.')
