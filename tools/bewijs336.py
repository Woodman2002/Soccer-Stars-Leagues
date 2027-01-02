"""Niet schrijven of simuleren. Uitvoeren vanuit de projectmap."""
from collections import Counter, defaultdict
from hashlib import sha256
from html import unescape
from pathlib import Path
import csv, gzip, re, json, sys

sys.path.insert(0, 'tools')
from voortgang import read

def rows(path):
    stream = gzip.open(path, 'rt') if path.suffix=='.gz' else path.open()
    with stream:
        return list(csv.DictReader(stream,delimiter=';'))

def archive(p,tag):
    with gzip.open(p/(tag+'.json.gz')) as f:
        return json.load(f)

def euro(x):
    return round((x or 0)*1000)

def proof():
    base=Path('docs')
    lines=(base/'werkopdracht.md').read_text().splitlines()
    tasks,subjects=read(lines)
    pages=(base/'voortgang.html').read_text()
    groups=re.findall('<details data-code="([^"]+)">(.*?)</details>',pages,re.S)
    assert len(groups)==len(subjects)==45
    seen={}
    for group,content in groups:
        for state,key,label,note in re.findall(r'<article data-state="([^"]+)"><b>([^<>]+)</b><div>.*?<p>(.*?)</p>(?:<small>(.*?)</small>)?</div></article>',content):
            assert key not in seen
            seen[key]=(group,unescape(label),state,unescape(note))
    assert seen=={k:r[1:]for k,r in tasks.items()}
    videos={k for k in tasks if k.startswith('VID-')}
    labels=''.join(f'{r[1]}\t{k}\t{r[2]}\n' for k,r in tasks.items()if k in videos)
    # Afzonderlijke momentopname docs/meting-3.0/video/broncontrole-na-video.md
    assert len(videos)==46 and sha256(labels.encode()).hexdigest()=='fd03f815b2e2809794998f0973f17d82d1b5caa4fb14bcd9cf5b7ead9d2e36bf'
    print('Checklist',len(tasks),len(subjects),dict(Counter(x[3]for x in tasks.values())), 'Video',len(videos))
    print('Nog niet afgevinkt H-059 t/m H-076', [k for k in ('H-%03d'%i for i in range(59,77)) if tasks[k][3]!='Getoetst'])

def deficits(stem):
    src=Path('../scratch/controle'+stem+'/dist/sim-23901-20')
    folder=Path('docs/meting-3.0/duur327/insolventie')/stem
    current=json.loads((folder/'meting.json').read_text())
    periods=rows(folder/'clubjaren.csv.gz')
    yclub={(int(t['jaar']),t['id']):t for t in periods}
    assert len(periods)==len(yclub)==2720
    byclub=defaultdict(list)
    for t in periods:byclub[t['id'],int(t['vanaf'])].append(t)
    register=rows(folder/'eerste.csv')
    assert set(byclub)=={(t['id'],int(t['vanaf']))for t in register}
    fields=('loon','krediet','maatregel','waarschuwing')
    for t in register:
        year=int(t['vanaf'])
        ys=sorted(byclub[t['id'],year],key=lambda q:int(q['jaar']))
        assert [int(r['jaar'])for r in ys]==list(range(year,int(t['tot'])+1))
        assert all(t['club']==r['club']for r in ys)
        for f in fields:
            first=next((x[f] for x in ys if x[f]),'')
            assert t[f]==first
        if t['loon']: assert t['grond_loon'] and int(t['spelers'])+int(t['trainer'])>0
        if t['krediet']:assert t['reden'] and int(t['tekort'])==int(t['loon_toets'])-int(t['kas_toets'])>0
        if t['maatregel']:assert t['grond'] and t['type']
    count=lambda ys:[sum(bool(r[f])for r in ys) for f in fields]
    signals=lambda r:any(r[f]for f in fields)
    continued=lambda r:r['eerder_toezicht']=='1' and not r['maatregel']
    print('Signalen',stem,'originelen',count([t for t in register if t['vanaf']=='1']),'incl. opvolgers',count(register),'clubjaren met signaal, voortzetting, overlap',sum(map(signals,periods)),sum(map(continued,periods)),sum(signals(t)and continued(t)for t in periods))
    estates={(int(r['jaar']),r['id']):r for r in rows(folder/'faillissementen.csv')}
    total=Counter()
    for year in range(1,11):
        closing=archive(src,'season-%d-cash'%year)
        assert closing['build']==current['build'] and closing['year']==year and len(closing['clubs'])==272
        expected=Counter()
        for b in closing['bills']:
            assert b['year']==year+1
            if b.get('conditional'):
                expected[b['to'],'optional']+=euro(b['amount'])
                total['aantal voorwaardelijk']+=1
            else:
                expected[b['to'],'due']+=euro(b['amount'])
                if not b.get('estate22'):expected[b['from'],'claim']+=euro(b['amount'])
                total['aantal vast']+=1
        for cid,c in closing['clubs'].items():
            l=c['ledger'];eq=l['balance9'];period=yclub[year,cid]
            for f in ('optional','due','claim'):
                assert expected[cid,f]==euro(eq.get(f))
                total[f]+=expected[cid,f]
            unpaid=int(period['spelerloon_d0'])+euro(l.get('playerCost11'))-euro(l.get('playerPaid11'))-euro(eq['playerDue'])
            assert unpaid==int(estates.get((year,cid),{}).get('spelers',0))
            assert euro(l.get('payroll'))==euro(l.get('playerPaid11'))
            total['loon boedel']+=unpaid
    print('Boedel en balans',stem,len(estates),dict(total))

