"""Vergelijk werkelijk uitgevoerde marktrondes en de afzonderlijke voorselectie."""
from pathlib import Path
from collections import Counter
import gzip,json,sys
folder=Path(sys.argv[1])
seed=sys.argv[2] if len(sys.argv)>2 else '23901'
def read(version):
    f=folder/(seed+'-'+version+'.json.gz')
    if f.exists():
        with gzip.open(f) as stream:
            return json.load(stream)
old,new,control=map(read,['oud','nieuw','zonder'])
for item in old,new,control:
    assert item, 'Voer eerst de drie varianten volledig uit'
    assert item['start']==old['start']
    assert item['days'][-1]['day']==item['until']==old['until']
    assert [d['day'] for d in item['days']]==[d['day'] for d in old['days']]
assert control['digest']==new['digest']
def key(row):
    return row['buyer'],row['seller'],row['player']
names={k:row[0] for k,row in new['clubs'].items()}
def quote(row):
    b,s,_=key(row)
    return [names.get(b,b),names.get(s,s),row.get('name',row['player']),row['fee'],row.get('later',0),row.get('extra',0),row.get('pct',0)]
def labels(x,y):
    low={}
    for row in x['low']:
        low.setdefault(key(row),row)
    lost=[quote(row)+[low[key(row)]['first']] for row in x['viable'] if row not in y['viable'] and key(row) in low]
    u={key(q) for q in x['foreign'] if q.get('counter') is not None}
    v={key(q) for q in y['foreign'] if q.get('reason')=='De verkoper vindt het bod te laag.'}
    low2={key(row) for row in y['low']}
    lost_teams={key(r)[0] for r in x['viable'] if r not in y['viable'] and key(r) in low}
    return {'lage combinaties vóór de ingreep':len(low),'lage combinaties erna':len(low2),
        'openingen incl. tweede betaalplan':y['open'],'op de vraagprijs':y['atAsk'],
        'alternatieven vervallen':lost,
        'gekozen door betrokken clubs':[quote(r) for r in y['chosen'] if r['buyer'] in lost_teams],
        'andere opties verdwenen':[quote(row) for row in x['viable'] if row not in y['viable'] and key(row) not in low],
        'nieuwe opties':[quote(row) for row in y['viable'] if row not in x['viable']],
        'buitenland geweigerd ipv tegenprijs':len(u&v)}
def compare(x,y):
    table={}
    for kind in ['chosen','tenders','cross','signed']:
        a,b=x[kind],y[kind]
        if a==b:continue
        row=lambda r:r if kind=='signed' else quote(r)
        table[kind]=dict(weg=[row(q) for q in a if q not in b],nieuw=[row(q) for q in b if q not in a])
    table['clubverschil']=[names[k] for k in x['clubs'] if x['clubs'][k]!=y['clubs'][k]]
    if 'sections' in x and 'sections' in y:
        table['afdelingen']=[k for k in x['sections'] if x['sections'][k]!=y['sections'][k]]
        table['clubs met andere gegevens']=[names[k] for k,h in x['clubChanges'].items() if h!=y['clubChanges'][k]]
        table['tellingen']={k:[x['activity'].get(k),y['activity'].get(k)] for k in set(x['activity'])|set(y['activity']) if x['activity'].get(k)!=y['activity'].get(k)}
    return table
summary=[]
for i,(a,b) in enumerate(zip(old['days'],new['days'])):
    line={'dag':a['day'],'oud':[len(a[k]) for k in ['viable','chosen','tenders','cross','signed']],
          'nieuw':[len(b[k]) for k in ['viable','chosen','tenders','cross','signed']],
          'verkocht':[x[3:7] for x in b['signed'] if x[7]=='Transfer'],
          'oud versus nieuw':compare(a,b),'rechtstreeks':labels(a,b)}
    line['geregistreerd']=dict(Counter(r[7] for r in b['signed']))
    line['gekozen met verkoper']=[quote(row) for row in b['chosen'] if row['seller']!='free']
    c=control['days'][i]
    line['volledige wereld gelijk aan 214 zonder afwijzing']=a['end']==c['end']
    if a['end']!=c['end'] or any(a[k]!=c[k] for k in ('low','viable','chosen','foreign')):
        line.update({'overige aanpassingen':compare(a,c),
                     'geïsoleerd effect':compare(c,b),'geïsoleerde voorselectie':labels(c,b)})
    summary.append(line)
    print(json.dumps(line,ensure_ascii=False))
