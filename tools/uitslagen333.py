"""Onderdeel van het zelfstandige eindverslag. Eén regel per werkelijk toegekende uitslag."""
from collections import Counter
import gzip
from html import escape
import json
from pathlib import Path


def _read(path):
    with (gzip.open(path, 'rt', encoding='utf8') if path.suffix=='.gz' else path.open(encoding='utf8')) as f:
        return json.load(f)


def _require(ok, where):
    if not ok:
        raise ValueError(f'Onvolledige of tegenstrijdige uitslagen bij {where}.')


def _closed(src):
    # jaren.json is de afgeronde geschiedenis bij de laatste herladen opening.
    # Archieven van eerdere meetversies hebben alleen de afzonderlijke openingen.
    if (src/'jaren.json').is_file():
        state=_read(src/'jaren.json')
        years=state['years']
        _require(state['day']==0 and not state.get('ingreep') and state['year']==len(years)+1 and
                 [r['year'] for r in years]==list(range(1,1+len(years))), 'jaren.json')
        return state,years
    start=_read(src/'season-1-opening.json.gz')
    numbers={int(p.name.split('-')[1]) for p in src.glob('season-*-opening.json.gz')
             if p.name.count('-')==2 and p.name.split('-')[1].isdigit()}
    _require(numbers==set(range(1,1+max(numbers))), 'de opeenvolgende openingen')
    return start,[None]*(max(numbers)-1)


def _label(side, day, international):
    # Alleen de tekorten aan de zijde die niet kon aantreden. Een blessure
    # waarvan de einddatum al verstreek is geen verklaring voor dit duel.
    if not side or 'roster' not in side:
        return {'Onbekend'}, 'Geen afzonderlijke spelerslijst in dit meetbestand.'
    roster=side['roster']
    if international:
        return {'Interlandselectie'}, 'De oproeplijst telt minder dan vijf spelers. Eerdere uitval is niet per speler vastgelegd.'
    causes=set()
    details=[]
    if len(roster)<5:
        causes.add('Kleine selectie')
        details.append(f'De lijst telde al vóór uitval minder dan vijf spelers ({len(roster)}).')
    for p in roster:
        if p['available']:
            continue
        found=[]
        if (p.get('injury') or 0)>day:
            found.append('Blessure')
        if (p.get('suspension') or 0)>day:
            found.append('Schorsing')
        if p.get('duty'):
            found.append('Interlandplicht')
        if p.get('contract')==0 or p.get('owner')==side['id']:
            found.append('Niet speelgerechtigd')
        if not found:
            found.append('Onbekend')
        causes.update(found)
        details.append(f"{p['name']} ({', '.join(found).lower()}).")
    return causes or {'Onbekend'}, ' '.join(details)


def _entry(year, g, clubs):
    key=f"seizoen {year}, dag {g['day']}, {g['id']}"
    a=g['forfeit']
    sides=g.get('absence') or [None,None]
    ids=[g['h'],g['a']]
    available=a['available']
    _require(type(g['day']) is int and g['day']>=0 and ids[0]!=ids[1],key)
    _require(len(available)==len(sides)==2 and all(type(n) is int and n>=0 for n in available),key)
    missing=[n<5 for n in available]
    _require(any(missing) and missing==a['absent'] and a['double'] is all(missing),key)
    expected=[0,0] if all(missing) else [0,3] if missing[0] else [3,0]
    winner=a.get('winner')
    _require((winner in (None,0,1) if all(missing) else winner==int(missing[0])) and
             g.get('winner')==(None if winner is None else ids[winner]) and a.get('reason') and
             g['sc']==a['score']==expected and g['type']!='friendly',key)
    _require(not any(g.get(k) for k in ('stats','shots','xg','goals','sales','gate','attendance')),key)
    international=g['type']=='intl'
    teams=[]
    causes=set()
    notes=[]
    for i,(ident,side) in enumerate(zip(ids,sides)):
        if side:
            _require(side['id']==ident,key)
            if 'roster' in side:
                _require(sum(p['available'] for p in side['roster'])==available[i],key)
        _require((ident not in clubs)==international,key)
        name=(side or {}).get('name') or clubs.get(ident,{}).get('name') or ident
        country=(name if side else 'Onbekend') if international else clubs[ident]['country']
        teams.append((name,country))
        if missing[i]:
            labels,note=_label(side,g['day'],international)
            causes.update(labels)
            count='één inzetbare speler' if available[i]==1 else f'{available[i]} inzetbare spelers'
            notes.append(f'{name} had {count}. {note}')
    competition={'league':'Competitie','cup':'Beker','supercup':'Supercup','wait':'Wachtkamer',
                 'playoff':'Play-offs','euro':'Europees','intl':'Interland'}.get(g['type'],'Overig')
    if g['type']=='league' and str(g.get('code')).rpartition('/')[2].isdigit():
        competition+=' · divisie '+str(1+int(g['code'].rpartition('/')[2]))
    elif g.get('code') and g['type'] in ('euro','intl'):
        competition+=' · '+str(g['code'])
    return dict(year=year,day=g['day'],fixture=g['id'],teams=teams,competition=competition,
                causes=sorted(causes),notes=notes,available=available,decision=a['reason'],
                score='–'.join(map(str,expected)),double=all(missing),international=international,
                withdrawn=bool(g.get('withdrawn')))


