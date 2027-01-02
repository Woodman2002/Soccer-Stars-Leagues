#!/usr/bin/env python3
"""python3 -B lichtingsgroei337.py MAP-VAN-HUURLOOP49 UITVOERMAP [JAREN]

Alleen uitlezen. Vereist Python 3.10+ en Node voor de V8-snapshot.
De bron mag doorlopen. Neem uitsluitend vastgelegde jaarwissels mee.
"""
import csv
import gzip
import json
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

GRADES = (90, 93, 95)
PAID = {'club', 'extern'}
AREAS = ['acht landen', 'extern']


def check(ok, what):
    if not ok:
        raise ValueError(what)


def average(seq):
    a = list(seq)
    return mean(a) if a else None


def opening(data):
    a = {}
    def add(p, kind):
        check(p['id'] not in a, 'dubbel ingeschreven ' + p['id'])
        a[p['id']] = (kind, p['rating'], p['age'])
    for club in data['clubs'].values():
        for p in club['roster']:
            add(p, 'club')
    for p in data['external42']:
        add(p, 'opleiding' if p.get('young42') else 'extern')
    for p in data['academy42']:
        add(p, 'opleiding')
    for p in data['freeRegistration42']:
        add(p, 'vrij')
    return a


def archive(source, build, seed, end):
    # De slotstand van het seizoen is voor de contractafwikkeling. De
    # jaarrekening zelf heeft alleen de stoppers van het voorgaande jaar.
    script = """
    const path = process.argv[1], bytes = require('node:fs').readFileSync(path);
    const saved = require('node:v8').deserialize(
        path.endsWith('.gz') ? require('node:zlib').gunzipSync(bytes) : bytes);
    const {w, source} = saved;
    const rows = w.globe20.retired.map(row => {
        const a = JSON.parse(row[9]);
        return [row[0], a.end26, a.school29?.[1], a.school29?.[3], row[3], a.min??0];
    });
    console.log(JSON.stringify([source?.build??saved.build,w.seed,w.year,rows]));
    """
    path = source / 'laatste.v8.gz'
    if not path.exists():
        path = source / f'after-{end}.v8'
    b, s, year, rows = json.loads(subprocess.check_output(['node', '-e', script, str(path)]))
    check((b, s) == (build, seed) and year > end, 'Verkeerde eindstand of versie')
    stops = defaultdict(dict)
    seen = set()
    for pid, y, intake, signed, age, minutes in rows:
        check(pid not in seen and y, 'Fout in stoparchief ' + pid)
        seen.add(pid)
        stops[y][pid] = (intake, signed, age, minutes)
    return stops


def minutes(log):
    check(not log['missing'] and len(log['games']) == log['recorded'], 'Onvolledige opstellingen')
    totals = Counter()
    for g in log['games']:
        for t in g['teams']:
            for p in t['entries']:
                totals[p['id']] += p['minutes']
    return totals


