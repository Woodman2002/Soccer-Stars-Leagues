"""Verbind een eerste loonachterstand met het laatste moment zonder openstaand loon."""
import argparse
from collections import defaultdict, Counter
import gzip
import json
from pathlib import Path
from eerstesignalen27 import tabel,schrijf,gelezen,geld


def startbetaling(bron,year,club,build,opening,case):
    """Scheiding tussen een schuld uit het vorige boek en een nieuwe aanstelling op dag nul."""
    assert year>1 and case['bron']=='opening' and case['loon_oorzaak']=='Tekengeld bij aanstelling op dag 0'
    with gzip.open(bron/f'season-{year-1}-cash.json.gz','rb') as accounts:
        previous=json.load(accounts)
    assert previous['year']==year-1 and previous['build']==build and not previous['issues']
    old=previous['clubs'][club]
    balance=old['ledger']['balance9']
    assert not balance['salaryDue'] and not balance['playerDue']
    assert {k for k,v in old.get('flows',{}).items() if v}<={'coach'}
    fee=geld(old.get('flows',{}).get('coach',0))
    closing=geld(old['ledger']['closing'])
    assert opening[:4]==[year,0,'opening',club] and fee>=0
    assert closing-fee==geld(old['cash'])==geld(opening[4])==int(case['kas_bij_loon'])
    assert geld(opening[5])==int(case['loon_spelers'])==0
    assert geld(old['arrears'])==geld(opening[6])==int(case['loon_trainer'])>0
    return closing,fee


