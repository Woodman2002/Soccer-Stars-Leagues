"""Reken de licentie-, competitie- en Europese administratie van één carrière na.

python3 tools/competities43.py [dist/sim-23901-20] [../Onderzoek-2.43/data]
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, median, pstdev
import csv
import gzip
import json
import math
import subprocess
import sys

source = Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
out = Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.43/data')
out.mkdir(parents=True,exist_ok=True)
tournaments = ['Champions League','Europa League','Conference League']
divisions = ['D1','D2','D3','D4','Wachtkamer']
archive = """
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
const {build,w}=deserialize(readFileSync(process.argv[1])),h=w.history[0];
const games=h.scores.filter(s=>s[5]==='euro').map(([h,a,x,y,day,type,code,stage,prizes,gate,forfeit14])=>
 ({h,a,sc:[x,y],day,code,stage,prizes,gate,forfeit14}));
for(const f of h.reports.filter(g=>g.type==='euro')){
 const {h,a,sc,day,code,stage,prizes,gate,forfeit14}=f;
 games.push({h,a,sc,day,code,stage,prizes,gate,forfeit14});
}
const details=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,{prestige:t.prestige,
 crowd:t.crowds9?.find(c=>c[0]===h.year),pending:!!t.pending22,
 sponsor:t.commerce9?.year===h.year?(t.commerce9.earned42??0):null}]));
console.log(JSON.stringify({build,year:h.year,seed:w.seed,clubs:h.clubs,winners:h.winners,games,
 co:w.co,order:w.euOrder11,entries:w.entries,levels:w.strength,details,
 market:w.globe20.transfers.filter(m=>m[0]===h.year)}));