def cohort(rows, current, y, age):
    first = rows[0]
    ids = {p['id'] for p in rows}
    ratings = {p['id']: p['entryRating'] for p in rows}
    kept = ids & current.keys()
    hired = {k for k in kept if current[k][0] in PAID}
    signed = {p['id'] for p in rows if p.get('signed')}
    free = {k for k in kept if current[k][0]=='vrij'}
    check(hired <= signed, f'S{y} betaald maar geen eerste contract bekend {hired-signed}')
    stops = ids - kept
    debut = {p['id'] for p in rows if p['minutes'] > 0}
    out = dict(opleiding=first['group'], lichting=first['entry'], gevolgd=y-first['entry']+1,
               leeftijd_eerste_slot=age, aantal=len(rows), contract_ooit=len(signed),
               officieel_ooit=len(debut), minuten=sum(p['minutes'] for p in rows),
               nog_leerling=sum(current[k][0]=='opleiding' for k in kept),
               vrij_zonder_contract=len(free-signed),
               vrij_na_contract=len(free & signed), betaald=len(hired),
               extern_betaald=sum(current[k][0]=='extern' for k in kept),
               gestopt_zonder_contract=len(stops-signed), gestopt_na_contract=len(stops & signed),
               gestopt_na_debuut=len(stops & debut), start=mean(ratings.values()),
               leeftijd_betaald=average(current[k][2] for k in hired),
               laatst_gezien_leeftijd=max((current[k][2] for k in kept),default=None))
    check(sum(out[k] for k in ('nog_leerling','vrij_zonder_contract','vrij_na_contract','betaald',
                               'gestopt_zonder_contract','gestopt_na_contract')) == len(rows), 'Onverklaarde status')
    for group, keys in [('register', kept), ('baan', hired)]:
        a = average(ratings[k] for k in keys)
        b = average(current[k][1] for k in keys)
        out[group+'_start'] = a
        out[group+'_nu'] = b
        out[group+'_selectie'] = a-out['start'] if keys else None
        out[group+'_groei'] = b-a if keys else None
        out[group+'_lager'] = sum(current[k][1]<ratings[k] for k in keys)
    for grade in GRADES:
        out[f'instroom_{grade}'] = sum(r>=grade for r in ratings.values())
        keys = {k for k in hired if current[k][1] >= grade}
        out[f'betaald_{grade}'] = len(keys)
        out[f'daarvan_al_bij_instroom_{grade}'] = sum(ratings[k]>=grade for k in keys)
        out[f'ooit_betaald_{grade}'] = sum(p['high']>=grade for p in rows)
    return out


def top(y, grade, previous, current, pupils, seen):
    def above(opening):
        return {k for k,(job,rating,age) in opening.items() if job in PAID and rating>=grade}
    old, new = above(previous), above(current)
    seen.update(old)
    gone, gain = old-new, new-old
    back = seen & gain
    fresh = gain - back
    school = fresh & pupils.keys()
    restart = {k for k in fresh-school if k.startswith('herstart-')}
    hired_before = {k for k in school if previous.get(k, ('',))[0] in PAID}
    grown = {k for k in school if pupils[k]['entryRating']<grade}
    absent = gone - current.keys()
    dropped = {k for k in gone-absent if current[k][0] in PAID}
    check(all(current[k][0]=='vrij' for k in gone-absent-dropped), 'Onverklaarde uitstroom')
    check(len(new) == len(old)-len(gone)+len(back)+len(fresh), 'Fout in beweging')
    return dict(seizoen=y, grens=grade, begin=len(old), behouden=len(old&new),
                gestopt=len(absent), vrij=len(gone-absent-dropped), onder_grens=len(dropped),
                terug=len(back), voor_het_eerst_startbestand=len(fresh-school-restart),
                voor_het_eerst_doorstart=len(restart),
                voor_het_eerst_jeugd=len(school), jeugd_reeds_betaald=len(hired_before),
                jeugd_onder_grens_bij_instroom=len(grown),
                jeugd_onder_grens_bij_contract=sum(pupils[k]['pro']<grade for k in school),
                jeugd_al_officieel=sum(pupils[k]['minutes']>0 for k in school),
                eind=len(new), eind_jeugd=len(new & pupils.keys()),
                eind_vrij_boven_grens=sum(v=='vrij' and r>=grade for v,r,_ in current.values()))


