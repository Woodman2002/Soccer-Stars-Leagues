"""Financial board dossiers. Read only the trusted, local run's own V8 files.

Run after dossier43.mjs, clubonderzoek43.py, economie44.py and posten44.py.
The CSV retains missing values. Neither a projection nor a bid is a payment.
"""
import csv
import gzip
import json
import statistics
import subprocess
import sys
from collections import defaultdict
from pathlib import Path


def load(path):
    with gzip.open(path, 'rt', encoding='utf8') as f:
        return json.load(f)


def lines(path):
    with gzip.open(path, 'rt', encoding='utf8') as f:
        for line in f:
            yield json.loads(line)


def rows(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter=';')


def grouped(path):
    groups = defaultdict(list)
    if path.exists():
        for r in rows(path):
            groups[int(r['S']), r['id']].append(r)
    return groups


def value(r, key):
    x = r.get(key)
    return None if x is None or x=='' else int(x)


def euros(n):
    return round(1000*n) if n is not None else None


# Deserialize only our observer's checkpoints, never player saves. Opening
# profiles are read before any decisions, projects from the dated history
# at the following opening. No engine function runs during this analysis.
EXTRACT = """
const fs=require('node:fs'),z=require('node:zlib'),v8=require('node:v8');
const [file,build,year,seed]=process.argv.slice(1);
const raw=fs.readFileSync(file),snap=v8.deserialize(file.endsWith('.gz')?z.gunzipSync(raw):raw);
if(snap.build!==build||snap.w.seed!==+seed||snap.w.year!==+year||snap.w.day!==0||
   !snap.w.unemployed20||snap.w.owner21?.active||snap.w.coach)throw Error('Geen bijbehorende waarnemersopening');
const result={};
for(const [id,t] of Object.entries(snap.w.teams)){
 const b=t.board20;
 result[id]={board:b,projects:(t.projects9||[]).filter(p=>p[0]===+year-1),
   prior:t.site37?.mode,medical:t.support35?.medical,academy:t.support35?.academy};
}
process.stdout.write(JSON.stringify(result))
"""


def opening(src, year):
    snap = load(src/f'season-{year}-opening.json.gz')
    path = src/f'before-{year}-0.v8.gz'
    if year>1 and not path.exists():
        path = src/f'after-{year-1}.v8'
    profiles = {}
    if path.exists():
        profiles = json.loads(subprocess.check_output(
            ['node', '-e', EXTRACT, str(path), snap['build'], str(year), str(snap['seed'])]))
        assert set(profiles)==set(snap['clubs'])
    for c, club in snap['clubs'].items():
        if c not in profiles:
            profiles[c] = {'board':club.get('board20') or club.get('board44')}
    return snap['clubs'], profiles


def year_data(src, year):
    trace, moves, logs = (defaultdict(list) for _ in range(3))
    for x in lines(src/f'continuity-{year}.jsonl.gz'):
        if x[0]==year:
            trace[x[3]].append(x)
    for x in lines(src/f'herstel-{year}.jsonl.gz'):
        if x['year']==year:
            logs[x['id']].append(x)
    for x in load(src/f'season-{year}-players.json.gz')['market']:
        if x[0]==year:
            if x[4] in trace:
                moves[x[4]].append((x[1],'uit',x[3],euros(x[6]),x[7]))
            if x[5] in trace:
                moves[x[5]].append((x[1],'in',x[3],euros(x[6]),x[7]))
    return trace, logs, moves, load(src/f'season-{year}-cash.json.gz')['clubs']


FACILITY = {'medical':'zorg', 'academy':'opleiding', 'training':'training', 'commerce':'commercie',
            'scouting':'scouting', 'stand':'tribune'}
RULINGS = {'ban':'transferverbod', 'plan':'herstelplan', 'limit':'uitgavenlimiet', 'refuse':'hogere licentie geweigerd',
           'points':'puntenaftrek', 'drop':'verplichte degradatie', 'oversight':'verscherpt toezicht',
           'warning':'waarschuwing', 'clear':'hersteld', 'bankrupt':'faillissement'}


