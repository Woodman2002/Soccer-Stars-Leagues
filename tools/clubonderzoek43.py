"""Generate a read-only audit from a complete sequence of after-N.v8 files.
Run node tools/dossier43.mjs first. Monetary values in CSV/Markdown are euros.
"""
import csv
import gzip
import json
import statistics as stats
import sys
from collections import Counter, defaultdict
from pathlib import Path

src=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
out=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.43/data')
def read(path):
    with gzip.open(path,'rt') as f:
        return json.load(f)
def stream(path):
    with gzip.open(path,'rt') as f:
        for line in f:
            yield json.loads(line)
def snap(year,point):
    return read(src/f'season-{year}-{point}.json.gz')
def euros(x):
    return round(x*1000) if x is not None else None
def fmt(x, digits=2):
    if x is None: return '–'
    if isinstance(x,str): return x
    if isinstance(x,int): digits=0
    return f'{x:,.{digits}f}'.translate(str.maketrans(',.','.,'))
def avg(values):
    xs=[x for x in values if x is not None]
    return round(stats.mean(xs),4) if xs else None
def best(xs):
    return avg(sorted(xs,reverse=True)[:5]) if len(xs)>=5 else None
def save(name,rows):
    if not rows:return
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter=';')
        writer.writerow(rows[0].keys())
        for row in rows:
            writer.writerow([str(v).replace('.',',') if isinstance(v,float) else v for v in row.values()])
def table(header, rows):
    s='| '+' | '.join(header.split('|'))+' |\n|'+'---|'*len(header.split('|'))+'\n'
    for row in rows:
        assert len(row)==header.count('|')+1, (header,row)
        s+='| '+' | '.join(fmt(x) for x in row)+' |\n'
    return s+'\n'
def group(s):
    return next((k for a,k in [(55,'<55'),(65,'55–64'),(75,'65–74'),(85,'75–84')] if s<a),'85+')

history=read(out/'dossiers.json.gz')
end=len(history)-1
assert end>0
byseason=range(1,end+1)
estates={(x['year'],x['id']):x for x in history[-1]['estates']}
starts={y:snap(y,'opening')['clubs'] for y in range(1,end+2)}
origin=starts[1]
names={c:t['name'] for c,t in starts[end+1].items()}
population=list(origin)
assert len(population)==272
small=[c for c in population if origin[c]['quality']<55]
assert len(small)==39
actions=dict(zip('ok watch warning plan oversight limit ban points refuse drop bankrupt clear'.split(),
                 ['in orde','volgen','waarschuwing','herstelplan','toezicht','uitgavenlimiet','verbod','puntenaftrek','licentie geweigerd','degradatie','failliet','hersteld']))
def owners(clubs):
    d=defaultdict(list)
    for c,t in clubs.items():
        for p in t['roster']: d[p.get('owner') or c].append(p)
    return d
def strength(squad):
    return best([p['rating'] for p in squad])
def dist(y,c):
    return sum((n,c) in estates for n in range(1,y))
def ratings(clubs):
    return {c:strength(r) for c,r in owners(clubs).items()}
base={y:ratings(clubs) for y,clubs in starts.items()}
def gaps(c,start=1):
    points=[base[y].get(c) for y in range(start,end+2)]
    peak=None
    lost=0
    widest=0
    recovery=None
    pending=None
    for i,x in enumerate(points,start):
        if x is None:
            lost+=1
            if pending is None:pending=i
        elif peak is None or x>=peak:
            if pending is not None:
                recovery=max(recovery or 0,i-pending)
                pending=None
            peak=x
        else:
            widest=max(widest,peak-x)
            if pending is None:pending=i
    return round(widest,1),recovery,pending,lost
early={}
for (year,club),e in estates.items():
    if not e['review43']['annual']:
        early[year,club]=e['review43']
fin=[]
depth=[]
trace=[]
contracts=[]
cashissues=[]
def day(rows,pred):
    return next((r[1] for r in rows if pred(r)),None)

def stop_reason(e):
    v=e.get('review') or {}
    if e.get('accepted'):return 'plan mogelijk'
    for k in ['funding','exit','refused','signing','policy','negotiation']:
        if v.get(k+'Reason'):return v[k+'Reason']
    return ', '.join(label for key,label in [('signing','tekengeld'),('policy','bestuurskeuze'),('negotiation','geen akkoord'),
        ('exit','vertrek'),('funding','financiering'),('refused','afwijzing')] if v.get(key)) or 'geen aanvaard plan'
