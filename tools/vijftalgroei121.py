"""Vergelijk eigen spelers bij opeenvolgende openingen van proef 121."""
from collections import Counter, defaultdict
from fractions import Fraction
import gzip
import json
from pathlib import Path
import subprocess
import sys

BUILD = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
GROUPS = ('blijver','bank','jeugd','andere_opleiding','vrij','voorcontract','koop','herstart')


def registrations(src):
    code = """
    const {w,build}=require('node:v8').deserialize(require('fs').readFileSync(process.argv[1]));
    const g=w.globe20,first=[];
    function record(p){
     for(const e of p.life20?.events||[])if(e[2]==='Jeugdcontract')first.push([e[0],p.id,e[3]]);
    }
    for(const t of Object.values(w.teams))t.roster.forEach(record);
    w.free.forEach(record);
    for(const t of Object.values(g.nations))(t.depth21||[]).forEach(record);
    for(const [id,,,,,,,,,archive] of g.retired)record({id,life20:JSON.parse(archive)});
    process.stdout.write(JSON.stringify({year:w.year,day:w.day,seed:w.seed,build,first,tx:g.transfers.slice().reverse()}));
    """
    raw = json.loads(subprocess.check_output(['node','-e',code,str(src/'after-10.v8')]))
    assert [raw[k] for k in ('year','day','seed','build')]==[11,0,23901,BUILD]
    first = set(map(tuple,raw['first']))
    pre = {}
    for year in range(2,12):
        stop = f'{{"year":{year},"day":1,'.encode()
        with gzip.open(src/f'season-{year}-events.jsonl.gz') as f:
            for line in f:
                if line.startswith(stop):
                    break
                if b'"event":"pre-arrival"' in line:
                    e = json.loads(line)
                    if e['year']==year and e.get('registered'):
                        assert not e['day'] and (year,e['player']) not in pre
                        pre[year,e['player']] = e['club']
    confirmed, changes = set(),{}
    for y,d,p,_,old,t,price,kind,_ in raw['tx']:
        if kind in ('Huur','Verhuur'):
            continue
        if d==0 and pre.get((y,p))==t:
            assert old=='free' and not price
            changes[y-1,p] = t,'voorcontract',0
            confirmed.add((y,p))
        elif y<=10:
            changes[y,p] = (t,'vrij' if old=='free' else 'koop',round(price*1000))
    assert confirmed==set(pre)
    return first,changes


def load(src,y,tag):
    with gzip.open(src/f'season-{y}-{tag}.json.gz') as f:
        data=json.load(f)
    assert [data[k] for k in ('year','seed','build')]==[y,23901,BUILD]
    return data


def teams(src):
    years = []
    for y in range(1,12):
        a = load(src,y,'opening')
        clubs = a['clubs']
        assert len(clubs)==272
        groups = {c:{} for c in clubs}
        def add(c,p):
            if c in groups:
                assert p['id'] not in groups[c]
                groups[c][p['id']] = p
        for c,r in clubs.items():
            for p in r['roster']:
                add(p.get('owner') or c,p)
        for p in a['external42']:
            if p.get('owner'):
                add(p['owner'],dict(p,academy=(p.get('school') or [None])[0]))
        years.append((groups,clubs))
    return years


def five(team,prior=(),other=False):
    # Split ties by ID, keeping the previous player when possible.
    # Reverse the ID order separately for a sensitivity check.
    keys = sorted(team,reverse=other)
    return sorted(keys,key=lambda p:(-team[p]['rating'],p not in prior))[:5]


def value(team):
    if len(team)>=5:
        return sum(team[p]['rating'] for p in five(team))/5


def compare(first,changes,y,c,before,after,old,new,other):
    a,b = before[c],after[c]
    row = dict(club=c,naam=new[c]['name'],jaar=y,start=value(a),eind=value(b),aantal=[len(a),len(b)],
               jaarloon=[round(x[c]['annualWages']*1000) for x in (old,new)])
    if len(a)<5 or len(b)<5:
        return row
    initial = set(five(a,other=other))
    final = set(five(b,initial,other))
    gone = initial-final
    row['verschil'] = round(value(b)-value(a),1)
    row['verdrongen'] = len(gone)
    row['gebleven'] = len(gone&set(b))
    row['buiten_vijf'] = [[p,a[p]['rating'],p in b] for p in sorted(gone)]
    row['weekloon_reserves'] = {p:round(b[p]['weekly']*1000) for p in sorted(gone) if p in b}
    row['behouden'] = [[p,a[p]['rating'],b[p]['rating']] for p in sorted(initial&final)]
    row['beste'] = sorted(final)
    average = Fraction(sum(a[p]['rating'] for p in gone),len(gone)) if gone else 0
    score,n = Counter(),Counter()
    def origin(p):
        if (y,p) in changes:
            club,mode,_ = changes[y,p]
            assert club==c
            return mode
        if p in initial:
            return 'blijver'
        if p in a:
            return 'bank'
        if (y,p,c) in first:
            assert b[p].get('academy')
            return 'jeugd' if b[p]['academy']==c else 'andere_opleiding'
        assert p.startswith('herstart-'),(y,c,p,b[p])
        return 'herstart'
    source={p:origin(p) for p in b}
    # A player who leaves and returns cannot automatically be called a
    # continuing in-house player. Changes of employer have priority.
    row['nieuw']=[]
    row['koopsommen']={}
    for p in sorted(final):
        mode=source[p]
        n[mode]+=1
        ref=a[p]['rating'] if p in initial else average
        score[mode]+=Fraction(b[p]['rating']-ref,5)
        if p not in initial:
            if mode=='koop':
                row['koopsommen'][p] = changes[y,p][2]
            row['nieuw'].append([p,b[p]['name'],mode,b[p]['rating'],round(b[p]['weekly']*1000)])
    assert sum(score.values())==Fraction(round(10*row['verschil']),10)
    assert all(source[p]=='blijver' for p in initial&final)
    row['bijdrage'] = score
    row['plaatsen'] = n
    row['weglaten'] = {}
    row['instroom'] = Counter(source.values())
    for k in ('vrij','voorcontract','koop'):
        team={p:v for p,v in b.items() if source[p]!=k}
        row['weglaten'][k]=value(team)
    return row