def label(e):
    if e['event']=='review':
        return 'krediet',euros(e['credit']['amount'])
    return FACILITY.get(e.get('kind'),'gebouw'),euros(e['terms']['sale'])


def dossier(x, t, board, following, after, trace, logs, moves, ledger, financial, bank, postings):
    y,c = int(x['S']),x['id']
    d = lambda k:value(x,k)
    b = board.get('board') or {}
    projects = after.get('projects')
    begin = next(e for e in logs if e['event']=='opening')
    plan = begin['years'][0]
    assert plan['year']==y and d('vrij')==euros(begin['free']) and d('kas')==euros(t['cash'])
    profile = lambda key:b.get(key)
    shortfall = (plan.get('first') or {}).get('day')
    nextgap = next((p for p in begin['years'][1:] if p['first']),None)
    overdue = euros(begin['players']+begin['coach'])
    if overdue:
        risk='open loon'
    elif d('vrij')<0:
        risk='negatief na reserveringen'
    elif begin['pending'] or d('fit_open')<5:
        risk='deelname onzeker'
    elif shortfall is not None or plan['cash']<0:
        risk='tekort in basisraming'
    elif plan['downside']<0:
        risk='tekort bij tegenval'
    else:
        risk='raming blijft gedekt'
    # 'day' is the daily closing snapshot. Do not mix in cash or a
    # replacement team from the bankruptcy settlement as a recovery.
    failed = bool(d('failliet'))
    observations = [r for r in trace if not r[14] and (not failed or r[1]<(d('dag') or 173) or d('dag')==172)]
    first = lambda test: next((r[1] for r in observations if test(r)),None)
    cashgap = first(lambda r:r[4]<r[5]+r[6])
    caution = first(lambda r:r[8]>=2)
    trouble = min((i for i in [cashgap,caution] if i is not None),default=None)
    recovered = None if trouble is None else first(lambda r:r[1]>trouble and r[8]<2 and r[4]>=0 and not(r[5] or r[6]))
    relapse = None if recovered is None else first(lambda r:r[1]>recovered and (r[8]>=2 or r[4]<r[5]+r[6]))
    # A proposal on a distressed day can be compared with the subsequent
    # books, but its existence does not prove that the board rejected it.
    offers = [e for e in logs if (e['event']=='review' and e['credit'].get('ok') or
              e['event']=='alternative' and (e.get('terms') or {}).get('sale',0)>0)]
    changes = []
    # Signing day, not the opening of the offer or the following season's
    # transfer of rights. Include a same-season failure only if paid.
    media = ledger.get('media44') or {}
    advance = d('voorschot_media')
    media_day = media.get('day') if advance else None
    if advance:
        assert media['year']==y and media['status'] in ('signed','lost')
        assert advance==euros(media['advance'])==euros(ledger['investor'])
        assert isinstance(media_day,int) and 2<=media_day<=media['until']
        changes.append((media_day,'voorschot op mediarechten',advance))
    refunds = [e for e in logs if e['event']=='cancel' and e['refund']>0 and not e['forced']]
    for e in refunds:
        if not (failed and e['day']==d('dag')):
            changes.append((e['day'],'bouwrestitutie '+FACILITY[e['kind']],euros(e['refund'])))
    sale = [e for e in logs if e['event']=='sale' and e['ok']]
    for e in sale:
        what = 'verkoop '+FACILITY.get(e['before']['kind'],'gebouw')
        if e.get('liquidating') or failed and e['day']==d('dag'):
            what='verkoop op dag uitspraak'
        changes.append((e['day'],what,euros(e['receipt']['price'])))
    for p in postings:
        if p['post']=='principal20' and p['koppeling']=='opname':
            changes.append((int(p['dag']),'lening',int(p['bedrag'])))
    for day, direction, name, amount, kind in moves:
        if direction=='uit' and amount>0:
            changes.append((day,'vergoeding voor '+name,amount))
    # Count only observed downward changes. Department states may be
    # missing when a facility is no longer owned, or after a restart.
    previous = begin['site'].get('mode')
    for r in observations:
        current = (r[28].get('site') or {}).get('mode')
        if current is None:
            continue
        if previous is not None and current<previous:
            changes.append((r[1],'lager onderhoud waargenomen',None))
        previous=current
    for key,text in [('medical','medisch'),('academy','opleiding')]:
        option = after.get(key)
        if option and option.get('year')==y and option['mode']<option['previous']:
            changes.append((option['day'],'lager budget '+text,None))
    changes.sort(key=lambda z:z[0])
    action = next((a for a in changes if trouble is not None and a[0]>=trouble and
                   (recovered is None or a[0]<=recovered) and a[1]!='verkoop op dag uitspraak'),None)
    alternative = next((e for e in offers if trouble is not None and e['day']>=trouble and
                   (recovered is None or e['day']<=recovered) and (not action or e['day']<=action[0]) and
                   (not action or not action[1].endswith(label(e)[0]) and
                    not (action[1]=='lening' and label(e)[0]=='krediet'))),None)
    largest = max((a for a in moves if a[1]=='in' and a[3]>0),key=lambda a:a[3],default=None)
    project = max(projects or [],key=lambda r:r[4],default=None)
    start = min((i for i in [largest[0] if largest else None,project[1] if project else None] if i is not None),default=None)
    signal = next((r for r in reversed(observations) if start is not None and r[1]<start), None)
    if start==0:
        signal = trace[0]
    return dict(S=y,id=c,club=x['club'],land=x['land'],niveau=x['opening'],groep=x['vaste_groep'],
        bestuur=b.get('name'),risico=profile('risk'),financieel=profile('finance'),schuldvoorkeur=profile('debt'),
        investering=profile('investment'),geduld=profile('patience'),
        wissel=int(b.get('name')!=after['board']['name']) if b.get('name') and after.get('board') else None,
        kas=d('kas'),toezicht_open=begin['watch'],schuld=d('schuld'),gereserveerd=d('vast'),open_loon=overdue,vrij=d('vrij'),
        fit=d('fit_open'),loonruimte=euros(t['annualCapacity']-t['annualWages']),
        risico_open=risk,eerste_tekort=shortfall,laagste_raming=euros(plan['deepest']['cash']),
        raming=euros(plan['cash']),tegenval=euros(plan['downside']),
        later_tekort=('S'+str(nextgap['year'])+' d'+str(nextgap['first']['day'])) if nextgap else None,
        aankopen=euros(ledger.get('signings',0)),contractkosten=euros(ledger.get('fees',0)),
        grootste_aanwinst=largest[2] if largest else None,dag_aanwinst=largest[0] if largest else None,
        prijs=largest[3] if largest else None,projecten_netto=euros(ledger.get('projects',0)),
        grootste_project=FACILITY[project[2]] if project else None,dag_project=project[1] if project else None,
        aanneemsom=euros(project[4]) if project else None,peildag=signal[1] if signal else None,
        kas_voor=euros(signal[4]-signal[5]-signal[6]) if signal else None,
        eerste_toets=value(financial,'eerste_toets'),kandidaten=value(financial,'kandidaten'),
        betaalbezwaar=value(financial,'budget'),geweigerd=value(financial,'toestemming_nee'),
        voorschot_media=advance,dag_media=media_day,afgestaan=d('afgestaan'),
        lening=value(bank,'opname'),aflossing=value(bank,'afgelost'),herstart=value(bank,'herstart'),
        schuld_slot=value(bank,'schuld_slot'),verkoop=d('verkoop'),transfer_netto=d('transfer'),
        eerste_saldo_onder_loon=cashgap,waarschuwing_of_zwaarder=caution,druk=trouble,
        maatregel=action[1] if action else None,maatregeldag=action[0] if action else None,
        dagen_tot_actie=action[0]-trouble if action else None,bedrag=action[2] if action else None,
        alternatief=label(alternative)[0] if alternative else None,alternatiefdag=alternative['day'] if alternative else None,
        alternatiefbedrag=label(alternative)[1] if alternative else None,
        noodverkoop=d('nood'),afkoop=euros(ledger.get('serviceExit44',0)),
        laagste_na_loon=d('kortst'),loon_te_laat=d('loon_te_laat'),zwaarste=d('zwaarste'),
        hersteld_dag=recovered,terugval=relapse,inschrijving=d('deelname'),duels=d('duels'),
        exploitatie=d('gewoon_opbouw'),resultaat=d('resultaat'),boekslot=d('boekslot'),
        besluit=x['jaarbesluit'],failliet=int(failed),volgende_kas=d('volgende_kas'),
        vrij_volgend=euros(following['free']),open_loon_volgend=euros(following['players']+following['coach']),fit_volgend=d('volgende_fit17'))