for y in byseason:
    print('Opening en afrekening',y,flush=True)
    daily=defaultdict(list)
    for r in stream(src/f'continuity-{y}.jsonl.gz'):
        if r[0]==y:daily[r[3]].append(r)
    log=defaultdict(Counter)
    tests=defaultdict(set)
    earliest={}
    tracking=defaultdict(list)
    for e in stream(src/f'season-{y}-events.jsonl.gz'):
        c=e.get('club')
        if not c:continue
        p=e.get('player')
        k=e['event']
        log[c][k]+=1
        if k=='negotiation':
            tests[c].add(p)
            log[c]['budget']+=e.get('rejection')=='budget'
            log[c]['ja']+=e['accepted']
            log[c][e.get('rejection') or 'pass']+=int(e.get('rejection')!='budget')
            if e['day']<=17:
                log[c]['tot17']+=1
                log[c]['tot17ja']+=e['accepted']
        if k in ['renewal','retention','pre-decision']:
            tracking[c,p].append(e)
        if k=='renewal':
            log[c]['aanvaard']+=e['accepted']
        if k in ['renewal','signed','negotiation','pre-decision']:
            earliest.setdefault(c,e['day'])
    final=snap(y,'cash')
    last=snap(y,'last-match')['clubs']
    found={p['id']:p['name'] for t in starts[y].values() for p in t['roster']}
    found.update({p['id']:p['name'] for t in last.values() for p in t['roster']})
    before=owners(last)
    after=owners(starts[y+1])
    players=snap(y,'players')
    found.update({p['id']:p['name'] for p in players['rows']})
    positions={p['id']:p for p in players['rows'] if p['status']=='active'}
    nextsnap=snap(y+1,'opening')
    destinations={p['id']:t for t,ps in after.items() for p in ps}
    free={p[0] for p in nextsnap['free']}
    external={p['id'] for p in nextsnap['external42']}
    lineups=defaultdict(list)
    for g in snap(y,'lineups')['games']:
        for t in g['teams']:
            lineups[t['club']].append(t)
    for issue in final['issues']:
        cashissues.append(dict(jaar=y,club=names[issue['id']],**issue))
    for moment,clubs in [('opening',starts[y]),('venster',snap(y,'after-window')['clubs']),('slot',last),('volgende',starts[y+1])]:
        owned=owners(clubs)
        for c,t in clubs.items():
            present=sorted([p['rating'] for p in t['roster']],reverse=True)
            fixed=sorted([p['rating'] for p in owned[c]],reverse=True)
            games=lineups[c] if moment=='slot' else []
            depth.append(dict(S=y,moment=moment,id=c,club=t['name'],land=t['country'],div=t['division'],
                aantal=len(present),eigen=len(fixed),eigen5=best(fixed),vijf=best(present),selectie=avg(present),
                vierde=present[3] if len(present)>3 else None,vijfde=present[4] if len(present)>4 else None,
                zesde=present[5] if len(present)>5 else None,zevende=present[6] if len(present)>6 else None,
                bank2=avg(present[5:7]) if len(present)>6 else None,rest=avg(present[7:]),
                eigenbank=avg(fixed[5:]),duels=len(games) if moment=='slot' else None,
                inzetbaar=avg(g['available'] for g in games),basis=avg(g['starting'] for g in games),
                effectief=avg(g['effective'] for g in games),
                bank_duels=avg(p['rating'] for g in games for p in g['entries'] if not p['start']),
                invallers=avg(p['rating'] for p in positions.values() if p.get('team')==c and
                              isinstance(p.get('starts'),int) and p['games']>p['starts']) if games else None))
    for c,t in starts[y].items():
        a=history[y-1]['clubs'][c]['opening']
        data=history[y]['clubs'][c]['prior']
        status=data.get('licence') or {}
        estate=estates.get((y,c))
        audit=(estate or status).get('review43') or {}
        b=final['clubs'][c]
        money=data['money']
        ledger=b.get('ledger') or {}
        rec=daily[c]
        assert rec and rec[0][2]=='opening', (y,c,rec[:1])
        reg=next(r for r in rec if r[2]=='registration')
        start=day(rec,lambda r:r[8]>0)
        if a['level']:start=0
        warning=day(rec,lambda r:r[8]>=2)
        arrear=day(rec,lambda r:r[5]+r[6]>0)
        ban=day(rec,lambda r:r[8]>=6)
        level=max(r[8] for r in rec)
        low=min(rec,key=lambda r:r[4]-r[5]-r[6])
        action='bankrupt' if estate else status.get('action','ok')
        q=log[c]
        moment=early.get((y,c))
        pre_cash=moment['cash'] if moment else rec[-1][4]
        pre_dues=moment['playerDue']+moment['coachDue'] if moment else rec[-1][5]+rec[-1][6]
        if estate:
            estate['persons43']=[found.get(v,v) for v in estate['released11']]
        nextclub=starts[y+1][c]
        reevaluated=0
        for p in before[c]:
            ident=p['id']
            dest=destinations.get(ident)
            dest=names.get(dest,'vrij' if ident in free else 'buitenland' if ident in external else 'uit beeld')
            items=tracking[c,ident]
            plan=[e for e in items if e['event']=='renewal']
            keep=[e for e in items if e['event']=='retention']
            if plan:reevaluated+=1
            pos=positions.get(ident,{})
            def latest(k):
                return next((e[k] for e in reversed(keep) if k in e),None)
            contracts.append(dict(S=y,id=c,club=t['name'],speler=ident,naam=p['name'],rating=p['rating'],
                jaren=p['contract'],loon=euros(p['weekly']),minuten=pos.get('actualClubMinutes'),
                beoordeeld=len(keep),aanleiding=latest('cause'),status=latest('status'),behoud=latest('retain'),
                vroegste_plan=plan[0]['day'] if plan else None,laatste_plan=plan[-1]['day'] if plan else None,
                toets=stop_reason(plan[-1]) if plan else None,
                loon_goedkoopste=euros(plan[-1]['review'].get('cheapest',{}).get('weekly')) if plan else None,
                voorstellen=sum(e['review'].get('offers',0) for e in plan),
                geblokkeerd=sum(e['review'].get('funding',0) for e in plan),plan_positief=sum(e['accepted'] for e in plan),
                volgende=dest,boedel=bool(estate and ident in estate['released11'])))
        fin.append(dict(S=y,id=c,club=t['name'],land=t['country'],div=t['division'],vanaf=dist(y,c),kas=euros(t['cash']),
            ruimte=euros(a['available']),krediet=euros(a['credit']),schuld=euros(a['debt']),rente=euros(a['interest']),
            aflossing=euros(a['service']),zicht=euros(a['near']),verkoopbaar=euros(a.get('property')),loon=euros(t['annualWages']),
            loonplan=euros(t['annualCapacity']),raming=euros(rec[0][15]),signaal=start,waarschuwing=warning,loon_te_laat=arrear,
            verbod=ban,zwaarst=level,laagste_dag=low[1],laagste_ruimte=euros(low[4]-low[5]-low[6]),
            laagste_fit=min(r[10] for r in rec),inschrijving=reg[10],deelname=not reg[9],duels=len(lineups[c]),
            eerste_toets=earliest.get(c),kandidaten=len(tests[c]),beoordeeld=q['negotiation'],budget=q['budget'],
            positief=q['ja'],speler_nee=q['player'],loon_nee=q['wage'],toestemming_nee=q['permit'],
            vroeg=q['tot17'],vroeg_positief=q['tot17ja'],behoud=q['retention'],verlengplan=q['renewal'],plan_positief=q['aanvaard'],
            spelers_slot=len(before[c]),aflopend=sum(p['contract']==1 for p in before[c]),doorlopend=reg[11],
            eigen_slot=strength(before[c]),verkocht=euros(money[3]),gekocht=euros(money[4]),betaald=euros(money[1]),
            scouting=euros(rec[-1][13]),rechten=euros(ledger.get('income')),exploitatie=euros(ledger.get('operating')),
            onderhoud=euros(ledger.get('maintenance')),noodverkoop=euros(ledger.get('liquidation',0)),
            overgang=euros(ledger.get('transition',0)),prijzen=euros(ledger.get('prizes',0)),
            sponsors=euros(ledger.get('sponsor20',0)),termijnen=euros(ledger.get('term20',0)),steun=euros(money[5]),voorschot=euros(money[6]),kas_voor=euros(pre_cash),
            loon_voor=euros(pre_dues),kas_toets=euros(audit.get('cash')),tekort=euros(audit.get('shortfall',0)),
            dekking=euros(audit.get('total')),rechten_spelers=euros(audit.get('players')),slot=euros(money[0]),
            oordeel=actions.get(action,action),dag=estate['day'] if estate else None,saldo_na=euros(nextclub['cash']),
            eigen_na=len(after[c]),vijf_na=strength(after[c]),volgende=nextclub['division']))
        for r in rec:
            if r[2]!='day' or r[8] or r[5] or r[6] or r[4]<0 or r[1]%7==0:
                trace.append(dict(S=y,id=c,club=t['name'],dag=r[1],fase=r[2],kas=euros(r[4]),spelers=euros(r[5]),
                    trainer=euros(r[6]),schuld=euros(r[7]),toezicht=r[8],wacht=r[9],fit=r[10],vast=r[11],
                    raming=euros(r[15]),loonrest=euros(r[16]),termijnen=euros(r[20]),scouting=euros(r[13])))