def usage(src):
    a = load(src,2,'lineups')
    assert a['missing']==0
    played = Counter()
    for g in a['games']:
        for side in g['teams']:
            for p in side['entries']:
                played[side['club'],p['id']]+=p['minutes']
    return played


def overview(rows):
    complete = [r for r in rows if 'verschil' in r]
    n = len(complete)
    def rate(value):
        return round(float(value)/n,5)
    result = dict(mogelijk=len(rows),meetbaar=n,
                  gestegen=sum(r['verschil']>0 for r in complete),
                  gedaald=sum(r['verschil']<0 for r in complete),
                  groei=rate(sum(r['verschil'] for r in complete)),
                  wissels=sum(r['verdrongen'] for r in complete),
                  ook_gebleven=sum(r['gebleven'] for r in complete),
                  duurder=sum(r['jaarloon'][1]>r['jaarloon'][0] for r in complete),
                  duurder_zonder_stijging=sum(r['jaarloon'][1]>r['jaarloon'][0] and r['verschil']<=0 for r in complete))
    result['bronnen'] = {k:dict(plaatsen=sum(r['plaatsen'][k] for r in complete),
                                gemiddeld=rate(sum(r['bijdrage'][k] for r in complete))) for k in GROUPS}
    result['zonder'] = {}
    for k in ('vrij','voorcontract','koop'):
        hired = [r for r in complete if r['instroom'][k]]
        usable = [r for r in hired if r['weglaten'][k] is not None]
        result['zonder'][k] = dict(clubjaren=len(hired),spelers=sum(r['instroom'][k] for r in hired),
                                 volledig=len(usable),zelfde_vijfsterkte=sum(r['weglaten'][k]==r['eind'] for r in usable),
                                 sterkere_vijf=sum(r['weglaten'][k]<r['eind'] for r in usable),
                                 jaarwinst_weg=sum(r['weglaten'][k]<=r['start']<r['eind'] for r in usable),
                                 jaarwinst=sum(r['verschil']>0 for r in hired))
    return result


def detail(row,played=None):
    out={k:v for k,v in row.items() if k not in ('bijdrage','plaatsen','instroom','beste')}
    if 'verschil' in row:
        out['bijdrage'] = {k:round(float(v),5) for k,v in sorted(row['bijdrage'].items())}
        if played is not None:
            out['minuten'] = {p:round(played[row['club'],p],1) for p,*_ in row['nieuw']}
            out['minuten_reserves'] = {p:round(played[row['club'],p],1) for p in row['weekloon_reserves']}
    return out


def run(src):
    first,changes = registrations(src)
    years = teams(src)
    low = {c for c,r in years[0][0].items() if value(r)<55}
    played = usage(src)
    result = {'bron':BUILD,'lage_start':len(low)}
    for other in (False,True):
        rows=[]
        for y,((before,old),(after,new)) in enumerate(zip(years,years[1:]),1):
            for c in before:
                rows.append(compare(first,changes,y,c,before,after,old,new,other))
        base = [r for r in rows if r['club'] in low]
        initial = [r for r in base if r['jaar']==1]
        if other:
            result['andere_volgorde'] = dict(eerste=overview(initial),alle=overview(rows))
            continue
        result.update(alle=overview(rows), eerste=overview(initial), laag=overview(base),
                      laag_vijf_jaar=overview([r for r in base if r['jaar']<=5]),
                      per_jaar=[overview([r for r in rows if r['jaar']==y]) for y in range(1,11)])
        result['eerste_clubs'] = [detail(r,played) for r in initial]
        ranked = sorted((r for r in rows if 'verschil' in r),key=lambda r:(-r['verschil'],r['jaar'],r['club']))
        result['grootste'] = [detail(r) for r in ranked[:5]]
        result['groei'] = overview([r for r in ranked if r['verschil']>0])
        route = Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/vrijeverkoop121.json'
        lookup = {(r['jaar'],r['club']):r for r in rows}
        result['doorverkopen']=[]
        for sale in json.loads(route.read_text())['dossiers']:
            y,p,s,t = sale['jaar'],sale['id'],sale['vrij']['club'],sale['koop']['club']
            old,new = lookup[y,s],lookup.get((y,t))
            end = years[y][0]
            assert p not in end[s]
            result['doorverkopen'].append(dict(naam=sale['naam'],jaar=y,verkoper=old['naam'],
                groei=old.get('verschil'),koper=new and new['naam'],in_dienst=p in end.get(t,{}) if new else None,
                beste_vijf=p in new['beste'] if new and 'beste' in new else None))
    return result


if __name__=='__main__':
    print(json.dumps(run(Path(sys.argv[1])),indent=2,ensure_ascii=False))
