"""Controleer de reconstructie van versie 2.40 en afwijkende invoer.
python3 tests/kasconcentratie49.py [BEWIJS]"""
import csv
from decimal import Decimal
from collections import Counter
import sys
import unittest
from pathlib import Path
from statistics import median
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from kasconcentratie49 import split,top,concentrations,POSTS,TRANSFERS,elapsed,remaining

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/kas240')


def rows(label):
    with (folder/(label+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))


def total(records,key):return sum(int(x[key])for x in records)


class Cases(unittest.TestCase):
    def test_published_quartiles(self):
        # The table describes the published run. Additional runs can be
        # shorter or longer, so read both tabulations from that directory.
        published=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/kas240'
        with (published/'spreiding.csv').open(encoding='utf-8-sig',newline='')as f:
            data=list(csv.DictReader(f,delimiter=';'))
        text=(published/'README.md').read_text(encoding='utf-8')
        part=text.split('| Opening |',1)[1].split('\n\n',1)[0].splitlines()[2:]
        cols='opening kas mediaan kwart_onder kwart_boven top_tien dalers negatief'.split()
        self.assertEqual(len(part),len(data))
        for line,row in zip(part,data):
            fields=line.strip('|').split('|')
            values=[Decimal(x.strip().replace('.','').replace(',','.').replace('−','-')) for x in fields]
            self.assertEqual(values,[Decimal(row[k])for k in cols])

    def test_creditors_after_insolvency(self):
        periods=rows('spreiding')
        clubs=rows('clubs')
        claims=rows('boedels')if len(periods)>=8 else []
        debt=Counter()
        for row in claims:
            debt[row['id']]+=int(row['naar_boedel'])
            self.assertEqual(int(row['schuld_open'])+int(row['krediet_in_kas']),
                             int(row['schuld_slot'])+int(row['naar_boedel']))
            self.assertLessEqual(int(row['via_boedel_voldaan']),int(row['naar_boedel']))
        for club in clubs:
            self.assertEqual(debt[club['id']],int(club['naar_boedel']))
            self.assertEqual(int(club['schuld_start'])+int(club['netto_krediet']),
                             int(club['restschuld'])+debt[club['id']])
        for prev,now in zip(periods,periods[1:]):
            y=prev['opening']
            actual=sum(int(r['naar_boedel'])for r in claims if r['jaar']==y)
            sums=next(x for x in rows('groepen')if x['groep']=='alle'and x['opening']==now['opening'])
            all_claims=sum(int(r['naar_boedel'])for r in claims if int(r['jaar'])<=int(y))
            self.assertEqual(int(periods[0]['krediet'])+int(sums['netto_krediet']),
                             int(now['krediet'])+all_claims)
            if y=='7':
                self.assertEqual(actual,29000)
                self.assertEqual(int(now['krediet'])-int(prev['krediet']),231000)

    def test_income_once(self):
        # Eén Europese prijs en de uitsplitsing ervan, een afkoopsom
        # van een andere club en betaald salaris staan alle in het boek.
        b={'prizes':125,'entry':50,'result':75,'coach21':60,'school29':10,
           'operating':50,'payroll':32,'playerCost11':42,'playerPaid11':32}
        j=dict(jaar=1,id='c0',buiten_ontvangen=125000,buiten_betaald=122000,spelers=-30000,
               trainers_netto=100000,netto_krediet=25000,afronding=0,mutatie=98000)
        x=split(b,j)
        self.assertEqual((x['prijzengeld'],x['trainer'],x['bedrijf'],x['betaald_loon']),
                         (125000,-40000,-50000,-32000))
        with self.assertRaises(AssertionError):
            split({**b,'prizes':126},j)

    def test_membership(self):
        a={f'c{i}':dict(cash=i)for i in range(12)}
        b={k:dict(cash=11-v['cash'])for k,v in a.items()}
        changes={k:Counter(spelers=b[k]['cash']-a[k]['cash'])for k in a}
        groups={r['groep']:r for r in concentrations(2,a,b,changes)}
        self.assertEqual(groups['top nu']['in_beide'],8)
        self.assertEqual(groups['alle']['verschil'],0)
        self.assertEqual(groups['top nu']['begin'],45)
        self.assertEqual(groups['top bij de start']['nu'],45)
        self.assertEqual(groups['dalers']['clubs'],6)
        changes['c1']['spelers']+=1
        with self.assertRaises(AssertionError):
            list(concentrations(2,a,b,changes))

    def test_career(self):
        data=rows('controle')
        expected=[2252,2269,2315,2366,2316,2269,2307,2358,2302,2258]
        self.assertEqual(len(data),len(rows('spreiding'))-1)
        self.assertEqual([int(x['duels'])for x in data],expected[:len(data)])
        self.assertEqual(len({x['controle']for x in data}),len(data))
        self.assertTrue(all(len(x['controle'])==64 for x in data))

    def test_history(self):
        first=rows('spreiding')[0]
        self.assertEqual(int(first['kas']),2749454000)
        self.assertEqual(int(first['spelers']),2448)
        for period in rows('spreiding'):
            sample={x['groep']:x for x in rows('groepen') if x['opening']==period['opening']}
            a=sample['alle']
            self.assertEqual(int(a['clubs']),272)
            self.assertEqual(a['begin'],first['kas'])
            self.assertEqual(a['nu'],period['kas'])
            self.assertEqual(sample['top nu']['nu'],period['top_tien'])
            self.assertEqual(sample['top bij de start']['begin'],first['top_tien'])
            self.assertEqual(sample['dalers']['clubs'],period['dalers'])
            self.assertEqual(sample['dalers']['verschil'],period['verlies'])
            self.assertEqual(sample['stijgers']['verschil'],period['toename'])
            self.assertEqual(float(a['mediaan']),float(period['mediaan_mutatie']))
            for k in ('spelers','trainers_netto'):
                self.assertEqual(int(a[k]),0)
            for x in sample.values():
                self.assertEqual(int(x['nu'])-int(x['begin']),int(x['verschil']))
                self.assertEqual(sum(int(x[k])for k in POSTS),int(x['buiten']))
                self.assertEqual(sum(int(x[k])for k in TRANSFERS)+int(x['buiten']),int(x['verschil']))
            for sub in [('top nu','overige nu'),('top bij de start','overige bij de start'),('dalers','stijgers','gelijk')]:
                for field in ('clubs','begin','nu','verschil','rood','buiten',*POSTS,*TRANSFERS):
                    self.assertEqual(sum(int(sample[k][field])for k in sub),int(a[field]))

    def test_final(self):
        data=rows('clubs')
        self.assertEqual(len(data),272)
        self.assertEqual(len({x['id']for x in data}),272)
        now=rows('spreiding')[-1]
        opening=now['opening']
        self.assertEqual(total(data,'kas'),int(now['kas']))
        self.assertEqual(median(int(x['kas'])for x in data),float(now['mediaan']))
        self.assertEqual(total(data,'restschuld'),int(now['krediet']))
        self.assertEqual(sum(int(x['kas'])<int(x['start']) for x in data),int(now['dalers']))
        leaders=top({x['id']:int(x['kas'])for x in data})
        ranking=next(r for r in rows('groepen')if r['opening']==opening and r['groep']=='top nu')
        for field in POSTS+TRANSFERS:
            self.assertEqual(total([x for x in data if x['id']in leaders],field),int(ranking[field]))
        for x in data:
            self.assertEqual(int(x['kas'])-int(x['start']),int(x['mutatie']))
            self.assertEqual(sum(int(x[k])for k in POSTS+TRANSFERS),int(x['mutatie']))

    def test_renewals(self):
        data=rows('contracten')
        all_years=[]
        for yr in rows('controle'):
            subset=[x for x in data if x['jaar']==yr['seizoen'] and x['groep']=='alle']
            a=next(x for x in subset if x['moment']=='heel')
            all_years.append(a)
            self.assertEqual(a['aantal'],yr['verlengingen'])
            for k in ('aantal','lager','vroeger','getekend','tekengeld'):
                self.assertEqual(int(a[k]),total([x for x in subset if x['moment']!='heel'],k))
        figures=rows('verdeling')[0]
        self.assertEqual(figures['groep'],'alles')
        for k,key in [('aantal','aantal'),('voor','vroeger'),('na','getekend'),('teken','tekengeld')]:
            self.assertEqual(int(figures[k]),total(all_years,key))


    def test_calendar(self):
        for week in range(53):
            self.assertEqual(elapsed((week*172+26)//52)*52,week)
        self.assertEqual(elapsed(1)*52*3,1)
        self.assertEqual(elapsed(5)*52*2,3)
        example=dict(slot=0,dag=86,vorige_duur=1,duur=2,vroeger=52000,getekend=26000,tekengeld=2000)
        self.assertEqual(remaining(example),(26000,41000))
        self.assertEqual(remaining({**example,'slot':1,'dag':172}),(0,54000))
        self.assertEqual(remaining({**example,'getekend':5200}),(26000,9800))

    def test_contract_terms(self):
        terms=rows('contractduur')
        counts=rows('verdeling')
        self.assertEqual(len(terms),len(set(tuple(t[k]for k in list(t)[:5])for t in terms)))
        for r in terms:
            for k in ('bodem_bekend','meer_resterend','minder_resterend','optie','aanpassing'):
                self.assertLessEqual(int(r[k]),int(r['aantal']))
            self.assertLessEqual(int(r['op_bodem']),int(r['bodem_bekend']))
            if r['moment']=='slot':
                self.assertEqual(int(r['resterend_oud']),0)
                self.assertEqual(r['bodem_bekend'],r['aantal'])
        low=[r for r in terms if r['jaarloon']=='lager']
        for target,source in zip(counts,[terms,low,low,
             [r for r in low if r['rol']!='gelijk'],[r for r in low if r['premie']=='1'],
             [r for r in low if r['toezicht_of_loon_open']=='1']]):
            for k in ('aantal','voor','na','teken'):
                self.assertEqual(int(target[k]),total(source,'tekengeld'if k=='teken'else k))

    def test_calendar_periods(self):
        dates=rows('tekendagen')
        keys=[(int(x['jaar']),int(x['dag']))for x in dates]
        self.assertEqual(keys,sorted(set(keys)))
        all_pay=rows('verdeling')[0]
        for k in ('aantal','voor','na'):
            self.assertEqual(total(dates,k),int(all_pay[k]))
        # Onafhankelijke telling met alle mogelijke begin- en einddagen.
        result=[]
        for i,k in enumerate(keys):
            n=0
            for j in range(i,len(dates)):
                n+=int(dates[j]['aantal'])
                if n>1148:break
                if n==1148:
                    old,new=(total(dates[i:j+1],column)for column in ('voor','na'))
                    same=int(460105000<=old<460115000 and 415115000<=new<415125000)
                    result.append((*k,*keys[j],n,old,new,total(dates[i:j+1],'lager'),same))
        self.assertEqual(result,[tuple(map(int,x.values()))for x in rows('steekproef')])

if __name__=='__main__':unittest.main()