def eurotext(n):
    return 'onbekend' if n is None else ('−' if n<0 else '')+'€ '+f'{abs(n):,}'.replace(',','.')


def table(header, items):
    columns = len(header.split('|'))
    result=['| '+header.replace('|',' | ')+' |','|'+'---|'*columns]
    for fields in items:
        assert len(fields)==columns
        result.append('| '+' | '.join('—' if v is None else str(v) for v in fields)+' |')
    return '\n'.join(result)


def name(r):
    return f"{r['club']} in S{r['S']}"


def ends(r):
    final = f"Het jaarbesluit luidde {RULINGS[r['besluit']]}. " if r['besluit'] in RULINGS else ''
    if r['failliet']:
        return final+'De volgende opening hoort bij de nieuwe rechtspersoon.'
    return final+f"Het resultaat was {eurotext(r['resultaat'])}. De kas sloot op {eurotext(r['boekslot'])}, met {eurotext(r['schuld_slot'])} lening. Bij de volgende opening bleef na reservering {eurotext(r['vrij_volgend'])} over."


def invested(r):
    return bool(r['grootste_project'] or r['grootste_aanwinst'])


def stable(r):
    return not (r['failliet'] or r['loon_te_laat'] or r['noodverkoop'] or r['zwaarste']>=2) and r['boekslot']>=0


