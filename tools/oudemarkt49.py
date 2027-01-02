"""Herhaal de telling uit cf67acc met de waargenomen dagregels van herhaal243.mjs.

Werk ook bij een tussenstand. Een lege cel geeft ontbrekende informatie aan.
Een nul is alleen geldig binnen het verwerkte tijdvak en de genoemde route.
"""
from argparse import ArgumentParser
from collections import Counter,defaultdict
import csv,gzip,json
from pathlib import Path


def periods(root):
    def index(path):
        return tuple(map(int,path.name.split('.')[0].split('-')[1:]))
    files=sorted(root.glob('periode-*-*.jsonl.gz'),key=index)
    if not files:
        raise ValueError('Geen volledig speelblok gevonden.')
    expected=(1,0)
    for path in files:
        assert index(path)==expected,(path,expected)
        with gzip.open(path,'rb') as lines:
            for raw in lines:
                row=json.loads(raw)
                yield row
            assert row[2]=='transactions',path
            expected=tuple(row[:2])


def write(path,items):
    with path.open('w',encoding='utf-8-sig',newline='') as f:
        writer=None
        for row in items:
            if writer is None:
                writer=csv.DictWriter(f,fieldnames=row.keys(),delimiter=';')
                writer.writeheader()
            writer.writerow(row)


def origin(player):
    prior=player[9] or {}
    if player[10]==0:return 'start'
    if prior.get('exit42')=='insolvent':return 'boedel'
    previous=prior.get('club')
    if not previous:return 'opleiding of onbekend'
    return 'extern' if previous.startswith('ext') else 'contract'


