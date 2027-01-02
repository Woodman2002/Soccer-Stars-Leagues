"""Vergelijk de offertes en de werkelijke clubkeuzes op dezelfde kalenderdelen."""
import gzip,json
from pathlib import Path
from collections import Counter
from statistics import median
import sys


def read(path):
    with gzip.open(path) as stream:
        return json.load(stream)


def group(offers):
    return Counter('basis' if x['ranking']<=5 else 'wissels' if x['ranking']<=7 else 'overige' for x in offers)


def rights(players):
    return {p[0]:p[1] for p in players if not p[5]}


def youth(clubs,year):
    return {p[0] for t,c in clubs.items() for p in c['players'] if p[8]==t and p[9]==year}


def compare_prior(base,source,other):
    paths=[p for d in other for p in d.glob(f"biedingen-basis-{base['year']}-{base['first']}-*.json.gz")]
    assert paths,source.name
    earlier=max(map(read,paths),key=lambda d:d['last'])
    assert earlier['last']<=base['last']
    for key in ['opening','build','first','year']:
        assert base[key]==earlier[key],key
    if base['last']==earlier['last']:
        for key in ['closing','signed','daily','bids']:
            assert base[key]==earlier[key],key
    quotes=[x for x in base['costly'] if x['day']<earlier['last']]
    for old,current in zip(earlier['costly'],quotes,strict=True):
        assert old['prior']==current['prior']
        for k in ['club','id','day','fee','weekly','minutes','share','loan','marketable']:
            assert old[k]==current[k],k
        assert old['current']['exposed']==current['current']['exposed']
        assert old['current']['use']==current['current']['use']
        loss=old['current']['score']-current['current']['score']
        assert abs(loss-current['pendingRisk'])<1e-10
    print('Herleidbare afwegingen vóór dag',earlier['last'],len(quotes),
          'waarvan met overlappende voorstellen',sum(x['pendingRisk']>0 for x in quotes))