def run(root, out, requested):
    if (root/'jaren.json').is_file():
        j = json.loads((root/'jaren.json').read_text())
    elif requested and (root/f'after-{requested}.v8').is_file():
        with gzip.open(root/f'season-{requested+1}-opening.json.gz') as f:
            j = json.load(f)
    else:
        raise SystemExit('Nog geen volledige jaarwisseling beschikbaar.')
    build, seed = j['build'], j['seed']
    end = requested or j['year']-1
    check(0 < end < j['year'], 'Gevraagde periode nog niet afgesloten')
    stops = archive(root, build, seed, end)

    def read(y, key):
        with gzip.open(root/f'season-{y}-{key}.json.gz') as f:
            a = json.load(f)
        check((a['build'],a['seed'],a['year'])==(build,seed,y), f'S{y} afwijkende bron {key}')
        return a

    prev = opening(read(1, 'opening'))
    start = {k for k, (job, _, _) in prev.items() if job!='opleiding'}
    pupils, history, restarts = {}, defaultdict(set), set()
    cohorts, tops, checks = [], [], []
    for y in range(1, end+1):
        m = minutes(read(y,'lineups'))
        data = read(y,'players')
        cur = opening(read(y+1,'opening'))
        allrows = data['rows'] + data['external42']
        ids = {p['id'] for p in allrows}
        new = {p['id'] for p in allrows if p.get('entry') == y}
        check(len(ids)==len(allrows) and set(prev)<=ids and ids-set(prev)<=new,
              f'S{y} tussentijdse in- of uitstroom vergt controle')
        # Een doorstart kan tussen beide metingen zeven lokale spelers toevoegen.
        extra = cur.keys()-ids
        replay = {k for k in extra if k.startswith('herstart-') and cur[k][0]=='club'}
        check(not replay & restarts and all(cur[k][0]=='opleiding' for k in extra-replay),
              f'S{y} onbekende extra inschrijving bij opening')
        restarts.update(replay)
        check(ids-cur.keys()==stops[y].keys(), f'S{y} stoppers sluiten niet aan')
        check({r[0] for r in data['retirements']}==stops[y-1].keys(), f'S{y} dubbelcheck stoparchief')
        check(m.keys() <= ids, f'S{y} onbekende speler in opstelling')
        for p in allrows:
            k = p['id']
            check(abs((p.get('actualClubMinutes') or 0)-m[k])<1e-6,f'S{y} minuten van {k}')
            if k in stops[y]:
                check(stops[y][k][:2]==(p.get('entry'),p.get('promoted')),f'S{y} archief van {k}')
            if k in new:
                check(k not in start and k not in pupils and p['entryRating']>0,f'S{y} nieuwe id {k}')
                group = 'extern' if p['origin'].startswith('ext') else 'acht landen'
                school = data['teams'].get(p['origin'])
                pupils[k] = dict(id=k, naam=p['name'], entry=y, age=p['age'], origin=p['origin'],
                                 school=school['name'] if school else p['origin'], group=group,
                                 entryRating=p['entryRating'], minutes=0, high=0)
            if k not in pupils:
                check((k in start or k in restarts) and not p.get('entry'), 'Onbekende oorsprong ' + k)
                continue
            person = pupils[k]
            for field in ('entry','entryRating','origin'):
                check(person[field]==p[field], f'S{y} herkomst van {k}')
            person['minutes'] += m[k]
            if m[k]>0:
                person.setdefault('debut',y)
                person['last_game'] = y
            if k in stops[y]:
                person['stop'] = y
                person['stop_age'], n = stops[y][k][2:]
                check(abs(n-person['minutes'])<1e-6,f'S{y} archiefminuten van {k}')
            if p.get('promoted'):
                check(p.get('firstContractRating') and person.setdefault('signed',p['promoted'])==p['promoted'],
                      'Eerste contract ontbreekt of verschilt voor '+k)
                person['pro'] = p['firstContractRating']
            person['last_job'],person['last_rating'],person['last_age'] = cur.get(k, ('gestopt',None,None))
            person['high_all'] = max(person.get('high_all',0),p['rating'],person['last_rating'] or 0)
            if k in cur and cur[k][0] in PAID:
                person['high'] = max(person['high'],cur[k][1])
                for grade in GRADES:
                    if cur[k][1]>=grade:
                        person.setdefault(f'eerste_{grade}',y+1)
        for grade in GRADES:
            tops.append(top(y, grade, prev, cur, pupils, history[grade]))
        batches = defaultdict(list)
        for p in pupils.values():
            for age in ['alle',p['age']]:
                batches[(p['entry'],p['group'],age)].append(p)
        for key in sorted(batches,key=lambda v:(v[0],v[1],str(v[2]))):
            cohorts.append(cohort(batches[key],cur,y,key[2]))
        checks.append(dict(seizoen=y, opening=len(prev), einde=len(ids), instroom=len(new),
                           stop=len(stops[y]), archief_jeugd=len(stops[y].keys() & pupils.keys()),
                           extra_opleiding=len(extra-replay), extra_doorstart=len(replay), volgende_opening=len(cur),
                           spelers_met_minuten=sum(t>0 for t in m.values())))
        prev = cur
    out.mkdir(exist_ok=True,parents=True)
    # Individuele controle van de bovenkant, ook zonder profcontract.
    cases, closed = [], []
    for p in pupils.values():
        if p.get('stop') and p.get('signed'):
            closed.append(dict(id=p['id'], naam=p['naam'], opleiding=p['school'], lichting=p['entry'],
                               instroom=p['entryRating'], contract=p['signed'], rating_contract=p['pro'],
                               debuut=p.get('debut'), laatste_seizoen_met_minuten=p.get('last_game'),
                               minuten=p['minutes'], stop=p['stop'], leeftijd_stop=p['stop_age']))
        if max(p['entryRating'],p['high_all'],p.get('pro',0))>=85:
            cases.append(dict(id=p['id'], naam=p['naam'], opleiding=p['school'], lichting=p['entry'],
                              leeftijd_eerste_slot=p['age'], instroom=p['entryRating'],
                              eerste_contract=p.get('signed'), rating_contract=p.get('pro'),
                              hoogste_slot_of_opening=p['high_all'], hoogste_betaalde_opening=p['high'] or None,
                              **{f'eerste_opening_{g}':p.get(f'eerste_{g}') for g in GRADES},
                              minuten=p['minutes'], status=p['last_job'], rating=p['last_rating']))
    for name,rows in [('lichtingsgroei',cohorts),('topwissel',tops),('aansluiting',checks),('topgevallen',cases),('gestopt',closed)]:
        if not rows:
            (out / (name+'337.csv')).write_text('id;naam\n')
            continue
        with (out / (name+'337.csv')).open('w',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';')
            writer.writeheader()
            for row in rows:
                writer.writerow({k:round(v,5) if isinstance(v,float) else v for k,v in row.items()})
    return build,seed,end,cohorts,tops,checks,cases,closed


