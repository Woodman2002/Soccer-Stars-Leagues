"""Toets rechten en sponsors per jaar en volg twee Spaanse clubs per loopbaan.
Benodigd zijn de slot- en vraagdossiers, volledige kas en markt per jaar.
"""
import csv,gzip,json,sys
from collections import defaultdict, Counter
from pathlib import Path
from statistics import mean

def items(path):
    with open(path,encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))

def write(out,base,rows):
    with (out/(base+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        w.writeheader()
        w.writerows(rows)

def euro(x):
    return round(1000*(x or 0))

def five(roster):
    # At equal rating keep the original roster order.
    return sorted(roster,key=lambda x:-x['rating'])[:5]

def index(rows):
    by_id={x['id']:x for x in rows}
    assert len(by_id)==len(rows)
    return by_id

def measure(tag,src,evidence,years,clubs,comparison,wages,docs):
    budget={(int(r['jaar']),r['id']):r for r in items(comparison/'clubs.csv')}
    accounts={(int(r['jaar']),r['id']):r for r in items(clubs/'clubs49.csv')}
    transfers=items(clubs/'overgangen49.csv')
    seasons=items(clubs/'clubjaren44.csv')
    claims=items(clubs/'schuldeisers44.csv')
    previous={}
    for y in range(1,years+1):
        slot=json.loads((evidence/f'slot-{y}.json').read_text())
        market=json.loads((evidence/f'vragen-{y}.json').read_text())
        assert (slot['year'],slot['seed'],slot['build'])==(market['year'],market['seed'],market['build'])==(y,23901,slot['build'])
        def read(stage,season=y):
            with gzip.open(src/f'season-{season}-{stage}.json.gz') as f:
                data=json.load(f)
            assert (data['year'],data['seed'],data['build'])==(season,23901,slot['build'])
            return data
        start=read('opening')
        window=read('after-window')
        end=read('players')
        following=read('opening',y+1)
        cash=read('cash')['clubs']
        lineups=read('lineups')
        assert lineups['missing']==0 and lineups['perHalf']==20
        played=defaultdict(list)
        for game in lineups['games']:
            if game['type']in ('friendly','intl'): continue
            assert not game.get('quick')
            for side in game['teams']:
                if side['club'] in market['clubs']:
                    for row in side['entries']:
                        if row['minutes']>0:played[side['club'],row['id']].append(row['minutes'])
        assert [x['day']for x in (start,window,following)]==[0,28,0]
        all_groups=[x['clubs']for x in (start,window,following)]
        now,deadline,nxt=all_groups
        states=index(slot['checked'])
        assert set(states)==set(cash)==set(now)
        docs['bronnen'].append(dict(reeks=tag,seizoen=y,wereld=slot['build'],duel=slot['round'],slot=slot['sha']))
        for ident,r in states.items():
            a=accounts[y,ident]
            b=budget[y,ident]
            ledger=cash[ident]['ledger']
            old=previous.get(ident)
            division=r['level']
            prior=old['level']if old else division
            assert int(a['klasse'])==int(b['klasse'])==division
            assert int(a['volgend'])==nxt[ident]['division']
            # Four independent observations from actual closing ledger, cash report,
            # final evening and real signed contract.
            for field,key,amount in [('tv_bruto','grossRights44','gross'),('afgestaan','ceded44','ceded'),
                ('rechten','rights','net'),('sponsor','sponsor20','sponsor')]:
                assert int(a[field])==euro(ledger.get(key))==r[amount],(tag,y,ident,key,a[field],ledger.get(key),r[amount])
            assert r['gross']==r['rights'][division-1]==r['ceded']+r['net']
            assert r['ceded']==(r['gross']*r['pct']+50)//100
            if r['ceded']:
                assert r['advanceYear']==y-1 and r['contract']=='signed' and r['pct']==r['quoted']
            if r['sponsor']:
                assert r['stamp']==r['sponsorYear']==y and r['company'] and r['day']>=0
            same=r['rights'][prior-1]
            record=dict(reeks=tag,seizoen=y,id=ident,club=a['club'],vorige_klasse=prior if old else '',
                klasse=division,volgend=a['volgend'],toegelaten=a['toegelaten'],oude_tv=old['gross']if old else '',
                dezelfde_klasse=same if old else '',klasseverschil=r['gross']-same if old else '',
                ander_verschil=same-old['gross']if old else '',tv_bruto=r['gross'],toezegging=r.get('advanceYear'),
                aandeel=r['pct'],afgestaan=r['ceded'],rechten=r['net'],sponsorjaar=r.get('stamp'),sponsordag=r.get('day'),
                sponsorvorm=r.get('partner'),sponsorprijs=r['deal'],opkomst=r.get('total'),plaatsen=r.get('seats'),
                extra=r['earned'],sponsor=r['sponsor'])
            docs['toets'].append(record)
            if ident not in market['clubs']:continue
            groups=[x[ident]for x in all_groups]
            begin,middle,after=groups
            finished=[p for p in end['rows']if p.get('team')==ident and p.get('status')=='active']
            by_stage=[index(x['roster'])for x in groups]
            s,m,n=by_stage
            e=index(finished)
            top=[five(x['roster'])for x in groups]
            for x,v in zip(groups,top):
                assert mean(q['rating']for q in v)==x['quality']
            assert euro(begin['annualCapacity'])==int(b['loonruimte'])
            assert euro(begin['annualWages'])==int(b['lonen_jaar'])
            gains=[p for p in top[1]if p['id']not in s]
            lost=[p for p in top[0]if p['id']not in m]
            leader=max(top[0],key=lambda q:q['rating'])
            base=dict(reeks=tag,seizoen=y,id=ident,club=a['club'])
            detail=dict(**record,doel=r['goal']['type'],eis=r['goal']['target'],bestuur=r['chair'],ambitie=r['ambition'],
                competitie=a['competitie'],punten=a['punten'],doelsaldo=a['verschil'],thuis=a['thuis'],bezoek=a['aanwezig'],kaartverkoop=a['losse_omzet'],passen=a['passen'],netto_thuis=a['netto'],
                competitie_netto=a['regulier'],plaatsgeld=a['eindstand'],overgang=a['overgang'],bekerpremies=a['bekerpremies'],
                europremies=a['europremies'],baten=b['baten'],kosten=b['lasten'],regulier=b['regulier'],loonruimte=b['loonruimte'],
                jaarloon=b['lonen_jaar'],na_markt=euro(middle['annualWages']),loon_na=euro(middle['annualCapacity']),
                werkelijk=b['spelersloon'],betaald=b['betaald'],staf=b['staf'],trainer=b['trainer'],investering=b['investering'],
                afgestoten=b['afstoting'],verkoop=b['verkoop'],aankoop=b['aankoop'],verkoopkas=b['verkoopkas'],aankoopkas=b['aankoopkas'],
                kas_open=b['kas_open'],kas_slot=b['kas_slot'],opvolgend=euro(after['annualWages']),start_vijf=begin['quality'],
                markt_vijf=middle['quality'],eind_vijf=end['teams'][ident]['quality'],volgende_vijf=after['quality'],
                hoogste=leader['name'],vertrokken=len(lost),ingestroomd=len(gains),nieuw_niveau=mean(p['rating']for p in gains)if gains else '',
                aflopend=sum(p['contract']==1 for p in s.values()))
            settlement=next(r for r in seasons if (r['S'],r['id'])==(str(y),ident))
            for col in ('loon_te_laat','spelers_piek','trainer_piek','failliet','jaarbesluit','toets','dekking','bruikbare_rechten',
                    'aangeboden','met_belangstelling','overdracht','dagen_achter','deelnamesteun','boedel','voldaan','open',
                    'nieuw_krediet','volgende_bezetting'):
                detail[col]=settlement[col]
            for kind in ('players','salary','overdraft'):
                detail['schuld_'+kind]=sum(int(r['open'])for r in claims if (r['S'],r['id'],r['soort'])==(str(y),ident,kind))
            docs['clubs'].append(detail)
            recorded=set(p for i,p in played if i==ident)
            scheduled=[u for u in transfers if int(u['seizoen'])==y and ident in (u['verkoper'],u['koper'])]
            recorded.update(u['speler']for u in scheduled)
            assert recorded<=set(s)|set(m)|set(e)|set(n),(ident,y,recorded-set(s)-set(m)-set(e)-set(n))
            for pid in dict.fromkeys([*s,*m,*e,*n]):
                opening=s.get(pid,{})
                latest=e.get(pid,{})
                name=next(x[pid]['name']for x in [s,m,e,n]if pid in x)
                events=[u for u in market['rows']if u['player']==pid]
                renew=[u for u in events if u['event']=='renewal' and u.get('club')==ident]
                signed=[]
                for deal in events:
                    if not (deal['event']=='signed' and deal.get('club')==deal.get('prior')==ident and deal.get('previous') and deal.get('contract')): continue
                    refs=[u for u in renew if u.get('accepted') and all(u.get(x)==deal.get(x)
                        for x in ('day','years','weekly','signing','role','previous'))]
                    assert refs,(tag,y,ident,pid,deal)
                    signed.append(refs[-1])
                ret=[u for u in events if u['event']=='retention' and u.get('club')==ident]
                buy=[u for u in events if u['event']=='transfer-proposal' and u.get('prior')==ident]
                wanted=[u for u in events if u['event']=='pre-offer' and u.get('prior')==ident and u.get('submitted')]
                pre=[u for u in events if u['event']=='pre-decision' and u.get('club')==ident]
                moves=[u for u in transfers if int(u['seizoen'])==y and u['speler']==pid and ident in (u['verkoper'],u['koper'])]
                dest=next((x['name']for x in nxt.values()if any(p['id']==pid for p in x['roster'])),None)
                for z in signed:
                    docs['verlengingen'].append(dict(**base,speler=pid,naam=name,dag=z['day'],jaren_voor=z['oldYears'],
                        jaren_na=z['years'],loon_voor=52*euro(z['previous']),loon_na=52*euro(z['weekly']),
                        tekengeld=euro(z['signing']),rol_voor=z['oldRole'],rol_na=z['role']))
                assert not any(q.get('winner')for q in pre[:-1]),(tag,y,ident,pid,len(pre))
                sign=signed[-1]if signed else {}
                decision=pre[-1]if pre else {}
                for transfer in moves:
                    docs['transfers'].append(dict(**base,speler=pid,naam=name,**{k:transfer[k]for k in ('dag','soort','verkoper','koper','bedrag','aandeel')}))
                docs['spelers'].append(dict(**base,speler=pid,naam=name,sterkte=opening.get('rating'),
                    jaren=opening.get('contract'),jaarloon=52*euro(opening['weekly'])if opening else '',wens=opening.get('request'),
                    sportief=int(bool(opening.get('sporting'))),eerste_vijf=int(pid in index(top[0])),markt_vijf=int(pid in index(top[1])),
                    na_markt=m.get(pid,{}).get('rating'),slot=latest.get('rating'),duels=len(played[ident,pid]),minuten=round(sum(played[ident,pid]),3),huur_van=m.get(pid,{}).get('owner'),
                    laatste_reden=ret[-1].get('cause')if ret else '',behouden=ret[-1].get('retain')if ret else '',
                    aangeboden=ret[-1].get('listed')if ret else '',onderzochte_voorstellen=len(renew),verlengingen=len(signed),laatste_verlenging=sign.get('day'),
                    duur_voor=sign.get('oldYears'),duur_na=sign.get('years'),loon_voor=52*euro(sign['previous'])if sign else '',
                    loon_na=52*euro(sign['weekly'])if sign else '',tekengeld=euro(sign['signing'])if sign else '',
                    bieders=len(set(u['club']for u in buy)),hoogste_bod=max((euro(u['guaranteed'])for u in buy),default=None),
                    voorcontracten=len(wanted),beslissingen=len(pre),laatste_besluit=decision.get('day'),gekozen=decision.get('winner'),reden_uitstel=decision.get('assessment',{}).get('reason'),
                    volgende_club=dest,aanwezig_volgend=int(pid in n),nieuw_loon=52*euro(n[pid]['weekly'])if pid in n else '',
                    nieuw_niveau=n.get(pid,{}).get('rating'),nieuwe_duur=n.get(pid,{}).get('contract')))
        previous=states
    selected=set(market['clubs'])
    key=lambda r:(r['seizoen'],r['id'],r['speler'],r['dag'])
    renewals=items(wages/'verlengingen.csv')
    official=Counter((r['jaar'],r['club'],r['speler'],r['dag'],r['oud_jaar'],r['nieuw_jaar'])
        for r in renewals if r['club']in selected and int(r['jaar'])<=years)
    actual=Counter((*map(str,key(r)),str(r['loon_voor']),str(r['loon_na']))for r in docs['verlengingen']if r['reeks']==tag)
    assert official==actual,(official-actual,actual-official)
    official=Counter((r['seizoen'],c,r['speler'],r['dag'])for r in transfers if int(r['seizoen'])<=years
        for c in {r['verkoper'],r['koper']}&selected)
    actual=Counter(tuple(map(str,key(r)))for r in docs['transfers']if r['reeks']==tag)
    assert official==actual,(official-actual,actual-official)

if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    records={k:[]for k in ('bronnen','toets','clubs','spelers','transfers','verlengingen')}
    assert len(sys.argv)>2 and (len(sys.argv)-2)%7==0
    for i in range(2,len(sys.argv),7):
        tag,src,evidence,years,clubs,comparison,wages=sys.argv[i:i+7]
        measure(tag,Path(src),Path(evidence),int(years),Path(clubs),Path(comparison),Path(wages),records)
    # Veranderingen in editie of looptijd zijn niet toegestaan bij dezelfde speler en dag.
    assert len(set((x['reeks'],x['seizoen'])for x in records['bronnen']))==len(records['bronnen'])
    totals=defaultdict(Counter)
    for x in records.pop('toets'):
        kind=x['reeks'],x['seizoen'],x['vorige_klasse'],x['klasse']
        diff=x['klasseverschil']
        totals[kind].update(dict(clubs=1,sponsor=int(bool(x['sponsor'])),afgestaan=int(bool(x['afgestaan'])),
            omhoog=int(bool(diff) and diff>0),omlaag=int(bool(diff) and diff<0),tv_bruto=x['tv_bruto'],
            rechten=x['rechten'],fonds=x['afgestaan'],sponsorgeld=x['sponsor'],klasseverschil=diff or 0,anders=x['ander_verschil']or 0))
    records['toets']=[dict(reeks=tag,seizoen=y,vorige_klasse=d,klasse=k,**row)for (tag,y,d,k),row in sorted(totals.items())]
    for k,data in records.items():write(out,k,data)
    print({k:len(data)for k,data in records.items()})