def example(r):
    costs = []
    if r['grootste_aanwinst']:
        costs.append((r['dag_aanwinst'],f"de komst van {r['grootste_aanwinst']} voor {eurotext(r['prijs'])}"))
    if r['grootste_project']:
        costs.append((r['dag_project'],f"de opdracht voor {r['grootste_project']} van {eurotext(r['aanneemsom'])}"))
    text = [f"**{name(r)}** begon met {eurotext(r['vrij'])} na reserveringen. De raming kwam uit op {eurotext(r['raming'])}, bij tegenval op {eurotext(r['tegenval'])}."]
    if r['bestuur']:
        risk = str(r['risico']).replace('.',',')
        text.append(f"De voorzitter bij opening was {r['bestuur']} met risicovoorkeur {risk}.")
    if costs:
        text.append('Het register vermeldt '+' en '.join(f'op dag {d} {s}' for d,s in sorted(costs))+'.')
        if r['peildag'] is not None:
            text.append(f"Op de voorafgaande peiling van dag {r['peildag']} was de kas na achterstallig loon {eurotext(r['kas_voor'])}.")
    if r['voorschot_media']:
        text.append(f"Op dag {r['dag_media']} ontving de club {eurotext(r['voorschot_media'])} voor een deel van de mediarechten van het volgende seizoen.")
    if r['lening']:
        text.append(f"De club nam {eurotext(r['lening'])} op.")
    if r['aflossing']:
        text.append(f"De club loste {eurotext(r['aflossing'])} af.")
    if r['noodverkoop']:
        text.append(f"Verkoop van voorzieningen bracht {eurotext(r['noodverkoop'])} op.")
    text.append(ends(r))
    return ' '.join(text)


