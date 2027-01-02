"""Vijf echte speler-ID's per club. Verstek zonder aftrap blijft apart."""
from collections import Counter, defaultdict
from pathlib import Path
import csv,gzip,json,sys
from clubroutes327 import readings,save
from degradatie257 import BUILDS

def analyse(root,v,dest,out):
    d=dest/f'routes{v}'
    def rows(name):
        p=d/name
        with (gzip.open(p,'rt') if name.endswith('.gz') else p.open()) as f:
            return list(csv.DictReader(f,delimiter=';'))
    panel={(int(t['jaar']),t['id']):t for t in rows('veld.csv.gz')}
    shortage={(int(t['jaar']),t['id'],t['club']) for t in rows('uitval.csv')}
    seen=set()
    for yr in rows('aftrap.csv'):
        y=int(yr['jaar'])
        obj=readings(root,y,'lineups',BUILDS[v])
        assert obj['perHalf']==20 and len(obj['games'])==int(yr['duels'])
        with gzip.open(root/f'duels-{y}.json.gz') as f:
            raw=json.load(f)
        assert raw['build']==BUILDS[v]
        no_start=[x for x in raw['results'] if x.get('forfeit') and x['type']!='intl']
        assert len(no_start)==int(yr['verstek'])
        played={g['id']for g in obj['games']}
        for f in no_start:
            assert f['id'] not in played
            out['verstek'].append(dict(proef=v,jaar=y,dag=f['day'],duel=f['id'],soort=f['type'],reden=f['forfeit']['reason']))
        byclub=defaultdict(list)
        for g in obj['games']:
            assert not g['quick']
            for side,t in enumerate(g['teams']):
                k=t['club']
                if (y,g['id'],k) in shortage:
                    assert abs(sum(p['minutes']for p in t['entries'])-next(float(r['minuten'])for r in rows('uitval.csv') if (int(r['jaar']),r['id'],r['club'])==(y,g['id'],k)))<1e-5
                    seen.add((y,g['id'],k))
                if g['type']=='league':
                    byclub[k].append((g['day'],g['id'],t,g['teams'][1-side],g['score'][side],g['score'][1-side]))
        for k,games in byclub.items():
            ordered=sorted(games,key=lambda x:x[:2])
            def starters(t):
                ids=frozenset(p['id']for p in t['entries'] if p['start'])
                assert len(ids)==5
                return ids
            first=starters(ordered[0][2])
            q=panel[y,k]
            totals=Counter()
            for day,mid,t,u,a,b in ordered:
                players=starters(t)
                count=len(players & first)
                mins=sum(p['minutes']for p in t['entries']if p['id'] in first)
                stronger=t['top']>u['top']
                intact=stronger and t['top']==t['effective']
                assert abs(t['starting']-sum(p['rating']for p in t['entries']if p['start'])/5)<1e-6
                totals.update(gespeeld=1,sterker=int(stronger),saldo_sterker=(a-b)*stronger,intact=int(intact),
                    winst_intact=int(intact and a>b),verlies_intact=int(intact and a<b),saldo_intact=(a-b)*intact,
                    vijf=int(count==5),vier=int(count==4),drie_min=int(count<=3),minuten=mins,
                    alle_minuten=sum(p['minutes']for p in t['entries']))
                for label,test in [('zelfde',intact and count==5),('sterker',stronger),('overwicht',intact and t['top']-u['top']>=5)]:
                    if test:
                        totals.update({label+'_duels':1,label+'_w':int(a>b),label+'_g':int(a==b),
                                       label+'_v':int(a<b),label+'_saldo':a-b})
                if k=='c205':
                    out['clubbrugge'].append(dict(proef=v,jaar=y,dag=day,duel=mid,tegen=u['name'],trainer=t['coachName'],niveau=t['manager'],
                        tegen_trainer=u['manager'],sterkste=t['top'],beschikbaar=t['available'],basis=t['starting'],actueel=t['effective'],
                        tegen_top=u['top'],tegen_actueel=u['effective'],fit=t['fit'],bank=t['bench'],zelfde=count,
                        minuten_eerste_vijf=round(mins,4),intact=int(intact),voor=a,na=b,spelers=' '.join(sorted(players))))
            for key in ('gespeeld','sterker','saldo_sterker','intact','winst_intact','verlies_intact','saldo_intact'):
                assert totals[key]==int(q[key]),(v,y,k,key,totals[key],q[key])
            base=dict(proef=v,jaar=y,id=k,club=q['club'])
            cols='gespeeld vijf vier drie_min minuten alle_minuten intact winst_intact verlies_intact saldo_intact'.split()
            cols+=[x+'_'+s for x in ('zelfde','sterker','overwicht') for s in ('duels','w','g','v','saldo')]
            out['vastevijf'].append(dict(**base,**{x:round(totals[x],4)for x in cols}))
    assert seen==shortage
    assert sum(bool(int(f['gespeeld']))for f in panel.values())==sum(r['proef']==v for r in out['vastevijf'])

def main(a,b,dest):
    if not __debug__:raise SystemExit('Gebruik de controles van Python.')
    out=defaultdict(list)
    for v,path in [(121,a),(257,b)]:analyse(path,v,dest,out)
    for name,rows in out.items():
        rows.sort(key=lambda t:(t['proef'],t.get('id',''),t['jaar'],t.get('dag',0)))
        save(dest/(name+('.csv.gz' if name=='vastevijf' else '.csv')),rows)
        print(name,len(rows))

if __name__=='__main__':main(*map(Path,sys.argv[1:]))