save('financien',fin)
save('bezetting',depth)
save('contracten',contracts)
save('kasverloop',trace)
save('kasverschillen',cashissues)

by={(t['S'],t['id']):t for t in fin}
depths={(t['S'],t['moment'],t['id']):t for t in depth}
o=owners(starts[end+1])
def evolution(c,a=1,b=end+1):
    x=base[a].get(c)
    z=base[b].get(c)
    return round(z-x,2) if x is not None and z is not None else None
def breakup(c):
    return dist(end+1,c)
def trajectory(c):
    return [base[y].get(c) for y in range(1,end+2)]
def changes(c):
    return [by[y,c]['div']-by[y,c]['volgende'] for y in byseason]
def trend(label,cs,a=1,b=end+1):
    values=[v for c in cs if (v:=evolution(c,a,b)) is not None]
    return [label,len(cs),len(cs)-len(values),sum(v>0 for v in values),values.count(0),sum(v<0 for v in values),
            sum(-1<=v<=1 for v in values),avg(values),stats.median(values) if values else None,
            stats.pstdev(values) if values else None,min(values,default=None),max(values,default=None)]
def bins(cs):
    return [trend('Alle',cs),trend('Zonder uitspraak',[c for c in cs if not breakup(c)]),
            trend('Na één uitspraak',[c for c in cs if breakup(c)==1]),
            trend('Na herhaling',[c for c in cs if breakup(c)>1])]+[
            trend(f"{'Met' if votes else 'Zonder'} uitspraak · {'≥8' if enough else '<8'} eigen",
                  [c for c in cs if (len(o[c])>=8)==enough and bool(breakup(c))==votes])
            for votes in (False,True) for enough in (True,False)]
