"""00-10. Controleer voltooide jaren van proef 257 zonder een speldag over te doen.

python3 -B docs/meting-3.0/duur257/inschrijving.py MAP_PROEF 1
"""
import argparse
import gzip
import json
from collections import Counter, defaultdict
from pathlib import Path

MOTOR = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def bron(map_, jaar, bestand):
    with gzip.open(map_ / f'{bestand}.json.gz') as f:
        obj = json.load(f)
    assert obj['build'] == MOTOR and obj['year'] == jaar
    if not bestand.startswith('duels-'):
        assert obj['seed'] == 23901
    return obj


def regels(map_, jaar, bestand):
    with gzip.open(map_ / f'{bestand}-{jaar}.jsonl.gz') as f:
        for line in f:
            yield json.loads(line)


def euro(x):
    return round(x*1000)


def controle(map_, jaar):
    start = bron(map_,jaar,f'season-{jaar}-opening')['clubs']
    slot = bron(map_,jaar,f'season-{jaar}-last-match')['clubs']
    boek = bron(map_,jaar,f'season-{jaar}-cash')['clubs']
    nieuw = bron(map_,jaar+1,f'season-{jaar+1}-opening')['clubs']
    assert len(start) == 272 and start.keys() == slot.keys() == nieuw.keys() == boek.keys()
    eerder, besluit, dagen, aanvraag = {}, {}, defaultdict(dict), {}
    for r in regels(map_,jaar,'continuity'):
        y,d,soort,k = r[:4]
        assert y == jaar and k in start
        if d > 21:
            break
        if soort == 'day':
            assert d not in dagen[k]
            dagen[k][d] = r
        elif soort in ('opening','registration'):
            groep = eerder if soort=='opening' else besluit
            assert k not in groep and d == (0 if soort=='opening' else 17)
            groep[k] = r
    for r in regels(map_,jaar,'herstel'):
        if r['day'] > 17:
            break
        if r['event']=='entry':
            assert r['day']==17 and r['year']==jaar and r['id'] not in aanvraag
            aanvraag[r['id']] = r
    assert start.keys() == besluit.keys() == eerder.keys() == aanvraag.keys()
    na = bron(map_,jaar,f'wacht-{jaar}-18')
    assert na['registered'] and na['day']==18
    clubs = {x['id']:x for x in na['clubs']}
    gemist, fit, klasse, selectie = set(), {}, {}, {}
    totalen = Counter()
    for k,t in start.items():
        a,b,r = eerder[k],besluit[k],aanvraag[k]
        assert t['division']==a[28]['division']+1==r['division']+1
        assert {p[0]:p[2] for p in a[21]} == {p['id']:p['contract'] for p in t['roster']}
        # Een uitgeleende speler telt uitsluitend bij de huurder mee.
        ps = [p for p in r['roster'] if p[1]>0 and p[4]!=k and p[5] is None]
        selectie[k] = {p[0] for p in ps}
        assert len(selectie[k])==len(ps)==len(b[21])
        assert {p[0]:(p[1],p[4]) for p in ps} == {p[0]:(p[2],p[4]) for p in b[21]}
        fit[k] = sum(max(p[2] or 0,p[3] or 0)<=17 for p in ps)
        assert fit[k]==b[10]==sum(p[5] for p in b[21])
        assert [r['cash'],r['players'],r['coach'],r['watch']]==[b[4],b[5],b[6],b[8]]
        ontbreekt = set(r.get('venues') or []) & {'medical','training','stand'}
        assert b[9] == (fit[k]<5 or bool(ontbreekt)), (jaar,k)
        if b[9]:
            gemist.add(k)
            print('Inschrijving gemist',t['name'],len(ps),'contracten,',fit[k],'inzetbaar',sorted(ontbreekt))
        klasse[k] = b[28]['division']+1
        assert klasse[k]==slot[k]['division']
        if klasse[k]>=4 or b[9]:
            assert clubs[k]['pending']==b[9] and clubs[k]['d']+1==klasse[k]
        if klasse[k]!=t['division']:
            print('Herindeling',t['name'],t['division'],'→',klasse[k])
        vorige = a
        for d in (3,7,10,13,17,20):
            nu = dagen[k][d]
            assert nu[28]['pay']
            assert euro(vorige[5]+nu[28]['wages']-vorige[28]['wages'])==euro(nu[5]+nu[23]-vorige[23])
            vorige = nu
        assert dagen[k][21][9]==b[9]
        assert nieuw[k]['division']==boek[k]['division']
        assert euro(nieuw[k]['cash'])==euro(boek[k]['cash'])
        assert euro(nieuw[k]['arrears'])==euro(boek[k]['arrears'])
        totalen['hersteld'] += a[10]<5<=fit[k]
        totalen['onder vijf bij opening'] += a[10]<5
        totalen['vijf bij inschrijving'] += len(ps)==5
    assert sum(map(len,selectie.values()))==len(set.union(*selectie.values()))
    print('S'+str(jaar),'· ingeschreven',len(start)-len(gemist),'· gemist',len(gemist),'·',dict(totalen))
    print('Toegelaten per divisie',dict(sorted(Counter(klasse[k] for k in start if k not in gemist).items())))
    print('Minste inzetbaren bij controle',min(fit.values()),[start[k]['name'] for k,n in fit.items() if n==min(fit.values())])

    log = bron(map_,jaar,f'season-{jaar}-lineups')
    assert log['perHalf']==20 and not log['missing']
    opstelling = {g['id']:g for g in log['games']}
    assert len(opstelling)==len(log['games'])==log['recorded']
    uitslagen = bron(map_,jaar,f'duels-{jaar}')['results']
    assert len(uitslagen)==len({g['id'] for g in uitslagen})
    gespeeld, geen_bank, verstek, vormen = Counter(), [], [], Counter()
    for g in uitslagen:
        if g['type']=='intl':
            continue
        duel,dag = g['id'],g['day']
        if g['type']=='friendly':
            opstelling.pop(duel,None)
            continue
        teams = [g['h'],g['a']]
        assert not gemist.intersection(teams)
        if g['type']=='league':
            assert all(g['code']==start[k]['country']+'/'+str(klasse[k]-1) for k in teams)
        if g['type']=='wait':
            assert all(klasse[k]==5 for k in teams)
        if g.get('forfeit'):
            assert duel not in opstelling and len(g['absence'])==2
            for i,t in enumerate(g['absence']):
                ps = t['roster']
                assert t['id']==teams[i] and len(ps)==len({p['id'] for p in ps})
                weg = [p for p in ps if not p['available']]
                assert len(ps)-len(weg)==g['forfeit']['available'][i]
                assert (len(ps)-len(weg)<5)==g['forfeit']['absent'][i]
                if g['forfeit']['absent'][i]:
                    contracten = [p for p in ps if p['contract']>0 and p.get('owner')!=t['id']]
                    zelfde = {p['id'] for p in contracten}==selectie[t['id']]
                    verstek.append((dag,t['name'],len(contracten),zelfde,
                        [(p['name'],(p.get('injury') or 0)>dag,(p.get('suspension') or 0)>dag,p['duty']) for p in weg]))
            continue
        vormen[g['type']]+=1
        wedstrijd = opstelling.pop(duel)
        assert not wedstrijd['quick'] and (wedstrijd['day'],wedstrijd['score'],wedstrijd['type'])==(dag,g['sc'],g['type'])
        assert [t['club'] for t in wedstrijd['teams']]==teams
        for t in wedstrijd['teams']:
            k = t['club']
            assert t['division']==klasse[k]
            ps,weg = t['entries'],t['unavailable']
            assert len(ps)+len(weg)==len({p['id'] for p in ps+weg})==t['registered']
            assert sum(p['start'] for p in ps)==5 and t['bench']==len(ps)-5
            gespeeld[k]+=1
            if len(ps)==5:
                geen_bank.append((dag,t['name'],t['registered'],sum(p['injured'] for p in weg),
                    sum(p['suspended'] for p in weg),sum(p['duty'] for p in weg),round(sum(p['minutes'] for p in ps),2)))
    assert not opstelling and len(gemist & gespeeld.keys())==0
    assert sum(gespeeld.values())==2*sum(vormen.values())
    print('Clubduels met aftrap',sum(vormen.values()),dict(vormen))
    print('Verstek · dag, club, contracten, dezelfde groep als op dag 17, afwezigen met letsel/schorsing/interland',verstek)
    assert all(any(oorzaken) for *_,weg in verstek for _,*oorzaken in weg)
    print('Zonder reserve · dag, club, selectie, letsel, schorsing, interland, minuten',sorted(geen_bank))
    print('Geen echte aftrap ondanks toelating',sorted(start[k]['name'] for k in start.keys()-gemist-gespeeld.keys()))
    kort = [(t['name'],t['division'],len(t['roster']),euro(t['cash']),euro(t['arrears']))
            for t in nieuw.values() if len(t['roster'])<5]
    print('Opening S'+str(jaar+1),'· minder dan vijf contracten in selectie, klasse, aantal, kas en achterstand in euro’s',kort)
    return gemist, verstek, klasse, vormen, sorted(geen_bank), kort


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('proef',type=Path)
    p.add_argument('jaren',type=int,choices=range(1,11))
    p.add_argument('--tegenproef121',type=Path)
    args = p.parse_args()
    if not __debug__:
        p.error('Voer de controle zonder -O uit.')
    for jaar in range(1,args.jaren+1):
        gemist,verstek,klasse,vormen,grens,kort = controle(args.proef,jaar)
        if jaar==1:
            assert not gemist and not verstek
            assert Counter(klasse.values())=={1:64,2:64,3:64,4:64,5:16}
            assert vormen==dict(league=1792,cup=264,wait=16,playoff=32)
            assert grens==[(41,'Cagliari',7,0,0,2,450),(70,'Brentford',9,1,0,3,450),
                           (70,'Brest',7,0,0,2,450),(70,'Cagliari',7,0,0,2,450)]
            assert kort==[('Brest',1,4,0,678549)]
    if args.tegenproef121:
        print('Afzonderlijke tegenproef met gemiste inschrijvingen en latere uitval in de oudere wereld 121.')
        MOTOR = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
        for jaar,uit,pech in [(5,{'c26','c232'},[(90,'Willem II'),(118,'Willem II')]),
                              (9,{'c25','c28','c100','c253'},[(55,'Lokeren')])]:
            gemist,verstek,*_ = controle(args.tegenproef121,jaar)
            assert gemist==uit and [(x[0],x[1]) for x in verstek]==pech
            for _,_,contracten,dezelfde,weg in verstek:
                assert contracten==5 and dezelfde and len(weg)==1
                assert weg[0][1:]==(True,False,False)