def _scan(src):
    state,history=_closed(src)
    build,seed=state['build'],state['seed']
    years={}
    countries=set()
    entries=[]
    total=0

    def opening(y):
        path=src/f'season-{y}-opening.json.gz'
        snap=_read(path)
        _require((snap['year'],snap['day'],snap['build'],snap['seed'])==(y,0,build,seed),path.name)
        return snap['clubs']

    clubs=opening(1)
    for year,h in enumerate(history,1):
        next_clubs=opening(year+1)
        record=_read(src/f'season-{year}.json')
        source=_read(src/f'duels-{year}.json.gz')
        games=source['results']
        stats=record['matches']
        key=f'seizoen {year}'
        _require(record['finished'] and not stats['missing'] and record['seed']==seed and
                 record['build']==source['build']==build and record['year']==source['year']==year,key)
        _require(stats['games']==len(games)==len({g['id'] for g in games}) and
                 all(bool(g['stats'])!=bool(g.get('forfeit')) for g in games),key)
        assigned=[g for g in games if g.get('forfeit')]
        _require(len(assigned)==stats['forfeits']==len(games)-stats['withStats'] and
                 sum(sum(g['sc']) for g in assigned)==stats['awardedGoals'],key)
        if h is not None:
            # Ook bij nul uitslagen alle wedstrijdparen tegen het jaarboek houden.
            def match(g):
                return g['h'],g['a'],*g['sc'],g['day'],g['type'],g.get('code'),g.get('stage')
            played=Counter(map(match,games))
            _require(played==Counter(tuple(row[:8]) for row in h['results']),key)
            decisions={tuple(r[:8]):r[10] for r in h['results'] if len(r)>10 and r[10]}
            _require(len(decisions)==len(assigned) and all(
                decisions.get(match(g))==g['forfeit']
                for g in assigned),key)
        total+=len(games)
        years[year]=len(assigned)
        countries.update(t['country'] for t in clubs.values())
        entries.extend(_entry(year,g,clubs) for g in assigned)
        clubs=next_clubs
    entries.sort(key=lambda r:(r['year'],r['day'],r['fixture']))
    countries.update(country for e in entries for _,country in e['teams'])
    return years,countries,total,entries


def _row(e):
    def team(i):
        name,country=e['teams'][i]
        origin='' if name==country else escape(country)+' · '
        return (f'<td data-land="{escape(country)}"><strong>{escape(name)}</strong><br>'
                f'{origin}{e["available"][i]} inzetbaar</td>')

    causes=escape(' · '.join(e['causes']))
    text=''.join(f'<p>{escape(note)}</p>' for note in e['notes'])
    label='Dubbel verstek · ' if e['double'] else ''
    extra='<br>Later geschrapt voor de stand' if e['withdrawn'] else ''
    return (f'<tr data-jaar="{e["year"]}" data-oorzaak="{escape("|".join(e["causes"]))}">'
            f'<th scope="row">S{e["year"]} · dag {e["day"]}<br><small>{escape(e["fixture"])}</small></th>'
            f'<td>{escape(e["competition"])}</td>{team(0)}{team(1)}<td>{e["score"]}{extra}</td>'
            f'<td><details><summary>{label}{causes}</summary>{text}<p>{escape(e["decision"])}</p></details></td></tr>')


def _select(name,title,all_text,options):
    opts=''.join(f'<option value="{escape(str(k))}">{escape(str(v))}</option>' for k,v in options)
    return (f'<label style="min-width:0;max-width:100%" for="reg333-{name}">{title} '
            f'<select id="reg333-{name}" style="max-width:100%"><option value="">{all_text}</option>{opts}</select></label>')


