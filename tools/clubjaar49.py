"""Herleid de harde cijfers van een of meer voltooide seizoenen.
Gebruik python3 tools/clubjaar49.py PAD_SIMULATIE LEGE_UITVOERMAP [MAP_CLUBKAS49].
De derde map verwijst naar de uitvoer van clubkas49.mjs bij een boedel.
Alle geldbedragen zijn euro’s. Een onbekende waarneming blijft leeg.
"""
from pathlib import Path
from collections import Counter,defaultdict
import csv,gzip,json,sys
from decimal import Decimal,ROUND_HALF_UP

src,out=map(Path,sys.argv[1:3])
out.mkdir(exist_ok=True,parents=True)
register=Path(sys.argv[3])if len(sys.argv)>3 else out
def load(name):
    with gzip.open(src/(name+'.json.gz'),'rt') as f:
        data=json.load(f)
        assert data['year']==year and data['build']==worker,name
        return data
def write(name,items):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        if not items:return
        w=csv.DictWriter(f,fieldnames=items[0],delimiter=';',lineterminator='\n')
        w.writeheader();w.writerows(items)
def euro(v):
    return int((Decimal(str(v))*1000).quantize(1,rounding=ROUND_HALF_UP))
def money(r,k):
    return euro(r.get(k,0))