"""
build=None
def read(y,kind):
    global build
    with gzip.open(source/f'season-{y}-{kind}.json.gz','rt') as s:
        item=json.load(s)
    build=build or item['build']
    assert item['build']==build and item['year']==y and item['seed']==23901
    return item

def after(y):
    item=json.loads(subprocess.check_output(['node','--input-type=module','-e',archive,str(source/f'after-{y}.v8')]))
    assert item['build']==build and item['year']==y and item['seed']==23901
    return item

def export(name,rows):
    target=out/f'competities43-{name}.csv'
    if not rows:
        target.write_text('seizoen;opmerking\n1;Geen waarnemingen in de afgesloten seizoenen\n',encoding='utf-8-sig')
        return
    with target.open('w',encoding='utf-8-sig',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=rows[0].keys(),delimiter=';')
        writer.writeheader()
        for row in rows:
            writer.writerow({k:str(round(v,5)).replace('.',',') if isinstance(v,float) else v for k,v in row.items()})

def avg(xs):
    a=[x for x in xs if x is not None]
    return mean(a) if a else None

def euros(x):
    return round(x*1000) if x is not None else None

def label(d):
    return divisions[d] if d is not None else 'geen plaats'

def num(value,n=2):
    if value is None:
        return '—'
    return f'{value:,.{n}f}'.translate(str.maketrans(',.','.,'))

def money(amount):
    return ('−€ ' if amount<0 else '€ ')+num(abs(amount),0) if amount is not None else '—'

def jsround(x):
    return math.floor(x+.5)

def unique_names(ids):
    return ', '.join(names[i] for i in ids) or '—'

n=0
while n<10 and (source/f'after-{n+1}.v8').exists() and (source/f'season-{n+2}-opening.json.gz').exists():
    n+=1
if not n:
    raise SystemExit('Nog geen volledig afgesloten seizoen met openingsmeting.')
years=range(1,n+1)
start=read(1,'opening')['clubs']
names={i:t['name'] for i,t in start.items()}
country={i:t['country'] for i,t in start.items()}
origin={i:t['division']-1 for i,t in start.items()}
countries=list(dict.fromkeys(country.values()))
assert len(countries)==8 and len(names)==272
first=start
groups=[]
books=[]
seasons={}
international=[]
europe=[]
campaigns=[]
coefficients=[]
teams={}
openings={1:start}
for y in years:
    a=after(y)
    seasons[y]=a
    rec=a['clubs']
    cash=read(y,'cash')['clubs']
    end=read(y+1,'opening')['clubs']
    openings[y+1]=end
    post=read(y,'deadline')['clubs']
    ledger={i:t['ledger'] or {} for i,t in cash.items()}
    for i,t in end.items():
        names[i]=t['name']
        country[i]=t['country']
    assert set(start)==set(end)==set(cash)
    lineup=read(y,'lineups')
    assert not lineup['missing']
    matchteams={}
    played=defaultdict(list)
    for f in lineup['games']:
        for t in f['teams']:
            i=t['club']
            if f['type'] in ('league','wait'):
                played[i].append(t['starting'])
            if f['type']=='euro':
                matchteams[i,f['day']]=t
    market=Counter()
    for _,day,pid,p,src,dst,fee,kind,rating,*_ in a['market']:
        if src in country and dst in country and country[src]==country[dst]:
            continue
        if not (src in country or dst in country):
            continue
        if src in country: market[src,'uit']+=1
        if dst in country: market[dst,'in' if src!='free' else 'vrij']+=1
        if src=='free':
            continue
        international.append(dict(seizoen=y,dag=day,speler_id=pid,speler=p,van=names.get(src,src),
            naar=names.get(dst,dst),herkomst=country.get(src,src),bestemming=country.get(dst,dst),
            registratie=kind,som_eur=euros(fee),rating=rating))
    order=a['order']
    assert len(order)==8
    units=Counter()
    audit_ticks=defaultdict(list)
    euro_teams={i:t['europe'] for i,t in rec.items() if t.get('europe') is not None}
    count=Counter(country[i] for i in euro_teams)
    for i,k in euro_teams.items():
        units[i]=2 if k==0 else 0
        audit_ticks[i].append(40 if k==0 else 0)
    by_team=defaultdict(list)
    for g in sorted(a['games'],key=lambda x:x['day']):
        k=int(g['code'])
        stage=g['stage']
        for side,i in enumerate((g['h'],g['a'])):
            rival=g['h'] if side else g['a']
            goals=g['sc'][side]
            against=g['sc'][1-side]
            winner=stage==5 and a['winners'].get(tournaments[k])==i
            double=bool((g.get('forfeit14') or {}).get('double'))
            rate=[1,.38,.19][k]
            entry=jsround(rate*{0:4300,3:5200,5:6800}.get(stage,0))
            result=jsround(rate*(0 if stage==5 or double else 550 if goals>against else 180 if goals==against else 0))
            title=jsround(rate*5000) if winner else 0
            prize=(g.get('prizes') or [0,0])[side]
            mult=[1,.6,.35][k]
            credit=0 if double else mult*(2 if goals>against else 1 if goals==against else 0)
            credit+=[2,1,.5][k]*((stage in (3,5))+winner)
            units[i]+=credit
            # Reconstruct separately from integer codes, without accumulating floats.
            outcome=(0 if double else 1+(goals>against)-(goals<against))
            audit_ticks[i].append(outcome*[20,12,7][k]+[40,20,10][k]*(int(stage in (3,5))+int(winner)))
            t=matchteams.get((i,g['day']))
            row=dict(seizoen=y,dag=g['day'],toernooi=tournaments[k],fase=['groep 1','groep 2','groep 3','halve finale heen',
                'halve finale terug','finale'][stage],club_id=i,land=country[i],club=names[i],tegenstander=names[rival],
                locatie='uit' if side else 'thuis',voor=goals,tegen=against,deelname_eur=euros(entry),
                uitslag_eur=euros(result),titel_eur=euros(title),geboekt_eur=euros(prize),
                verschil_eur=euros(prize-entry-result-title),losse_kaarten_eur=0 if side else euros(g.get('gate') or 0),
                punten_excl_startbonus=credit,basiskwaliteit=t and t['starting'],fit=t and t['fit'],
                basiswijzigingen=None,geblesseerd=t and sum(p['injured'] for p in t['unavailable']))
            if t:
                current={p['id'] for p in t['entries'] if p['start']}
                if i in teams:row['basiswijzigingen']=len(current-teams[i])
                teams[i]=current
            europe.append(row)
            by_team[i].append(row)
    teams.clear()
    for c in order:
        entrants=[i for i in euro_teams if country[i]==c]
        # All tournament awards are multiples of 1/20. Accumulate in
        # twentieths, then round the quotient once, including exact ties.
        ticks=sum(sum(reversed(audit_ticks[i])) for i in reversed(entrants))
        assert ticks==sum(round(20*units[i]) for i in entrants)
        divisor=max(1,count[c])
        computed=((100*ticks+divisor)//(2*divisor))/1000
        actual=a['co'][-1][c] if euro_teams else 0
        assert abs(actual-computed)<.00101,(c,y,actual,computed)
        booked=[i for group in a['entries'] for i in group if country[i]==c]
        assert len(set(booked))==len(booked)
        coefficients.append(dict(seizoen=y,land=c,deelnemers=count[c],punten=sum(units[i] for i in entrants),
            twintigsten=ticks,bijdrage=actual,nagerekend=computed,verschil=round(actual-computed,3),
            laatste_vijf=sum(z[c] for z in a['co']),rang_voor_toevoeging=order.index(c)+1,
            tickets_volgend=len(booked),CL=unique_names([i for i in a['entries'][0] if country[i]==c]),
            EL=unique_names([i for i in a['entries'][1] if country[i]==c]),
            Conference=unique_names([i for i in a['entries'][2] if country[i]==c])))
    for i,t in start.items():
        old=t['division']-1
        position=rec.get(i,{})
        d=position.get('division')
        following=end[i]['division']-1
        active=position.get('place') is not None
        before=position.get('sport42')
        b=ledger[i]
        outlook=b.get('outlook42') or {}
        q=position.get('points42') or {}
        action=(position.get('licence') or {}).get('action') or ('teruggetrokken' if cash[i]['withdrawn'] else '—')
        state='teruggetrokken' if cash[i]['withdrawn'] else 'zonder plaats' if not active else 'zonder tegenstander' if position.get('uncontested22') else 'geplaatst'
        move='geen rang' if not active else 'promotie' if following<d else 'degradatie' if following>d else 'gelijk'
        row=dict(seizoen=y,land=country[i],club_id=i,club=names[i],oorsprong=label(origin[i]),opening=label(old),
            gespeeld=label(d),status=state,plaats=position.get('place'),verdiend=q.get('earned'),aftrek=q.get('deducted'),
            netto=q.get('total'),sportief=label(before),uitspraak=action,opvolger_van=names.get(position.get('vacancy')),
            volgende_opening=label(following),wisseling=move,aanmelding_nodig=a['details'][i]['pending'],
            beste_vijf_opening=t['quality'],beste_vijf_dag27=post[i]['quality'],beste_vijf_volgende=end[i]['quality'],
            opstellingen=len(played[i]),opgesteld=avg(played[i]),overgang_eur=euros(b.get('transition',0)),
            prognose_inkomsten_eur=euros(outlook.get('income')),werkelijke_inkomsten_eur=euros(outlook.get('actual')),
            fout_eur=euros(outlook.get('error')),raming_plaats=outlook.get('place'),raming_Europa_eur=euros(outlook.get('euro')),
            Europa_eur=euros(b.get('europe',0)),beker_eur=euros(b.get('cup',0)))
        books.append(row)
        if i not in euro_teams:
            continue
        events=by_team[i]
        part=euros(b.get('europe',0))
        assert part==sum(x['geboekt_eur'] for x in events),(i,y,part,events)
        campaigns.append(dict(seizoen=y,club_id=i,land=country[i],club=names[i],toernooi=tournaments[euro_teams[i]],
            fase=events[-1]['fase'] if events else None,wedstrijden=len(events),begrote_deelname_eur=euros(outlook.get('euro')),
            deelnames_eur=euros(b.get('entry',0)),resultaten_eur=euros(b.get('result',0)),titel_eur=euros(b.get('title',0)),
            Europa_eur=part,losse_kaarten_eur=sum(x['losse_kaarten_eur'] for x in events),
            sponsorbonus_eur=euros(a['details'][i].get('sponsor')),punten=units[i],
            kas_open_eur=euros(b.get('opening')),kas_dicht_eur=euros(b.get('closing')),loon_eur=euros(b.get('payroll')),
            transfers_eur=euros(b.get('signings',0)),projecten_eur=euros(b.get('projects',0)),premies_eur=euros(-b.get('bonus',0)),
            plek=position.get('place'),volgend_ticket=next((tournaments[k] for k,g in enumerate(a['entries']) if i in g),None)))
    for c in countries:
        for d in range(5):
            ix=[i for i in start if country[i]==c and start[i]['division']==d+1]
            current=[i for i in rec if country[i]==c and rec[i]['division']==d]
            done=[i for i in current if rec[i].get('place') is not None]
            fixed=[i for i in first if country[i]==c and origin[i]==d]
            actual=[i for i in sorted(start) if country[i]==c and end[i]['division']==d+1]
            values=[end[i]['quality'] for i in actual if end[i]['quality'] is not None]
            costs=[ledger[i] for i in current]
            crowd=[a['details'][i].get('crowd') for i in current if a['details'][i].get('crowd')]
            def total(key):
                return euros(sum(b.get(key,0) for b in costs))
            def opening(ids,where):
                return avg(where[i]['quality'] for i in ids)
            groups.append(dict(seizoen=y,land=c,niveau=label(d),clubs_opening=len(ix),top5_start=opening(ix,start),
                zonder_vijf_start=sum(start[i]['quality'] is None for i in ix),geplaatst=len(done),incl_teruggetrokken=len(current),
                top5_dag27=opening(current,post),opgesteld=avg(v for i in current for v in played[i]),
                kampioen=next((names[i] for i in done if rec[i]['place']==1 and not rec[i].get('uncontested22')),None),
                clubs_volgend=len(actual),top5_volgend=avg(values),zonder_vijf_volgend=len(actual)-len(values),
                mediaan_volgend=median(values) if values else None,sd_volgend=pstdev(values) if values else None,
                min_volgend=min(values,default=None),max_volgend=max(values,default=None),vaste_startgroep=opening(fixed,end),
                vaste_groep_onvolledig=sum(end[i]['quality'] is None for i in fixed),
                marktniveau_volgend=a['levels'][c][d],prestige_volgend=avg(a['details'][i]['prestige'] for i in actual),
                rechten_eur=total('rights'),sponsor_eur=total('sponsor20'),publiek_netto_competitie_eur=total('leagueNet41'),
                publiek_totaal=sum(x[2] for x in crowd),plaatsen_totaal=sum(x[3] for x in crowd),thuisduels=sum(x[4] for x in crowd),
                fans_einde=sum(x[7] for x in crowd),handel_eur=total('merch9')+total('goods9')+total('catering37'),
                Europa_eur=total('europe'),beker_eur=total('cup'),loon_eur=total('payroll'),
                gekocht_eur=total('signings'),verkocht_eur=total('sales'),kas_einde_eur=total('closing'),
                academie_eur=total('school29'),scouting_eur=total('missions29'),
                in_buitenland=sum(market[i,'in'] for i in current),uit_buitenland=sum(market[i,'uit'] for i in current),
                vrij=sum(market[i,'vrij'] for i in current)))
    start=end

# Compare the actual five-season sum to a mechanical recomputation which
# removes one club's sporting points only. Entries and denominator stay fixed.
# A drawn order is only used when all five published thousandths match.
# Verify the permutation independently, including an otherwise unobserved
# complete tie in the counterfactual. This never touches a game RNG.
def draw44(year):
    order='Engeland Italië Spanje Duitsland Frankrijk Nederland Portugal België'.split()
    mask=2**32-1
    seed=2166136261
    for ch in f'23901/{year}/eu-tie':
        seed=((seed^ord(ch))*16777619)&mask
    for i in range(len(order)-1,0,-1):
        seed=(seed+0x6d2b79f5)&mask
        t=((seed^(seed>>15))*(seed|1))&mask
        t^=(t+(t^(t>>7))*(t|61))&mask
        j=((t^(t>>14))*(i+1))>>32
        order[i],order[j]=order[j],order[i]
    return order
draw={}
if (out/'roosters44.json.gz').exists():
    with gzip.open(out/'roosters44.json.gz','rt') as f:
        ordered={t['year']:t for t in json.load(f)}
        draw={y:draw44(y+1) for y in ordered}
        for item in coefficients:
            y,c=item['seizoen'],item['land']
            assert item['verschil']==0,(y,c,item)
            assert item['bijdrage']==(ordered[y]['coefficients'] or {}).get(c,0)
        assert not any(row['verschil_eur'] for row in europe)
def ranks(y,club=None,exact=False):
    period=seasons[y]['co'][-5:]
    if exact:
        period=[entry.copy() for entry in period]
        for r in coefficients:
            if r['deelnemers'] and y-len(period)<r['seizoen']<=y:
                period[r['seizoen']-y-1][r['land']]=r['nagerekend']
    if club:
        period=[*period[:-1],period[-1].copy()]
        c=country[club['club_id']]
        summary=next(r for r in coefficients if r['seizoen']==y and r['land']==c)
        older=summary['punten']-club['punten']+(2 if club['toernooi']==tournaments[0] else 0)
        divisor=summary['deelnemers']
        period[-1][c]=((100*round(20*older)+divisor)//(2*divisor))/1000
    return sorted(draw.get(y,period[0]),key=lambda c:(-round(1000*sum(z[c] for z in period)),*[-z[c] for z in reversed(period)]))

def quota(rank):
    return 3 if rank<=2 else 2 if rank<=6 else 1

for r in coefficients:
    y,c=r['seizoen'],r['land']
    r['rang_na_toevoeging']=ranks(y).index(c)+1
    r['rang_na_exact']=ranks(y,exact=True).index(c)+1
    r['CL_norm_over_twee_seizoenen']=quota(r['rang_na_toevoeging'])
    if draw:
        assert ranks(y)==ordered[y]['rank']==ranks(y,exact=True),(y,ranks(y),ordered[y]['rank'])
        assert ordered[y]['ordered']==seasons[y]['order']
        if y>=2:assert seasons[y]['co'][:-1]==seasons[y-1]['co'][-4:]
    if y<n:
        assert r['rang_na_toevoeging']==seasons[y+1]['order'].index(c)+1

for r in campaigns:
    y,c=r['seizoen'],r['land']
    actual=ranks(y).index(c)+1
    other=ranks(y,r).index(c)+1
    r['rang_na_bijdrage']=actual
    r['rang_zonder_wedstrijdpunten']=other
    r['verschil_CL_norm']=quota(actual)-quota(other)

for title,rows in [('divisies',groups),('overgangen',books),('spelersstromen',international),
                   ('europaduels',europe),('campagnes',campaigns),('landen',coefficients)]:
    export(title,rows)

lines=[]
def line(text=''):
    lines.append(text)

def table(header,rows):
    line()
    line('| '+' | '.join(header)+' |')
    line('|'+'|'.join(['---']+['---:']*(len(header)-1))+'|')
    for row in rows:
        assert len(row)==len(header)
        line('| '+' | '.join(str(x) for x in row)+' |')
    line()

def rating_change(a,b):
    if a is None or b is None:
        return '—'
    return ('+' if b>a else '')+num(b-a)

def display(a,b):
    return num(a)+' → '+num(b)

def by(y,c,d):
    return next(x for x in groups if x['seizoen']==y and x['land']==c and x['niveau']==label(d))

def top(y,c):
    return by(y,c,0)

def countryline(c):
    early=top(1,c)['top5_start']
    recent=top(n,c)
    wait=by(n,c,4)
    a=[x for x in coefficients if x['land']==c]
    shifts=[x for x in international if x['bestemming']==c]
    exits=[x for x in international if x['herkomst']==c]
    return [c,display(early,recent['top5_volgend']),rating_change(early,recent['top5_volgend']),
        num(recent['vaste_startgroep']),display(by(1,c,4)['top5_start'],wait['top5_volgend']),
        str(len(shifts))+' / '+str(len(exits)),num(sum(x['bijdrage'] for x in a),3),
        f"{a[0]['rang_voor_toevoeging']} → {a[-1]['rang_na_toevoeging']}"]

line('## Competities en Europa')
line()
line(f'Zaad 23901, {n} afgesloten seizoen{"en" if n!=1 else ""}. De openingsvergelijking loopt van dag 0 van S1 tot dag 0 van S{n+1}. Per club telt het gemiddelde van de beste vijf geregistreerde spelers, inclusief eventuele huur. Minder dan vijf levert een ontbrekende waarde op. Een actuele divisie bevat telkens de clubs van die opening. De vaste groep volgt dezelfde clubs van S1, ook bij degradatie of uitsluiting. Het wachtniveau bevat ook clubs die nog toelating moeten aanvragen.')
line()
line('### Acht landen')
line()
line('De vaste groep betreft de oorspronkelijke D1-clubs op de laatste opening. In en uit tellen grensoverschrijdende registraties inclusief huur en externe werkgevers, zonder vrije instroom. De bijdrage is de som van de nieuw verdiende jaarcoëfficiënten. De rang vergelijkt de vijfjarige stand vóór S1 en na de laatste toevoeging.')
table(['Land','D1','Δ D1','Vaste D1','Wacht','In / uit','Bijdrage','Rang'],[countryline(c) for c in countries])
deltas=[(top(n,c)['top5_volgend']-top(1,c)['top5_start'],c) for c in countries
        if top(n,c)['top5_volgend'] is not None and top(1,c)['top5_start'] is not None]
low=min(deltas)
high=max(deltas)
first_gap=max(top(1,c)['top5_start'] for c in countries)-min(top(1,c)['top5_start'] for c in countries)
last_gap=max(top(n,c)['top5_volgend'] for c in countries)-min(top(n,c)['top5_volgend'] for c in countries)
line(f'De hoogste waarde voor Δ in D1 ligt bij {high[1]} ({num(high[0])}), de laagste bij {low[1]} ({num(low[0])}). De afstand tussen de hoogste en laagste D1-gemiddelden ging van {num(first_gap)} naar {num(last_gap)}. Deze afstand combineert ontwikkeling, transfers en wisseling van deelnemers. Eén carrière bepaalt geen structurele kans op inlopen.')
line()
line('### Internationale spelersstromen')
line()
line('De transferhistorie telt een overgang per contracthandeling. Een huur gevolgd door koop van dezelfde speler kan dus tweemaal voorkomen. Unieke spelers tellen per land en richting één keer. Vrije spelers hebben op de tekendatum geen verkopende club en vallen hier buiten de landentelling. De buitenlandse codes in de CSV verwijzen naar de geregistreerde externe werkgevers.')
def inflow(c):
    ins=[r for r in international if r['bestemming']==c]
    outs=[r for r in international if r['herkomst']==c]
    return [c,len({r['speler_id'] for r in ins}),len({r['speler_id'] for r in outs}),
        sum(r['registratie'] in ('Huur','Verhuur') for r in ins),
        sum(r['herkomst'] not in countries for r in ins),sum(r['bestemming'] not in countries for r in outs),
        num(avg(r['rating'] for r in ins)),num(avg(r['rating'] for r in outs)),
        num((sum(r['som_eur'] for r in outs)-sum(r['som_eur'] for r in ins))/1e6)]
table(['Land','Uniek in','Uniek uit','Huur in','Extern in','Extern uit','Niveau in','Niveau uit','Saldo mln.'],[inflow(c) for c in countries])
line('Niveau is de rating bij registratie, gewogen per handeling. Saldo is de som van vastgelegde transfersommen en huursommen bij uitgaande bewegingen minus inkomende bewegingen. Termijnen, doorverkooprechten, tekengeld en lonen kunnen de kas op andere momenten veranderen.')
line()
line('### Alle 32 actieve competities en acht wachtkamers')
line()
line(f'Min en max betreffen de actuele clubs op de laatste opening. Ontbrekend telt incomplete vijftallen op beide openingen. Opgesteld is het gemiddelde van de werkelijk gestarte vijftallen per teamwedstrijd in de competitie of wachtkamer in S{n}. Reglementaire uitslagen hebben geen opstelling. De kolom zonder rang telt per niveau de clubseizoenen waarin een club bij aanvang op dat niveau stond en uiteindelijk geen eindpositie kreeg.')
summary=[]
for c in countries:
    for d in range(5):
        old=by(1,c,d)
        r=by(n,c,d)
        no=sum(1 for x in books if x['land']==c and x['opening']==label(d) and not x['plaats'])
        summary.append([c+' '+label(d),display(old['top5_start'],r['top5_volgend']),num(r['vaste_startgroep']),
            str(r['clubs_volgend']),num(r['min_volgend'])+' – '+num(r['max_volgend']),
            f"{old['zonder_vijf_start']} → {r['zonder_vijf_volgend']}",num(r['opgesteld']),no])
table(['Competitie','Actueel','Vaste groep','Clubs nu','Min – max','Ontbrekend','Opgesteld','Zonder rang'],summary)
line('### Wisseling van niveau')
line()
line('De tabel gebruikt de gespeelde divisie en de daadwerkelijke volgende opening. Een terugtrekking of een club zonder eindstand staat apart. Aantallen zijn clubseizoenen, ook bij een herhaalde promotie. Een plaats op dag 0 kan bij de komende inschrijvingscontrole nog veranderen.')
rows=[]
for d in divisions+['geen plaats']:
    q=[x for x in books if x['gespeeld']==d]
    rows.append([d,*[sum(bool(x['plaats']) and x['volgende_opening']==z for x in q) for z in divisions],
        sum(not x['plaats'] for x in q)])
table(['Van / naar','D1','D2','D3','D4','Wacht','Geen eindstand'],rows)
def shift_stats(group):
    raw=[x for x in books if x['wisseling']==group]
    pairs=[x['beste_vijf_volgende']-x['beste_vijf_opening'] for x in raw if x['beste_vijf_opening'] is not None and x['beste_vijf_volgende'] is not None]
    later=[]
    beyond=[]
    for x in raw:
        y,i=x['seizoen'],x['club_id']
        if y>=n:
            continue
        beyond.append(i)
        u,v=[openings[s][i]['quality'] for s in (y+1,y+2)]
        if u is not None and v is not None:
            later.append(v-u)
    return [group,len(raw),len(pairs),num(avg(pairs)),len(beyond),len(later),num(avg(later)),money(sum(x['overgang_eur'] for x in raw))]
line('De eerste verandering vergelijkt de openingen vóór en direct na het gespeelde seizoen. De tweede volgt dezelfde club van die nieuwe opening tot één jaar later. De laatste lichting mist dus een vervolg. Transfers vóór de eindstand kunnen de eerste verandering mede verklaren.')
table(['Groep','Gevallen','Paren','Δ zelfde jaar','Vervolg','Paren later','Δ jaar erna','Overgangsgeld'],
    [shift_stats(x) for x in ['promotie','degradatie','gelijk','geen rang']])
line('### Geld, bezoek en speelsterkte')
line()
line(f'Laatste afgesloten seizoen S{n}. Bedragen in miljoenen euro voor de hele D1. Het bezoek toont de gemiddelde opkomst en het gemiddelde aantal beschikbare plaatsen per thuisduel uit de handelsadministratie, inclusief beker en Europa. De spelerslonen zijn werkelijk betaald. De eerste twee geldkolommen bevatten respectievelijk vaste uitzendrechten en sponsorontvangsten. Het marktniveau werkt vanaf de volgende begroting door.')
def econ(c):
    t=top(n,c)
    avg_visitors=(num(t['publiek_totaal']/t['thuisduels'],0)+' / '+num(t['plaatsen_totaal']/t['thuisduels'],0)) if t['thuisduels'] else '—'
    return [c,*[num(t[k+'_eur']/1e6) for k in ['rechten','sponsor','Europa','loon','verkocht','academie']],avg_visitors,num(t['marktniveau_volgend'])]
table(['D1','Rechten','Sponsor','Europa','Loon','Verkoop','Jeugd','Bezoek / plekken','Markt'],[econ(c) for c in countries])
line('Het marktniveau schuift per jaar 6,5% richting het gemiddelde gespeelde niveau in de betrokken divisie, in de wachtkamer 2,5%. Per club tellen de geregistreerde speelminuten, met een bestaande terugval op wedstrijdobservaties. Promotie of een late aankoop zonder minuten herschrijft het eerdere speelpeil niet. Het uitzendrechtenbod gebruikt vervolgens de markt en de eigen publiekswaarde van de club. Toernooigeld blijft bij de deelnemer. De administratie in competities43-divisies.csv bevat ook handel, supporters, bankstand, loon, opleidingskosten, scouting en transferstromen. Geldregels per niveau betreffen clubs met een sportief dossier, inclusief een eventuele terugtrekking. Niet ingeschreven clubs zonder sportief dossier staan apart in competities43-overgangen.csv.')
line()
line('### Verandering in de D1-economie')
line()
line('Dezelfde competities, met de werkelijke deelnemers per seizoen. Bedragen in miljoenen euro, van S1 naar het laatste afgesloten seizoen. Publiek betreft reguliere competitieduels na organisatiekosten en handelsmarge. Fans is het aantal supporters in de clubregistraties van de afgesloten handelsjaren.')
def economy_change(c):
    early,last=top(1,c),top(n,c)
    def paid(k):
        return display(early[k+'_eur']/1e6,last[k+'_eur']/1e6)
    return [c,paid('rechten'),paid('publiek_netto_competitie'),paid('sponsor'),paid('loon'),
        num(early['fans_einde'],0)+' → '+num(last['fans_einde'],0),
        display(early['prestige_volgend'],last['prestige_volgend'])]
table(['Land','Rechten','Publiek','Sponsor','Lonen','Fans','Clubprestige'],[economy_change(c) for c in countries])
line('### Prognose en realisatie')
line()
line('De openingsraming van de reguliere opbrengst omvat rechten, huur, verwachte sponsoring, competitieduels, plaatsgeld en verwacht prijzengeld. De vergelijkbare realisatie neemt de inkomsten zonder tijdelijke loonbijdrage, plaatsgeld, alle verdiende prijzen, netto thuisresultaat van de competitie en sponsorafrekening. Transfers en krediet vallen buiten deze vergelijking. Een positieve afwijking betekent meer verdiend dan geraamd.')
def outlook_stats(d):
    allrows=[x for x in books if x['opening']==d]
    samples=[x for x in allrows if x['fout_eur'] is not None]
    dif=[x['fout_eur'] for x in samples]
    return [d,len(samples),len(allrows)-len(samples),money(avg(x['prognose_inkomsten_eur'] for x in samples)),
        money(avg(x['werkelijke_inkomsten_eur'] for x in samples)),money(avg(dif)),money(avg(abs(x) for x in dif))]
table(['Opening','Paren','Ontbrekend','Gem. raming','Gem. verdiend','Gem. verschil','Gem. absolute fout'],[outlook_stats(d) for d in divisions])
line('### Europese uitbetalingen en coëfficiënten')
line()
line('S1 is een kwalificatiejaar zonder Europees toernooi. De bestaande vijf uitgangswaarden blijven staan. S2 is de eerste Europese editie en beïnvloedt voor het eerst de ticketverdeling voor S4.')
line()
def euro_stats(cup):
    rows=[x for x in campaigns if x['toernooi']==cup]
    games=[x for x in europe if x['toernooi']==cup]
    return [cup,len(rows),len(games)//2,*[money(sum(x[k] for x in rows)) for k in ['deelnames_eur','resultaten_eur','titel_eur','Europa_eur']],sum(x['verschil_eur']!=0 for x in games)]
table(['Toernooi','Starts','Duels','Rondes','Uitslag','Titel','Totaal','Afwijkingen'],[euro_stats(c) for c in tournaments])
line(f'Per club en wedstrijd zijn dag, tegenstander, uitslag en boeking nagerekend. De controle telt {len(europe)} clubregels en vergelijkt die tevens met het Europese totaal in elk jaarboek. De Champions League betaalt € 4.300.000 bij de eerste groepswedstrijd, € 5.200.000 bij aanvang van de halve finale en € 6.800.000 voor de finale. Vóór de finale levert winst € 550.000 en een gelijkspel € 180.000 op. De winnaar verdient € 5.000.000. De Europa League en Conference League hanteren 38% en 19%, afgerond per post op duizendtallen. De kolommen vormen samen één betaling. Bekergeld en recette komen daar afzonderlijk bij.')
line()
line(f'De landentelling geeft per overwinning twee punten en per gelijkspel één, gewogen met 1, 0,6 of 0,35. De Champions League kent twee startpunten. De drie toernooien geven respectievelijk 2, 1 en 0,5 bonuspunten bij de eerste halve finale, de finale en de titel. Per land wordt gedeeld door alle deelnemers. Van {sum(bool(r["deelnemers"]) for r in coefficients)} nagerekende jaarbijdragen weken er {sum(x["verschil"]!=0 for x in coefficients)} af na afronding op drie decimalen. De nieuwe Europese plaatsen worden verdeeld volgens de rangschikking vóór toevoeging van het net gespeelde seizoen. De eerste twee landen krijgen normaal drie Champions League-plaatsen, nummers drie tot en met zes twee en de laatste twee één. Elk land heeft daarnaast één plaats per ander toernooi. De bekerwinnaar gaat bij voldoende licentie naar de Europa League als die geen Champions League speelt.')
line()
differences=[r for r in coefficients if r['verschil']]
if differences:
    line('De tweede berekening telt in twintigsten van een punt en rondt het gemiddelde exact op drie decimalen af. In het spel worden de decimale gewichten per wedstrijd in binaire kommagetallen opgeteld. Op de grens van een halve duizendste kan het totaal net onder die grens belanden. De laatste kolommen vergelijken voor alle seizoenen de werkelijke vijfjaarsrang met een rang waarbij alleen die afronding verandert.')
    table(['S','Land','Punten','Deelnemers','Geboekt','Exact afgerond','Rang spel','Rang exact'],
          [[r['seizoen'],r['land'],num(r['punten']),r['deelnemers'],num(r['bijdrage'],3),num(r['nagerekend'],3),r['rang_na_toevoeging'],r['rang_na_exact']] for r in differences])
    line(f"Over alle landen en seizoenen veranderden {sum(r['rang_na_exact']!=r['rang_na_toevoeging'] for r in coefficients)} rangposities. Bij exact gelijke of zeer nabije standen kan deze rekenkeuze in een andere wereld wel meetellen.")

# Prefer an observed later qualification and a consequential coefficient shift.
if campaigns:
    case=max(campaigns,key=lambda r:(r['seizoen']+2<=n,r['verschil_CL_norm']>0,
        r['seizoen']<n,r['titel_eur']>0,r['punten'],r['Europa_eur']))
    i,y,c=case['club_id'],case['seizoen'],case['land']
    incident=[x for x in europe if x['club_id']==i and x['seizoen']==y]
    land=next(x for x in coefficients if x['land']==c and x['seizoen']==y)
    stats=next(x for x in books if x['club_id']==i and x['seizoen']==y)
    line(f"### {names[i]} in S{y} en de gevolgen voor {c}")
    line()
    line(f"De casus geeft voorrang aan een meetbaar vervolg en een mogelijke verandering van het aantal tickets. De club speelde {case['toernooi']}. De vroeg vastgelegde raming voor deelname bedroeg {money(stats['raming_Europa_eur'])}. Het uiteindelijke prijzengeld bedroeg {money(case['Europa_eur'])}.")
    table(['Dag','Fase','Tegenstander','Uitslag','Prijzengeld','Losse kaarten','Fit','Gewisseld'],
        [[x['dag'],x['fase'],x['tegenstander']+' ('+x['locatie']+')',f"{x['voor']}–{x['tegen']}",
        money(x['geboekt_eur']),money(x['losse_kaarten_eur']),num(x['fit'],1),
        x['basiswijzigingen'] if x['basiswijzigingen'] is not None else '—'] for x in incident])
    line(f"Fit is de gemiddelde conditie bij aftrap. Gewisseld telt andere starters ten opzichte van de vorige gemeten Europese basis. In de wedstrijdselecties stonden samen {sum(x['geblesseerd'] or 0 for x in incident)} meldingen van geblesseerde afwezigen. Dezelfde speler kan meermaals ontbreken. Hiermee is geen blessure aan een Europese wedstrijd toe te schrijven. Losse kaarten betreft uitsluitend de recette van de thuisclub. De organisatiekosten lopen door de hele seizoenrekening. De geregistreerde Europese sponsortoeslag is {money(case['sponsorbonus_eur'])} en maakt deel uit van de totale sponsoring. Een streepje betekent dat geen afzonderlijk bedrag bewaard is.")
    line()
    line(f"De club begon met {money(case['kas_open_eur'])} en eindigde op {money(case['kas_dicht_eur'])}. In hetzelfde seizoen boekte zij {money(case['transfers_eur'])} aan inkomende transfers, {money(case['loon_eur'])} aan spelerslonen, {money(case['projecten_eur'])} aan projecten en {money(case['premies_eur'])} op de spelerspremieregel. De middelen zitten in één kas. Deze jaarbedragen zijn niet per wedstrijd of financieringsbron toegewezen. De reguliere opbrengstraming was {money(stats['prognose_inkomsten_eur'])}, de realisatie {money(stats['werkelijke_inkomsten_eur'])}. Voor S{y+1} volgde als eerste toewijzing {case['volgend_ticket'] or 'geen Europees ticket'}.")
    line()
    transactions=[r for r in seasons[y]['market'] if r[5]==i and r[1]>incident[0]['dag'] and r[6]>0]
    if transactions:
        transaction=min(transactions,key=lambda r:r[1])
        line(f"De eerste betaalde inkomende registratie na de eerste Europese wedstrijd was {transaction[3]} op dag {transaction[1]} ({transaction[7]}, vastgelegd bedrag {money(euros(transaction[6]))}). Het tijdstip alleen bewijst geen financieringsverband.")
    else:
        line("Na de eerste Europese wedstrijd staat dat seizoen geen betaalde inkomende registratie meer in de transferhistorie.")
    line()
    line(f"{names[i]} droeg {num(case['punten'],2)} van de {num(land['punten'])} landpunten vóór deling bij. Met {land['deelnemers']} deelnemers werd dat voor {c} een jaarbijdrage van {num(land['bijdrage'],3)}. De vijfjaarsrang ging van {land['rang_voor_toevoeging']} naar {land['rang_na_toevoeging']}. Een mechanische gevoeligheidscontrole laat deelnemers, startbonus en alle andere resultaten staan en trekt alleen de wedstrijd- en rondepunten van deze club af. De rang wordt dan {case['rang_zonder_wedstrijdpunten']}. Het verschil in het normale aantal Champions League-plaatsen voor S{y+2} is {case['verschil_CL_norm']}. Dit is een berekening op dezelfde tabel, zonder alternatieve wedstrijden of herverdeling van resultaten.")
    line()
    if y<n:
        r=next(x for x in books if x['club_id']==i and x['seizoen']==y+1)
        next_year=next(x for x in coefficients if x['land']==c and x['seizoen']==y+1)
        line(f"Het jaar erna speelde {names[i]} op niveau {r['gespeeld']} en eindigde op positie {r['plaats'] or 'zonder rang'}. De Europese opbrengst in S{y+1} was {money(r['Europa_eur'])}. De basis bij de volgende twee openingen ging van {num(r['beste_vijf_opening'])} naar {num(r['beste_vijf_volgende'])}. In de toewijzing voor S{y+2} kwamen {next_year['CL']} in de Champions League, {next_year['EL']} in de Europa League en {next_year['Conference']} in de Conference League.")
        line()
        if y+2<=n:
            subsequent=[r for r in campaigns if r['seizoen']==y+2 and r['land']==c]
            line('In dat seizoen verdienden de feitelijke deelnemers samen '+money(sum(r['Europa_eur'] for r in subsequent))+'. De verdeling per club was '+', '.join(r['club']+' '+money(r['Europa_eur']) for r in subsequent)+'.')
            line()
    else:
        line('De gespeelde vervolgcampagne valt buiten de nu afgesloten seizoenen.')
        line()
line('De bronbestanden per seizoen zijn de openingsmeting, dag 27, wedstrijdopstellingen, kasboeken en het jaarboek direct na de wisseling. De CSV-bestanden met voorvoegsel competities43- geven de volledige tabellen voor divisies, overgangen, spelersstromen, Europese duels, campagnes en landen. Bedragen zijn in euro’s. Een lege numerieke waarde betekent dat de waarneming ontbreekt.')
(out/'competities43.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(f'Competities S1–S{n}, {len(groups)} niveaus, {len(books)} clubseizoenen, {len(europe)//2} Europese wedstrijden.')