_SCRIPT=r"""<script>
(()=>{
 const byId=s=>document.getElementById('reg333-'+s);
 const year=byId('jaar'),country=byId('land'),club=byId('club'),cause=byId('oorzaak');
 const rows=Array.from(byId('tabel').querySelectorAll('tr[data-jaar]'));
 const norm=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 function filter(){
   const query=norm(club.value);
   let count=0;
   for(const row of rows){
     const selected=(!year.value||row.dataset.jaar===year.value)
       &&(!cause.value||row.dataset.oorzaak.split('|').includes(cause.value))
       &&Array.from(row.querySelectorAll('td[data-land]')).some(t=>
         (!country.value||t.dataset.land===country.value)&&norm(t.querySelector('strong').textContent).includes(query));
     row.hidden=!selected;
     if(selected) count++;
   }
   byId('leeg').hidden=count>0;
   byId('stand').textContent='Zichtbaar · '+count+' van '+rows.length;
 }
 for(const s of [year,country,cause])s.addEventListener('change',filter);
 club.addEventListener('input',filter);
 byId('wis').addEventListener('click',()=>{
   year.value=country.value=club.value=cause.value='';
   filter();
 });
 byId('filters').hidden=false;
 filter();
})();
</script>"""


def section(src: Path) -> str:
    """Retourneer één zelfstandig HTML-fragment met lokale filters en leesbare tabel zonder JavaScript."""
    years,countries,total,entries=_scan(Path(src))
    n=len(entries)
    causes=sorted({kind for e in entries for kind in e['causes']})
    intl=sum(e['international'] for e in entries)
    double=sum(e['double'] for e in entries)
    period='Seizoen 1' if len(years)==1 else f'Seizoen 1 tot en met {len(years)}'
    note=('Open de oorzaak voor de afwezige spelers en het besluit. Alleen uitval bij een ploeg met een tekort telt mee. '
          'Oorzaken kunnen samenvallen. Voor eerdere clubkeuzes is afzonderlijk onderzoek nodig.' if n else
          'De tabel omvat uitsluitend afgesloten seizoenen. Een ploeg met vijf inzetbare spelers kan nog aantreden.')
    unavailable='Er is nog geen afgesloten seizoen.'
    summary=(f'{period} · <strong>{n} van de {total:,} uitslagen</strong> reglementair toegekend. '
             f'Clubduels {n-intl} · interlands {intl} · daarvan dubbel verstek {double}.').replace(',','.') if years else unavailable
    empty=('Geen uitslagen voor deze combinatie van filters.' if n else
           'Geen reglementaire uitslagen in de afgesloten seizoenen.' if years else 'Nog geen gegevens beschikbaar.')
    return f"""<section id="reg333" style="overflow-wrap:anywhere;hyphens:auto" aria-labelledby="reg333-kop">
<h2 id="reg333-kop">Reglementaire uitslagen</h2>
<p>{summary}</p>
<p>Elke regel telt één officieel besluit zonder aftrap. Daarvoor moet ten minste één ploeg minder dan vijf inzetbare spelers hebben. Een vrije doorgang of vervallen duel telt niet mee.</p>
<div id="reg333-filters" hidden>
<p>De aantallen per seizoen staan tussen haakjes. Land en team horen bij dezelfde ploeg, thuis of uit.</p>
<div style="display:flex;flex-wrap:wrap;gap:.7em;align-items:end;overflow-wrap:anywhere">
{_select('jaar','Seizoen','Alle seizoenen',((y,f'{y} ({v})') for y,v in years.items()))}
{_select('land','Land','Alle landen',((c,c) for c in sorted(countries)))}
<label style="min-width:0;max-width:100%" for="reg333-club">Club of landenteam <input style="max-width:100%;box-sizing:border-box" type="search" id="reg333-club" size="16" placeholder="Zoek op naam"></label>
{_select('oorzaak','Oorzaak','Alle oorzaken',((c,c) for c in causes))}
<button type="button" id="reg333-wis">Filters wissen</button>
</div></div>
<p id="reg333-stand" role="status">Zichtbaar · {n} van {n}</p>
<div class="scroll" tabindex="0" role="region" aria-label="Reglementaire uitslagen per wedstrijd">
<table id="reg333-tabel" aria-labelledby="reg333-kop"><thead><tr>
<th scope="col">Seizoen en dag</th><th scope="col">Competitie</th><th scope="col">Thuis</th>
<th scope="col">Uit</th><th scope="col">Score</th><th scope="col">Oorzaak en besluit</th></tr></thead>
<tbody>{''.join(map(_row,entries))}
<tr id="reg333-leeg"{' hidden' if n else ''}><td colspan="6">{empty}</td></tr></tbody></table>
</div>
<p>{note}</p>
{_SCRIPT}</section>"""
