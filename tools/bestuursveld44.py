"""Verbind de personeelskeuzes en de uitslagen uit afgesloten seizoenen.
python3 tools/bestuursveld44.py dist/sim-23901-20 ../Onderzoek-2.44/data
Na loopbanen44, spelers44, markt43 en duels44. Geen simulatie of nieuwe AI-keuze.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, median
import csv
import gzip
import json
import math
import subprocess
import sys


# These files are made by our own test worker. Read only saved contracts,
# trainer changes and board parameters. No calls to the game or its RNG.
STAFF = """
const {readFileSync}=require('node:fs'),{deserialize}=require('node:v8');
const {gunzipSync}=require('node:zlib'),assert=require('node:assert/strict');
const [dir,year,build]=process.argv.slice(1);
const y=Number(year);
const open=deserialize(gunzipSync(readFileSync(dir+'/before-'+y+'-0.v8.gz')));
const after=deserialize(readFileSync(dir+'/after-'+y+'.v8'));
for(const [n,doc] of [[y,open],[y+1,after]]){
 const w=doc.w;
 assert.equal(doc.build,build);
 assert.equal(w.year,n);assert.equal(w.day,0);assert.equal(w.seed,23901);
 assert(w.perHalf===20&&w.unemployed20&&!w.owner21?.active&&!w.coach&&w.exact);
}
const teams={};
const w=open.w,h=after.w.hall32;
const start=Date.UTC(2025+y,w.aug16?7:6,5)/86400000;
for(const t of Object.values(w.teams)){
 const b=t.board20;
 teams[t.id]={risk:b.risk,youth:b.youth,patience:b.patience,chair:b.name,
    coach:t.boss20?.name,interim:!!t.boss20?.caretaker21,
    successor:after.w.teams[t.id]?.boss20?.name,departures:[]};
}
for(const s of h.spells){
 if(!teams[s.c]||!s.end||s.end<start||s.end>start+172)continue;
 teams[s.c].departures.push({coach:s.id,name:h.names[s.id],reason:s.why,day:s.end-start,since:s.start-start});
}
console.log(JSON.stringify(teams));
"""


def load(path):
    with (gzip.open if path.suffix=='.gz' else open)(path,'rt',encoding='utf-8') as stream:
        return json.load(stream)


def read(folder,name):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        yield from csv.DictReader(f,delimiter=';')


def write(folder,name,rows):
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';')
        w.writerow(rows[0] if rows else ['opmerking'])
        for r in rows:
            assert r.keys()==rows[0].keys()
            w.writerow([str(round(x,5)).replace('.',',') if isinstance(x,float) else x for x in r.values()])


def parse(s):
    return float(s.replace(',','.')) if s else None


def avg(xs):
    a=[x for x in xs if x is not None]
    return mean(a) if a else None


def pct(n,d):
    return 100*n/d if d else None


def eur(x):
    return math.floor((x or 0)*1000+.5)


def owners(snap):
    result={}
    for c,t in snap['clubs'].items():
        for p in t['roster']:
            result[p['id']]=(p.get('owner') or c,p['rating'])
    for p in snap['external42']:
        if not p.get('young42'):
            result[p['id']]=(p.get('owner') or p.get('club'),p['rating'])
    return result


def lineups(officials,games):
    """Count only registered matchday observations at the relevant employer."""
    rows=defaultdict(list)
    people=defaultdict(Counter)
    assert not officials['missing']
    for game in sorted(officials['games'],key=lambda x:x['day']):
        if game['type']=='friendly':
            continue
        f=games[game['id']]
        assert not game['quick'] and not f.get('forfeit') and game['score']==f['sc']
        for side,t in enumerate(game['teams']):
            opponent=game['teams'][1-side]
            c=t['club']
            assert c==[f['h'],f['a']][side]
            guys=t['entries']
            starters=[p for p in guys if p['start']]
            assert len(starters)==5
            minutes=sum(p['minutes'] for p in guys)
            young=sum(p['minutes'] for p in guys if p['age']<21)
            youth=sum(p['start'] for p in guys if p['age']<21)
            old=sum(p['minutes'] for p in guys if p['age']>=30)
            loan=sum(p['minutes'] for p in guys if p['owner']!=c)
            score=f['sc'][side]-f['sc'][1-side]
            domestic=f['type']=='league' and not f.get('withdrawn')
            rows[c].append(dict(day=f['day'],duel=f['id'],coach=t.get('coach'),name=t.get('coachName'),
                boss=t['manager'],starts={p['id'] for p in starters},strength=t['effective'],
                opposing=opponent['effective'],fit=t['fit'],count=len(guys),
                highest=avg(sorted([p['effective'] for p in guys],reverse=True)[:5]),
                days=f['type'],domestic=domestic,minutes=minutes,young=young,youth=youth,loan=loan,old=old,
                goal=score,points=3 if score>0 else 0 if score<0 else 1,
                xg=(f['xg'][side][1]-f['xg'][1-side][1])/1000))
            post=f['day']>=27
            for p in guys:
                a=people[c,p['id']]
                a.update(eligible=1,minutes=p['minutes'],starts=p['start'],off=int(not p['start'] and p['minutes']>0),
                         rest=p['rested'],late=int(post),late_min=p['minutes']*post,late_starts=p['start']*post)
            for p in t['unavailable']:
                people[c,p['id']].update(missing=1,injury=p['injured'],ban=p['suspended'],duty=p['duty'])
    return rows,people


def switches(y,i,club,games,staff,cash):
    actual=[]
    for move in staff['departures']:
        day=move['day']
        # A recorded departure on the season boundary has no further
        # league games in this year. Leave the post-observation empty.
        before=[g for g in games if g['domestic'] and g['coach']==move['coach'] and
                move['since']<=g['day']<=day][-3:]
        after=[g for g in games if g['domestic'] and g['day']>=day and g['coach']!=move['coach']][:3]
        a=dict(S=y,club=club,id=i,dag=day,vertrek=move['name'],trainer_id=move['coach'],reden=move['reason'],
               eerste_opvolger=after[0]['name'] if after else None,
               opvolgers=' / '.join(dict.fromkeys(g['name'] or g['coach'] for g in after)),
               betaald_trainersloon_jaar=eur(cash.get('coachPaid11')))
        for label,group in [('voor',before),('na',after)]:
            sm=lambda k:sum(g[k] for g in group) if group else None
            a.update({label+'_'+k:v for k,v in dict(duels=len(group),dagen=' / '.join(str(g['day']) for g in group),
                punten=sm('points'),saldo=sm('goal'),xG_saldo=sm('xg'),U21_pct=pct(sm('young'),sm('minutes')),
                eigen_effectief=avg(g['strength'] for g in group),tegen_effectief=avg(g['opposing'] for g in group),
                verschillende_starters=len(set().union(*(g['starts'] for g in group))) if group else None).items()})
        actual.append(a)
    return actual


def analyse(root,folder):
    archive={(int(r['S']),r['id']):r for r in read(folder,'register44')}
    n=max(y for y,c in archive)
    assert 1<=n<=10 and len(archive)==272*n
    finance={(int(r['S']),r['id']):r for r in read(folder,'financien')}
    sales={(int(r['seizoen']),r['club_id']):r for r in read(folder,'recettes44')}
    assert archive.keys()==finance.keys()==sales.keys()
    pupils={r['speler']:r for r in read(folder,'spelers44-opleiding')}
    first=defaultdict(list)
    for p,x in pupils.items():
        if x['contractjaar'] and x['eerste club']:
            first[int(x['contractjaar']),x['eerste club']].append(p)
    transfers=defaultdict(list)
    for r in read(folder,'markt43-transacties'):
        transfers[int(r['seizoen']),r['naar'],r['speler']].append(r)
    build=load(root/'season-1-opening.json.gz')['build']
    def snapshot(y,kind):
        r=load(root/f'season-{y}-{kind}.json.gz')
        assert (r['year'],r['seed'],r['build'])==(y,23901,build)
        return r
    clubs=[]
    player_years=[]
    staff_changes=[]
    minutes_later={}
    for y in range(1,n+1):
        before=snapshot(y,'opening')
        start=before['clubs']
        owner=owners(before)
        window=snapshot(y,'deadline')
        end=snapshot(y,'last-match')['clubs']
        after=snapshot(y+1,'opening')
        assert window['day']==27 and after['day']==0 and before['day']==0
        nxt=owners(after)
        cash=snapshot(y,'cash')['clubs']
        info=json.loads(subprocess.check_output(['node','-e',STAFF,str(root),str(y),build]))
        duels=load(root/f'duels-{y}.json.gz')
        assert duels['year']==y and duels['build']==build
        closed=snapshot(y,'players')
        players={p['id']:p for p in closed['rows']+closed['external42']}
        games,minutes=lineups(snapshot(y,'lineups'),{f['id']:f for f in duels['results']})
        assert set(info)==set(start)==set(after['clubs'])==set(end)==set(cash)==set(window['clubs'])
        for (c,p),a in minutes.items():
            minutes_later[y,c,p]=a['minutes']
        for i,t in start.items():
            r=archive[y,i]
            b=finance[y,i]
            revenue=sales[y,i]
            club=t['name']
            g=games[i]
            w=window['clubs'][i]
            staff=info[i]
            assert club==r['club']==b['club']==revenue['club']
            assert len(g)==int(r['duels'])
            ledger=cash[i]['ledger'] or {}
            assert eur(ledger.get('payroll'))==int(r['loon'])
            changes=switches(y,i,club,g,staff,ledger)
            staff_changes.extend(changes)
            sums=lambda k:sum(x[k] for x in g)
            total=sums('minutes')
            league=[x for x in g if x['domestic']]
            basic=sum(x['minutes'] for x in g if x['days'] in ('league','wait'))
            assert math.isclose(basic,parse(revenue['minuten']),abs_tol=.00001)
            owned=[p for p in w['roster'] if not p.get('owner')]
            active={p['id'] for p in end[i]['roster'] if not p.get('owner')}
            weekly=median([p['weekly'] for p in owned]) if owned else None
            all_pay=sum(p['weekly'] for p in owned)
            sample=[]
            for p in w['roster']:
                pid=p['id']
                a=minutes[i,pid]
                fee=[x for x in transfers[y,i,pid] if int(x['dag'])<=26]
                tx=fee[-1] if fee else None
                own=not p.get('owner')
                original=owner.get(pid,(None,None))
                nextclub,level=nxt.get(pid,(None,None))
                home=p.get('academy')==i
                full=own and pid in active
                # A strong test for spare capacity. Ignore absence, a
                # short schedule, temporary cover and a summer departure.
                usable=full and a['late']>=5
                cost=usable and p['weekly']>=weekly
                bench=cost and not a['minutes']
                little=cost and 0<a['minutes']<90
                if tx:
                    route=tx['route']
                elif pid in first[y,i]:
                    route='eigen opleiding' if home else 'opleiding elders'
                elif original[0]==i:
                    route='al eigendom'
                else:
                    route='geen vroege transactie gekoppeld'
                timing=players.get(pid,{})
                training=timing.get('work')
                row=dict(S=y,club=club,id=i,naam=p['name'],speler=pid,route=route,dag=tx and tx['dag'],
                    som_eur=tx and tx['som'],rol=tx and tx['rol'],jaren=p['contract'],leeftijd=p['age'],
                    na_zomer=p['rating'],loon_per_week_eur=eur(p['weekly']),eigendom=own,eigen_opleiding=home,
                    eerste_contract=pid in first[y,i],training_jaar=training[2] if training else None,
                    clubminuten_wereld=timing.get('actualClubMinutes'),interland=timing.get('intl'),
                    beschikbaar=a['eligible'],afwezig=a['missing'],letsel=a['injury'],schorsing=a['ban'],oproep=a['duty'],
                    basis=a['starts'],ingevallen=a['off'],rustsignaal=a['rest'],minuten=a['minutes'],
                    na_d26_beschikbaar=a['late'],na_d26_minuten=a['late_min'],bij_slot_in_bezit=full,
                    vijf_kansen=usable,hoog_loon=cost,nul_minuten_duur=bench,weinig_minuten_duur=little,
                    volgende_eigenaar=nextclub,zelfde_eigenaar=nextclub==i,niveau_volgende_opening=level,
                    ontwikkeling=level-p['rating'] if level is not None else None)
                sample.append(row)
                player_years.append(row)
            summer=[q for q in sample if q['route'] in ('koop','huur','vrij','voorcontract')]
            youth=[q for q in sample if q['leeftijd']<21]
            costly=[q for q in sample if q['nul_minuten_duur']]
            no_use=sum(q['loon_per_week_eur'] for q in costly)
            talents=[p for p in first[y,i] if pupils[p]['opleider']==i]
            home_starts=sum(minutes[i,p]['starts'] for p in talents)
            home_minutes=sum(minutes[i,p]['minutes'] for p in talents)
            young_owned=[q for q in youth if q['bij_slot_in_bezit'] and q['zelfde_eigenaar']]
            df=after['clubs'][i]
            rivals=sum(len(x['starts']-v['starts']) for v,x in zip(g,g[1:]))
            assert bool(g)==(total>0)
            assert all(minutes[i,q['id']]['minutes']<=total+.00001 for q in w['roster'])
            assert no_use<=eur(all_pay)+len(owned)
            assert all(0<=x['strength']<=x['highest']+.00001 for x in g)
            assert sum(a['starts'] for (c,p),a in minutes.items() if c==i)==len(g)*5
            club_year=dict(S=y,club=club,id=i,land=t['country'],niveau=r['gespeeld'],plaats=r['plaats'],
                volgend=r['volgend'],wisseling=r['wisseling'],vacature=r['vacature'],duels=len(g),
                competitiepunten=r['punten'],xG_per_duel=avg(z['xg'] for z in league),eigen_vijf=parse(r['eigen5']),
                groei_vijf=parse(r['verschil']),volgende_vijf=parse(r['volgende5']),risico_bestuur=staff['risk'],
                jeugd_bestuur=staff['youth'],trainer=staff.get('coach'),interim=staff['interim'],
                nieuwe_trainer=staff.get('successor') if t.get('coach')!=df.get('coach') else None,
                trainerwissels=sum(x['coach']!=v['coach'] for v,x in zip(g,g[1:])),
                ontslagen=sum(x['reden']=='Ontslag' for x in changes),trainersloon_eur=eur(ledger.get('coachPaid11')),
                aftrap=avg(x['strength'] for x in g),afwijking_top5=avg(x['highest']-x['strength'] for x in g),
                tegenstander=avg(x['opposing'] for x in g),
                wijzigingen=rivals/(len(g)-1) if len(g)>=2 else None,
                zonder_reserve=sum(x['count']==5 for x in g),minuten=total,
                U21_minuten=sums('young'),U21_pct=pct(sums('young'),total),U21_basis=sums('youth'),
                senioren30_pct=pct(sums('old'),total),huur_pct=pct(sums('loan'),total),
                eigen_jeugdcontracten=len(talents),daarvan_gebruikt=sum(minutes[i,p]['minutes']>0 for p in talents),
                basis_eerste_jaar=home_starts,minuten_eerste_jaar=home_minutes,
                U21_behouden=len(young_owned),U21_ontwikkeling=avg(x['ontwikkeling'] for x in young_owned),
                nieuw_voor_d27=len(summer),nieuw_minuten=sum(x['minuten'] for x in summer),
                spelers_d27=len(sample),dure_bank=len(costly),dure_bank_week_eur=no_use,
                dure_bank_pct=pct(no_use,eur(all_pay)),duur_onder_90=sum(q['weinig_minuten_duur'] for q in sample),
                loonplan_eur=eur(w['annualWages']),loonruimte_eur=eur(w['annualCapacity']),
                loondruk_pct=pct(w['annualWages'],w['annualCapacity']) if w['annualCapacity']>0 else None,
                kas_start_eur=int(r['kas']),loon_betaald_eur=int(r['loon']),inkoop_eur=int(r['inkoop']),
                verkoop_eur=int(r['verkoop']),kas_slot_eur=int(r['eindkas']),kas_volgend_eur=int(r['na']),
                steun_eur=int(b['steun']),voorschot_eur=int(b['voorschot']),terrein_eur=int(b['noodverkoop']),alarmdag=r['alarm'],
                achterstand_dag=r['achterstand'],licentie=r['oordeel'],uitspraakdag=r['uitspraak'])
            clubs.append(club_year)
        print('Personeel gecontroleerd t/m S'+str(y),len(clubs),'clubjaren',len(staff_changes),'trainersvertrekken',flush=True)
    for p in player_years:
        y=p['S']
        p['minuten_volgend_bij_club']=minutes_later.get((y+1,p['id'],p['speler']),0) if y<n else None
    return clubs,player_years,staff_changes


def num(x,prec=1):
    if x=='' or x is None:
        return '—'
    if isinstance(x,str):
        return x
    return f'{x:,.{prec}f}'.translate(str.maketrans(',.','.,'))


def currency(x):
    return '—' if x is None else ('−€ ' if x<0 else '€ ')+num(abs(x),0)


def code(r):
    return r['club']+' S'+str(r['S'])


def ratio(rows,k,d='minuten'):
    return pct(sum(r[k] for r in rows),sum(r[d] for r in rows))


def characterise(clubs,players,staff):
    lines=[]
    def line(s):
        lines.extend([s,''])
    def table(labels,rows):
        labels=labels.split('|')
        def draw(items):
            assert len(items)==len(labels),(labels,items)
            return '| '+' | '.join(str(v) if v is not None and v!='' else '—' for v in items)+' |'
        lines.extend([draw(labels),draw(['---']*len(labels))])
        lines.extend(draw(r) for r in rows)
        lines.append('')
    n=max(r['S'] for r in clubs)
    times=defaultdict(list)
    rosters=defaultdict(list)
    for r in clubs:
        times[r['id']].append(r)
    for p in players:
        rosters[p['S'],p['id']].append(p)
    by_year={(x['S'],x['id']):x for x in clubs}
    active=[r for r in clubs if r['duels']]
    ranked=[r for r in active if r['plaats'] and r['niveau']!='Wachtkamer']
    high=[x for x in players if x['hoog_loon']]
    unused=[x for x in high if x['nul_minuten_duur']]
    fringe=[x for x in high if x['weinig_minuten_duur']]
    loans=[x for x in players if not x['eigendom']]
    def totals(rows,k):
        return sum(r[k] for r in rows)
    def typical(rows,k):
        a=[r[k] for r in rows if r[k] is not None]
        return median(a) if a else None
    def payroll(r):
        return r['loondruk_pct'] is not None and r['loondruk_pct']>100
    line('## Wat doet het bestuur met zijn spelers en trainer?')
    line(f"De {len(times)} clubs leverden {num(len(clubs),0)} jaarrekeningen op. In {num(len(active),0)} clubjaren "
         "was er een echte aftrap. Hieronder volgen de keuzes van die clubs, ook als het oordeel aan het einde "
         "van het jaar tegenviel. De minuten komen uitsluitend uit officiële clubwedstrijden. Een uitval die de "
         "stand later wijzigde, wist de gespeelde minuten niet uit het onderzoek.")
    def outcome(title,a):
        return [title,len(a),num(ratio(a,'U21_minuten')),num(avg(x['wijzigingen'] for x in a),2),
            num(typical(a,'loondruk_pct')),sum(x['wisseling']=='promotie' for x in a),
            sum(x['wisseling']=='degradatie' for x in a),sum(x['kas_slot_eur']<0 for x in a),
            sum(bool(x['achterstand_dag']) for x in a)]
    panel=[]
    for y in range(1,n+1):
        panel.append(outcome('S'+str(y),[r for r in active if r['S']==y]))
    if n==10:
        panel.extend([outcome('S1–5',[r for r in active if r['S']<=5]),outcome('S6–10',[r for r in active if r['S']>=6])])
    panel.append(outcome('Samen',active))
    head='Clubjaren|Aantal|U21 %|Wisselingen|Loon %|Omhoog|Omlaag|Kas onder nul|Loon te laat'
    table(head,panel)
    line("U21 is het aandeel van alle gespeelde minuten voor spelers jonger dan 21 bij de aftrap. "
         "Wisselingen zijn andere starters dan in de vorige opstelling, gemiddeld per clubjaar met minstens "
         "twee duels. Omhoog en omlaag volgen de werkelijk toegewezen klasse bij de volgende opening, "
         "met eventuele licentiebesluiten en vacatures. De kas is het boekslot. De loonachterstand omvat spelers en trainer.")
    line("Loon % is de mediaan van de geraamde jaarlast gedeeld door de geraamde loonruimte op de ochtend van "
         f"dag 27. In {sum(r['loondruk_pct'] is None for r in active)} gevallen was de geraamde ruimte nul of negatief "
         "en blijft die verhouding leeg. Een club kan boven de raming gaan en reserves aanspreken. "
         "De werkelijke loonbetaling staat apart in de jaarregel.")
    line('### Stijgen, zakken en aan de top blijven')
    levels=['D1','D2','D3','D4','Wachtkamer']
    def points(rows):
        if rows[0]['niveau'] in levels and rows[-1]['volgend'] in levels:
            return levels.index(rows[0]['niveau'])-levels.index(rows[-1]['volgend'])
        return 0
    def titles(rows):
        return sum(r['niveau']=='D1' and r['plaats']=='1' for r in rows)
    stories=[]
    for tag,score in [('Grootste stijging',points),('Grootste daling',lambda rows:-points(rows)),('Meeste landstitels',titles)]:
        path=max(times.values(),key=score)
        if score(path)>0:
            stories.append((tag,path))
    line("De voorbeelden volgen steeds dezelfde club. De selectie gebruikt het grootste verschil in niveau tussen "
         "de eerste gespeelde klasse van S1 en de laatste opening, en daarnaast het aantal D1-titels. "
         "Bij een gelijke waarde geldt de oorspronkelijke volgorde van het register.")
    for title,path in stories:
        name=path[0]['club']
        line(f"**{title} · {name}**")
        if title!='Meeste landstitels':
            line(f"{name} begon in {path[0]['niveau']} en opent S{n+1} in {path[-1]['volgend']}. "
                 f"Het aantal jeugdcontracten bij de eigen opleider was {totals(path,'eigen_jeugdcontracten')}. "
                 f"Daarvan kregen er {totals(path,'daarvan_gebruikt')} hetzelfde seizoen minuten bij {name}.")
        else:
            title_years=[x for x in path if x['niveau']=='D1' and x['plaats']=='1']
            line(f"{name} werd kampioen in "+', '.join('S'+str(x['S']) for x in title_years)+
                 f". In die titeljaren namen spelers onder 21 samen {num(ratio(title_years,'U21_minuten'))}% "
                 f"van de clubminuten voor hun rekening. In {sum(payroll(x) for x in title_years)} titeljaren "
                 "lag het geraamde jaarloon op dag 27 boven de positieve loonruimte.")
        table('S|Klasse|Plek|Daarna|U21 %|Huur %|Nieuwe spelers|Loon %|Kas slot|Trainer bij opening',
            [[x['S'],x['niveau'],x['plaats'],x['volgend'],num(x['U21_pct']),num(x['huur_pct']),
              x['nieuw_voor_d27'],num(x['loondruk_pct']),currency(x['kas_slot_eur']),x['trainer']] for x in path])
        changes=[r for r in path if r['wisseling'] in ('promotie','degradatie')]
        if title=='Meeste landstitels':
            chosen=[r for r in path if r['niveau']=='D1' and r['plaats']=='1']
        else:
            chosen=[r for r in changes if r['wisseling']==('promotie' if title=='Grootste stijging' else 'degradatie')]
        facts=[]
        for r in chosen[:3]:
            team=rosters[r['S'],r['id']]
            entrants=[p for p in team if p['route'] in ('vrij','koop','voorcontract','huur') or p['eerste_contract']]
            if entrants:
                p=max(entrants,key=lambda x:x['na_d26_minuten'])
                facts.append(f"In S{r['S']} speelde {p['naam']} ({p['route']}) na de zomersluiting "
                             f"{num(p['na_d26_minuten'])} minuten tegen een weekloon van {currency(p['loon_per_week_eur'])}.")
        facts.append(f"Er waren {len(changes)} niveauwisselingen, {titles(path)} landstitels, "
                     f"{sum(bool(x['vacature']) for x in path)} plaatsingen via een vacature en "
                     f"{sum(bool(x['uitspraakdag']) for x in path)} faillissementsuitspraken.")
        line(' '.join(facts))
    line("Nieuwe spelers zijn spelers op dag 27 met een gekoppelde koop, huur, vrije overstap of aansluiting "
         "via voorcontract tot die datum. Een eigen jeugdcontract staat apart. Het getoonde weekloon bij "
         "huur is het volledige spelersloon. De huurder kan daarvan een deel betalen.")
    line('### Bestuursvoorkeur en de ruimte voor risico')
    strata=[]
    for field,name in [('risico_bestuur','Risico'),('jeugd_bestuur','Jeugd')]:
        cutoff=typical(active,field)
        strata.extend([outcome(name+' onder '+num(cutoff,3),[x for x in active if x[field]<cutoff]),
                       outcome(name+' vanaf '+num(cutoff,3),[x for x in active if x[field]>=cutoff])])
    strata.extend([outcome('Binnen loonruimte',[x for x in active if x['loondruk_pct'] is not None and not payroll(x)]),
                   outcome('Boven loonruimte',[x for x in active if payroll(x)])])
    table(head,strata)
    line("De eerste twee indelingen splitsen de vastgelegde bestuursvoorkeur bij de opening rond de mediaan. "
         "De laatste indeling kijkt naar de uitkomst van de personeelsplanning op dag 27. Dezelfde club kan "
         "in verschillende jaren in andere groepen vallen. De voorkeur is slechts één invoer. De bedragen "
         "hangen ook af van lopende contracten, de beschikbare spelers, verwachtingen en de trainer.")
    # Match the comparison on pre-season resources. Select opposite finishes
    # only as case studies. Population counts above include every outcome.
    relevant=[x for x in ranked if payroll(x) and x['nieuw_voor_d27'] and x['eigen_vijf'] is not None]
    pairs=[]
    for a in relevant:
        if int(a['plaats'])>2:
            continue
        for b in relevant:
            if a['S']!=b['S'] or a['niveau']!=b['niveau'] or int(b['plaats'])<7:
                continue
            pairs.append((a,b))
    if pairs:
        a,b=min(pairs,key=lambda ab:(abs(ab[0]['eigen_vijf']-ab[1]['eigen_vijf']),
            abs(ab[0]['loondruk_pct']-ab[1]['loondruk_pct']),abs(ab[0]['kas_start_eur']-ab[1]['kas_start_eur'])))
        line("Beide clubs hieronder speelden in hetzelfde jaar op hetzelfde niveau. Beide hadden een nieuwkomer "
             "en een jaarlast boven de raming. Uit de combinaties met een eerste of tweede tegenover een zevende "
             "of achtste plaats komen deze twee qua openingssterkte het dichtst bij elkaar. Daarna gaven de "
             "afstand in loondruk en het verschil in openingskas de doorslag.")
        table('Club|Niveau|Eigen vijf|Loon %|Min. nieuw|Kas start|Betaald loon|Kas slot|Plaats|Daarna',
             [[code(x),x['niveau'],num(x['eigen_vijf']),num(x['loondruk_pct']),num(x['nieuw_minuten'],0),
              currency(x['kas_start_eur']),currency(x['loon_betaald_eur']),currency(x['kas_slot_eur']),
              x['plaats'],x['volgend']] for x in (a,b)])
    else:
        line("Er was geen paar met vroege versterking en een jaarlast boven de loonruimte in dezelfde jaargang "
             "en klasse waarbij één club in de eerste twee en één op plaats zeven of acht eindigde.")
    red=[r for r in active if r['kas_start_eur']<0]
    recovered=[r for r in red if r['kas_slot_eur']>=0 and not r['uitspraakdag']]
    loss=[r for r in red if r['kas_slot_eur']<0 and not r['uitspraakdag']]
    fail=[r for r in red if r['uitspraakdag']]
    assert len(red)==len(recovered)+len(loss)+len(fail)
    if red:
        line('### Een seizoen beginnen met roodstand')
        line(f"Van {len(red)} actieve clubjaren met een negatieve openingskas eindigden er {len(recovered)} "
             f"zonder faillissement met een niet-negatieve kas en {len(loss)} nog in het rood. "
             f"In {len(fail)} gevallen was er een faillissementsuitspraak. Het saldo na een doorstart is apart "
             "gehouden. Een sluitende kas alleen bewijst geen duurzaam herstel.")
        selected=[]
        if recovered and loss:
            nearest=min(((a,b) for a in recovered for b in loss),key=lambda ab:(
                 ab[0]['S']!=ab[1]['S'],ab[0]['niveau']!=ab[1]['niveau'],
                 abs(ab[0]['kas_start_eur']-ab[1]['kas_start_eur']),ab[0]['land']!=ab[1]['land']))
            selected.extend(nearest)
            line("Eerst komt een voorbeeld aan elke kant van de kasgrens. De selectie zoekt hetzelfde jaar, "
                 "dan hetzelfde niveau, daarna de kleinste afstand tussen de openingssaldi en ten slotte hetzelfde land.")
        for group in (recovered,loss,fail):
            if group:
                deep=min(group,key=lambda x:x['kas_start_eur'])
                if deep not in selected:
                    selected.append(deep)
        line("Per aanwezige uitkomst staat ook de diepste roodstand bij opening in de tabel. Een voorschot is de verkoop van "
             "een deel van de volgende mediarechten. Boekingen van koop en verkoop zijn kasstromen. Afgesproken toekomstige "
             "termijnen kunnen daarvan afwijken.")
        table('Club|Niveau|Kas start|Spelers dag 27|U21 %|Zonder reserve¹|Betaald loon|Koop|Verkoop|Reddingsgeld|Voorschot|Noodverkoop terrein|Kas slot|Licentie',
             [[code(x),x['niveau'],currency(x['kas_start_eur']),x['spelers_d27'],num(x['U21_pct']),x['zonder_reserve'],
               currency(x['loon_betaald_eur']),currency(x['inkoop_eur']),currency(x['verkoop_eur']),currency(x['steun_eur']),currency(x['voorschot_eur']),
               currency(x['terrein_eur']),currency(x['kas_slot_eur']),x['licentie']] for x in selected])
        line("¹ Aantal gespeelde duels met precies vijf beschikbare spelers. Een korte bank kan ook samenhangen "
             "met blessures, oproepen en schorsingen.")
    line('### Wanneer komt een dure reserve toch van pas?')
    line(f"Van {num(len(players),0)} spelersregistraties op dag 27 betroffen er {num(len(loans),0)} huur. "
         "Voor de loonvergelijking tellen spelers mee die zowel op dag 27 als bij de laatste wedstrijd in eigen "
         "dienst waren en na de zomersluiting minstens vijfmaal speelgerechtigd bij een gespeelde wedstrijd zaten. "
         "Duur betekent hier minstens het mediane weekloon van de eigen spelers op dag 27. "
         f"Van de {num(len(high),0)} registraties in die groep hadden er {num(len(unused),0)} het hele jaar nul "
         f"clubminuten bij deze club. Nog eens {num(len(fringe),0)} hadden meer dan nul maar minder dan 90 minuten. "
         "Alleen blessures of een club zonder programma kunnen deze vijf gemeten gelegenheden dus niet verklaren.")
    tracked=[x for x in unused if x['minuten_volgend_bij_club'] is not None]
    later=[x for x in tracked if x['minuten_volgend_bij_club']>0]
    line(f"Voor {len(tracked)} van de ongebruikte spelers ligt ook het volgende volledige seizoen vast. "
         f"{sum(x['zelfde_eigenaar'] for x in tracked)} bleven bij de volgende opening eigendom van de club. "
         f"{len(later)} kregen het volgende jaar bij deze club speeltijd. Iemand kan tussentijds vertrekken "
         "en terugkeren. Een weekloon geeft de contractprijs op dag 27. Het is geen berekening van vermijdbare "
         "kosten. Voor een reserve kan een uitval achteraf uitblijven.")
    picks=[]
    for group in [later,[p for p in tracked if not p['minuten_volgend_bij_club']],unused,fringe]:
        pool=[p for p in group if p not in picks]
        if pool:
            picks.append(max(pool,key=lambda p:p['loon_per_week_eur']))
    if picks:
        table('Club|Speler|Route|Weekloon|Beschikbaar na dag 26|Afwezig¹|Rustsignaal|Minuten|Volgend jaar|Boekslot',
              [[code(x),x['naam'],x['route'],currency(x['loon_per_week_eur']),x['na_d26_beschikbaar'],
               x['afwezig'],x['rustsignaal'],num(x['minuten']),num(x['minuten_volgend_bij_club']),
               currency(by_year[x['S'],x['id']]['kas_slot_eur'])] for x in picks])
        line("¹ Aantal gespeelde duels met een geregistreerde afwezigheid. Het rustsignaal geeft aan dat belasting "
             "of rotatie de basiskeuze kon beïnvloeden. Ook een later ingevallen speler kan dat signaal hebben. "
             "De selectie toont, waar mogelijk, de hoogste lonen met en zonder later gebruik, gevolgd door een "
             "andere ongebruikte speler en een kort gebruikte speler.")
    line('### Waar krijgen jongeren speelminuten?')
    own=totals(clubs,'eigen_jeugdcontracten')
    line(f"Er zijn {num(own,0)} eerste profcontracten bij de eigen opleider gevonden. "
         f"Daarvan leverden er {num(totals(clubs,'daarvan_gebruikt'),0)} al in het contractjaar positieve "
         f"minuten bij de opleider op. Het gaat om {num(totals(clubs,'minuten_eerste_jaar'),0)} minuten en "
         f"{num(totals(clubs,'basis_eerste_jaar'),0)} basisplaatsen. Ook late contracten tellen mee. "
         "Een handtekening kort voor de jaarovergang biedt weinig gelegenheid voor een eerste wedstrijd.")
    young=[x for x in players if x['leeftijd']<21 and x['vijf_kansen']]
    def advancement(a):
        return [len(a),sum(p['eerste_contract'] for p in a),num(avg(p['training_jaar'] for p in a)),
                sum(p['zelfde_eigenaar'] for p in a),sum(p['ontwikkeling'] is not None for p in a),
                num(avg(p['ontwikkeling'] for p in a),2),sum((p['ontwikkeling'] or 0)>0 for p in a),
                sum((p['ontwikkeling'] or 0)<0 for p in a)]
    bins=[('0',lambda x:x==0),('Meer dan 0 tot 90',lambda x:0<x<90),('90 tot 450',lambda x:90<=x<450),
          ('450 tot 900',lambda x:450<=x<900),('900 en meer',lambda x:x>=900)]
    table('Minuten|U21|Eerste contract|Oefendagen|Zelfde eigenaar|Meetbaar|Groei|Omhoog|Omlaag',
          [[title,*advancement([x for x in young if valid(x['minuten'])])] for title,valid in bins])
    line("Deze tabel hanteert dezelfde beschikbaarheidseis als de bankvergelijking en omvat ook de lagere lonen. "
         "Oefendagen zijn gemiddelde gewogen trainingsdagen over het hele seizoen, ook bij een eerdere werkgever. "
         "De ratingverandering loopt van dag 27 tot de volgende opening voor spelers met een gevonden profcontract "
         "bij een van de clubs of een buitenlandse werkgever. De leeftijd geldt op dag 27. Wie stopte of vrij werd "
         "ontbreekt in die verandering. Trainingsaanleg, selectie, fitheid en de sterkte van tegenstanders verschillen.")
    comparable=defaultdict(lambda:[[],[]])
    for p in young:
        if p['ontwikkeling'] is None or not p['zelfde_eigenaar'] or p['clubminuten_wereld'] is None:
            continue
        if not math.isclose(p['clubminuten_wereld'],p['minuten'],abs_tol=.00001):
            continue
        t=by_year[p['S'],p['id']]
        if p['minuten']<90 or p['minuten']>=450:
            comparable[p['S'],t['niveau'],p['leeftijd'],p['na_zomer']][int(p['minuten']>=450)].append(p)
    pairs=[]
    for a,b in comparable.values():
        if not (a and b):
            continue
        for first,second in zip(sorted(a,key=lambda x:x['speler']),sorted(b,key=lambda x:x['speler'])):
            pairs.append((first,second))
    if pairs:
        left,right=zip(*pairs)
        line(f"Er zijn {len(pairs)} paren in dezelfde jaargang en klasse met dezelfde leeftijd en rating op dag 27. "
             "Beide spelers bleven bij de volgende opening eigendom van hun club en hadden elders geen officiële "
             "clubminuten. Elke speler telt per jaar hoogstens eenmaal, gekoppeld op volgorde van spelerscode. "
             f"Onder 90 minuten veranderde de rating gemiddeld {num(avg(p['ontwikkeling'] for p in left),2)} punten. "
             f"Bij minstens 450 minuten was dat {num(avg(p['ontwikkeling'] for p in right),2)}. "
             f"De veel gebruikte speler groeide in {sum(b['ontwikkeling']>a['ontwikkeling'] for a,b in pairs)} "
             f"paren harder en in {sum(b['ontwikkeling']<a['ontwikkeling'] for a,b in pairs)} paren minder hard.")
        chosen=[]
        for sign in [1,-1]:
            a,b=max(pairs,key=lambda ab:sign*(ab[1]['ontwikkeling']-ab[0]['ontwikkeling']))
            if not chosen or sign*(b['ontwikkeling']-a['ontwikkeling'])>0:
                chosen.extend([a,b])
        table('Club|Speler|Leeftijd|Rating dag 27|Speelbaar|Basis|Inval|Minuten|Oefendagen|Volgende rating',
          [[code(x),x['naam'],x['leeftijd'],x['na_zomer'],x['beschikbaar'],x['basis'],x['ingevallen'],
            num(x['minuten']),num(x['training_jaar']),x['niveau_volgende_opening']] for x in chosen])
        line("De voorbeelden tonen het grootste groeiverschil ten gunste van de veel gebruikte speler en, waar "
             "aanwezig, een verschil in de andere richting. De spelers zijn achteraf gekoppeld. De trainer kende "
             "de latere ontwikkeling niet bij zijn keuze.")
    else:
        line("Er waren geen paren met dezelfde jaargang, klasse, leeftijd en rating op dag 27, behoud van "
             "eigendom en onder 90 tegenover minstens 450 gespeelde minuten bij de club.")
    line('### Wat veranderde er na een trainersontslag?')
    fired=[r for r in staff if r['reden']=='Ontslag']
    cases=[r for r in fired if r['voor_duels']==3 and r['na_duels']==3]
    change=lambda r:r['na_punten']-r['voor_punten']
    line(f"Het trainersarchief registreerde {len(staff)} beëindigde clubaanstellingen, waarvan {len(fired)} "
         f"met de reden ontslag. Bij {len(cases)} ontslagen waren drie meetellende competitieduels van de "
         "vertrekkende trainer en drie onder diens opvolger of opvolgers in hetzelfde seizoen beschikbaar. "
         "Een overstap, pensioen of tijdelijke assistent die weer plaatsmaakt, telt alleen als ontslag als "
         "het archief die reden expliciet noemt.")
    if cases:
        line(f"Na het ontslag volgden {sum(change(r)>0 for r in cases)} keer meer punten, "
             f"{sum(change(r)==0 for r in cases)} keer evenveel en {sum(change(r)<0 for r in cases)} keer minder. "
             "De tabel toont de sterkste stijging en daling voor zover aanwezig. Het verschil in xG is het "
             "saldo van gecreëerde en weggegeven kansen in die drie wedstrijden.")
        selected=[max(cases,key=change),min(cases,key=change)]
        if selected[0]==selected[1]:
            selected.pop()
        rows=[]
        for r in selected:
            for period in ('voor','na'):
                staff_name=r['vertrek'] if period=='voor' else r['opvolgers']
                rows.append([code(r),r['dag'],period,staff_name,r[period+'_punten'],r[period+'_saldo'],
                    num(r[period+'_xG_saldo'],2),num(r[period+'_eigen_effectief']),num(r[period+'_tegen_effectief']),
                    num(r[period+'_U21_pct']),r[period+'_verschillende_starters']])
        table('Club|Dag|Periode|Trainer|Punten|Saldo|xG saldo|Basis|Tegen|U21 %|Starters',rows)
        line("De kolommen voor de basis en de tegenstander meten de effectieve sterkte bij de aftrap. "
             "De trainer wordt beoordeeld na tegenvallende resultaten. Alleen al daardoor kan later herstel "
             "samenvallen met de ingreep. Het verschil bewijst geen zelfstandig trainereffect.")
    line("De jaarregels staan in clubbeleid-veld44.csv. De controlebestanden beleid-inzet44.csv en "
         "beleid-trainers44.csv geven iedere registratie op dag 27 en ieder geregistreerd trainersvertrek. "
         "De financiële posten staan voor de hele club. Een dure reserve is geen vastgestelde oorzaak van een "
         "tekort. Eén gedeelde spelersmarkt met terugkerende clubs en tegenstanders levert geen onafhankelijke "
         "kansen op succes voor vooraf gekozen beleid.")
    return '\n'.join(lines)


def main(root,folder):
    if not __debug__:
        raise RuntimeError('Voer de controle uit zonder -O.')
    clubs,players,staff=analyse(root,folder)
    report=characterise(clubs,players,staff)
    # Keep one row per club-year. Opening finances and all market amounts
    # are available under the same S and id in register44 and financien.
    keys='''S club id land niveau plaats volgend trainer trainerwissels ontslagen trainersloon_eur
        risico_bestuur jeugd_bestuur duels aftrap tegenstander wijzigingen zonder_reserve U21_pct huur_pct
        eigen_jeugdcontracten daarvan_gebruikt U21_behouden U21_ontwikkeling nieuw_voor_d27 nieuw_minuten
        spelers_d27 dure_bank dure_bank_week_eur duur_onder_90 loon_betaald_eur loondruk_pct
        kas_start_eur kas_slot_eur groei_vijf licentie'''.split()
    write(folder,'clubbeleid-veld44',[{k:r[k] for k in keys} for r in clubs])
    write(folder,'beleid-inzet44',players)
    write(folder,'beleid-trainers44',staff)
    (folder/'beleid-veld44.md').write_text(report,encoding='utf-8')


if __name__=='__main__':
    main(Path(sys.argv[1]),Path(sys.argv[2]))