def main(root,out):
    out.mkdir(parents=True,exist_ok=True)
    stats=defaultdict(Counter)
    reached=defaultdict(set)
    approved=defaultdict(set)
    candidates=defaultdict(Counter)
    groups=defaultdict(Counter)
    clubs={}
    samples={}
    years=set()
    available={}
    original={}
    listed=defaultdict(set)
    departing=set()
    former={}
    moves=[]
    signatures=defaultdict(list)
    starts=set()
    bonuses=defaultdict(list)
    stamp=None
    dates={}
    agenda=defaultdict(list)
    valuations={}
    first_contact={}
    rivals=defaultdict(set)
    def bins(y,d,c):
        rows=[(y,c,'gezien')]
        if d<=17:rows.append((y,c,'t/m 17'))
        return rows
    for row in periods(root):
        y,d,kind,*a=row
        if kind=='transactions':
            stamp=(y,d)
            moves.extend(a[0])
            available={}
            continue
        if kind in ('opening','deadline','closing'):
            user,owner,teams,free=a
            samples[y,kind]=[d,user,owner,len(free),dict(Counter(origin(x) for x in free))]
            if kind=='closing':years.add(y)
            for c,name,country,division,cash,boss,roster in teams:
                if kind=='opening' or (y,c) not in clubs:clubs[y,c]=[name,country,division,user==c,boss,cash,len(roster)]
                for b in bins(y,d,c):stats[b][kind]=len(roster)
            continue
        if kind=='available':
            user,owner,arrivals,exits,total=a
            for key in exits:del available[key]
            for p in arrivals:available[p[0]]=p
            assert len(available)==total,(y,d,total,len(available))
            dates.setdefault(y,set()).add(d)
            for p,x in available.items():
                listed[y,p].add(d)
                original.setdefault((y,p),x)
            continue
        if kind=='arrive-pre':
            for p,t,old,signed,start in a[0]:
                if start==y-1:starts.add((y,p,t))
            continue
        if kind=='sign':
            signatures[y,d,a[1],a[0]].append(a)
            continue
        if kind=='premium':
            bonuses[y,a[0],a[1]].append((d,a[2]))
            continue
        if kind in ('ai','bid','price','follow','international','pre'):
            first_contact.setdefault((y,a[0],a[1]),d)
        if kind=='ai' and a[3] and a[5] is not None:
            valuations[y,a[0],a[1],d]=a[5:7]
        if kind=='bid' and not a[2]:rivals[y,a[1]].add(a[0])
        if kind not in ('ai','bid','pre','international'):continue
        c,p=a[:2]
        for b in bins(y,d,c):
            count=stats[b]
            if kind=='ai':
                count['ai']+=1
                count['ja']+=int(a[3])
                count['gebruiker']+=int(c==a[15])
                reached[b].add(p)
                if a[3]:approved[b].add(p)
                if b[-1]=='gezien':groups[a[14]].update({'ai':1,'ja':int(a[3])})
                if b[-1]=='gezien':
                    if d<=17:groups['tm17'].update({'ai':1,'ja':int(a[3])})
                    groups['alle'].update({'ai':1,'ja':int(a[3])})
                    people=candidates[y,c,p]
                    people['ai']+=1
                    people['ja']+=int(a[3])
                    people['vroeg']+=int(d<=17)
                    people['ja17']+=int(d<=17 and a[3])
                    if not a[3]:people[a[4] or 'onbekend']+=1
                    if a[3]:agenda[y,c,p].append(d)
            elif kind=='bid':
                count['bod']+=1
                count['vrijbod']+=int(not a[2])
                count['wacht']+=int(a[11])
                if b[-1]=='gezien':
                    candidates[y,c,p]['bod']+=1
                    candidates[y,c,p]['bod17']+=int(d<=17)
            elif kind=='pre':
                count['voorstel vooraf']+=1
                count['afspraak vooraf']+=int(a[5])
            else:
                count['grens']+=1
                count['grens zonder afwijzing']+=int(not a[8])
    assert stamp
    # Match the original 2.43 count. A day-zero pre-contract arrival is
    # not a free-market purchase, and a temporary loan leaves title unchanged.
    assert moves==sorted(moves,key=lambda m:m[:2])
    trips=[]
    for move in moves:
        y,d,p,name,old,c,fee,kind,rating=move
        loan=kind in ('Huur','Verhuur')
        path='huur' if loan else 'voorcontract' if d==0 and old=='free' and (y,p,c) in starts else 'vrij' if old=='free' else 'koop'
        for b in bins(y,d,c):stats[b][path]+=1
        candidates[y,c,p]['komst']+=1
        candidates[y,c,p]['komst17']+=int(d<=17)
        if loan:continue
        before=former.pop(p,None)
        if path=='vrij':
            former[p]=move
            departing.add((y,p))
        if path=='koop' and before and old==before[5] and y==before[0]:trips.append((before,move))
    clubs_out=[]
    for (y,c),(name,country,division,user,boss,cash,size) in sorted(clubs.items()):
        for period in ('t/m 17','gezien'):
            b=y,c,period
            n=stats[b]
            until=stamp[1]-1 if y==stamp[0] else None
            clubs_out.append(dict(jaar=y,club=c,naam=name,land=country,divisie=division,periode=period,
              volledig=y in years or period=='t/m 17' and until is not None and until>=17,gebruiker_start=user,
              trainer=boss,kas_start=round(cash*1000),spelers_start=size,spelers_d27=stats[y,c,'gezien'].get('deadline'),
              spelers_eind=stats[y,c,'gezien'].get('closing'),aiDeal=n['ai'],personen=len(reached[b]),positief=n['ja'],
              personen_positief=len(approved[b]),beoordelingen_gebruiker=n['gebruiker'],bod=n['bod'],vrij_bod=n['vrijbod'],
              aangehouden=n['wacht'],extern=n['grens'],extern_door=n['grens zonder afwijzing'],vooraf=n['voorstel vooraf'],
              vooraf_door=n['afspraak vooraf'],vrij=n['vrij'],koop=n['koop'],huur=n['huur'],voorcontract=n['voorcontract']))
    write(out/'clubs.csv',clubs_out)
    write(out/'kandidaten.csv',(dict(jaar=y,club=c,persoon=p,beoordelingen=a['ai'],positief=a['ja'],bod=a['bod'],
      komst=a['komst'],beoordelingen17=a['vroeg'],positief17=a['ja17'],bod17=a['bod17'],komst17=a['komst17'],
      positieve_dagen=' '.join(map(str,agenda.get((y,c,p),[]))),weigering=a['player'],loon=a['wage'],budget=a['budget'],
      toestemming=a['permit'],mandaat=a['owner']) for (y,c,p),a in sorted(candidates.items())))
    write(out/'beschikbaarheid.csv',(dict(jaar=y,persoon=p,naam=x[1],leeftijd=x[2],rating=x[3],vorige_club=(x[9] or {}).get('club'),
      vrij_sinds_jaar=x[10],herkomst=origin(x),eerste=min(listed[y,p]),laatste=max(listed[y,p]),dagen_gezien=len(listed[y,p]),
      meetdagen_jaar=len(dates[y]),vrije_inschrijving=(y,p) in departing) for (y,p),x in sorted(original.items())))
    def signature(move):
        y,d,p,_,_,c,*_=move
        rows=signatures[y,d,p,c]
        return next((a for a in rows if a[2][0]!=c),rows[0] if len(rows)==1 else None)
    dossiers=[]
    for first,sale in trips:
        y,d,p,name,old,t,price,*_=sale
        start=first[1]
        a,b=signature(first),signature(sale)
        # Exclude a sell-on except where this sale actually triggers it.
        share=b[2][2] if b else None
        past=int(.5+max(0,price-share['price'])*share['percent']/100) if share and share.get('holder')==old else 0
        charge=sum(v for day,v in bonuses[y,old,p] if start<=day<=d)
        weekly=a[6] if a else None
        time=b[10]-a[10] if a and b else None
        premium=a[7] if a else None
        net=price-(premium+charge+past+time*weekly) if time is not None and weekly is not None and premium is not None else None
        package=price+b[7]+b[6]*(52*b[12]-b[10]) if b and None not in (b[7],b[6],b[12],b[10]) else None
        money=lambda x:None if x is None else round(x*1000,2)
        def impression(c,by,start=0):
            return next(('/'.join(map(str,valuations[y,c,p,d])) for d in reversed(agenda.get((y,c,p),[]))
                if start<=d<=by and (y,c,p,d) in valuations),None)
        split=bool(b and (b[8] or {}).get('split'))
        dossiers.append(dict(jaar=y,persoon=p,naam=name,eerste=old,dag1=start,tweede=t,dag2=d,duur=d-start,snel=d-start<=26,
          som=money(price),weekloon=money(weekly),tekengeld=money(premium),loon=money(time*weekly) if time is not None and weekly is not None else None,
          premies=money(charge),derden=money(past),netto_vast=money(net),tweede_pakket=money(package),
          wil1=a and a[3],wil2=b and b[3],loon1_voldoende=a and a[13] is not None and weekly>=a[13],
          loon2_voldoende=b and b[13] is not None and b[6]>=b[13],termijnen=b and split,
          later=money(price//2 if split else 0) if b else None,
          koperscontact=first_contact.get((y,t,p)),eerste_beoordeling=impression(old,start),tweede_beoordeling=impression(t,d,start),
          vrije_bieders=' '.join(sorted(rivals[y,p])),
          eerder_positief=' '.join(str(day) for day in agenda.get((y,t,p),[]) if day<=start)))
    write(out/'doorverkoop.csv',dossiers)
    summary=dict(volgende_dag=stamp,afgerond=sorted(years),metingen={str(k):x for k,x in samples.items()},
      inschrijvingen=len(moves),doorverkoop=len(dossiers),snel=sum(x['snel'] for x in dossiers),verkenningen=groups['alle'],tot_dag17=groups['tm17'])
    # Each aiDeal belongs to one annual bin, with a second view through day 17.
    summary['divisies']={str(i):groups[i] for i in range(5)}
    (out/'overzicht.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(summary,ensure_ascii=False))

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('doel',type=Path)
    options=args.parse_args()
    main(options.bron,options.doel)
