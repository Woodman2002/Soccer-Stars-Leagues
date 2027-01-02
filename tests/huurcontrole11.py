"""Controleer de gemaakte huurtabellen los van de waarnemer."""
from collections import Counter
import csv
import gzip
import json
from math import isclose, isfinite
from pathlib import Path
import sys
from statistics import median


def table(file):
    with gzip.open(file, 'rt', encoding='utf-8-sig', newline='') as h:
        return list(csv.DictReader(h,delimiter=';'))


def verify(detail, prior):
    bookings={(r['club'],r['id']):r for r in prior if r['variant']=='proef'}
    assert bookings and len(bookings)==sum(r['variant']=='proef' for r in prior)
    assert {r['proef'] for r in detail}=={'koop','koop en huur'}
    assert len({(r['proef'],r['id']) for r in detail})==len(detail)
    local=Counter()
    for r in detail:
        assert int(r['beoordeling'])<=int(r['dag'])<int(r['tot'])
        assert int(r['prijs'])>=0 and int(r['weekloon'])>=0
        weeks,wage=float(r['weken']),float(r['weekloon'])
        assert 0<weeks<=52 and 0<=float(r['deel'])<=1
        assert abs(weeks*wage-int(r['loonperiode']))<=.5*(1+weeks)+.00005*(wage+.5)+.0001
        assert r['club']!=r['van']
        assert r['buitenland']==str(r['van'].startswith('ext'))
        assert r['verplicht'] in ('True','False')
        assert r['verplicht']=='False' or int(r['optie'])>0
        assert isfinite(float(r['oordeel'])) and float(r['oordeel'])>0
        minutes=float(r['gemeld'])
        assert 0<=minutes<=90*int(r['duels'])+.001
        assert float(r['eigen'])>=0 and float(r['thuis'])>=0
        if not r['huurder']:
            assert r['club'].startswith('ext') and not r['positief_bij_herweging']
            continue
        assert not r['club'].startswith('ext') and int(r['rang'])>=1
        local[r['proef']]+=1
        assert isclose(minutes,float(r['aandeel'])*90*int(r['duels']),abs_tol=.00001)
        assert 0<=float(r['vertrouwen'])<=100 and float(r['later'])>=0
        assert r['hoog'] in {'True','False'}
        if int(r['optie']):
            assert 0<=float(r['na_de_zomer'])<=1
        else:
            assert not r['na_de_zomer']
        if r['benutting']:
            assert 0<=float(r['benutting'])<=1
        if r['overlap']:
            assert float(r['overlap'])>=0 and float(r['ongebruikt'])>=0
        if r['proef']=='koop en huur':
            assert not r['positief_bij_herweging'] and not r['waarde_bij_herweging']
            continue
        assert r['positief_bij_herweging']==str(float(r['waarde_bij_herweging'] or 0)>0)
        earlier=bookings.pop((r['club'],r['id']))
        for key in ['prijs','naam','van','dag','tot','optie','verplicht']:
            assert r[key]==earlier[key],(key,r,earlier)
        assert r['huurder']==earlier['bestemming'] and r['hoog']==earlier['boven_mediaan']
        assert r['weekloon']==earlier['loon_per_week'],(r,earlier)
        assert all(float(r[a])==float(earlier[a]) for a in ('weken','loonperiode','deel'))
    assert not bookings and len(local)==2 and all(local.values())
    return local


