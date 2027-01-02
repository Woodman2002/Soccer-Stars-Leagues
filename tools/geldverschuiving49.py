"""Veranderingen door samenstelling en verblijfsduur naast dezelfde clubs.

Na geldverloop49.py met python3 tools/geldverschuiving49.py UITVOERMAP.
Per vergelijking staan de verschillende noemers naast elkaar. Een club die
vijf seizoenen in een groep zit, telt in de jarenreeks vijf keer en bij de
vergelijking van dezelfde clubs één keer met haar gemiddelde voor die periode.
"""
from collections import defaultdict
from pathlib import Path
from statistics import mean
import sys
from geldverloop49 import rows,write

def periods(n):
    for y in range(1,n):yield f'S{y} naar S{y+1}',[y],[y+1]
    if n>=6:
        last=min(n,10)
        label=f'S1–5 naar S6–{last}'+(' onvolledig' if last<10 else '')
        yield label,range(1,6),range(6,last+1)

def groups(data):
    for measure,selector in [
        ('land',lambda r:r['land']),('startklasse',lambda r:r['startklasse']),
        ('openingsklasse',lambda r:r['opening_klasse']),('klasse',lambda r:r['klasse']),
        ('startgroep',lambda r:r['startgroep']),('huidige vijf',lambda r:r['openingsgroep']),
        ('land en klasse',lambda r:r['land']+' '+str(r['klasse'])),
        ('land en openingsklasse',lambda r:r['land']+' '+str(r['opening_klasse']))]:
        by=defaultdict(list)
        for r in data:by[selector(r)].append(r)
        for category,items in by.items():
            yield measure,category,items

def cohort(items,years):
    by=defaultdict(list)
    for r in items:
        if r['jaar']in years:by[r['id']].append(r)
    return by

def means(by,both,name,scale):
    raw=mean(r[name]for club in by.values()for r in club)*scale if by else None
    if not both:return raw,None,None
    paired=mean(r[name]for k in both for r in by[k])*scale
    equal=mean(mean(r[name]for r in by[k])for k in both)*scale
    return raw,paired,equal

def compare(data):
    out=[]
    names='kas_open kas_slot vrij_bij_koop schuld_open verplichtingen spelersloon gewone_opbouw regulier verkoopkas afwijking absolute_fout'.split()
    rates='te_laat nieuwe_achterstand dekking_verkoop toezicht verbod gemist boedel'.split()
    for period,early,late in periods(max(r['jaar']for r in data)):
        for mode,category,items in groups([r for r in data if r['jaar'] in early or r['jaar'] in late]):
            for sample,group in [('alle',items),('gespeeld',[r for r in items if r['gespeeld']])]:
                a,b=cohort(group,early),cohort(group,late)
                overlap=sorted(a.keys()&b.keys())
                info=dict(periode=period,indeling=mode,groep=category,selectie=sample,
                    jaren_vroeg=sum(map(len,a.values())),jaren_laat=sum(map(len,b.values())),
                    zelfde_clubs=len(overlap),alleen_vroeg=len(a)-len(overlap),alleen_laat=len(b)-len(overlap),
                    jaren_zelfde_vroeg=sum(len(a[k])for k in overlap),jaren_zelfde_laat=sum(len(b[k])for k in overlap))
                for field in names+rates:
                    scale=100 if field in rates else 1
                    x,u,v=means(a,overlap,field,scale)
                    y,s,t=means(b,overlap,field,scale)
                    diff=[None]*3
                    if overlap:
                        diff=[t-v,(s-u)-(t-v),(y-x)-(s-u)]
                        assert abs(sum(diff)-(y-x))<.00001
                    def num(x):return None if x is None else round(x,3)
                    out.append(dict(**info,veld=field,eenheid='%' if scale==100 else 'euro',
                        vroeg=num(x),laat=num(y),zelfde_clubs_vroeg=num(v),zelfde_clubs_laat=num(t),
                        verschil=num(y-x)if x!=None and y!=None else None,binnen_dezelfde_clubs=num(diff[0]),
                        weging_aantal_jaren=num(diff[1]),wisseling_deelnemers=num(diff[2])))
    return out

if __name__=='__main__':
    folder=Path(sys.argv[1])
    panel=compare(rows(folder/'clubs.csv'))
    write(folder/'vergelijking.csv',panel)
    print(len(panel),'groepsvergelijkingen',sum(bool(r['zelfde_clubs'])for r in panel),'met overlap')