def top(y):
    return sorted(base[y],key=lambda c:-(base[y][c] or -1))[:10]
def series(cs):
    rows=[]
    for y in range(1,end+2):
        vs=[base[y].get(c) for c in cs]
        valid=[x for x in vs if x is not None]
        r=[by[y,c] for c in cs] if y<=end else []
        def count(f):return sum(f(t) for t in r) if r else None
        rows.append([y,len(valid),len(cs)-len(valid),avg(valid),stats.median(valid) if valid else None,
                     min(valid,default=None),max(valid,default=None),
                     count(lambda x:x['inschrijving']<5),count(lambda x:not x['deelname']),count(lambda x:not x['duels']),
                     count(lambda x:x['zwaarst']>=3),sum(dist(y,c)>0 for c in cs),sum(dist(y,c)>1 for c in cs)])
    return rows

outcomes=[]
for c in population:
    values=trajectory(c)
    maxloss,recovery,beg,lost=gaps(c)
    outcomes.append(dict(club=names[c],id=c,land=origin[c]['country'],start=origin[c]['division'],eind=starts[end+1][c]['division'],
        **{f'S{i}':v for i,v in enumerate(values,1)},verschil=evolution(c),verlies_vanaf_piek=maxloss,herstel=recovery,
        lopende_daling_vanaf=beg,onvolledig=lost,omhoog=sum(d>0 for d in changes(c)),omlaag=sum(d<0 for d in changes(c)),
        uitspraken=breakup(c),slotbezetting=len(o[c])))
save('loopbanen',outcomes)
distheader='Groep|N|Onvolledig|↑|=|↓|Binnen ±1|Gem. Δ|Mediaan|Spreiding|Min.|Max.'
seriesheader='Opening|Vijf|Tekort|Gem.|Mediaan|Laag|Hoog|Fit <5 op d17|Uitgesloten|Geen duel|Plan of zwaarder|Eerder herstart|Herhaald'
categories=['<55','55–64','65–74','75–84','85+']
groups=[trend(g,[c for c in population if group(base[1][c])==g]) for g in categories]
groups+=[trend(f'D{d}' if d<5 else 'Wacht',[c for c,t in origin.items() if t['division']==d]) for d in range(1,6)]
groups+=[trend(label,[c for c in population if pred(changes(c))]) for label,pred in [
    ('Nooit omhoog',lambda v:max(v)<=0),('Nooit omlaag',lambda v:min(v)>=0),
    ('Zelfde niveau gebleven',lambda v:not any(v)),('Omhoog én omlaag',lambda v:min(v)<0<max(v))]]
if end>=10:
    groups.extend(trend(f'{label} · S{a}–{b-1}',cs,a,b) for a,b in [(1,6),(6,11)] for label,cs in [('Iedereen',population),('Klein',small)])
clubtext="""# Wie wint en wie verliest kwaliteit?

De basismeting vergelijkt per opening de vijf sterkste spelers in eigendom, inclusief uitgeleende spelers en zonder gehuurde krachten. Bij minder dan vijf blijft de waarde leeg. Het verschil volgt steeds dezelfde club. ↑ en ↓ tellen ieder strikt verschil. De kolom binnen ±1 overlapt die aantallen en helpt kleine schommelingen te herkennen. Spreiding is de standaardafwijking van alle meetbare verschillen. Bij gelijkstand in de top volgen we de volgorde van de openingsregistratie.

## Alle 272 oorspronkelijke clubs

"""+table(distheader,bins(population))+table(seriesheader,series(population))+"""
De sportieve cijfers staan bij de opening. De drie kolommen vanaf dag 17 en de toezichtkolom betreffen het seizoen dat daarop volgt. Geen duel betekent geen opgeslagen opstelling in een werkelijk gespeeld clubduel. Reglementaire uitslagen geven geen opstelling. Een club kan na een duel alsnog worden teruggetrokken. De laatste opening heeft nog geen gespeeld seizoen.

## Dezelfde 39 kleine clubs, ook na uitval

"""+table(distheader,bins(small))+table(seriesheader,series(small))+"""
De grens van 55 geldt uitsluitend voor de startmeting. Selecteren op acht spelers aan het eind of op overleving sluit een deel van de tegenslag uit. Wie een grote club wordt, blijft in de oorspronkelijke groep. Een laag of hoog eerste meetpunt biedt ook bij neutrale regels meer ruimte voor beweging richting het midden.

## Beginsterkte, divisie en periode

"""+table(distheader,groups)+"""
Divisies zijn hier die van S1. Omhoog en omlaag volgen de werkelijk toegewezen afdeling inclusief licentiebesluiten. Een ploeg kan in beide richtingen bewegen en komt dan in meerdere beschrijvingen voor. Een wisseling ná de zomer kan ook een administratieve oorzaak hebben.

## Top tien bij de start en tijdens de carrière

"""+table('S|Oorspronkelijk meetbaar|Oorspronkelijk gem.|Actueel gem.|Nog in top|Actuele tien',[
    [y,sum(base[y].get(c) is not None for c in top(1)),avg(base[y].get(c) for c in top(1)),
     avg(base[y].get(c) for c in top(y)),len(set(top(1))&set(top(y))),', '.join(names[c] for c in top(y))]
    for y in range(1,end+2)])
