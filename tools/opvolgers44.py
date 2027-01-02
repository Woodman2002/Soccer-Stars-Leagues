"""Verbind de jaaropeningen met individuele routes. Aanroepen na spelers44.mjs.

python3 tools/opvolgers44.py dist/sim-23901-20 ../Onderzoek-2.44/data
Geen kalender, spelcode of nieuwe beslissingen. Tussenstand alleen voor een
afzonderlijke scriptcontrole met ten minste één afgesloten seizoen.
"""
import argparse
import csv
import gzip
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

EIGHT = {'NED', 'BEL', 'ENG', 'FRA', 'GER', 'ESP', 'ITA', 'POR'}
HOME, OTHER, OUT, FREE = 'competitieclub', 'extern bij acht bonden', 'extern buiten acht', 'vrij'


def span_name(start,end):
    return f'S{start}' if start==end else f'S{start}–{end}'


def region(club):
    if not club:
        return FREE
    return HOME if not club.startswith('ext') else OTHER if club[3:] in EIGHT else OUT


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def fmt(v):
    if v is None:
        return '—'
    if isinstance(v, float):
        return str(round(v, 2)).replace('.', ',')
    return str(v)


def fraction(k, n):
    return f'{k}/{n} ({100*k/n:.1f}%)'.replace('.', ',') if n else '—'


def csvfile(folder, name, headers, rows):
    keys = headers.split('|')
    with (folder/(name+'.csv')).open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f, delimiter=';')
        writer.writerow(keys)
        for row in rows:
            check(len(row) == len(keys), f'{name} kolommen {len(row)}/{len(keys)}')
            writer.writerow('' if x is None else fmt(x) for x in row)


def table(header, rows):
    keys = header.split('|')
    def line(row):
        check(len(row) == len(keys), header)
        return '| ' + ' | '.join(fmt(v) for v in row) + ' |'
    return '\n'.join([line(keys),line(['---']*len(keys)),*map(line,rows)])


# Only the final local snapshot from this very test worker is needed. Verify
# each archival record independently of the observer's stop and route events.
FINAL_WORLD = """
const {readFileSync}=require('node:fs'),{deserialize}=require('node:v8');
const [path,build,end]=process.argv.slice(1);
const a=deserialize(readFileSync(path)),w=a.w;
if(a.build!==build || w.seed!==23901 || w.year!==Number(end) || w.day!==0 ||
  !w.exact || w.perHalf!==20 || !w.unemployed20 || w.coach || w.owner21?.active)
  throw Error('Verkeerde eindtoestand');
"""
PASSPORTS = FINAL_WORLD + """
for(const t of Object.values(w.teams)){
 for(const p of t.roster)console.log(JSON.stringify([p.id,p.nat,t.id,p.age,p.name]));
}
"""
ARCHIVE = FINAL_WORLD + """
for(const row of w.globe20.retired){
 const p=JSON.parse(row[9]);
 if(!p.end26 || p.end26>=w.year)continue;
 const years=p.progress12||[],estimate=years.reduce((s,t)=>s+(t[7]||0),0);
 console.log(JSON.stringify([row[0],p.end26,p.endDay44,row[3],!!p.outside,row[8],estimate,p.outside42||0,p.min||0,p.first]));
}
"""