def onderzoek(bron,out):
    labels=tabel(out/'eerste.csv')
    dates={q['id']:q for q in labels if q['loon_vanaf']}
    ledgers=[];rows=[]
    main={x['id'] for x in tabel(out/'boedels.csv')}|{'c73'}
    for y in range(1,1+max(int(z['jaar']) for z in tabel(out/'dossiers.csv'))):
        targets={i:q for i,q in dates.items() if q['loon_vanaf'].startswith('S'+str(y)+' ')}
        states=defaultdict(list)
        for q in gelezen(bron,y,'continuity'):
            if q[3] in targets:states[q[3]].append(q)
        bonuses=defaultdict(list)
        with gzip.open(bron/f'season-{y}-lineups.json.gz','rb') as games:
            world=json.load(games)
        assert int(world['year'])==y and not int(world['missing'])
        for match in world['games']:
            if match['type'] in ('intl','friendly'):continue
            for side in match['teams']:
                for p in side['entries']:
                    if p['owner'] not in targets and p['owner'] not in main:continue
                    if 'bonus49' not in p:
                        assert p['minutes']==0 and not p.get('goals49')
                        continue
                    if p['bonus49']:
                        bonuses[p['owner']].append((int(match['day']),geld(p['bonus49']),match['id'],p['id']))
        with gzip.open(bron/f'season-{y}-cash.json.gz','rb') as accounts:
            book=json.load(accounts)
        assert world['build']==book['build']
        for i in sorted(main):
            info=book['clubs'][i]
            ledger=info['ledger']
            def item(key):return geld(ledger.get(key,0))
            assert item('closing')==item('opening')+item('net')
            paid=sum(a[1] for a in bonuses[i])
            assert paid<=-item('bonus'),(i,y,paid,item('bonus'))
            assert item('payroll')==item('playerPaid11')
            # Opbrengsten en gesaldeerde posten met hun werkelijke teken.
            # Brutoloon en de uitsplitsingen hieronder zijn alleen toelichting.
            credits=dict(rechten=item('income'),entree=item('gate'),sponsor=item('sponsor20'),
                klassement=item('merit'),toernooien=item('prizes'),overgang=item('transition'),
                ontvangen_verkoop=item('sales'),afgestoten=item('liquidation'),overige_termijnen=item('term20'),
                clubactiviteiten=item('clubEvents'),wedstrijddag=item('event9'),horeca=item('catering37'),
                winkel=item('merch9')+item('goods9'),reparatie=item('repairs37'),licentie=item('licence9'),
                kapitaal=item('investor'),dividend=item('dividend21'),financiering=item('finance20'),
                afboeking=item('writeoff22'),hoofdsom_netto=item('principal20'))
            # Aftrekposten als positieve bedragen, inclusief een eventuele
            # overgenomen loonverplichting die werkelijk betaald is.
            costs=dict(betaald_aantrekken=item('signings'),tekengeld=item('fees'),spelersloon_betaald=item('playerPaid11'),
                trainer_betaald=item('coachPaid11'),trainer_overig=item('coach')-item('coach21')-item('coachPaid11'),
                spelerpremies=-item('bonus'),staf=-item('staff20'),exploitatie=item('operating'),
                onderhoud=item('maintenance'),overige_projecten=item('projects'),rente=item('interest'))
            assert sum(credits.values())-sum(costs.values())==item('net'),(i,y)
            ledgers.append(dict(jaar=y,id=i,club=info['name'],opening=item('opening'),**credits,**costs,
                spelersloon_kosten=item('playerCost11'),daarvan_duels=paid,netto=item('net'),sluiting=item('closing')))
        for i,case in targets.items():
            detail=states[i];d=int(case['loon_vanaf'].split(' d')[-1])
            slot=case['bron']=='jaarafrekening'
            stage=next(q for q in detail if q[2]=='before-close') if slot else next(q for q in detail if q[1]==d and q[2]=='day')
            opening=d==0 and case['bron']=='opening'
            if opening:
                before=detail[0]
                initial,_=startbetaling(bron,y,i,book['build'],before,case)
                cash=initial
            else:
                before=stage if slot else next(q for q in reversed(detail) if q[1]<d and q[2] in ('day','opening'))
                assert before[5]==before[6]==0,(i,y,d)
                initial=geld(detail[0][4])
                cash=geld(before[4])
            fixed=geld(before[24]);sponsor=geld(before[25]);paid=geld(before[23])
            coach=geld(before[28]['coach']);sale=geld(before[28]['liquidation'])
            premies=[a for a in bonuses[i] if a[0]<=before[1]]
            paid_bonus=sum(a[1] for a in premies)
            other=cash-initial-fixed-sponsor-sale+paid+coach+paid_bonus
            end=geld(stage[4]);onhand=int(case['kas_bij_loon'])
            daypay=geld(stage[28]['wages'])-geld(before[28]['wages'])
            salary=int(case['loon_spelers']);manager=int(case['loon_trainer'])
            allpaid=geld(stage[23])-paid
            dues=geld(stage[5])+geld(stage[6])
            if not slot:
                assert salary<=daypay,(i,y,d,daypay,salary)
                assert daypay==allpaid+geld(stage[5]),(i,y,d,daypay,allpaid,stage[5])
            else:assert daypay==dues==0
            status='premie bij de jaarafrekening' if slot else (
                'vóór betaaldag al rood' if cash<0 else 'vóór betaaldag geen kasgeld' if cash==0 else 'positieve kas vóór betaaldag')
            earlier=next((x for x in reversed(detail) if x[1]<before[1] and x[2]=='day' and x[28]['pay']),None)
            if not earlier:earlier=detail[0]
            prev=geld(earlier[4])
            if opening:
                assert not any((fixed,sponsor,sale,paid,coach,paid_bonus,other))
                status='tekengeld op de openingsdag'
                prev=initial
            direct=[a for a in premies if a[0]>earlier[1]]
            rows.append(dict(jaar=y,dag=d,id=i,club=case['club'],soort=status,opening=initial,vorige_loondag=earlier[1],
                        toen=prev,laatste_stand=before[1],vaste_ontvangsten=fixed,sponsor=sponsor,afgestoten=sale,
                        spelers_betaald=paid,trainer_betaald=coach,duelpremies=paid_bonus,overige_netto=other,vooraf=cash,
                        premies_sinds_loondag=sum(a[1] for a in direct),duelnummers=', '.join(sorted(set(a[2] for a in direct))),
                        spelers_verschuldigd=daypay,inkomsten_vast_dag=geld(stage[24])-fixed+geld(stage[25])-sponsor,
                        kas_bij_achterstand=onhand,spelers_open=salary,trainer_open=manager,tekort=salary+manager-onhand,
                        spelers_einde_dag=allpaid if not slot else '',kas_einde_dag=end if not slot else onhand,
                        open_einde_dag=dues if not slot else salary+manager))
    assert len(rows)==len(dates)
    schrijf(out,'eerste_loondag',rows)
    schrijf(out,'kasverloop',ledgers)
    print(Counter(r['soort'] for r in rows))
    print('Vóór eerste betaalprobleem',len([r for r in rows if r['premies_sinds_loondag']]))
    print('Nog op dezelfde dag betaald',len([r for r in rows if not r['open_einde_dag']]))


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('uitvoer',type=Path)
    options=args.parse_args()
    onderzoek(options.bron,options.uitvoer)