clubtext+="## Selectiediepte en wedstrijdkeuzes\n\n"
keys=['eigen5','vijf','selectie','vierde','vijfde','zesde','zevende','bank2','rest','inzetbaar','basis','effectief','bank_duels','invallers']
def qualityrows():
    for y in byseason:
        for label,cs in [('Alle',population),('Klein',small)]:
            for moment in (['opening','venster','slot','volgende'] if y==end else ['opening','venster','slot']):
                dataset=[depths[y,moment,c] for c in cs]
                yield [y,label,moment,sum(d['eigen5'] is not None for d in dataset),*[avg(d[k] for d in dataset) for k in keys]]
clubtext+=table('S|Groep|Moment|N eigen|Eigen 5|Aanwezig 5|Allen|4e|5e|6e|7e|Bank 2|8+|Fit 5|Start|Effectief|Bank duels|Ingevallen',qualityrows())
clubtext+="""
Het venster geeft de ochtend na de zomersluiting. Slot is na de laatste wedstrijd vóór contractafloop. Volgende is de nieuwe opening. Per kolom telt elke meetbare club eenmaal. Bank 2 vergt beide wissels. De duelkolommen op de slotregel gebruiken de toen aanwezige selectie en het gemiddelde per club over gespeelde wedstrijden. Effectief verwerkt de actuele toestand bij aftrap. De laatste kolom telt spelers uit het eindbestand met ten minste één invalbeurt, één keer per persoon. De gegevens per persoon en duel zijn afzonderlijk opgeslagen.

## Wat veranderde direct na een niveauwissel?

"""
rows=[]
for sign,label in [(1,'Omhoog'),(-1,'Omlaag'),(0,'Gelijk niveau')]:
    pairs=[(y,c) for y in byseason for c in population if (0 if by[y,c]['div']==by[y,c]['volgende'] else
         1 if by[y,c]['div']>by[y,c]['volgende'] else -1)==sign]
    for after_restart in [False,True]:
        valid=[(y,c) for y,c in pairs if ((y,c) in estates)==after_restart]
        ds=[evolution(c,y,y+1) for y,c in valid]
        nxt=[evolution(c,y+1,y+2) for y,c in valid if y<end]
        rows.append([label,'Ja' if after_restart else 'Nee',len(valid),len(ds)-ds.count(None),avg(ds),len(nxt)-nxt.count(None),avg(nxt)])
clubtext+=table('Richting|Uitspraak dat jaar|N|Meetbaar|Δ in dat jaar|Ook jaar erna meetbaar|Δ volgend jaar',rows)
clubtext+='De vergelijking volgt openingen. De uitspraak kan in hetzelfde jaar liggen. De afzonderlijke sprong tussen het laatste duel en de nieuwe opening staat in de faillissementsdossiers.\n\n'
clubtext+='## De 39 loopbanen afzonderlijk\n\n'+table('Club|'+ '|'.join('S'+str(y) for y in starts)+'|Max. val|Herstel|Daling sinds|Uitspraken',[
 [names[c],*trajectory(c),*gaps(c)[:3],breakup(c)] for c in sorted(small,key=lambda c:names[c])])
clubtext+='Maximale val meet het verlies vanaf de hoogste eerdere meetbare opening. Herstel telt de langste afgeronde periode in seizoenen tot die piek weer is bereikt. Een nog lopende daling of onderbreking staat apart. Een lege cel met streepje is geen score van nul.\n'
(out/'clubs43.md').write_text(clubtext)

def moneyrows():
    for y in byseason:
        rs=[x for x in fin if x['S']==y]
        count=lambda pred:sum(pred(x) for x in rs)
        yield [y,len(rs),count(lambda x:x['kas']<0),count(lambda x:x['waarschuwing'] is not None),
            count(lambda x:x['loon_te_laat'] is not None),count(lambda x:x['verbod'] is not None),
            count(lambda x:x['tekort']>0),count(lambda x:bool(x['dag'])),count(lambda x:bool(x['dag'] and x['vanaf'])),
            count(lambda x:not x['duels']),sum(x['betaald'] for x in rs),
            avg(x['kas'] for x in rs),avg(x['saldo_na'] for x in rs)]
def pressure(x):
    return [x['S'],x['club'],x['kas'],x['raming'],x['signaal'],x['waarschuwing'],x['loon_te_laat'],x['verbod'],
            x['inschrijving'],x['duels'],x['laagste_ruimte'],x['slot'],x['saldo_na'],x['oordeel']]
presshead='S|Club|Kas|Raming|Signaal|Waarschuwing|Loon|Verbod|Fit d17|Duels|Laagste ruimte|Boekslot|Nieuwe kas|Besluit'
def issued(y,c):
    return by[y,c]['oordeel']=='failliet'