class Study:
    def __init__(self, src, data, out):
        self.src, self.data, self.out = src, data, out
        self.world = self.read('wereld')
        self.end = len(self.world)
        self.years = range(1, self.end)
        self.reg = {}
        self.pupils = {r['speler']:r for r in self.read('opleiding')}
        self.exits = {r['speler']:r for r in self.read('uitstroom')}
        self.names, self.nat, self.clubs = {}, {}, {}
        self.history = defaultdict(dict)
        self.text = []
        self.build = None

    def read(self, kind):
        with (self.data/f'spelers44-{kind}.csv').open(encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f, delimiter=';'))

    def load(self, season, kind):
        with gzip.open(self.src/f'season-{season}-{kind}.json.gz') as f:
            x = json.load(f)
        self.build = self.build or x['build']
        check((x['seed'], x['build'], x['year']) == (23901,self.build,season), f'Bron S{season} {kind}')
        return x

    def collect(self):
        for s, row in enumerate(self.world,1):
            start = self.load(s, 'opening')
            r = self.reg[s] = {}
            def person(p, club):
                pid = p['id']
                check(pid not in r, f'Dubbel S{s} {pid}')
                r[pid] = (club, p['rating'], p['age'])
                self.names[pid] = p['name']
                if p.get('nat'):
                    check(self.nat.setdefault(pid,p['nat'])==p['nat'], 'Paspoort '+pid)
            for club, t in start['clubs'].items():
                self.clubs[club] = t['name']
                for p in t['roster']:
                    person(p,club)
            for p in start['external42']:
                if not p.get('young42'):
                    person(p,p['club'])
            for p in start['freeRegistration42']:
                person(p,None)
            count = Counter(region(v[0]) for v in r.values())
            check([s,len(r),count[HOME],count[OTHER]+count[OUT],count[FREE],sum(v[1]>=85 for v in r.values())] ==
                [int(row[k]) for k in ('opening','prof en vrij','acht landen','extern','vrij','85+')], f'S{s} telling')
            if s==self.end:
                continue
            finish = self.load(s,'players')
            for p in finish['rows'] + finish['external42']:
                pid = p['id']
                check(self.nat.setdefault(pid,p['nat'])==p['nat'], 'Paspoort '+pid)
                self.history[pid][s] = p.get('actualClubMinutes') or 0
        # A player joining during the final summer may have no season
        # report. The opening report used to omit domestic passports.
        # Read only actual roster entries in the very same final world.
        missing = {pid for r in self.reg.values() for pid in r if pid not in self.nat}
        if missing:
            raw = subprocess.check_output(['node','-e',PASSPORTS,str(self.src/f'after-{self.end-1}.v8'),
                                           self.build,str(self.end)])
            self.complete_passports(missing,[json.loads(line) for line in raw.splitlines()])

    def complete_passports(self, missing, roster):
        found = {}
        for pid,passport,club,age,name in roster:
            if pid not in missing:
                continue
            current = self.reg[self.end].get(pid)
            check(pid not in found and current and (current[0],current[2],self.names[pid])==(club,age,name),
                  'Afwijkende identiteit bij laatste opening '+pid)
            check(isinstance(passport,str) and re.fullmatch('[A-Z]{3}',passport), 'Ontbrekend paspoort '+pid)
            found[pid] = passport
        check(set(found)==missing, 'Ontbrekend paspoort '+', '.join(sorted(missing-set(found))))
        self.nat.update(found)
        self.text.append('Bij de laatste opening zijn '+str(len(found))+
                         ' paspoorten afzonderlijk aangesloten op de opgeslagen selectie.')

    def name(self, pid):
        return self.names.get(pid,self.pupils.get(pid,{}).get('naam',pid))

    def status(self, s, pid):
        if s>self.end:
            return ''
        row=self.reg[s].get(pid)
        if row:
            return row[0] or FREE
        leave=self.exits.get(pid)
        return leave['soort'] if leave and int(leave['jaar'])<s else 'geen prof of vrije speler'

    def tops(self):
        members=sorted({i for r in self.reg.values() for i,(_,rating,_) in r.items() if rating>=85})
        result=[]
        for i in members:
            marks={s:r[i][1] for s,r in self.reg.items() if i in r}
            crossed=lambda lo,hi=99:next((s for s,v in marks.items() if lo<=v<=hi),None)
            mid,high=crossed(85,89),crossed(90)
            elapsed=self.end-mid if mid else None
            first=next(iter(marks))
            student=self.pupils.get(i,{})
            route='nooit 85–89' if not mid else 'eerder 90+' if high and high<mid else 'startgroep' if mid==1 else 'nieuw op 85–89'
            result.append([i,self.name(i),self.nat[i],student.get('opleider'),student.get('lichting'),student.get('niveau opleiding'),
                first,marks[first],route,mid,self.reg[mid][i][2] if mid else None,elapsed,high,crossed(93),crossed(95),
                marks.get(self.end),self.status(self.end,i),' / '.join(f'S{s} {v} {self.status(s,i)}' for s,v in marks.items())])
        csvfile(self.out,'opvolgers44','speler|naam|paspoort|opleider|lichting|instroom|eerste opening in wereldgroep|eerste niveau|groep|eerste 85–89|leeftijd toen|verdere openingen|eerste 90+|eerste 93+|eerste 95+|slotniveau|slotstatus|alle openingen in wereldgroep',result)
        self.text += ['## Wat volgde op een rating van 85 tot en met 89?',
          'De wereldgroep omvat profs en vrije spelers. Iedere persoon telt bij de eerste opening op 85–89. Wie eerder op 90 of hoger stond, telt apart. We vergelijken alleen spelers met evenveel volgende peildata, inclusief wie intussen stopte. De kolom ooit 90+ kijkt tot en met de gekozen termijn. De andere uitkomsten gelden op de einddatum van die termijn.']
        rows=[]
        for period in (1,3,5):
            for group in ('startgroep','nieuw op 85–89','eerder 90+'):
                g=[x for x in result if x[8]==group and x[11]>=period]
                if not g:continue
                peaks=0
                end=Counter()
                for x in g:
                    pid,s=x[0],x[9]
                    peaks+=any(self.reg[j].get(pid,(None,0))[1]>=90 for j in range(s+1,s+period+1))
                    mark=self.reg[s+period].get(pid)
                    end['uit' if not mark else '90+' if mark[1]>=90 else '85–89' if mark[1]>=85 else 'lager']+=1
                rows.append([group,period,len(g),median(x[10] for x in g),fraction(peaks,len(g)),end['90+'],end['85–89'],end['lager'],end['uit']])
        self.text.append(table('Eerste waarneming op 85–89|Jaren|Aantal|Mediane leeftijd|Ooit 90+|Slot 90+|Slot 85–89|Slot lager|Uit wereldgroep',rows))
        self.text.append(f'Van {len(result)} personen die ooit op minstens 85 stonden, hadden {sum(x[9] is None for x in result)} geen opening op 85–89. Wie tussen twee peildata op 90 komt en alweer terugvalt, ontbreekt bij de doorbraken. In opvolgers44.csv staan per persoon ook de eerste opleidingswaarde en de opeenvolgende registraties.')

    def abroad(self):
        def area(s,i):
            return region(self.reg[s][i][0]) if i in self.reg[s] else 'buiten wereldgroep'
        yearly=[]
        all_external=self.read('extern')
        check({t['werkgever'][3:] for t in all_external if region(t['werkgever'])==OTHER}==EIGHT, 'Onvolledige uitsplitsing per bond')
        schools=[t for t in all_external if region(t['werkgever'])==OUT]
        ids={t['werkgever'] for t in schools}
        keys={(int(t['jaar']),t['werkgever']) for t in schools}
        check(len(keys)==len(schools) and ids and keys=={(s,c) for s in self.years for c in ids}, 'Onvolledige externe reeks')
        for s,r in self.reg.items():
            resident=[i for i in r if area(s,i)==OUT]
            other=sum(area(s,i)==OTHER for i in r)
            here=[i for i in r if area(s,i)==HOME]
            yearly.append([s,len(resident),sum(r[i][1]>=90 for i in resident),sum(r[i][2]<21 for i in resident),other,
                sum(self.nat[i] not in EIGHT for i in here),sum(region(self.pupils.get(i,{}).get('opleider'))==OUT for i in here)])
        self.text += ['## Buiten de acht speelbare bonden',
          f'De eerdere reeks omvat alle externe werkgevers. Hier scheiden we de {len(ids)} werkgevers buiten de acht bonden van de externe clubs binnen dezelfde acht bonden. De laatste twee kolommen tellen personen bij competitieclubs, inclusief de wachtkamer. Een buitenlands paspoort bewijst geen buitenlandse opleiding. Voor spelers uit de startgroep ontbreekt een gemeten opleiding.',
          table('Opening|Extern buiten acht|90+|Onder 21|Extern binnen acht|Bij competitieclub met paspoort buiten acht|Bij competitieclub met opleiding buiten acht',yearly)]
        moves=[]
        for y in self.years:
            a,b=self.reg[y],self.reg[y+1]
            for i in sorted(set(a)|set(b)):
                was,now=area(y,i),area(y+1,i)
                if (was==OUT)==(now==OUT):continue
                origin=self.pupils.get(i,{})
                rejoined=next((k for k in range(y+2,self.end+1) if i in self.reg[k] and area(k,i)!=FREE),None)
                before=any(area(k,i)==OUT for k in range(1,y))
                last=origin.get('contractjaar')
                first=bool(last and int(last)==y)
                change=('eerste contract' if first else 'terugkeer' if before else 'andere instroom') if now==OUT else 'uit'
                free=was==OUT and now==FREE
                moves.append([y,i,self.name(i),self.nat[i],origin.get('opleider'),last,origin.get('eerste club'),change,
                    was,self.status(y,i),now,self.status(y+1,i),self.status(y+2,i),self.end-y-1,
                    rejoined if free else None,self.status(rejoined,i) if free and rejoined else None,
                    area(rejoined,i) if free and rejoined else None])
            sample=[t for t in schools if int(t['jaar'])==y]
            begin,end=sum(int(t['begin']) for t in sample),sum(int(t['eind']) for t in sample)
            delta=sum(1 if r[10]==OUT else -1 for r in moves if r[0]==y)
            check(begin+delta==end and (begin,end)==(yearly[y-1][1],yearly[y][1]), f'Externe stand S{y}')
        csvfile(self.out,'externe-routes44','seizoen|speler|naam|paspoort|opleiding|contractjaar|eerste club|richting|markt begin|bij opening|markt einde|volgende opening|nog één later|resterende openingen|eerste baan na vrij op opening|werkgever toen|markt toen',moves)
        period=[]
        periods=sorted(set((a,min(b,self.end-1)) for a,b in [(1,4),(5,10),(1,5),(6,10)] if a<self.end))
        for lo,hi in periods:
            g=[x for x in moves if lo<=x[0]<=hi]
            c=Counter(x[7] for x in g)
            free=[x for x in g if x[7]=='uit' and x[10]==FREE]
            open_window=[x for x in free if x[13]]
            jobs=sum(x[14]==x[0]+2 for x in open_window)
            sub=[t for t in schools if lo<=int(t['jaar'])<=hi]
            period.append([span_name(lo,hi),yearly[lo-1][1],c['eerste contract'],c['terugkeer'],c['andere instroom'],c['uit'],
                yearly[hi][1],sum(int(t['gelijktijdige afloop']) for t in sub),sum(int(t['verlengd']) for t in sub),len(free),fraction(jobs,len(open_window))])
        self.text += ['De analyse vergelijkt de eerste vier jaren met het vervolg en beide helften van de carrière. De periodeparen overlappen. Eerste contract telt nieuwkomers met een eerste overeenkomst in het overgangsjaar. Terugkeer vereist een eerdere baan bij de groep op een opening. De overige instroom kan komen uit de competitie, de vrije markt of een andere bond. De laatste kolom volgt wie van deze werkgevers naar een vrije registratie gingen. Een jaar later tellen we een baan waar ook ter wereld. De laatste vrije groep heeft daarvoor nog geen volledig jaar gehad.',
          table('Periode|Begin|Eerste contract|Terugkeer|Andere instroom|Uit|Slot|Aflopend bij afrekening|Verlengd|Naar vrij|Baan jaar later',period)]
        pupils=[(i,r) for i,r in self.pupils.items() if region(r['opleider'])==OUT]
        rows=[]
        for span in (1,3,5):
            for lo,hi in ((1,5),(6,10)):
                hi=min(hi,self.end-span)
                if lo>hi:continue
                cohort=[(i,r) for i,r in pupils if lo<=int(r['lichting'])<=hi]
                signed=[(i,r) for i,r in cohort if r['contractjaar'] and int(r['contractjaar'])<int(r['lichting'])+span]
                deployed=sum(bool(r['minuten jaar']) and int(r['minuten jaar'])<int(r['lichting'])+span for i,r in signed)
                retained=sum(area(int(r['lichting'])+span,i) in (OUT,OTHER,HOME) for i,r in signed)
                rows.append([span,span_name(lo,hi),len(cohort),sum(int(r['niveau opleiding'])>=70 for i,r in cohort),
                    fraction(len(signed),len(cohort)),sum(r['eerste club']==r['opleider'] for i,r in signed),
                    sum(region(r['eerste club'])==HOME for i,r in signed),
                    sum(r['route']=='vrij' for i,r in signed),deployed,retained])
        self.text += ['Bij scholen buiten de acht bonden telt één aanmelding per leerling. Elke groep heeft dezelfde tijd tot de meting binnen haar termijn. Een baan na een vrije periode kan bij de opleider of een competitieclub zijn. Alleen werkelijk gespeelde clubminuten tellen als debuut. Buitenlandse activiteit is een raming. De jongste lichting kon nog maar één jaar worden gevolgd. Het aantal toekomstige banen dat deze leerlingen vinden blijft onbekend.',
          table('Jaren|Lichtingen|Leerlingen|70+|Eerste baan|Bij opleider|Bij competitieclub|Via vrij|Officieel debuut|Nog een baan',rows)]
        cases=[r for r in moves if r[14] and r[16]==OUT]
        if cases:
            r=max(cases,key=lambda r:(r[14]-r[0],r[0]))
            self.text.append(f'{r[2]} stond bij opening S{r[0]} bij {r[9]} en een jaar later vrij. De eerstvolgende vastgelegde baan op een opening was in S{r[14]} bij {r[15]}. De overgangen in externe-routes44.csv tellen registraties. Een tijdelijke baan of huur tussen twee openingen is alleen in de afzonderlijke transacties zichtbaar.')

    def arrivals(self):
        # Join on receiving club, ID and actual registration date. A later
        # appearance for a third club does not count as use by this buyer.
        groups=defaultdict(list)
        arrivals=[]
        def add(kind,club,pid,y,d):
            if y not in self.years:return
            a=dict(kind=kind,club=club,id=pid,y=y,d=d,minutes=0)
            groups[y,club,pid].append(a)
            arrivals.append(a)
        for r in self.read('grensverkeer'):
            if region(r['van'])==OUT and region(r['naar'])==HOME:
                add('huur' if r['huur']=='true' else 'koop',r['naar'],r['speler'],int(r['jaar']),int(r['dag']))
        for r in self.read('vrij-extern'):
            if region(r['vorige werkgever'])==OUT and region(r['werkgever'])==HOME:
                add('voorcontract' if r['voorcontract']=='true' else 'vrij na externe baan',
                    r['werkgever'],r['speler'],int(r['jaar']),int(r['dag']))
        for i,r in self.pupils.items():
            if region(r['opleider'])==OUT and region(r['eerste club'])==HOME and r['dag contract']:
                add('eerste profcontract',r['eerste club'],i,int(r['contractjaar']),int(r['dag contract']))
        for y in sorted({a['y'] for a in arrivals}):
            lineups=self.load(y,'lineups')
            check(not lineups['missing'],f'Opstellingen S{y}')
            for match in lineups['games']:
                if match['type']=='friendly':continue
                for team in match['teams']:
                    for p in team['entries']:
                        if not p['minutes']:continue
                        jobs=groups.get((y,team['club'],p['id']),())
                        latest=max((m for m in jobs if m['d']<=match['day']),key=lambda m:m['d'],default=None)
                        if latest:latest['minutes']+=p['minutes']
        rows=[]
        for lo,hi in ((1,5),(6,10)):
            hi=min(hi,self.end-1)
            if hi<lo:continue
            for kind in ('huur','koop','voorcontract','vrij na externe baan','eerste profcontract'):
                g=[a for a in arrivals if lo<=a['y']<=hi and a['kind']==kind]
                late=sum(a['d']>=164 for a in g)
                rows.append([span_name(lo,hi),kind,len(g),len({a['id'] for a in g}),late,
                    sum(a['minutes']>0 for a in g),sum(a['minutes'] for a in g),sum(self.status(a['y']+1,a['id'])==a['club'] for a in g)])
        self.text+=['### Wie kwam bij de competitieclubs aan het spelen?',
          'Bij koop en huur telt de laatste verkoper of verhuurder buiten de acht bonden. Bij aansluiting na contractafloop telt de geregistreerde vorige werkgever. Eerste profcontracten worden naar opleidingsplaats geteld. De telling betreft aansluitingen. Dezelfde persoon kan meermaals overstappen. Alleen positieve officiële minuten bij de ontvangende club vanaf de aansluitdag tot het einde van dat seizoen tellen. Het laatste venster vanaf dag 164 laat weinig of geen speeltijd over. Een huur eindigt in beginsel op de jaargrens. Aankomsten in het nieuwe seizoen zonder gemeten speeldagen tellen hier nog niet mee.',
          table('Periode|Route|Aankomsten|Personen|Vanaf d164|Met minuten|Minuten|Volgende opening daar',rows)]

    def choices(self):
        target={i:r for i,r in self.pupils.items() if int(r['niveau opleiding'])>=70}
        history=defaultdict(list)
        for season in self.years:
            with gzip.open(self.src/f'spelers44-{season}.jsonl.gz','rb') as f:
                for line in f:
                    if not line.strip():continue
                    y,d,key,i,*v=json.loads(line)
                    if i in target and y<self.end:
                        history[i].append((y,d,key,*v))
        def signed(c):
            return bool(c['contractjaar'])
        def rank(c):
            return int(c['niveau opleiding'])
        matches={}
        for i,p in target.items():
            if signed(p):continue
            same=[j for j,q in target.items() if signed(q) and p['leeftijd'] and
                (p['lichting'],p['leeftijd'],region(p['opleider']))==(q['lichting'],q['leeftijd'],region(q['opleider']))]
            if same:matches[i]=min(same,key=lambda j:(abs(rank(p)-rank(target[j])),j))
        rows=[]
        for i,p in target.items():
            # Keep the actual order within a day. Each event omits the player
            # ID in position 3, which is already the index of this history.
            seq=history[i]
            valid=[x for x in seq if x[2]=='bod' and not x[8]]
            negotiations=[x for x in seq if x[2]=='keuze']
            refusals=[x for x in negotiations if not x[9] and x[10] is False]
            later=[(x,b) for x in refusals for b in valid if b[0]==x[0] and 0<b[1]-x[1]<=6 and x[3]!=b[3]]
            choices=[x for x in seq if x[2]=='antwoord' and x[4]]
            other_signed=any(v[0]==b[0] and v[1]>=b[1] and v[4]==b[3] for x,b in later for v in choices)
            seen={c for x in seq if x[2]=='leerling' for c in x[-1] or []}
            interest={x[3] for x in seq if x[2]=='belang' and x[4]>0}
            checked=[x for x in seq if x[2]=='toets']
            failed=Counter(x[9] for x in checked if x[9])
            failed.update(x[8] for x in seq if x[2]=='bod' and x[8])
            scale=lambda x:f'S{x[0]} d{x[1]}'
            bids=' / '.join(f'{scale(x)} {x[3]} €{round(1000*x[5])} per week, {x[6]} j, premie €{round(1000*x[9]) if len(x)>9 and x[9] is not None else "?"}, toen tot d{x[7]}' for x in valid)
            answer=' / '.join(f'{scale(x)} {x[3]} '+(x[9] or ('aanvaardbaar' if x[10] else 'persoonlijk afgewezen')) for x in negotiations)
            story=' / '.join(f'{scale(x)} '+dict(stay='opleiding',free='vrij',outside='ander werk')[x[6]] for x in seq if x[2]=='route')
            correction=' / '.join(f'{scale(x)} {x[3]} → {scale(b)} {b[3]}' for x,b in later)
            peer=matches.get(i)
            decision=f'S{p["contractjaar"]} d{p["dag contract"] or "?"} {p["eerste club"]}' if signed(p) else ''
            rows.append([i,p['naam'],p['lichting'],p['leeftijd'],p['opleider'],p['niveau opleiding'],p['gewogen trainingsdagen'],
                len(seen),len(interest),len(checked),sum(not x[9] for x in checked),
                ' / '.join(f'{n} × {txt}' for txt,n in failed.most_common()),
                ' / '.join(scale(x) for x in seq if x[2]=='agent'),len(valid),bids,answer,len(refusals),correction,
                int(other_signed),story,p['eerste bod jaar'],p['soort'],decision,p['route'],p['minuten jaar'],p['eindstatus'],
                peer,self.name(peer) if peer else None,rank(target[peer]) if peer else None])
        rows.sort(key=lambda x:(bool(x[22]),-int(x[5]),x[0]))
        csvfile(self.out,'leerlingkeuzes44','speler|naam|lichting|leeftijd|opleider|begin|gewogen dagen|bekend bij|positief bij|toetsen|zonder bezwaar|beletsel vóór bod|zaakwaarnemer|jeugdvoorstellen|bod en toenmalige deadline|herbeoordeling bij besluit|persoonlijk geweigerd|andere bieder binnen zes dagen|later bij zo’n club getekend|opleiding op jaargrens|eerste bod jaar|soort|eerste contract|route|debuutjaar|slotstatus|vergelijk met|naam ander|begin ander',rows)
        refused=[r for r in rows if r[16]]
        others=[r for r in rows if r[17]]
        gone=[r for r in rows if not r[22] and r[0] in self.exits]
        self.text += ['## Na een afwijzing',
            f'Van {len(rows)} leerlingen vanaf 70 wezen {len(refused)} ten minste één persoonlijk pakket bij de eindbeslissing af. Voor {len(others)} volgde binnen zes dagen in hetzelfde seizoen een jeugdvoorstel van een andere club. Van hen tekenden er {sum(x[18] for x in others)} nog dat seizoen bij zo’n club. Aanvaardbare aanbiedingen kunnen de onderlinge vergelijking verliezen. Een mislukt budgetonderzoek en een persoonlijk afgewezen aanbod zijn afzonderlijk geteld.',
            f'Bij {len(gone)} leerlingen vanaf 70 eindigde de registratie zonder eerste profcontract. Van hen hadden {sum(not x[20] for x in gone)} geen waargenomen voorstel via opleiding of vrije markt. Voor {sum(bool(x[26]) for x in gone)} van deze vertrekkers is een getekende leeftijdsgenoot uit dezelfde lichting en hetzelfde type opleiding gevonden, met de dichtstbijzijnde beginrating. Dezelfde leeftijd en een vergelijkbare sterkte garanderen geen gelijke kansen.']
        picks=gone[:3]+[r for r in rows if not r[22] and r[0] not in self.exits][:1]+sorted(others,key=lambda x:-x[18])[:1]
        chosen=list(dict.fromkeys(i for x in picks for i in [x[0],x[26]] if i))
        if chosen:
            index={x[0]:x for x in rows}
            self.text.append(table('Naam|Lichting|Leeftijd|Begin|Opleider|Positief bevonden door|Jeugdbiedingen|Eerste baan|Slotstatus',
              ([x[1],x[2],x[3] or None,x[5],self.clubs.get(x[4],x[4]),x[8],x[13],x[22] or None,x[25]] for x in (index[i] for i in chosen))))
        self.text.append('In leerlingkeuzes44.csv volgt per persoon de opeenvolging van gemeten belangstelling, haalbaarheid, loon en deadline bij indiening, eindbeoordeling en eventuele vervolgbieding. Een nieuw voorstel kan het besluit vervroegen. Bekendheid is op peildagen gemeten. Bij ontbreken van een opdracht is niet vast te stellen welk ander onderzoek in de plaats kwam. Toetsen kunnen meerdere contractduren betreffen. Een ontbrekend bod is geen vastgelegde weigering. Zie spelers44-beslissers.csv voor de afzonderlijke werkgevers en spelers44-opleiding.csv voor de vrije route.')

    def archive(self):
        raw=subprocess.check_output(['node','-e',ARCHIVE,str(self.src/f'after-{self.end-1}.v8'),self.build,str(self.end)])
        closed={}
        for line in raw.splitlines():
            pid,y,d,age,outside,last,estimated,total,official,first=json.loads(line)
            check(pid not in closed, 'Dubbel pensioen '+pid)
            record=self.exits[pid]
            check([y,d,age,outside]==[int(record[k]) for k in ('jaar','dag','leeftijd')]+[record['soort']!='pensioen'], 'Datum of soort vertrek '+pid)
            check(abs(estimated-total)<.0001, 'Buitenlandse schatting '+pid)
            check(abs(official-sum(self.history[pid].values()))<.001, 'Officiële minuten '+pid)
            check(pid not in self.reg[self.end], 'Na uitstroom nog actief '+pid)
            if record['club uitstroom']:
                check(last==record['club uitstroom'], 'Werkgever '+pid)
            closed[pid]=(last,first,estimated,official)
        check(set(closed)==set(self.exits), 'Verschil tussen archief en waargenomen uitstroom')
        changed=sum(last!=first and bool(last and first) for last,first,*_ in closed.values())
        self.text+=['## Aansluiting op het pensioenarchief',
            f'Bij {len(closed)} vertrekkers sloten persoonscode, leeftijd, jaar, dag en onderscheid tussen pensioen en ander werk aan op de vastgelegde besluiten. Bij {changed} waren de geregistreerde eerste en laatste werkgever verschillend. De opgetelde ramingen van buitenlandse activiteit sloten per persoon aan op de afzonderlijke loopbaanschatting. De officiële clubminuten klopten met de jaarboeken. Een ontbrekende eerdere werkgever is hiermee niet terug te halen.']

    def run(self, partial):
        check(2<=self.end<=11 and (partial or self.end==11), 'Tien afgesloten jaren vereist')
        check(all((self.src/f'after-{y}.v8').is_file() for y in self.years), 'Ontbrekende eindtoestand')
        self.collect()
        check(re.fullmatch('[a-f0-9]{64}',self.build), 'Verkeerde spelrevisie')
        self.out.mkdir(parents=True,exist_ok=True)
        if partial:self.text.append(f'**Afzonderlijke scriptcontrole tot en met opening S{self.end}.**')
        self.tops()
        self.abroad()
        self.arrivals()
        self.choices()
        self.archive()
        (self.out/'opvolgers44.md').write_text('\n\n'.join(self.text)+'\n',encoding='utf-8')
        print('Gecontroleerd',self.end,'openingen,',len(self.pupils),'leerlingen en',len(self.exits),'vertrekkers')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron',type=Path)
    parser.add_argument('data',type=Path)
    parser.add_argument('--doel',type=Path)
    parser.add_argument('--tussenstand',action='store_true')
    a=parser.parse_args()
    Study(a.bron,a.data,a.doel or a.data).run(a.tussenstand)