def pair(cases):
    good = [r for r in cases if stable(r) and (r['resultaat'] or 0)>0]
    bad = [r for r in cases if r['loon_te_laat'] or r['failliet'] or (r['resultaat'] or 0)<0]
    # Compare under the same known risk at opening. Prefer the same
    # year and tier. Avoid treating the pair as a counterfactual.
    prior = defaultdict(list)
    for x in good:
        prior[x['risico_open']].append(x)
    best = None
    for b in bad:
        for a in prior[b['risico_open']]:
            if a['id']==b['id']:
                continue
            key = (a['niveau']!=b['niveau'],a['S']!=b['S'],
                   not (b['loon_te_laat'] or b['failliet']),a['land']!=b['land'],
                   abs(a['vrij']-b['vrij'])/(1+abs(a['vrij'])+abs(b['vrij'])))
            if best is None or key<best[0]:
                best = (key,a,b)
    return best and best[1:]


def section(r):
    if r['eerste_saldo_onder_loon']==r['druk']:
        trigger = 'de kas na open loon negatief'
    else:
        trigger = 'minstens een waarschuwing zichtbaar'
    text = [f"**{name(r)}**. Op dag {r['druk']} was {trigger}."]
    if r['maatregel']:
        amt = f" ({eurotext(r['bedrag'])})" if r['bedrag'] is not None else ''
        text.append(f"Op dag {r['maatregeldag']} zien we {r['maatregel']}{amt}.")
    else:
        text.append('Tot een eventueel herstel is binnen het jaar geen van de genoemde kasmaatregelen waargenomen.')
    if r['alternatief']:
        text.append(f"Op dag {r['alternatiefdag']} stond in het dossier ook {r['alternatief']} voor {eurotext(r['alternatiefbedrag'])}.")
    if r['hersteld_dag'] is not None:
        text.append(f"Op dag {r['hersteld_dag']} was er geen roodstand, open loon of lopende waarschuwing meer.")
        if r['terugval'] is not None:
            text.append(f"Op dag {r['terugval']} trad opnieuw druk op.")
    else:
        text.append('Volledig herstel was dit jaar niet meer zichtbaar op een latere peiling.')
    text.append(ends(r))
    return ' '.join(text)