def current(src):
    history=json.loads((src/'jaren.json').read_text())
    print('Afgesloten jaren',src,history['build'][:8],history['year']-1)
    for y in range(1,history['year']):
        base=archive(src,'kas-%d'%y)
        payment=archive(src,'season-%d-cash'%y)
        assert payment['build']==history['build']==base['source']['build']
        expected=Counter()
        for b in payment['bills']:
            expected[b['to'],'optional' if b.get('conditional') else 'due']+=euro(b['amount'])
            if not b.get('estate22') and not b.get('conditional'):expected[b['from'],'claim']+=euro(b['amount'])
        optional=0
        for cid,c in payment['clubs'].items():
            l=c['ledger'];eq=l['balance9']
            for f in ('due','claim','optional'):
                assert expected[cid,f]==euro(eq.get(f)),(cid,f,'onderzoek o.a. andere lopende toezeggingen')
            optional+=expected[cid,'optional']
        changes=archive(src,'duels-%d'%y)['results']
        results={f['id']:f for f in changes if f['type']!='intl'}
        lineups=archive(src,'season-%d-lineups'%y)
        assert not lineups['missing'] and lineups['build']==history['build']
        seen=set();counts=Counter()
        for g in lineups['games']:
            f=results[g['id']]
            assert not f.get('forfeit') and f['sc']==g['score'] and f['day']==g['day']
            for side,t in enumerate(g['teams']):
                assert t['club']==f['ha'[side]]
                assert (g['id'],t['club']) not in seen
                seen.add((g['id'],t['club']))
                whole=t['entries']+t['unavailable']
                assert len(set(q['id']for q in whole))==t['registered']==len(whole)
                assert len(t['entries'])==t['bench']+5
                own=[q for q in whole if q['owner']==t['club']]+t['away']
                assert len(own)==t['owned']
                for field,items in [('ownedFive',own),('available',t['entries']),('top',whole),('starting',[p for p in t['entries']if p['start']])]:
                    rated=sorted((p['rating'] for p in items),reverse=True)
                    assert t[field]==(sum(rated[:5])/5 if len(rated)>=5 else None)
                counts['geen bank']+=int(not t['bench'])
                counts['inval zonder volgorde']+=int(any(z['side']==side and len(z['into'])>1 for z in f.get('changes',[])))
                counts['geen minuten invallers']+=int(not any(not z['start']and z['minutes']>0 for z in t['entries']))
                counts['huur ongebruikt']+=int(any(z['owner']!=t['club']and z['minutes']==0 for z in t['entries']))
                counts['te weinig eigen']+=int(len(own)<5)
        assert {k for k in results if not results[k].get('forfeit')}=={k for k,_ in seen}
        assert len(seen)==2*len(lineups['games'])
        print(y,'voorwaardelijk',optional,'opstellingen',len(seen),dict(counts))

def release(log):
    planned=(log/'proeven.txt').read_text().splitlines()
    assert len(planned)==len(set(planned))
    started=[v.split()[1]for v in (log/'zip.tijd').read_text().splitlines()]
    returned=[v.split()for v in (log/'zip.res').read_text().splitlines()]
    final={name:int(code)for code,name in returned}
    print(log,'gepland',len(planned),'unieke uitslagen',len(final),'alle fouten',[(code,key)for code,key in returned if int(code)])
    print('Ontbrekend',sorted(set(planned)-set(final)),'onverwacht',sorted(set(final)-set(planned)),'eindfouten',[k for k,v in final.items()if v])
    assert Counter(started)==Counter(name for code,name in returned)
    assert set(planned)==set(final) and all(v==0 for v in final.values())
    assert all((log/f'zip-{n}.log').exists()for n in planned)
    assert (log/'testfinal.status').read_text().strip()=='0','install.sh --test niet bevestigd'
    checksum,path=(log/'zip.sha').read_text().strip().split(maxsplit=1)
    with open(path,'rb')as f:
        digest=sha256()
        for buf in iter(lambda:f.read(1048576),b''):digest.update(buf)
        assert checksum==digest.hexdigest(),'andere ZIP'
    print('Eindstatus en huidige ZIP',checksum)

if __name__=='__main__':
    if sys.argv[1:2]==['--logs']:release(Path(sys.argv[2]))
    else:
        proof()
        for stem in ('121','257'):deficits(stem)
        for src in sys.argv[1:]:current(Path(src))
