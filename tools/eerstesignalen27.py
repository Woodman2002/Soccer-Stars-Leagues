"""Onderzoek de eerste betalingsproblemen per club na jaaruitspraken27.mjs.

De datum van een beoordeling is de vroegst bewaarde toets, geen veronderstelde aanvraag.
Gebruik alleen eigen afgesloten meetreeksen, los van het spel en zonder aanpassing aan de wereld.
"""
import argparse
import csv
import gzip
import json
from collections import Counter,defaultdict
from pathlib import Path


def tabel(path):
    with path.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def schrijf(out,name,rows):
    if not rows:return
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        dest=csv.DictWriter(f,delimiter=';',fieldnames=list(rows[0]),lineterminator='\n')
        dest.writeheader()
        dest.writerows(rows)


def geld(v):return round(v*1000)
def datum(y,d):return f'S{y} d{d}' if d not in ('',None) else ''
def gelezen(src,y,key):
    with gzip.open(src/f'{key}-{y}.jsonl.gz','rb') as f:
        for line in f:yield json.loads(line)


def onderzoek(src,public,out,historie,slots):
    out.mkdir(exist_ok=True,parents=True)
    jaren=tabel(public/'jaren.csv')
    register=tabel(public/'clubjaren.csv')
    krediet=tabel(public/'kredieten.csv')
    periodes=tabel(public/'perioden.csv')
    boedels=tabel(public/'boedels.csv')
    n=len(jaren)
    assert n and len(register)==sum(int(x['clubs']) for x in jaren)
    assert len(boedels)==sum(int(x['failliet']) for x in jaren)
    ae={q['id']:q for q in tabel(historie/'AE-eerste.csv')}
    recidive={q['club']:q for q in tabel(historie/'AE-herhaald.csv')}
    afslag={(int(x['jaar']),x['id']):x for x in krediet}
    cases={(int(x['jaar']),x['id']):x for x in boedels}
    clubs={};boek=[];feiten=[];eerder=[];grens=[];leningen=[]
    code=None;naslag=[];nieuwe_premies={}
    extra=[json.loads(line) for line in slots.read_text().splitlines()]
    assert len(extra)==n
    for y in range(1,n+1):
        kas=json.loads(gzip.decompress((src/f'season-{y}-cash.json.gz').read_bytes()))
        if code is None:code=kas['build']
        assert code==kas['build'] and code in (public/'toezicht.md').read_text() and kas['year']==y and not kas['issues']
        last=extra[y-1]
        assert last['year']==y and last['build']==code
        einde={x['id']:x for x in last['posts']}
        jaar={x['id']:x for x in register if int(x['jaar'])==y}
        assert set(kas['clubs'])==set(jaar)
        dagen=defaultdict(list);log=defaultdict(list)
        for q in gelezen(src,y,'continuity'):
            assert q[0]==y
            dagen[q[3]].append(q)
        for q in gelezen(src,y,'herstel'):
            assert q['year']==y
            log[q['id']].append(q)
        for i,k in jaar.items():
            club=k['club'];ct=(y,i)
            assert kas['clubs'][i]['name']==club
            detail=dagen[i];dossier=log[i]
            assert detail[0][2]=='opening' and detail[-1][2]=='before-close'
            assert geld(detail[0][4])==int(k.get('kas_dag0',k['kas_begin']))
            # Ook op een dag waarop het loon vóór het slot werd ingelopen, komen
            # verkoop, kascontrole en de eerste toestand vóór betaling in aanmerking.
            waargenomen=[];reviews=[];correcties=[]
            def punt(d,waar,c,p,t,rank):
                if p+t>0:
                    waargenomen.append((d,rank,waar,geld(c),geld(p),geld(t)))
            for q in detail:
                punt(q[1],q[2],*q[4:7],0 if q[2]=='opening' else 5)
            for q in dossier:
                event=q['event'];d=q['day']
                if event=='review':
                    r=q['report']
                    # Een geblokkeerde afkoopsom mag niet als opeisbaar loon
                    # worden opgenomen. De ruwe dagstanden zijn dan niet genoeg.
                    if r['settlement45']:correcties.append(d)
                    if geld(r['shortfall'])>0:
                        assert geld(r['shortfall'])==geld(r['playerDue'])+geld(r['coachDue'])-geld(r['cash'])
                        reviews.append(q)
                if q.get('before'):
                    b=q['before']
                    punt(d,event+'-voor',b['cash'],b['players'],b['coach'],1)
                punt(d,event,q['cash'],q['players'],q['coach'],2 if event=='review' else 3)
            assert not correcties,(ct,'afkoopsom apart controleren',correcties)
            post=einde.get(i)
            total=post['player']+post['coach'] if post else 0
            assert total==geld(kas['clubs'][i]['arrears'])
            # Het bestand van de volgende opening bevat ook het tekengeld dat
            # pas op dag 0 is betaald of opeisbaar werd bij een nieuwe aanstelling.
            if post:
                zaak=kas['clubs'][i]
                boekslot=zaak['ledger']
                nieuw=[x for x in post['coaches'] if x[0]>y]
                assert all(x[:3]==[y+1,0,'Tekengeld'] for x in nieuw), (ct,nieuw)
                premie=sum(x[3] for x in nieuw)
                if premie:
                    nieuwe_premies[y+1,i]=premie
                assert post['cash']==geld(zaak['cash'])
                assert post['cash']+geld(zaak.get('flows',{}).get('coach',0))==geld(boekslot['closing']),ct
                post={**post,'cash':geld(boekslot['closing']),'coach':post['coach']-premie}
                audit=boekslot['balance9']
                assert (post['coach'],post['player'])==(geld(audit['salaryDue']),geld(audit['playerDue'])),ct
                if not post['coach'] and not post['player']:post=None
            if post:
                assert int(k['sluiting'])==post['cash']
                assert not k['boedel']
                waargenomen.append((detail[-1][1],9,'jaarafrekening',post['cash'],post['player'],post['coach']))
                marge=post['atReview']
                vroeg=not any(q[2]!='jaarafrekening' for q in waargenomen)
                afsluiting=[x for x in post['coaches'] if x[0]==y and x[1]==detail[-1][1]]
                if vroeg:
                    assert post['player']==0 and sum(x[3] for x in afsluiting)==post['coach'],(ct,post)
                naslag.append(dict(jaar=y,id=i,club=club,dag=detail[-1][1],eerste_van_jaar=int(vroeg),
                    eerder_in_de_reeks=int(bool(clubs.get(i,{}).get('loon_vanaf'))),kas=post['cash'],spelers=post['player'],trainer=post['coach'],
                    post=', '.join(f'{k[2]} {k[3]}' for k in afsluiting),jaarbesluit=k['jaarbesluit'],kas_zitting=marge[0] if marge else '',
                    loon_zitting=marge[1]+marge[2] if marge else ''))
            first=min(waargenomen,key=lambda q:q[:2],default=None)
            denied=next((x for x in reviews if not x['credit']['ok']),None)
            old=afslag.get(ct,{})
            assert old.get('eerste_negatieve_offerte','')==('' if not denied else str(denied['day']))
            if not first:assert not k['loon_eerst_dag']
            else:assert not k['loon_eerst_dag'] or first[0]<=int(k['loon_eerst_dag'])
            earliest=clubs.setdefault(i,dict(id=i,club=club,AE_eerste=ae.get(i,{}).get('uitspraak',''),AE_tweede=recidive.get(club,{}).get('uitspraak',''),
                loon_vanaf='',loon_spelers='',loon_trainer='',kas_bij_loon='',loon_oorzaak='',bron='',negatieve_offerte='',kas_offerte='',loon_offerte='',tekort='',reden='',
                maatregel='',uitspraak='',grond='',jaren_zonder_duel='',jaar_boedel=''))
            assert earliest['club']==club
            if first:
                d,_,vorm,cash,p,t=first
                begin=next((q for q in reversed(detail) if q[1]<d),None)
                prev=geld(begin[4]) if begin else None
                if vorm=='jaarafrekening':
                    oorsprong=', '.join(f'{x[2]} {x[3]}' for x in afsluiting)
                elif d==0 and geld(detail[0][5])+geld(detail[0][6])>0:
                    oorsprong='Bij de opening al onbetaald'
                    if y>1:
                        vorige=next(a for a in boek if a['id']==i and a['jaar']==y-1)
                        premie=nieuwe_premies.get(ct,0)
                        assert vorige['boedel']=='' and vorige['sluiting']==int(k['kas_begin'])
                        assert t>=premie and vorige['sluiting']>=cash
                        if premie==p+t:
                            oorsprong='Tekengeld bij aanstelling op dag 0'
                        else:
                            oorsprong='Overgekomen uit S'+str(y-1)
                            if premie:
                                oorsprong+=' en '+str(premie)+' euro nieuw tekengeld op dag 0'
                elif cash<0:oorsprong='Roodstand bij eerste gemiste betaling'
                elif cash==0:oorsprong='Kas uitgeput bij eerste gemiste betaling'
                else:oorsprong='Positieve kas tijdens openstaande betaling'
                when=datum(y,d)
                if not earliest['loon_vanaf']:
                    earliest.update(loon_vanaf=when,loon_spelers=p,loon_trainer=t,kas_bij_loon=cash,loon_oorzaak=oorsprong,bron=vorm)
                if vorm!='jaarafrekening' and str(d)!=k['loon_eerst_dag']:
                    eerder.append(dict(jaar=y,id=i,club=club,eerst=d,bron=vorm,einde_dag_of_toets=k['loon_eerst_dag']))
            else:when=vorm=prev=cash=p=t=oorsprong=''
            if denied:
                r=denied['report']
                assert old['reden']==denied['credit']['reason'] and int(old['opeisbaar'])==geld(r['shortfall'])
                if not earliest['negatieve_offerte']:
                    earliest.update(negatieve_offerte=datum(y,denied['day']),kas_offerte=geld(r['cash']),loon_offerte=geld(r['arrears']),
                        tekort=geld(r['shortfall']),reden=denied['credit']['reason'])
            warning=k['uitspraak_eerst']
            if warning and not earliest['maatregel']:
                records=[v[len(warning)+1:] for v in k['verloop'].split(', ') if v.startswith(warning+' ')]
                eerste=next((x for x in records if x in ('waarschuwing','herstelplan','toezicht','uitgavenbeperking','verbod','puntenaftrek','degradatie','hogere licentie geweigerd','failliet')),None)
                assert eerste,(ct,records,k['verloop'])
                earliest.update(maatregel=datum(y,warning),uitspraak=eerste,grond=k['reden_eerst'])
            for col,yes in [('jaren_zonder_duel',int(k['duels'])==0),('jaar_boedel',ct in cases)]:
                if yes:earliest[col]=(earliest[col]+' S'+str(y)).strip()
            akkoord=next((x for x in reviews if x['credit']['ok']),None)
            if akkoord:
                r=akkoord['report']
                leningen.append(dict(jaar=y,id=i,club=club,dag=akkoord['day'],tekort=geld(r['shortfall']),krediet=geld(akkoord['credit']['amount']),
                    eerste_afwijzing=old.get('eerste_negatieve_offerte',''),jaarbesluit=k['jaarbesluit']))
            assert bool(k['boedel'])==(ct in cases)
            assert (k['jaarbesluit']=='failliet')==(ct in cases),(ct,k['jaarbesluit'],k['boedel'])
            reg=next(a for a in detail if a[2]=='registration')
            row=dict(jaar=y,id=i,club=club,klasse=k['klasse'],kas_begin=int(k['kas_begin']),fit17=reg[10],verbod17=reg[8]>=6,duels=int(k['duels']),
                loon_vanaf=when,bron=vorm,vorige_kas=prev,kas_bij_loon=cash,loon_spelers=p,loon_trainer=t,oorzaak=oorsprong,
                negatieve_offerte=old.get('eerste_negatieve_offerte',''),reden=old.get('reden',''),eerste_maatregel=warning,grond=k['reden_eerst'],verloop=k['verloop'],
                verkoop=int(k['afstoting']),herstel_na_verkoop=k['positief_na_verkoop'],terugval=k['volgende_tekort'],laatste_termijn=int(k['noodtermijn']),
                tekort_kas=k['na_verkoop'],dekking=k['erkende_dekking'],ruimte=k['ruimte'],jaarbesluit=k['jaarbesluit'],sluiting=int(k['sluiting']),boedel=k['boedel'])
            boek.append(row)
            if row['ruimte']!='' or row['laatste_termijn'] or row['duels']==0 or row['boedel']:grens.append(row)
            if any([first,denied,warning,akkoord,int(k['waarschuwing_of_zwaarder']),row['verkoop'],ct in cases]):feiten.append(row)
    assert len(clubs)*n==len(boek)
    assert set(ae)<=set(clubs) and set(recidive)<=set(a['club'] for a in clubs.values())
    schrijf(out,'slotloon',naslag)
    schrijf(out,'eerste',sorted(clubs.values(),key=lambda x:x['club']))
    schrijf(out,'dossiers',feiten)
    schrijf(out,'kredietmogelijk',leningen)
    schrijf(out,'jaartoets',grens)
    schrijf(out,'tussentijds',eerder)
    schrijf(out,'saneringen',periodes)
    schrijf(out,'boedels',boedels)
    print(code,n,len(boek),len(feiten),len(grens),len(leningen),len(eerder))
    for k in ('loon_vanaf','negatieve_offerte','maatregel','jaren_zonder_duel','jaar_boedel'):
        print(k,sum(bool(x[k]) for x in clubs.values()))
    print('Loon',Counter(x['loon_oorzaak'] for x in clubs.values()))
    print('Loonbron',Counter(x['bron'] for x in clubs.values()))
    print('Over',Counter(x['einde'] for x in periodes))
    print('Naam',Counter(x['uitspraak'] for x in clubs.values()))
    print('Reden',Counter(x['reden'] for x in clubs.values()))


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('register',type=Path,help='Uitvoer van tools/jaaruitspraken27.mjs over dezelfde jaren')
    args.add_argument('uitvoer',type=Path)
    args.add_argument('slotposten',type=Path,help='Uitvoer van tools/slotposten27.mjs over dezelfde jaren')
    args.add_argument('--ae',type=Path,default=Path('docs/meting-3.0/voorgeschiedenis-27'))
    options=args.parse_args()
    onderzoek(options.bron,options.register,options.uitvoer,options.ae,options.slotposten)