def report(data, end):
    risk = defaultdict(list)
    clubs = defaultdict(list)
    for r in data:
        risk[r['risico_open']].append(r)
        clubs[r['id']].append(r)
    count = lambda rows,test:sum(bool(test(r)) for r in rows)
    def summary(tag, rows):
        troubled = [r for r in rows if r['druk'] is not None]
        return [tag,len(rows),count(rows,invested),len(troubled),count(troubled,lambda r:r['maatregel']),
                count(troubled,lambda r:r['hersteld_dag'] is not None),count(troubled,lambda r:r['terugval'] is not None),
                count(rows,lambda r:r['loon_te_laat']),count(rows,lambda r:r['failliet'])]
    years = [(str(i),[r for r in data if r['S']==i]) for i in range(1,end+1)]
    parts = [(f'S{start}–{min(end,start+4)}',[r for r in data if start<=r['S']<start+5]) for start in range(1,end+1,5)]
    n = count(data,lambda r:r['bestuur'])
    changes = count(data,lambda r:r['wissel'])
    text = [
        '# Financiële keuzes van de besturen',
        f"De gegevens beslaan {len(data)} clubjaren bij {len(clubs)} clubs. Voor {n} clubjaren is het openingsbestuur bekend. Bij {changes} vergelijkingen is de naam bij de volgende opening anders. De profielwaarden in clubbeleid-geld44.csv staan op de oorspronkelijke schaal van nul tot één. Een voorkeur is geen bewijs van een handeling of de persoonlijke reden ervoor.",
        '## Wat was vooraf zichtbaar?',
        'De eerste toepasselijke toestand bepaalt de groep, in de volgorde open loon, negatieve ruimte na reservering, nog onzekere deelname, een tekort op een geraamde betaaldag of aan het einde van het eerste jaar, en een tekort uitsluitend bij tegenval. Onder onzekere deelname vallen een open inschrijving en minder dan vijf inzetbare spelers. De andere clubjaren blijven binnen deze raming gedekt. De aparte kolommen tonen overlap en latere contractjaren. De vrije kas houdt rekening met oude lonen, koopverplichtingen en bindende facturen. Een toekomstige tegenvaller of een verwachte toelating is geen kasboeking.',
        table('Bij opening|Clubjaren|Investering|Druk|Maatregel|Herstel|Terugval|Loon te laat|Failliet',
              [summary(group,items) for group,items in sorted(risk.items())]),
        table('Periode|Clubjaren|Investering|Druk|Maatregel|Herstel|Terugval|Loon te laat|Failliet',
              [summary(k,items) for k,items in years+parts]),
        'Investering telt een betaalde spelersovergang, inclusief huur, of een gedateerde bouwopdracht. De transfersom kan nog een uitgestelde termijn bevatten. De jaarrekening toont de netto kasstroom afzonderlijk. De dichtstbijzijnde peiling vóór de eerste van de twee grootste uitgaven is een tijdsaanduiding. Er kunnen nog tussenliggende betalingen zijn.',
        '## Verschillende gevolgen bij vergelijkbare uitgangspositie'
    ]
    known = [r for r in data if r['risico'] is not None]
    if known:
        mid = statistics.median(r['risico'] for r in known)
        below = [r for r in known if r['risico']<mid]
        above = [r for r in known if r['risico']>mid]
        equal = [r for r in known if r['risico']==mid]
        text.extend([f"De waargenomen mediaan van de risicovoorkeur is {str(mid).replace('.',',')}. Het profiel wordt vóór de beslissingen gemeten. Clubomvang, speelsterkte en financiële mogelijkheden verschillen tussen de groepen. Een verband zou op zichzelf geen effect van de voorzitter aantonen.",
            table('Voorkeur|Clubjaren|Investering|Lening|Extra aflossing|Vastgoed verkocht|Winst|Verlies',
                  [[k,len(g),count(g,invested),count(g,lambda r:r['lening']),count(g,lambda r:r['extra_aflossing']),
                    count(g,lambda r:r['noodverkoop']),count(g,lambda r:(r['resultaat'] or 0)>0),
                    count(g,lambda r:(r['resultaat'] or 0)<0)] for k,g in [('Onder mediaan',below),('Op mediaan',equal),('Boven mediaan',above)] if g])])
    investments = [r for r in data if invested(r)]
    examples = pair(investments)
    if examples:
        text.append(f"Beide clubjaren vallen bij aanvang in de groep ‘{examples[0]['risico_open']}’. Bij de selectie kregen hetzelfde openingsniveau en hetzelfde seizoen voorrang. De eerste club sloot met winst zonder gemeten betalingsachterstand, noodverkoop of waarschuwing. Bij de tweede volgde verlies, loonachterstand of opheffing. Een investering hoeft dat verschil niet te hebben veroorzaakt.")
        text.extend(example(r) for r in examples)
    else:
        text.append('Er is geen paar van twee verschillende investerende clubs uit dezelfde openingsgroep met de beschreven uiteenlopende uitkomsten.')
    text.extend(['## Reserves, aflossingen en nieuwe verplichtingen',
        table('Periode|Met leningopname|Slot met schuld|Extra aflossing|Mediane vrije kas|Winst na investering|Verlies na investering',
            [[k,count(g,lambda r:r['lening']),count(g,lambda r:r['schuld_slot']),count(g,lambda r:r['extra_aflossing']),
              eurotext(round(statistics.median(r['vrij'] for r in g))),count(g,lambda r:invested(r) and (r['resultaat'] or 0)>0),
              count(g,lambda r:invested(r) and (r['resultaat'] or 0)<0)] for k,g in parts]),
        'De leningopnamen sluiten het krediet van een nieuwe rechtspersoon uit. De verplichte aflossing is geen eigen beleidskeuze. Extra aflossing is afzonderlijk vastgelegd. Resultaat volgt uit de verandering in eigen vermogen na aanpassing voor aandeelhoudersgeld.'])
    for title,key in [('Grootste extra aflossing','extra_aflossing'),('Grootste gewone leningopname','lening')]:
        case=max(data,key=lambda r:r[key] or 0)
        if case[key]:
            text.append(f"**{title} van {eurotext(case[key])}.** "+example(case))
    text.extend(['## Wat volgde op financiële druk?',
        'Druk begint op de eerste peiling met een negatieve kas na open loon of ten minste een waarschuwing. Dit kan bij een gedekte roodstand voorkomen. De eerste zichtbare maatregel is een nieuwe lening, een geboekt voorschot op mediarechten, betaalde uitstroom van een speler, terugbetaling na vrijwillige bouwstop, verkoop van een voorziening of een lager budget voor onderhoud, zorg of opleiding. Een verkoop op de dag van een uitspraak telt niet als vrijwillige herstelpoging. Bij de voorzieningen kan een peiling de wijziging later tonen dan de beslisdag. Het tijdsverband bewijst geen opzet.',
        'Herstel vraagt op een latere dag een niet-negatieve kas, geen open loon en hoogstens het niveau volgen. Terugval is een latere herhaling van druk binnen hetzelfde seizoen. Niet ieder jaar bevat na een eerste signaal nog een waarneming. De boedelkas en het herstartkrediet gelden niet als herstel van de oude organisatie.'])
    deposits = [r for r in data if r['voorschot_media']]
    early_deposits = [r for r in deposits if r['dag_media']==2]
    text.append(f"Bij {len(deposits)} clubjaren ontving de club een voorschot op mediarechten. Daarvan vielen er {len(early_deposits)} op dag 2, voor in totaal {eurotext(sum(r['voorschot_media'] for r in early_deposits))}. Een eerdere reservering telt niet als betaling. De afdracht hoort bij het volgende seizoen. Een voorschot vóór de eerste gemeten druk telt wel als ontvangst en valt buiten de tabel met reacties op een tekort.")
    pressured = [r for r in data if r['druk'] is not None]
    early=[r for r in pressured if r['druk']<17]
    if early:
        lines=[]
        for tag,test in [('Vóór dag 17',lambda d:d is not None and d<17),
                         ('Op dag 17',lambda d:d==17),('Later',lambda d:d is not None and d>17),
                         ('Niet gezien',lambda d:d is None)]:
            group=[r for r in early if test(r['maatregeldag'])]
            lines.append([tag,len(group),count(group,lambda r:r['inschrijving']),count(group,lambda r:r['duels']),
                          count(group,lambda r:r['hersteld_dag'] is not None),count(group,lambda r:r['failliet'])])
        text.extend([f"Bij {len(early)} clubjaren lag de eerste feitelijke druk vóór de inschrijving. De tabel scheidt de acties van dag 17 omdat de volgorde binnen die dag niet voor elke beslissing vaststaat.",
                     table('Eerste waarneming maatregel|Clubjaren|Ingeschreven|Gespeeld|Hersteld binnen jaar|Failliet',lines)])
    for title, choose in [
        ('Zichtbare handeling en vervolgens herstel',lambda r:r['maatregel'] and r['hersteld_dag'] is not None and r['terugval'] is None),
        ('Handeling zonder zichtbaar later herstel of met terugval',lambda r:r['maatregel'] and (r['hersteld_dag'] is None or r['terugval'] is not None)),
        ('Andere mogelijkheid zonder waargenomen maatregel',lambda r:not r['maatregel'] and r['alternatief'])]:
        items = [r for r in pressured if choose(r)]
        text.append(f"### {title} ({len(items)} clubjaren)")
        if not items:
            text.append('Binnen deze meetperiode is geen bijpassend geval gevonden.')
        if items:
            text.append(section(max(items,key=lambda r:(bool(r['alternatief']),bool(r['loon_te_laat']),-r['laagste_na_loon']))))
    full = sorted([g for g in clubs.values() if all(stable(r) and r['exploitatie']>=0 and r['inschrijving'] for r in g)],
                  key=lambda g:(min(r['vrij'] for r in g),g[0]['id']))
    text.extend(['## Clubs met doorlopend gedekte exploitatie',
        f"{len(full)} clubs speelden alle gemeten jaren met inschrijving, niet-negatieve gewone exploitatie op basis van opgebouwd spelersloon, een niet-negatief boekslot en zonder geconstateerde loonachterstand, noodverkoop, faillissement of waarschuwing. Deze strikte omschrijving geeft geen ranglijst van bestuurskwaliteit. De tabel toont tot vijf van die clubs met de kleinste minimale vrije kas."])
    if full:
        text.append(table('Club|Openingsniveau|Laagste vrije kas|Jaren met investering|Gewone exploitatie samen|Laatste schuld',
              [[g[0]['club'],g[0]['niveau'],eurotext(min(r['vrij'] for r in g)),count(g,invested),
                eurotext(sum(r['exploitatie'] for r in g)),eurotext(g[-1]['schuld_slot'])] for g in full[:5]]))
    text.append('De gegevens combineren de openingskopieën, de contractraming, de dagmetingen, het marktregister, de projectgeschiedenis, de kredietoffertes, de boekingen en de jaarbesluiten. Een andere mogelijkheid is een waargenomen kredietofferte of waarde bij verkoop van een voorziening. Dat is geen door het bestuur afgewezen transactie. Een lege cel geeft geen waarneming of een niet toepasselijke gebeurtenis. Bij het uitblijven van een zichtbare kasmaatregel blijft de reden onbekend.')
    return '\n\n'.join(text)+'\n'