def inspect(folder,prior=None):
    assert __debug__
    sources=sorted(folder.glob('biedingen-basis-*.json.gz'))
    assert sources,'Geen herhaalde perioden gevonden'
    completed=0
    for source in sources:
        alt=source.with_name(source.name.replace('basis','proef'))
        if not alt.exists():
            print('Nog geen vergelijking voor',source.name)
            continue
        completed+=1
        base,after=read(source),read(alt)
        assert base['mode']=='basis' and after['mode']=='proef'
        for key in ['opening','adjusted','build','first','last','year']:
            assert base[key]==after[key]
        assert base.get('interim')==after.get('interim')
        print('Bron, proef en tijdvak',base['build'][:12],base['adjusted'][:12],base['year'],base['first'],base['last'])
        if prior:compare_prior(base,source,prior)
        quotes=base['costly']
        quoted=[x for x in quotes if x['fee']>0]
        ready=[x for x in quoted if x['prior']['score']>0]
        change=[x for x in ready if x['current']['score']<=0]
        print('Betaald',len(quoted),'positief',len(ready),'afgevallen',len(change),
              'waarvan onder 1 minuut',sum(x['minutes']<1 for x in change),
              'rang positief',group(ready),'rang afgevallen',group(change))
        if base.get('interim'):
            by_use=[x for x in ready if x['minutesOnly']['score']<=0]
            by_plan=[x for x in quotes if x['minutesOnly']['score']>0>=x['current']['score']]
            exposed=[x for x in quotes if x['minutesOnly']['exposed']<x['current']['exposed']]
            print('Inzet en overlap',len(by_use),'extra door vervanging',len(by_plan),
                  'waarvan betaald',sum(x['fee']>0 for x in by_plan),'hogere blootstelling',len(exposed))
        overlap=[x for x in change if x['current']['score']+x['pendingRisk']>0]
        print('Overlappende voorstellen',sum(x['pendingRisk']>0 for x in quotes),'positief zonder overlap',len(overlap),
              'waarvan bezetting onder zeven',sum(x['count']<7 for x in overlap))
        print('Geraamde minuten hoogst onder afgevallen kandidaten',
              [(x['day'],x['name'],x['ranking'],round(x['minutes'],2),x['games'],x['fee']) for x in
               sorted(change,key=lambda x:x['minutes'],reverse=True)[:3]])
        for x in change:
            if x['ranking']<=5:
                print('Kandidaat in de eerste vijf',x['day'],x['name'],x['ranking'],x['games'],round(x['minutes'],2),x['fee'],
                      'eerder getekend voor deze club',any(m[2]==x['id'] and m[5]==x['club'] for m in base['signed']))
        for positive in [False,True]:
            credit=[q for q in ready if q['loan']>0 and (q['current']['score']>0)==positive]
            if credit:
                # The reserve expectation target17[2] was 0.19 in this reference build.
                print('Uitleenroute blijft positief',positive,len(credit),'mediaan',median(q['loan'] for q in credit),
                      'eigen aandeel en extra route vanaf 19%',sum(q['share']+q['loan']>=.19 for q in credit),
                      'hoogste',[(q['name'],q['fee'],q['minutes'],q['loan']) for q in
                                 sorted(credit,key=lambda x:-x['loan'])[:2]])
        print('Omgekeerd',sum(x['prior']['score']<=0<x['current']['score'] for x in quotes),
              'vrij negatief geworden',sum(x['fee']==0 and x['prior']['score']>0>=x['current']['score'] for x in quotes))
        first_teams=base['opening']
        cash=median(t['cash'] for t in first_teams.values())
        for title,fn in [('wacht',lambda x:x['waiting']),('onder vijf inzetbaar',lambda x:x['gap'] and x['gap']>0),
                         ('onvolledige voorzieningen',lambda x:x['gap'] is None),
                         ('zonder wedstrijden geraamd',lambda x:x['games']==0),
                         ('minstens 1 minuut',lambda x:x['minutes']>=1),
                         ('zeven of meer',lambda x:x['count']>=7),
                         ('onder of op kasmediaan',lambda x:first_teams[x['club']]['cash']<=cash),
                         ('boven kasmediaan',lambda x:first_teams[x['club']]['cash']>cash),
                         ('terugverdienkans',lambda x:x['marketable']>0),
                         ('concrete verhuurroute',lambda x:x['loan']>0),
                         ('vijfde of beter',lambda x:x['ranking']<=5)]:
            print(title,sum(bool(fn(x)) for x in ready),sum(bool(fn(x)) for x in change))
        for mode,d in [('basis',base),('proef',after)]:
            end=d['closing']
            if d.get('registration'):
                register=d['registration']
                assert set(register)==set(end)
                print(mode,'bij inschrijving afwezig',
                      [(first_teams[k]['name'],r['gap'],r['count']) for k,r in register.items() if r['pending'] or r['closed']],
                      'minder dan zeven',[(first_teams[k]['name'],r['count']) for k,r in register.items() if r['count']<7])
            arrivals=d['signed']
            for row in arrivals:
                assert row[0]==d['year'] and d['first']<=row[1]<d['last']
            gaps=[(t,x['gap']) for t,x in end.items() if x['gap']!=0]
            roster=[p[0] for t in end.values() for p in t['players']]
            assert len(roster)==len(set(roster))
            print(mode,'clubbiedingen',len(d['bids']),'uniek',len({(x['id'],x['club']) for x in d['bids']}),
                  'open',sum(len(t['pendingBids']) for t in end.values()),'contracten',Counter(x[7] for x in arrivals),
                  'tekorten',gaps,'onder zeven',sum(len(t['players'])<7 for t in end.values()),
                  'nieuw aanwezig met eerste contract bij huidige club',len(youth(end,d['year'])-youth(d['opening'],d['year'])))
            paid_in=[x for x in arrivals if x[7]=='Transfer' and x[5] in end]
            print(mode,'huursom van speelbare huurder',round(1000*sum(x[6] for x in arrivals if x[7]=='Huur' and x[5] in end)),
                  'negatieve basisraming',sum(t['expected']<0 for t in end.values()))
            print(mode,'kleinere selectie dan zeven',[(t['name'],len(t['players'])) for t in end.values() if len(t['players'])<7])
            print(mode,'oorspronkelijke club met verkoop',
                  Counter(first_teams[x[4]]['division'] if x[4] in first_teams else 'buitenland' for x in arrivals if x[7]=='Transfer'))
            paid_out=[x for x in arrivals if x[7]=='Transfer' and x[4] in end]
            for label,grouping,index in [('koop',paid_in,5),('verkoop',paid_out,4)]:
                for low in [True,False]:
                    clubs={t for t,c in first_teams.items() if (c['cash']<=cash)==low}
                    deals=[x for x in grouping if x[index] in clubs]
                    rentals=[x for x in arrivals if x[7]=='Huur' and x[index] in clubs]
                    print(mode,label,'op of onder beginmediaan' if low else 'erboven',len(clubs),'clubs',
                          len(deals),round(1000*sum(x[6] for x in deals)),
                          'huur',len(rentals),round(1000*sum(x[6] for x in rentals)),
                          'negatieve basisraming',sum(end[t]['expected']<0 for t in clubs))
            for tier in [1,2,3,4,5]:
                teams={k for k,t in end.items() if t['division']==tier}
                incoming=[x for x in arrivals if x[7]=='Transfer' and x[5] in teams]
                print(mode,'D'+str(tier),'inkoop',len(incoming),round(1000*sum(x[6] for x in incoming)))
            print(mode,'overstappen betaalde rechten afwijkend',
                  [(x[2],x[3],x[4],x[5],round(1000*x[6])) for x in arrivals if x[7]=='Transfer'
                   and x not in (base if mode=='proef' else after)['signed']])
        for day,team,id in sorted({(x['day'],x['club'],x['id']) for x in change}):
            candidate=next(x for x in change if (x['day'],x['club'],x['id'])==(day,team,id))
            before=next((x for x in base['signed'] if x[2]==id and x[5]==team and x[7]=='Transfer'),None)
            if not before:continue
            now=[x for x in after['signed'] if x[2]==id and x[5]==team]
            print('Eerder getekend na een aangepaste afweging',day,team,candidate['name'],candidate['ranking'],
                  round(candidate['minutes'],3),before[1],round(1000*before[6]),'proef',[(x[1],round(1000*x[6]),x[7]) for x in now])
        for team in sorted(first_teams):
            a=base['closing'][team]
            b=after['closing'][team]
            if a==b:continue
            was=rights(a['players'])
            now=rights(b['players'])
            if was==now and a['division']!=5:continue
            print('Club',a['name'],a['division'],len(a['players']),len(b['players']),a['cash'],b['cash'],
                  'alleen basis',sorted(was[k] for k in was.keys()-now.keys()),
                  'alleen proef',sorted(now[k] for k in now.keys()-was.keys()))


    assert completed==len(sources),'Periode zonder voltooide tweede variant.'


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    inspect(Path(sys.argv[1]),[Path(p) for p in sys.argv[2:]])
