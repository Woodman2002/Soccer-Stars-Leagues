"""Measure movement of the opening five by registration, without rerunning decisions."""
import csv, gzip, json, statistics, sys
from pathlib import Path
from collections import Counter, defaultdict

path=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
out=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.43/data')
def read(name):
    with (out/(name+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f,delimiter=';'))
def opened(y):
    with gzip.open(path/f'season-{y}-opening.json.gz','rt') as f:
        return json.load(f)
def fmt(x):
    if x is None or x=='':return '–'
    if isinstance(x,str):return x
    if isinstance(x,float):return f'{x:.2f}'.replace('.',',')
    return f'{x:,}'.replace(',','.')
def md(title,rs):
    return '|'+title+'|\n'+'|---'*len(title.split('|'))+'|\n'+''.join('| '+' | '.join(fmt(x) for x in r)+' |\n' for r in rs)+'\n'
def number(x):
    return float(x.replace(',','.')) if x else None
def route(y,c,p):
    t=transactions.get((y,c,p['id']))
    if t:
        if t['van'].startswith('ext'):return 'extern'
        if t['route']=='huur':return 'na huur'
        return t['route']
    if p.get('academy'):return 'opleiding'
    return 'overig'
def quality(rows):
    return sum(p['rating'] for p in rows)/5 if len(rows)>=5 else None
def link(p):return p['name']+' ('+str(p['rating'])+')'

fin={(int(t['S']),t['id']):t for t in read('financien')}
depth={(int(t['S']),t['moment'],t['id']):t for t in read('bezetting')}
tracks={r['id']:r for r in read('loopbanen')}
n=max(y for y,c in fin)
moments=range(1,n+1)
starts={y:opened(y)['clubs'] for y in range(1,n+2)}
teams=list(tracks)
small=[c for c in teams if number(tracks[c]['S1'])<55]
top=sorted(teams,key=lambda c:-number(tracks[c]['S1']))[:10]
moves=read('markt43-transacties')
transactions={(int(t['seizoen']),t['naar'],t['speler']):t for t in moves}
ordered={(int(t['seizoen']),t['club_id']):t for t in read('competities43-overgangen')}
def history(c):return [number(tracks[c][f'S{y}']) for y in range(1,n+2)]
def diff(c):return number(tracks[c]['verschil'])
def rank(c):return tracks[c]['club']
def five(y,c):
    return sorted(starts[y][c]['roster'], key=lambda p:-p['rating'])[:5]
def change(y,c):
    a,b=five(y,c),five(y+1,c)
    in_all={p['id']:p for p in starts[y][c]['roster']}
    byid={p['id']:p for p in b}
    old={p['id']:p for p in a}
    gap=len(a)<5 or len(b)<5
    incomers=[p for p in b if p['id'] not in old]
    outgoing=[p for p in a if p['id'] not in byid]
    keep=sum(p['rating']-old[i]['rating'] for i,p in byid.items() if i in old)
    assert gap or len(incomers)==len(outgoing)
    label=lambda p: 'doorstart' if fin[y,c]['dag'] else 'doorgeschoven' if p['id'] in in_all else route(y,c,p)
    prices=Counter()
    for p,r in zip(incomers,outgoing):
        prices[label(p)]+=p['rating']-r['rating']
    if not gap:
        assert abs(quality(b)-quality(a)-(keep+sum(prices.values()))/5)<.00001
    return dict(S=y,id=c,club=rank(c),voor=quality(a),na=quality(b),blijvers=keep/5 if not gap else None,
        wissels=sum(prices.values())/5 if not gap else None,
        **{k:prices[k]/5 if not gap else None for k in ['doorstart','doorgeschoven','opleiding','koop','voorcontract','vrij','extern','na huur','overig']},
        in_vijf=', '.join(link(p)+' · '+label(p) for p in incomers),
        uit_vijf=', '.join(link(p) for p in outgoing))
effect={(y,c):change(y,c) for y in moments for c in teams}
with (out/'bijdrage-vijf.csv').open('w', encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f,delimiter=';')
    writer.writerow(next(iter(effect.values())).keys())
    for r in effect.values():
        writer.writerow([fmt(x) if x is not None else '' for x in r.values()])
text="""# Welke speler maakte het verschil?

Voor iedere nieuwe opening zijn de vijf hoogst beoordeelde eigen spelers naast die van de vorige opening gelegd. Wie beide keren in de vijf staat draagt zijn ratingverschil gedeeld door vijf bij. De overige plaatsen worden per groep op aflopende rating gekoppeld. De verschillen van die paren tellen samen met de blijvers exact op tot de verandering van de vijf. Het koppelen van twee plaatsen betekent niet dat een club de ene speler bewust als opvolger van de andere aantrok. Bij een onvolledige vijf vervalt de rekensom en blijven de namen zichtbaar.

Een interne doorstromer zat al in de selectie. Een nieuwe leerling staat bij opleiding. Een transfer van een externe werkgever krijgt voorrang boven de vorm van het contract. De categorie overig omvat binnenkomsten zonder eenduidige koppeling. Bij een huurder die bij de volgende opening in eigendom is, verwijst na huur naar het voorafgaande huurtraject. Teruggekeerde huurspelers bij de oorspronkelijke werkgever behoren weer tot diens eigen groep. De invloed tijdens het jaar staat apart bij het venster en de werkelijke opstellingen. Eén speler kan bij de overgang van de ene naar de andere groep meer dan één keer voorkomen.

"""
keys=['blijvers','doorgeschoven','opleiding','koop','voorcontract','vrij','extern','na huur','doorstart','overig']
groups=[('Alle',teams),('Start <55',small),('Start <55 zonder uitspraak',[c for c in small if not int(tracks[c]['uitspraken'])]),('Starttop',top)]
def aggr(label,cs):
    rows=[r for (y,c),r in effect.items() if c in cs and r['blijvers'] is not None]
    return [label,len(rows),*[sum(r[k] for r in rows)/len(rows) if rows else None for k in keys],
            sum(r['na']-r['voor'] for r in rows)/len(rows) if rows else None]