def week(day):
    paydays=[(172*i+26)//52 for i in range(53)]
    for i,(before,after) in enumerate(zip(paydays,paydays[1:])):
        if before<=day<=after:
            return i+(day-before)/(after-before)
    raise AssertionError(day)


def verify_raw(rows,stage,source):
    with gzip.open(source,'rt') as h:
        data=json.load(h)
    signed=Counter((y,d,player,name,lender,club,round(1000*price)) for
                   y,d,player,name,lender,club,price,kind,*_ in data['signed'] if kind=='Huur')
    selected=[r for r in rows if r['proef']==stage]
    measured=Counter((int(r['jaar']),int(r['dag']),r['id'],r['naam'],r['van'],r['club'],int(r['prijs'])) for r in selected)
    assert measured==signed
    contracts=data['rentals']+data['external']
    index={c['id']:c for c in contracts}
    assert len(index)==len(contracts)
    middle=median(t['cash'] for t in data['initial'].values())
    for row in selected:
        loan=index.pop(row['id'])
        assert loan['to']==row['club']
        assert loan.get('part',loan.get('share'))==float(row['deel'])
        assert float(row['gemeld'])==loan['bid']['known']
        assert float(row['eigen'])==loan['bid']['personal']
        assert float(row['oordeel'])==loan['bid']['score']
        bid=loan['bid']
        assert bid['games']==int(row['duels'])
        assert bid['home']==float(row['thuis'])
        assert bid['estimate']==float(row['schatting'])
        assert bid.get('when',bid.get('day'))==int(row['beoordeling'])
        weekly=loan.get('wage',loan.get('weekly'))
        part=float(row['deel'])
        weeks=week(int(row['tot']))-week(int(row['dag']))
        assert round(1000*part*weekly)==int(row['weekloon'])
        assert round(weeks,4)==float(row['weken'])
        assert round(weekly*part*1000*weeks)==int(row['loonperiode'])
        if not row['huurder']:
            assert row['club'] not in data['initial']
            continue
        club=data['initial'][row['club']]
        assert row['huurder']==club['name']==loan['club']
        assert row['hoog']==str(club['cash']>middle)
        assert bid['share']==float(row['aandeel'])
        assert loan['ability']==int(row['niveau'])
        assert bid['confidence']==float(row['vertrouwen'])
        assert len(bid['previous'])==int(row['eerdere_biedingen'])
        assert round(1000*sum(o[4] for o in bid['previous']))==int(row['loon_eerdere_biedingen'])
        for key,label in (('pressure','druk'),('ready','gereed'),('vacant','vacant')):
            assert bid.get(key,0 if key=='vacant' else None)==(float(row[label]) if row[label] else None)
        value=bid.get('alternative') or bid
        for key,label in (('interest','vraag'),('work','benutting'),('idle','ongebruikt'),('burden','last'),('overlap','overlap')):
            assert value.get(key)==(float(row[label]) if row[label] else None)
        assert int(row['rang'])==1+loan['bid']['rank']
        assert loan['bid'].get('next')==(float(row['na_de_zomer']) if row['na_de_zomer'] else None)
        assert (loan.get('end') or 172)==int(row['tot'])
        assert (loan.get('option') or 0)*1000==int(row['optie'])
        assert bool(loan.get('must'))==(row['verplicht']=='True')
        assert float(row['later'])==loan['after']
        changed=loan['bid'].get('alternative')
        if stage=='koop':
            loss=row['plaatsverlies_bij_herweging']
            assert changed.get('opportunity')==(float(loss) if loss else None)
            assert changed['score']==(float(row['waarde_bij_herweging']) if row['waarde_bij_herweging'] else None)
        else:
            assert not changed and not row['plaatsverlies_bij_herweging']
    assert not index
    return data


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    base=Path('docs/meting-3.0/koop')
    current=Path(sys.argv[1]) if len(sys.argv)>1 else base/'huurafweging11.csv.gz'
    previous=Path(sys.argv[2]) if len(sys.argv)>2 else base/'huur11.csv.gz'
    rows=table(current)
    print('Alle contracten',len(rows),'speelbare huurders',verify(rows,table(previous)))
    if len(sys.argv)>3:
        earlier=verify_raw(rows,'koop',sys.argv[3])
        later=verify_raw(rows,'koop en huur',sys.argv[4])
        assert earlier['initial']==later['initial'] and earlier['compared']==later['current']
        print('Beide lijsten sluiten volledig aan bij de geregistreerde transacties en hun offertes.')