def warning_story(c,y):
    p=by[y,c]
    return [p['club'],y,p['loon'],p['loonplan'],p['krediet'],p['aflossing'],p['scouting'],p['verkocht'],p['gekocht'],p['betaald'],
            p['kandidaten'],p['beoordeeld'],p['budget'],p['speler_nee'],p['loon_nee'],p['toestemming_nee'],p['positief'],p['vroeg'],p['vroeg_positief'],p['verlengplan'],p['plan_positief']]
actionhead='Club|S|Jaarloon|Raming loonruimte|Krediet|Aflossing|Scouting|Verkoop|Aankoop|Loon betaald|Kandidaten|Toetsen|Budget nee|Speler nee|Loon nee|Toestemming nee|Positief|T/m d17|Daarvan positief|Verlengtoets|Positief'
without=[x for x in fin if not x['duels']]
failed=[x for x in fin if x['dag'] is not None]
survivors=[x for x in fin if x['dag'] is None]
recovered=sorted([x for x in survivors if (x['laagste_ruimte']<0 or x['kas']<0) and x['saldo_na']>0
                  and x['oordeel'] in ('hersteld','in orde')],key=lambda x:x['laagste_ruimte'])
severe=sorted([x for x in survivors if x['tekort']>0],key=lambda x:-x['tekort'])
def comparison(x):
    options=[p for p in survivors if p['S']==x['S'] and p['id']!=x['id']]
    if not options:return None
    return min(options,key=lambda p:(bool(p['duels'])!=bool(x['duels']),p['div']!=x['div'],
               p['land']!=x['land'],abs(p['kas']-x['kas'])+abs(p['loon']-x['loon'])))
financial="""# Geld, deelname en herstel

Alle bedragen hier zijn euro’s. Onder de tabel staan de uitzonderingen en de werkelijke uitspraken. Het clubregister geeft toegang tot iedere oorspronkelijke club en iedere opening. Een roodstand, een niet betaald loon en een negatieve prognose hebben elk een eigen betekenis.

"""+table('S|Clubs|Start rood|Gewaarschuwd|Loon open|Verbod|Tekort bij toets|Uitspraak|Herhaling|Zonder duel|Loon betaald|Gem. kas|Gem. na',moneyrows())
financial+="""
Het signaal is de eerste vastgelegde toezichtindicatie, inclusief de openingsbeoordeling. Waarschuwing betekent een gemeten niveau vanaf 2 en verbod vanaf 6. Die twee kolommen tonen de eerste dag in de dagelijkse toezichtreeks. Dag nul kan een lopende beperking zijn. De niveaus kunnen verspringen. De eerste onbetaalde loonpost telt zowel spelers als trainer. Dit is een meting na de financiële behandeling van een dag. Ze geeft geen exact tijdstip van een bericht op het scherm of van een tijdelijke minstand tussen twee boekingen. De laagste ruimte is de kleinste gemeten kas min vervallen lonen vóór de jaarafrekening. Het boekslot kan daarvan afwijken door onder meer exploitatie, onderhoud, de laatste inkomsten en de boedel. Bij tussentijdse uitspraken gebruiken we vóór slot de toets op de dag van uitval. Het jaarboek van een herstarter bevat de afschrijving en het nieuwe krediet. Voor het oude tekort gebruik je de boedel. De nieuwe opening verwerkt ook de contractovergang en eventuele nieuwe financiering.

De kandidaatkolom telt unieke spelers bij de geobserveerde gewone computertoetsen. De toetskolom bevat ook heroverwegingen. Een positieve verkenning of verlengtoets is nog geen ontvangen of ondertekend bod. Bij behoud en vertrek telt de bestemming van dezelfde identiteit in het volgende openingsbestand. De kredietindicatie kan al tijdens het jaar veranderen. Verkochte spelers kunnen nog een termijn opleveren. De verkoop- en aankoopkolommen volgen de kasboeken en kunnen daardoor afwijken van de contractwaarde.

## Geen enkel gespeeld clubduel

"""
financial+=table(presshead,map(pressure,without)) if without else 'Iedere club had ten minste één vastgelegde opstelling.\n\n'
financial+='## Met een tekort toch verder\n\n'
financial+=table(presshead,map(pressure,severe[:15])) if severe else 'Geen overlevende met geregistreerd tekort bij de uitspraak.\n\n'
financial+='## Herstel na negatieve ruimte\n\n'
financial+=table(presshead,map(pressure,recovered[:12])) if recovered else 'Geen gemeten herstel tot een positieve kas en vrijgave van toezicht.\n\n'
financial+='De eerste vergelijking rangschikt de zwaarste tekorten bij de licentietoets. De tweede begint bij de diepste tussentijdse tekorten met een vrije, positieve opening. Beide groepen kunnen dezelfde club in verschillende jaren bevatten.\n\n'
for p in recovered[:3]:
    c,y=p['id'],p['S']
    financial+=f"### {p['club']} in S{y}\n\n"
    financial+=table(actionhead,[warning_story(c,y)])
    financial+=f"Op dag {p['laagste_dag']} was de gemeten ruimte € {fmt(p['laagste_ruimte'])}. De club speelde {p['duels']} duels. Voor de jaarafrekening stond er € {fmt(p['kas_voor'])} in kas, met € {fmt(p['loon_voor'])} open loon. De volgende opening telde {p['eigen_na']} eigen spelers en € {fmt(p['saldo_na'])} in kas. In het jaarboek stond € {fmt(p['steun'])} aan reddingsgeld en € {fmt(p['voorschot'])} aan voorschotten op rechten. Het register toont de andere geldstromen. Dat de posten samenvallen met herstel bewijst niet welke afzonderlijke keuze noodzakelijk was.\n\n"