def fmt(n, signed=False):
    if n is None:
        return '—'
    return format(n, '+.2f' if signed else '.2f').replace('.',',')


def report(build, seed, end, rows, tops, checks, cases, closed):
    allages = [r for r in rows if r['leeftijd_eerste_slot']=='alle']
    last = sorted((r for r in allages if r['gevolgd']+r['lichting']==end+1),key=lambda r:(r['lichting'],r['opleiding']))
    signed = sum(r['contract_ooit'] for r in last)
    stopped = sum(r['gestopt_na_contract'] for r in last)
    played = sum(r['officieel_ooit'] for r in last)
    finished = sum(r['gestopt_na_debuut'] for r in last)
    check(stopped==len(closed) and finished==sum(r['minuten']>0 for r in closed),'Onvolledige loopbanen')
    high = [c for c in cases if c['eerste_opening_90']]
    starters = [c for c in high if c['instroom']>=90]
    if stopped:
        example = max(closed,key=lambda c:c['minuten'])
        text = f"De [afgesloten contractloopbanen](gestopt337.csv) eindigden uiterlijk op {max(c['leeftijd_stop'] for c in closed)}-jarige leeftijd. "
        if finished:
            text += (f"De meeste officiële clubminuten in die groep had {example['naam']} ({example['opleiding']}). "
                     f"Instroom in S{example['lichting']}, eerste contract in S{example['contract']}, "
                     f"debuut in S{example['debuut']}, in totaal {fmt(example['minuten'])} minuten en "
                     f"gestopt in S{example['stop']} op {example['leeftijd_stop']}-jarige leeftijd.")
    else:
        text = 'Er is nog geen afgesloten spelersloopbaan na een eerste contract in deze lichtingen.'
    msg = [
        '# Wat blijft er van een jeugdlichting over?',
        '',
        f'S1 t/m S{end}, met de opening van S{end+1} na de afwikkeling. '
        f'Startwaarde {seed}, rekenkern `{build}`.',
        '',
        f'Van de **{sum(r["aantal"] for r in last):,} leerlingen** tekenden er {signed} een eerste contract. '.replace(',','.') +
        f'{played} maakten officiële clubminuten. In het stoparchief staan {stopped} van die {signed} '
        f'contractspelers, van wie {finished} met een officieel clubdebuut. '
        f'Voor {signed-stopped} contractspelers is het einde nog onbekend.', '', text,
        '',
        '## Wat gebeurt er na de instroom?',
        '',
        'Na het aantal leerlingen staan de eerste contracten en debuten in het eerste seizoen en de betaalde banen op de volgende openingsdag. '
        'De overige cijfers volgen elke lichting tot de laatste opening. Lees die laatste kolommen alleen samen met de volgduur.',
        '',
        '| School | Lichting | Aantal | Contract jaar 1 | Debuut jaar 1 | Baan na jaar 1 | Jaren gevolgd | Nog leerling | Vrij | Betaald | Gestopt zonder / na contract |',
        '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
    for r in last:
        a = next(v for v in allages if v['gevolgd']==1 and (v['lichting'],v['opleiding'])==(r['lichting'],r['opleiding']))
        msg.append(f"| {r['opleiding']} | S{r['lichting']} | {r['aantal']} | {a['contract_ooit']} | "
                   f"{a['officieel_ooit']} | {a['betaald']} | {r['gevolgd']} | {r['nog_leerling']} | "
                   f"{r['vrij_zonder_contract']+r['vrij_na_contract']} | {r['betaald']} | "
                   f"{r['gestopt_zonder_contract']} / {r['gestopt_na_contract']} |")
    msg.extend(['',
        '## Wie blijft en wie groeit?',
        '',
        'Een hoger gemiddelde bij betaalde spelers kan al bij instroom zichtbaar zijn. '
        'Selectie meet het startverschil tussen wie later betaald speelt en de hele lichting. '
        'Groei meet de verandering bij precies die latere werknemers sinds hun instroom. '
        'De som verklaart het verschil met het begingemiddelde, afgezien van afronding.',
        '',
        '| Opleiding | Lichting | Na jaren | Start allen | Start van wie nu werkt | Nu betaald, gemiddelde | Selectie | Groei |',
        '|---|---|---:|---:|---:|---:|---:|---:|'])
    for area in AREAS:
        for i in sorted({1, max(1,end-1),end}):
            for r in allages:
                if r['opleiding']==area and r['lichting']==i and r['gevolgd'] in {1,end-i+1}:
                    msg.append(f"| {area} | S{i} | {r['gevolgd']} | {fmt(r['start'])} | "
                               f"{fmt(r['baan_start'])} | {fmt(r['baan_nu'])} | "
                               f"{fmt(r['baan_selectie'],True)} | {fmt(r['baan_groei'],True)} |")
    if end>=10:
        msg.extend(['', 'Voor de vergelijking van de eerste en tweede helft tellen we alleen het instroomjaar. '
                    'De extra regel laat zien hoe zwaar de eerste lichting meeweegt.',
                    '', '| Opleiding | Lichtingen | Aantal | Eerste contract | Officieel debuut |',
                    '|---|---|---:|---:|---:|'])
        for area in AREAS:
            for a,b in [(1,5),(2,5),(6,10)]:
                q = [r for r in allages if a<=r['lichting']<=b and r['opleiding']==area and r['gevolgd']==1]
                n = sum(r['aantal'] for r in q)
                values = [sum(r[k] for r in q) for k in ('contract_ooit','officieel_ooit')]
                msg.append(f'| {area} | S{a}–S{b} | {n} | '+ ' | '.join(f'{v} ({fmt(100*v/n)}%)' for v in values)+' |')
    if end>1:
        msg.extend(['', 'Van iedere lichting bekijken we hieronder de leerlingen die bij de eerste jaarafsluiting 18 jaar waren. '
            'Iedereen krijgt één seizoen. Een vrijgekomen speler kan later alsnog tekenen.',
            '', '| School | Lichting | Aantal | Contract | Debuut | Start allen | Groei bij latere werknemers |',
            '|---|---|---:|---:|---:|---:|---:|'])
        for r in rows:
            if r['leeftijd_eerste_slot']==18 and r['gevolgd']==1:
                msg.append(f"| {r['opleiding']} | S{r['lichting']} | {r['aantal']} | {r['contract_ooit']} | "
                           f"{r['officieel_ooit']} | {fmt(r['start'])} | {fmt(r['baan_groei'],True)} |")
    msg.extend(['',
        '## Wie volgt de top op?',
        '',
        f'Bij een seizoensopening stond de rating van {len(high)} unieke jeugdspelers met een contract op 90 of hoger. '
        f'Bij {len(starters)} van hen was dat bij instroom al zo. '
        'Een grens is een meetpunt. Er is geen voorgeschreven aantal.',
        '',
        '| Betaald | Begin S1 | Laatste opening | Daarvan jeugd | Eerste keer uit startbestand | Eerste keer uit doorstart | Eerste keer uit jeugd | Daarvan ingestroomd onder grens | Gestopt |',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|'])
    for grade in GRADES:
        sub = [v for v in tops if v['grens']==grade]
        total = lambda key: sum(x[key] for x in sub)
        msg.append(f"| {grade}+ | {sub[0]['begin']} | {sub[-1]['eind']} | {sub[-1]['eind_jeugd']} | "
                   f"{total('voor_het_eerst_startbestand')} | {total('voor_het_eerst_doorstart')} | "
                   f"{total('voor_het_eerst_jeugd')} | {total('jeugd_onder_grens_bij_instroom')} | {total('gestopt')} |")
    if high:
        c = min(high,key=lambda p:(p['instroom'],p['eerste_opening_90'],p['id']))
        msg.extend(['', f"{c['naam']} begon in S{c['lichting']} bij {c['opleiding']} op {c['instroom']}. "
            f"Bij het eerste contract stond hij op {c['rating_contract']}. Op de openingsdag van S{c['eerste_opening_90']} "
            f"zat hij voor het eerst met een contract op 90 of hoger. Zijn hoogste waarde op die peildagen was {c['hoogste_betaalde_opening']}."])
    msg.extend(['',
        'Eerste keer telt iedere speler na de eerste opening eenmaal per grens. Gestopt telt alleen wie vanuit een betaalde '
        'plek boven of op de grens rechtstreeks het stoparchief inging. De jaarregels scheiden terugkeer, vrije spelers en terugval.',
        '',
        '## Controle en grenzen',
        '',
        f'- Alle {sum(t["stop"] for t in checks)} uitgeschreven spelers zijn op nummer en stopjaar vergeleken met '
        'het stoparchief. De opleidingsgroep volgt de school, ook bij verhuur, emigratie of een vrije periode. '
        'Een doorstart kan nieuwe lokale spelers opleveren buiten de opleidingen.',
        '- Bij de clubs in de acht landen ontstaat de eerste lichting na de eerste opening. De instroomrating komt uit het opleidingsdossier. '
        'De leeftijd geldt bij de eerste jaarafsluiting. Een betaald contract kan bij een club in de acht landen of bij een externe werkgever zijn.',
        '- De minuten per seizoen sluiten per speler aan op de officiële clubopstellingen. Interlands en geraamde externe '
        'minuten tellen niet mee. De opstellingen tonen geen afgewezen biedingen. Een seizoensopening vangt geen tussentijdse piek.',
        '- Punt 269 blijft begrensd door de waarnemingsduur. Volg de overgebleven eerste lichtingen verder tot hun uitstroom. '
        'Eén reeks bewijst geen oorzakelijk effect van opleidingsinvesteringen of een structurele trend.',
        '',
        'De detailbestanden bevatten [alle leeftijden en gelijke volgduren](lichtingsgroei337.csv), '
        '[de jaarlijkse topwissels](topwissel337.csv), [de individuele gevallen vanaf 85 bij instroom, eerste contract, slot of opening](topgevallen337.csv) '
        'en [de aansluiting per jaar](aansluiting337.csv). De rij ‘alle’ telt alle leeftijdsgroepen samen. '
        'Een lege gemiddelde waarde betekent dat de groep leeg is.'])
    return '\n'.join(msg)+'\n'


if __name__ == '__main__':
    if len(sys.argv) not in (3,4):
        raise SystemExit(__doc__)
    source, out = map(Path,sys.argv[1:3])
    if source.resolve()==out.resolve():
        raise SystemExit('Gebruik een aparte uitvoermap.')
    result = run(source, out, int(sys.argv[3]) if len(sys.argv)==4 else None)
    (out/'jeugd337.md').write_text(report(*result))
    print(out/'jeugd337.md')
