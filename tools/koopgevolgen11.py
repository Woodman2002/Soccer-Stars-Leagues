"""Herleid de eerste markt via de daadwerkelijke koop- en huurcontracten.

Gebruik na waardering11.mjs met SSL_KOOP11=1 voor basis en proef, beide S1
dag 0 tot ochtend 27. Geef ook het resultaat van nettokopen11.mjs.
De selectiemeting van dezelfde bron levert de werkelijk
gespeelde minuten. Die worden uitsluitend bij de oorspronkelijke carrière
opgeteld. De extra uitvoermap moet nieuw zijn.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median, mean
from math import floor
import csv
import gzip
import json
import sys


def load(file):
    with gzip.open(file) as h:
        return json.load(h)


def repeated(folder, prior, mode):
    file = f'biedingen-{mode}-1-0-27.json.gz'
    run = load(folder / file)
    assert run['mode']==mode and (mode=='proef' or run['same'])
    if prior:
        old = load(prior / file)
        for key in ['opening', 'closing', 'registration', 'daily', 'signed', 'build', 'adjusted', 'interim']:
            assert run[key] == old[key], key
        for field in ['bids','costly']:
            for row, original in zip(run[field],old[field],strict=True):
                assert {k:v for k,v in row.items() if k not in ('effects','index')} == original
    return run


def selection(folder, engine):
    assert engine == load(folder/'selectie-before-1-0.json.gz')['build']
    seen = defaultdict(list)
    with gzip.open(folder / 'mutaties.csv.gz', 'rt', encoding='utf-8-sig',newline='') as h:
        for r in csv.DictReader(h,delimiter=';'):
            if r['instroom']:
                seen[r['id']].append(r)
    return seen


def date(day):
    # The year spans 52 pay dates interpolated as in portion11().
    weeks=[floor(172*k/52+.5) for k in range(53)]
    n=max(i for i,d in enumerate(weeks) if d<=day)
    return n if n==52 else n+(day-weeks[n])/(weeks[n+1]-weeks[n])


def contracts(run,actual):
    sales = []
    loans = []
    cash = median(t['cash'] for t in run['opening'].values())
    for y,day,k,name,owner,target,fee,kind,*_ in run['signed']:
        if target not in run['opening'] or kind not in ['Transfer','Huur']:
            continue
        t = run['opening'][target]
        facts = dict(variant=run['mode'],id=k,naam=name,club=target,bestemming=t['name'],
                     van=owner,dag=day,klasse=t['division'],boven_mediaan=t['cash']>cash,prijs=round(1000*fee))
        arrivals = [p for p in run['closing'][target]['players'] if p[0]==k]
        if kind=='Huur':
            info = run['rentals'].get(k)
            assert info and info['to']==target and info['day']==day and info['fee']==fee
            assert len(arrivals)==1 and arrivals[0][5]==owner
            end=info.get('end') or 172
            share=info['share']
            wage=info['weekly']*share
            offer=info.get('offer') or {}
            # A loan and an alternative with a mandatory purchase can
            # have the very same fee, wage share and return date.
            if offer.get('option') != info.get('option') or bool(offer.get('must')) != bool(info.get('must')):
                offer={}
            weeks=date(end)-date(day)
            assert 0<weeks<=52
            if offer:
                assert offer['day']<=day and offer['fee']==fee and offer['share']==share
                # Only a domestic loan goes through the domestic funding test.
                assert ('unfunded' in offer) == (owner in run['opening'])
                assert not offer.get('unfunded') and abs(offer['weekly']-wage)<.001
                assert abs(offer['fraction']*52-date(end)+date(offer['day']))<.00001
            loans.append(dict(**facts,tot=end,weken=round(weeks,4),loon_per_week=round(wage*1000),
                loonperiode=round(wage*1000*weeks),deel=share,optie=round(1000*(info.get('option') or 0)),
                verplicht=bool(info.get('must')),raming=offer.get('minutes'),mogelijk=offer.get('possible')))
            continue
        bids=[o for o in run['bids'] if o['club']==target and o['id']==k and o['day']<=day and o['fee']==facts['prijs']]
        quotes=[r for r in run['costly'] if r['id']==k and r['club']==target and r['day']<=day and r['fee']==facts['prijs']]
        indices=[o['index'] for o in bids if 'index' in o]
        if len(indices)==1:
            q=run['costly'][indices[0]]
            assert q in quotes
            how='bod'
        elif len(quotes)==1:
            q=quotes[0]
            how='uniek'
        else:
            raise AssertionError(('Onzekere offerte',facts,bids,[(r['day'],r['terms'],r['fee']) for r in quotes]))
        e=q['effects']
        assert q['prior']['score']>0
        current=q['current']['score']
        pending=q['pendingRisk']
        initial=q['minutesOnly']['score']+pending+e['idleRisk']
        effect='positief'
        if current<=0:
            effect=('vervangingskosten' if q['minutesOnly']['score']>0 else 'tegelijk' if
                    q['minutesOnly']['score']+pending>0 else 'onbenutte rechten' if initial>0 else 'gebruikswaarde')
        data=dict(**facts,koppeling=how,beoordeeld=q['day'],raming=q['minutes'],verwachte_duels=q['games'],
            plek=q['ranking'],omvang=q['count'],jaren=q['terms'],tekengeld=q['sign'],afbetaling=q['instalment'],
            weken_voorstel=q['weeks'],weekloon_voorstel=q['weekly'],weekloon_slot=arrivals[0][7] if arrivals else None,
            rol=q['role'],terugverdienbaar=e['recovery'],doorverkoop=e['sellOn'],
            afkoopsom=round(1000*(e.get('release') or 0)),benutting=q['current']['use'],route=e['route'],overlap=pending,
            eerder=q['prior']['score'] if actual else None,na_gebruik=initial,nieuw=current,afweging=effect)
        if actual:
            moves=actual[k]
            first=[r for r in moves if r['jaar']=='1' and r['club']==target and r['instroom']=='Transfer'
                   and int(r['transactie'])==day and int(r['prijs'])==facts['prijs']]
            assert len(first)==1,(k,day,target)
            r=first[0]
            assert int(r['jaren'])==q['terms']
            later=[x for x in moves if int(x['groep'])>int(r['groep']) and x['club']==target]
            data.update(na_komst=int(r['nieuw']),weekloon_komst=int(r['weekloon']),beschikbaar=int(r['beschikbaar']),basis=int(r['basis']),
                minuten=float(r['minuten']),vertrek=r['vertrek'],verkocht=r['verkoop'],koper=r['koper'],bedrag=int(r['opbrengst'] or 0),
                teruggekeerd=len(later),later_minuten=sum(float(x['minuten']) for x in later))
        sales.append(data)
    for label,rows in [('Transfer',sales),('Huur',loans)]:
        expected=[r for r in run['signed'] if r[5] in run['opening'] and r[7]==label]
        assert len(rows)==len(expected)
        assert sum(r['prijs'] for r in rows)==round(1000*sum(r[6] for r in expected))
    return sales,loans


def examination(variant,rows,rentals):
    print(variant)
    for upper in [True,False]:
        sales=[r for r in rows if r['boven_mediaan']==upper]
        loans=[r for r in rentals if r['boven_mediaan']==upper]
        def amounts(items):
            return len(items),sum(r['prijs'] for r in items)
        print('Boven beginmediaan',upper,'koop',amounts(sales),'duur',Counter(r['jaren'] for r in sales),
              'plek 1–5',amounts([r for r in sales if r['plek']<=5]),
              'onder minuut',amounts([r for r in sales if r['raming']<1]),'koppeling',Counter(r['koppeling'] for r in sales))
        for end in sorted({p['tot'] for p in loans}):
            section=[p for p in loans if p['tot']==end]
            print('Huur tot',end,amounts(section),'loonperiode',sum(p['loonperiode'] for p in section),
                  'mediaan weken',round(median(p['weken'] for p in section),2),
                  'opties',sum(bool(p['optie']) for p in section),'verplicht',sum(p['verplicht'] for p in section),
                  'raming beschikbaar',sum(p['raming'] is not None for p in section),
                  'onder minuut',amounts([p for p in section if p['raming'] is not None and p['raming']<1]))
        if variant=='basis':
            lost=[r for r in sales if r['nieuw']<=0]
            playing=[r for r in lost if r['minuten']]
            idle=[r for r in lost if r['beschikbaar'] and not r['minuten']]
            sold=[r for r in lost if r['verkocht']]
            print('Andere afweging',amounts(lost),'inzetbaar zonder minuten',amounts(idle),
                  'later bij terugkeer ingezet',amounts([r for r in idle if r['later_minuten']]),
                  'ingezet',amounts(playing),'minuten',sum(r['minuten'] for r in playing),'basis',sum(r['basis'] for r in playing))
            print('Ingezet',[(r['naam'],r['plek'],r['minuten'],r['basis']) for r in playing])
            print('Doorverkoop',amounts(sold),'opbrengst',sum(r['bedrag'] for r in sold),
                  'afkoop',amounts([r for r in lost if r.get('afkoopsom')]),'voorbehoud',amounts([r for r in lost if r['doorverkoop']]))
            for label,group in [('afgevallen spelers',sold),('alle verkoop', [r for r in sales if r['verkocht']])]:
                print(label,len(group),{k:sum(r[k] for r in group) for k in [
                    'prijs','tekengeld','bijbetaling_in','bedrag','ingehouden','bijbetaling_uit','ontvangen','handelsresultaat']})
            for why in sorted({r['afweging'] for r in sales}):
                print(why,amounts([r for r in sales if r['afweging']==why]))
            retained=[r for r in sales if r['nieuw']>0 and r['plek']>5]
            print('Positief achter vijf',amounts(retained),'minuten',round(sum(r['minuten'] for r in retained),2))


def squads(before,after):
    opening=before['opening']
    cash=median(t['cash'] for t in opening.values())
    def score(data,key):
        roster=data['closing'][key]['players']
        assert len(roster)>=7
        rating=sorted((p[3] for p in roster),reverse=True)
        return len(roster),mean(rating[:5]),mean(rating[5:7])
    facts=[]
    for key,t in opening.items():
        old,x,a=score(before,key)
        new,y,b=score(after,key)
        lost={q['id'] for q in before['costly'] if q['club']==key and q['prior']['score']>0>=q['current']['score']}
        facts.append(dict(club=key,naam=t['name'],boven_mediaan=t['cash']>cash,
                          eerder=old,proef=new,vijf_eerder=x,vijf_proef=y,zes_zeven_eerder=a,zes_zeven_proef=b,
                          wijziging_vijf=round(y-x,2),wijziging_bank=round(b-a,2),afgevallen_kandidaten=len(lost)))
    for upper in [True,False]:
        current=[r for r in facts if r['boven_mediaan']==upper]
        print('Boven beginmediaan',upper,len(current),'clubs, precies zeven',
              sum(r['eerder']==7 for r in current),sum(r['proef']==7 for r in current))
        for field,info in [('vijf','vijf'),('zes_zeven','bank')]:
            delta='wijziging_'+info
            print(info,'gemiddelden',*(round(mean(r[field+'_'+stage] for r in current),3) for stage in ['eerder','proef']),
                  'lager / gelijk / hoger',sum(r[delta]<0 for r in current),sum(r[delta]==0 for r in current),sum(r[delta]>0 for r in current),
                  'grootste daling',[(p['naam'],p[delta],p['afgevallen_kandidaten']) for p in sorted(current,key=lambda x:x[delta])[:4]])
    return facts


def net(rows, source):
    """Reconcile a nominal price and later proceeds without double-counting instalments."""
    for r in rows:
        matched=[m for m in source['moves'] if (m['p'],m['c'],m['day']) == (r['id'],r['club'],r['dag'])]
        assert len(matched)==1,r
        m=matched[0]
        assert not m['loan'] and (m['fee']*1000,m['signing']*1000)==(r['prijs'],r['tekengeld'])
        assert bool(m.get('sale'))==bool(r['verkocht'])
        bought=[b for b in source['bills'] if (b['year'],b['name'],b['to'],b['from'])==(2,r['naam'],r['club'],r['van'])]
        def part(bills,conditional):
            relevant=[b for b in bills if bool(b.get('conditional'))==conditional and b['due']]
            assert len(relevant)<=1 and not any(b.get('estate22') for b in relevant)
            return sum(b['amount']*1000 for b in relevant)
        assert part(bought,False)==r['afbetaling'],(r,bought)
        r['bijbetaling_in']=part(bought,True)
        # A player whose rights are still held has no realised trade result.
        if not r['verkocht']:
            continue
        year=int(r['verkocht'].split()[0][1:])
        assert 1<=year<=source['n'],('Nog geen controle van de laatste overdracht',r['naam'],year,source['n'])
        sold=[b for b in source['bills'] if (b['year'],b['name'],b['from'],b['to'])==
              (year+1,r['naam'],r['club'],r['koper'])]
        r['termijn_uit']=part(sold,False)
        r['bijbetaling_uit']=part(sold,True)
        r['ingehouden']=r['bedrag']-m['sale']*1000
        assert r['ingehouden']==1000*floor(max(0,r['bedrag']-r['prijs'])*r['doorverkoop']/100000+.5),r
        r['ontvangen']=r['bedrag']-r['ingehouden']+r['bijbetaling_uit']
        r['handelsresultaat']=r['ontvangen']-r['prijs']-r['tekengeld']-r['bijbetaling_in']


def save(file,parts):
    fields=list(dict.fromkeys(k for block in parts for row in block for k in row))
    with gzip.open(file,'xt',encoding='utf-8-sig',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=fields,delimiter=';')
        writer.writeheader()
        for rows in parts:writer.writerows(rows)


def review(folder,observed,book,out,prior=None):
    raw = repeated(folder,prior,'basis')
    known=selection(observed,raw['build'])
    a,r=contracts(raw,known)
    source=load(book)
    assert source['build']==raw['build']
    net(a,source)
    examination('basis',a,r)
    trial=repeated(folder,prior,'proef')
    assert all(raw[k]==trial[k] for k in ['opening','adjusted','build'])
    b,s=contracts(trial,None)
    examination('proef',b,s)
    depth=squads(raw,trial)
    out.mkdir(parents=True)
    save(out/'koop11.csv.gz',[a,b])
    save(out/'huur11.csv.gz',[r,s])
    save(out/'breedte11.csv.gz',[depth])


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    review(*map(Path,sys.argv[1:]))