sales=sorted((r for r in fin if r['noodverkoop']>0),key=lambda r:-r['noodverkoop'])
financial+='## Noodverkoop en liquiditeit\n\n'
if sales:
    financial+=f"Er waren {len(sales)} clubjaren met een geboekte noodverkoop van vastgoed. In {sum(s['slot']>=0 and s['slot']-s['noodverkoop']<0 for s in sales)} gevallen was het boekslot positief of nul en zou het bij precies dezelfde overige boekingen onder nul liggen zonder die opbrengst. Dit is alleen een gevoeligheidsberekening. Verhuizen kan kosten en inkomsten veranderen. Een verkoop is geen terugkerende bron van inkomen.\n\n"
    financial+=table('S|Club|Kas start|Verkoop terrein|Verkoop spelers|Termijnen netto|Boekslot|Zonder terreinopbrengst|Besluit',
        [[s['S'],s['club'],s['kas'],s['noodverkoop'],s['verkocht'],s['termijnen'],s['slot'],s['slot']-s['noodverkoop'],s['oordeel']] for s in sales])
else:financial+='Er zijn geen noodverkopen geboekt.\n\n'
financial+='## De boedels van deze carrière\n\n'
creditors=[]
for key,e in sorted(estates.items()):
    for item in e['creditors11']:
        creditors.append(dict(S=key[0],club=e['name'],soort=item['kind'],partij=item.get('from') or item.get('id'),
                              bedrag=euros(item['amount']),betaald=euros(item['paid']),open=euros(item['amount']-item['paid'])))
save('schuldeisers',creditors)
if not estates:financial+='Er waren geen uitspraken. De gecontroleerde tweede uitspraak staat in de afzonderlijke Belgische proef.\n\n'
else:
    financial+=f"{len(estates)} uitspraken bij {len(set(c for y,c in estates))} clubs. De volgende bedragen zijn het oorspronkelijk opgetekende recht, de latere ontvangsten en de uitbetalingen tot en met het laatste meetpunt. Een nieuwe lening hoort bij de nieuwe club.\n\n"
    financial+=table('S|Club|Dag|Spelersloon|Trainer|Roodstand|Hoofdsom|Alle vorderingen|Ontvangen|Betaald|Nieuw krediet|Vrij',[
        [y,e['name'],e['day'],euros(e['unpaidPlayers11']),euros(e['unpaidCoach']),
         euros(e['unpaid']-e['unpaidPlayers11']-e['unpaidCoach']),euros(e['debt']),
         euros(sum(r['amount'] for r in e['creditors11'])),euros(e['received']),euros(e['paid11']),euros(e['loan']),len(e['released11'])]
         for (y,c),e in sorted(estates.items())])
    financial+=table('Soort|Vorderingen|Betaald|Resterend',[[kind,*[sum(r[k] for r in creditors if r['soort']==kind) for k in ('bedrag','betaald','open')]]
                 for kind in sorted(set(r['soort'] for r in creditors))])