rows=[];cases=[];matches=[];anomalies=[];summary=[];regional=[];members=[]
prior={};bonuses=[];places=[]
for year in range(1,21):
    stem=f'season-{year}'
    if not (src/(stem+'-cash.json.gz')).exists():break
    season=json.loads((src/(stem+'.json')).read_text())
    worker=season['build']
    opening=load(stem+'-opening')['clubs']
    end=load(stem+'-last-match')['clubs']
    cash=load(stem+'-cash')['clubs']
    fixtures=load(f'duels-{year}')['results']
    book=register/f'returns-{year}.json'
    estates={}
    if book.exists():
        info=json.loads(book.read_text())
        assert info['year']==year and info['build']==worker
        estates=info.get('estates',{})
    adm=f'wacht-{year}-18'
    field=load(adm)if(src/(adm+'.json.gz')).exists()else{}
    eligible={c['id']:c for c in field['clubs']}if field.get('registered')else{}
    status=f'wacht-{year}-172-slot'
    waiting={c['id']:c for c in load(status)['clubs']}if(src/(status+'.json.gz')).exists()else{}
    assert set(opening)==set(end)==set(cash)
    led=defaultdict(Counter)
    refs=defaultdict(list)
    notknown=set()
    def check(k,why,n,expected,ref=''):
        if n!=expected:
            anomalies.append(dict(jaar=year,club=k,controle=why,waargenomen=n,verwacht=expected,duel=ref))
    for f in sorted(fixtures,key=lambda x:(x['day'],x['id'])):
        kind=f['type']
        if kind=='intl':continue
        home,away=f['h'],f['a']
        score=f['sc']
        regular=kind in ('wait','league')
        ruling=f.get('forfeit')or f.get('forfeit14')or {}
        walk=bool(ruling)
        if walk:
            assert ruling['score']==score and min(ruling['available'])<5
            assert ruling['absent']==[n<5 for n in ruling['available']]
        for i,k in enumerate((home,away)):
            if k not in opening:continue
            t=led[k];t['ingeroosterd']+=1
            if regular:
                if not ruling.get('double'):
                    t['punten']+=3 if score[i]>score[1-i] else int(score[0]==score[1])
                t['verschil']+=score[i]-score[1-i];t['competitie']+=1
            p=euro((f.get('prizes')or [0,0])[i])
            if p or kind in ('cup','euro'):
                bonuses.append(dict(jaar=year,id=k,club=opening[k]['name'],duel=f['id'],dag=f['day'],
                    soort=kind,code=f.get('code'),ronde=f.get('stage',0)+1,thuis=int(i==0),
                    reglementair=int(walk),winst=int(k==f.get('winner')),tegen=[away,home][i],betaald=p))
            if kind=='euro':
                t['euro']=int(f['code'])+1
                t['ronde']=max(t['ronde'],f['stage']+1)
                t['europremies']+=p
            elif kind=='cup':t['bekerpremies']+=p
            elif p:t['overige_premies']+=p
            if walk:
                t['reglementair']+=1
                t['eigen_verstek']+=int(ruling['absent'][i])
            else:t['gespeeld']+=1
        if walk:
            assert not f.get('sales') and not f.get('attendance') and not f.get('gate')
            continue
        if home not in opening:continue
        s=f['sales'];t=led[home];cap=f['capacity'];n=f['attendance']
        if 'away'not in s or 'closed'not in s:notknown.add(home)
        visitors=s.get('away',0)
        loose=s['single'];members_reserved=s['holders'];came=s['served']
        assert 0<=visitors<=loose and 0<=came<=members_reserved and cap>=loose+members_reserved and n==loose+came
        assert s.get('closed',0)>=0
        check(home,'kaartprijs × losse kaarten',loose*s['price'],money(s,'net'),f['id'])
        check(home,'losse verkoop',money(f,'gate'),money(s,'net'),f['id'])
        gate=money(s,'net');release=money(s,'released')
        extra=money(s,'hospitality')+money(s,'revenue')-money(s,'cost')
        income=gate+release+extra-money(s,'organisation')
        if regular:
            t['regulier']+=income;t['regulier_thuis']+=1
        if kind=='euro':t['europa_thuis']+=income
        t.update(dict(thuis=1,open=cap,gesloten=s.get('closed',0),aanwezig=n,bezoek=visitors,
            los=loose,houder=members_reserved,binnen=came,onverkocht=cap-loose-members_reserved,
            losse_omzet=gate,passen=release,horeca=money(s,'hospitality'),winkels=money(s,'revenue'),
            inkoop=money(s,'cost'),organisatie=money(s,'organisation'),netto=income))
        refs[home].append(dict(jaar=year,id=home,duel=f['id'],dag=f['day'],soort=kind,tegen=away,
            open=cap,gesloten=s.get('closed'),aanwezig=n,thuispubliek=n-visitors if 'away'in s else None,
            uit=s.get('away'),los=loose,gereserveerd=members_reserved,opgekomen=came,onverkocht=cap-loose-members_reserved,
            prijs=s['price'],omzet=gate,vrijval=release,handel=extra,organisatie=money(s,'organisation'),netto=income))
    check('', 'reglementaire uitslagen',sum(bool(f.get('forfeit') or f.get('forfeit14'))for f in fixtures),season['matches']['forfeits'])
    current=[]
    for k,s in opening.items():
        t=led[k];l=end[k];c=cash[k];b=c['ledger'];eq=b['balance9'];d=b['division']+1
        check(k,'club',s['name'],c['name'])
        check(k,'speelklasse',d,l['division'])
        for key,actual in [('gate',t['losse_omzet']+t['passen']),('event9',-t['organisatie']),('catering37',t['horeca']),
             ('merch9',t['winkels']),('goods9',-t['inkoop']),('leagueNet41',t['regulier']),('cup',t['bekerpremies']),
             ('europe',t['europremies']),('prizes',t['europremies']+t['bekerpremies']+t['overige_premies']),
             ('income',money(b,'rights')+money(b,'venue42')+money(b,'wageAid42')),
             ('rights',money(b,'grossRights44')-money(b,'ceded44'))]:
            check(k,key,money(b,key),actual)
        check(k,'competitiedata',b.get('leagueDates41',0),t['regulier_thuis'])
        check(k,'opkomst',t['aanwezig'],t['los']+t['binnen'])
        check(k,'stoelen',t['open'],t['houder']+t['los']+t['onverkocht'])
        debt=money(eq,'playerDue')
        owed=prior.get(k,0)if year>1 else 0
        paid=money(b,'payroll')
        estate=estates.get(k,{})
        if (b.get('writeoff22')or c.get('withdrawn'))and not estate:check(k,'ontbrekende boedel, voer clubkas49.mjs uit',0,1)
        check(k,'spelersloon',owed+money(b,'playerCost11'),paid+debt+money(estate,'players'))
        prior[k]=debt
        game=t['gespeeld']
        label='gespeeld' if game else 'reglementair' if t['reglementair']else 'geen programma'
        status=waiting.get(k)
        if status:
            for a,h in [('ingeroosterd','scheduled'),('gespeeld','played'),('reglementair','forfeit'),('eigen_verstek','ownDefault'),('competitie','leaguePlan')]:
                # Events in duels-* can have been voided on withdrawal. Report
                # that condition instead of calling it a sporting forfeit.
                if not status.get('retracted'):check(k,'schema '+h,t[a],status.get(h,0))
            check(k,'roosterklasse',d,status['d']+1)
        if c.get('withdrawn')or status and status.get('withdrawn'):label='teruggetrokken'
        elif status and status.get('closed'):label='opgeheven'
        elif status and status.get('pending'):label='niet ingeschreven'
        elif not t['ingeroosterd']:label='ingeschreven zonder programma' if status else 'geen programma, inschrijving onbekend'
        data=dict(jaar=year,id=k,club=c['name'],land=s['country'],opening=s['division'],klasse=d,volgend=c['division'],
            kampioen=int(k in season['clubs']['champions'].values()),status=label,
            spelers_open=len(s['roster']),spelers_slot=len(l['roster']),loon_open=money(s,'annualWages'),loon_slot=money(l,'annualWages'),
            last=money(b,'playerCost11'),betaald=paid,achterstand_open=owed,achterstand_slot=debt,
            tv_bruto=money(b,'grossRights44'),afgestaan=money(b,'ceded44'),rechten=money(b,'rights'),
            locatie=money(b,'venue42'),bijdrage=money(b,'wageAid42'),gedeeld=money(b,'relief42'),zorg=money(b,'groundCare46'),
            exploitatie=money(b,'operating'),onderhoud=money(b,'maintenance'),eindstand=money(b,'merit'),
            overgang=money(b,'transition'),sponsor=money(b,'sponsor20'),eu_start=money(b,'entry'),eu_resultaat=money(b,'result'),
            eu_titel=money(b,'title'),overig_premie=t['overige_premies'],kas_open=money(b,'opening'),kas_slot=money(b,'closing'))
        for key in ('ingeroosterd gespeeld reglementair eigen_verstek competitie punten verschil euro ronde europremies bekerpremies thuis regulier_thuis open gesloten aanwezig bezoek los houder binnen onverkocht losse_omzet passen horeca winkels inkoop organisatie netto regulier europa_thuis').split():
            data[key]=None if key in ('bezoek','gesloten') and k in notknown else t[key]
        admission=eligible.get(k,{})
        data['toegelaten']=int(not admission.get('pending'))if field.get('registered')else None
        data['loon_boedel']=money(estate,'players')
        data['trainer_boedel']=money(estate,'coach')
        data['dag_boedel']=estate.get('day')
        data['ingeschreven_spelers']=len(admission['contracts'])if admission else None
        data['onder_contract']=len(status['contracts'])if status else None
        data['ingetrokken']=status.get('retracted',0)if status else None
        data['publiek_thuis']=None if k in notknown else t['aanwezig']-t['bezoek']
        data['reguliere_baten']=data['rechten']+data['locatie']+data['sponsor']+t['regulier']+data['eindstand']
        data['bezetting']=round(100*t['aanwezig']/t['open'],2) if t['open']else None
        rows.append(data);current.append(data);matches.extend(refs[k])
        if not game:cases.append(data)
    grouping=defaultdict(list)
    for row in current:
        grouping[row['land'],row['klasse']].append(row)
    for (country,d),group in sorted(grouping.items()):
        region=dict(jaar=year,land=country,klasse=d,clubs=len(group),promotie=sum(d>r['volgend']for r in group),
            degradatie=sum(d<r['volgend']for r in group),deelnemers_europa=sum(bool(r['euro'])for r in group))
        for key in list(current[0])[9:]:
            if key in ('bezetting','ronde','euro','dag_boedel'):continue
            values=[r[key]for r in group]
            region[key]=None if None in values else sum(values)
        regional.append(region)
    districts=defaultdict(list)
    for row in current:
        change='promotie' if row['volgend']<row['klasse'] else 'degradatie' if row['volgend']>row['klasse'] else 'gelijk'
        districts[row['land'],change,row['euro'],row['ronde'],bool(row['eu_titel'])].append(row)
    for (country,change,code,stage,winner),group in sorted(districts.items()):
        batch=dict(jaar=year,land=country,wijziging=change,europa=code,ronde=stage,titel=int(winner),clubs=len(group))
        for name in ('reguliere_baten','europremies','europa_thuis','sponsor','open','aanwezig','organisatie','netto','last','betaald'):
            batch[name]=sum(r[name]for r in group)
        places.append(batch)
    sizes=defaultdict(list)
    for row in current:sizes[row['klasse'],row['spelers_open']].append(row)
    for (d,n),group in sorted(sizes.items()):
        data=dict(jaar=year,klasse=d,grootte=n,clubs=len(group))
        for key in ('spelers_open','spelers_slot','loon_open','loon_slot','last','betaald','achterstand_open','achterstand_slot','loon_boedel'):
            data[key]=sum(x[key]for x in group)
        members.append(data)
    item=dict(jaar=year,versie=worker,clubs=len(current),geen_duel=sum(not r['gespeeld']for r in current),zonder_uitvakgegevens=len(notknown),
        verschillen=sum(r['jaar']==year for r in anomalies))
    for key in ('thuis','open','gesloten','aanwezig','bezoek','houder','binnen','los','onverkocht','netto','regulier','europa_thuis','europremies','bekerpremies','last','betaald','achterstand_open','achterstand_slot','loon_boedel'):
        item[key]=None if any(r[key]is None for r in current)else sum(r[key]for r in current)
    summary.append(item)
    print(item)
for file,data in [('clubs49',rows),('premies49',bonuses),('verloop49',places),('loon49',members),('niveau49',regional),('publiek49',matches),('zonderduel49',cases),('controle49',summary),('verschillen49',anomalies)]:
    write(file,data)
if anomalies:
    print('Zie verschillen49.csv',anomalies[:2])
    sys.exit(1)