def main(src,out):
    economics = grouped(out/'clubjaren44.csv')
    finance = grouped(out/'financien.csv')
    bank = grouped(out/'postenboeken44.csv')
    postings = grouped(out/'postenregels44.csv')
    end=max(k[0] for k in economics)
    data=[]
    clubs,profiles=opening(src,1)
    for y in range(1,end+1):
        nextclubs, after = opening(src,y+1)
        trace,logs,moves,ledgers = year_data(src,y)
        nextplans = {}
        for x in lines(src/f'herstel-{y+1}.jsonl.gz'):
            if x['event']=='opening' and x['year']==y+1:
                nextplans[x['id']]=x
                if len(nextplans)==len(nextclubs):
                    break
        assert set(nextplans)==set(nextclubs)
        for c,t in clubs.items():
            key=(y,c)
            assert all(len(group[key])==1 for group in [economics,finance,bank]), key
            row = dossier(economics[key][0],t,profiles[c],nextplans[c],after[c],trace[c],logs[c],
                          moves[c],ledgers[c]['ledger'],finance[key][0],bank[key][0],postings[key])
            row['extra_aflossing']=value(bank[key][0],'extra')
            data.append(row)
        clubs,profiles = nextclubs,after
    assert len(data)==len(economics)==len({(r['S'],r['id']) for r in data})
    with (out/'clubbeleid-geld44.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f, fieldnames=list(data[0]), delimiter=';')
        writer.writeheader()
        for row in data:
            writer.writerow({k:str(v).replace('.',',') if isinstance(v,float) else v for k,v in row.items()})
    (out/'beleid-geld44.md').write_text(report(data,end)+'\n', encoding='utf8')
    print(len(data),'clubjaren,',sum(bool(r['bestuur']) for r in data),'openingsprofielen')


if __name__=='__main__':
    main(Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20'),
         Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.44/data'))