for (y,c),e in sorted(estates.items()):
    a=e['review43']
    x=by[y,c]
    other=comparison(x)
    prior=[n for n in byseason if n<=y and (n,c) in by]
    first=max([n for n in prior if n<y and by[n,c]['kas']>=0 and by[n,c]['waarschuwing'] is None and not by[n,c]['dag']] or [prior[0]])
    first=min(first,max(prior[0],y-1))
    years=range(first,y+1)
    financial+=f"### S{y} · {names[c]} · "+('herhaling' if dist(y,c) else 'eerste uitspraak')+'\n\n'
    financial+=table(presshead,[pressure(by[n,c]) for n in years]+([pressure(other)] if other else []))
    if other:financial+=f"Vergelijkingsclub {other['club']} ging in S{y} verder. De selectie zoekt eerst dezelfde duelsituatie, dan dezelfde divisie en hetzelfde land en daarna de kleinste gezamenlijke afstand in kas en loon. Dit is geen exacte kopie.\n\n"
    financial+=table(actionhead,[warning_story(c,n) for n in years]+([warning_story(other['id'],y)] if other else []))
    before_test=history[y-1]['clubs'][c]['opening']
    financial+=f"De opening van S{y} gaf € {fmt(euros(before_test['available']))} ruimte na loonachterstanden. Geschatte verkoopbare gebouwen € {fmt(euros(before_test.get('property')))}, structurele marge € {fmt(euros(before_test['recurring']))}, schuld € {fmt(euros(before_test['debt']))}, rente € {fmt(euros(before_test['interest']))}. Het saldo vóór afsluiten kwam op € {fmt(x['kas_voor'])} met nog € {fmt(x['loon_voor'])} loon open. Het boek vermeldt € {fmt(x['onderhoud'])} onderhoud, € {fmt(x['exploitatie'])} exploitatie en € {fmt(x['noodverkoop'])} uit noodverkoop.\n\n"
    financial+=f"**Dag {e['day']}.** "+('Jaarbeoordeling' if a['annual'] else 'Tussentijdse beoordeling')+f" na {a['overdue']} dagen achterstand volgens het dossier. Kas € {fmt(euros(a['cash']))}, loon spelers € {fmt(euros(a['playerDue']))}, trainer € {fmt(euros(a['coachDue']))}. Het tekort bedroeg € {fmt(euros(a['shortfall']))}. Beschikbare dekking bij de toets was € {fmt(euros(a['total']))}.\n\n"
    financial+=table('Krediet|Nabije vordering|Vaste marge|Inkomensdekking|Contracten|Verkoopwaarde|Terrein|Tekort na afwikkeling',[
             [euros(a['credit']),euros(a['near']),euros(a['recurring']),euros(a['receipts']),a['contracts'],euros(a['players']),euros(a['property']),euros(a['finalShortfall'])]])
    financial+=('De gemiste inschrijving viel samen met het wegvallen van de deelnemingsinkomsten.' if not x['deelname'] else
                'De inschrijving was gelukt. Deze uitspraak volgde ondanks deelname.')
    financial+=f" De club had op dag 17 {x['inschrijving']} inzetbare spelers. Op de laatste peildatum vóór de jaarovergang waren er {x['spelers_slot']} eigen spelers, waarvan {x['aflopend']} met een aflopend contract. De eigen vijf gingen bij de overgang van {fmt(x['eigen_slot'])} naar {fmt(x['vijf_na'])} bij {x['eigen_na']} eigen spelers. De oorspronkelijke schuld is in het boedeldossier gebleven.\n\n"
    if e['persons43']:
        financial+='Na het terugdraaien van huur en het afwikkelen van afspraken zijn de volgende registraties vrijgegeven. '+', '.join(e['persons43'])+'.\n\n'
    if not a['annual']:
        extra=euros(a['finalShortfall']-a['shortfall'])
        financial+=f"De club viel al op dag {e['day']} uit. Op de laatste peildatum was de boedel dus al verwerkt. Na verrekening tot de dag van uitval veranderde het tekort met € {fmt(extra)}. Het eindbedrag bestaat uit € {fmt(euros(e['unpaidPlayers11']))} spelersloon, € {fmt(euros(e['unpaidCoach']))} trainersloon en € {fmt(euros(e['unpaid']-e['unpaidCoach']-e['unpaidPlayers11']))} roodstand. Het resterende programma is geen bron van toekomstige inkomsten in die afrekening.\n\n"
    if dist(y,c):
        financial+=f"De herstart begon dit seizoen met € {fmt(x['kas'])} kas en € {fmt(x['loon'])} aan spelerslonen bij een loonraming van € {fmt(x['loonplan'])}. Scouting kostte € {fmt(x['scouting'])}. {x['verlengplan']} verlengtoetsen leverden {x['plan_positief']} positieve beoordelingen op. De herstelde route is per club toegankelijk. Een ontbrekende beoordeling bij een individu kan pas na controle van zijn verzoek of bindende afspraak worden verklaard.\n\n"
    rows=[r for r in contracts if r['id']==c and r['S'] in years and (r['jaren']==1 or r['boedel'])]
    if rows:
        financial+=table('S|Speler|Rating|Min.|Loon p/w|Eerste plan|Laatste|Wens|Laagste weekloon laatste plan|Uitkomst toets|Volgende opening',[
            [r['S'],r['naam'],r['rating'],r['minuten'],r['loon'],r['vroegste_plan'],r['laatste_plan'],r['aanleiding'],r['loon_goedkoopste'],r['toets'],r['volgende']] for r in rows])
    if not x['deelname'] and not x['vroeg_positief']:
        financial+='Vóór en op de inschrijfdag leverden de gelogde gewone gesprekken geen positieve toets op. Uit deze gesprekken volgt dus geen direct beschikbare vervanging.\n\n'
if estates:financial+='Een positieve markttoets kan nog stranden op concurrentie en toestemming. Zonder getekende alternatieve overeenkomst op hetzelfde moment is de laatste uitvoerbare redding niet bewezen. De daggegevens, biedingen en het jaarlijkse oordeel blijven beschikbaar voor heronderzoek. Ontbrekende minuten zijn geen gemeten nul. Een standaardtoets kan voor één kandidaat meerdere voorwaarden proberen. De getoonde reden is een vastgelegde belemmering uit het laatste beoordeelde pakket. Het goedkoopste weekloon behoort bij de goedkoopste totale combinatie in die beoordeling.\n\n'
(out/'financieel43.md').write_text(financial)
print('Uitgewerkt',len(fin),'clubjaren,',len(failed),'uitspraken,',len(without),'zonder duel,',len(cashissues),'kasafwijkingen')