text+=md('Gemiddeld per meetbaar jaar|N|Blijvers|Intern|Opleiding|Koop|Voorcontract|Vrij|Extern|Na huur|Doorstart|Overig|Δ',[aggr(l,cs) for l,cs in groups])
choices=[]
def add(label,group,score):
    cs=[c for c in group if c not in [u for _,u in choices]]
    if cs:choices.append((label,max(cs,key=score)))
def rental(c):
    return max([(number(d['vijf'])-number(d['eigen5'])) for y in moments if (d:=depth[y,'venster',c])['vijf'] and d['eigen5']] or [-100])
def drop(c):return number(tracks[c]['verlies_vanaf_piek'])
def crowns(c):return sum(ordered[y,c]['plaats']=='1' and fin[y,c]['div']=='1' for y in moments)
def longest(c):
    a=best=0
    for y in moments:
        a=a+1 if ordered[y,c]['plaats']=='1' and fin[y,c]['div']=='1' else 0
        best=max(best,a)
    return best
add('Grootste meetbare winst in de kleine startgroep',[c for c in small if diff(c)!=None],diff)
add('Vanuit de wachtkamer',[c for c in teams if tracks[c]['start']=='5' and diff(c)!=None],diff)
add('Tijdelijke versterking',[c for c in teams if rental(c)>0],rental)
add('Terugval vóór of zonder een doorstart',small,drop)
add('Een eerdere piek heroverd',[c for c in teams if tracks[c]['herstel']],lambda c:(int(tracks[c]['herstel']),drop(c)))
add('Een stabiele middenmoter',[c for c in teams if 60<=history(c)[0]<75 and not int(tracks[c]['onvolledig'])],lambda c:min(history(c))-max(history(c)))
add('Opvolging bij een oorspronkelijke topclub',top,lambda c:len({p['id'] for p in five(1,c)}-{p['id'] for p in five(n+1,c)}))
add('Verdeelde of opeenvolgende landstitels',teams,lambda c:(longest(c),crowns(c)))
add('Lang in de lagere afdelingen',[c for c in teams if tracks[c]['start'] in ['4','5']],lambda c:sum(int(fin[y,c]['div']) for y in moments))
counts=sorted([(crowns(c),longest(c),rank(c)) for c in teams if crowns(c)],reverse=True)
text+='## Titelverdeling\n\n'+md('Club|Landstitels|Langste reeks',[[name,count,streak] for count,streak,name in counts[:16]])
for label,c in choices:
    text+=f"## {label} · {rank(c)}\n\n"
    text+=md('S|Niveau|Plaats|Eigen start|Met huur d27|Eigen d27|Opgesteld|Bank d27|Eigen na|Aankoop|Verkoop|Nieuwe kas|Besluit',[
        [y,fin[y,c]['div'],ordered[y,c]['plaats'],history(c)[y-1],depth[y,'venster',c]['vijf'],
          depth[y,'venster',c]['eigen5'],depth[y,'slot',c]['basis'],depth[y,'venster',c]['bank2'],history(c)[y],
          *[int(fin[y,c][k]) for k in ['gekocht','verkocht','saldo_na']],fin[y,c]['oordeel']] for y in moments])
    text+=md('S|Blijvers|Wissels|Nieuw in de vijf bij volgende opening|Uit de vijf',[
      [y,*[effect[y,c][k] for k in ['blijvers','wissels','in_vijf','uit_vijf']]] for y in moments])
    incoming=sorted([m for m in moves if m['naar']==c],key=lambda t:(t['route']=='huur' if label=='Tijdelijke versterking' else True,int(t['rating'] or 0)),reverse=True)[:5]
    if incoming:
        text+='Hoogst beoordeelde aankomsten'+(' met voorrang voor huur' if label=='Tijdelijke versterking' else '')+'. De datum hoort bij de geregistreerde overstap.\n\n'
        text+=md('S|Dag|Naam|Herkomst|Route|Rating|Bedrag|Loon p/w|Minuten',[
            [m['seizoen'],m['dag'],m['naam'],m['werkgever'],m['route'],m['rating'],number(m['som']),number(m['weekloon']),number(m['minuten_club_in_seizoen'])] for m in incoming])
text+='De gekozen uitersten maken de mechanismen zichtbaar en zijn geen representatieve steekproef. In de tabel is niveau 5 de wachtkamer. Het moment na de zomersluiting is dag 27, de bankkolom vereist twee wissels. De personele wissel omvat eveneens het wegvallen van een starter en het doorschuiven van een reserve.\n'
(out/'casussen43.md').write_text(text)
