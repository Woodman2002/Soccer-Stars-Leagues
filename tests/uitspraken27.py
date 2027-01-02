"""Controleer de onderlinge aansluiting van de gepubliceerde proef 121, S1–5.

Dit verifieert de bewaarde meting los van de rekenprogramma's. Voor een
nieuwe campagne gelden geen streefaantallen of vooraf bepaalde uitspraken.
"""
from pathlib import Path
import csv
import json
import unittest


def data(name):
    here=Path(__file__).resolve().parents[1]/'docs/meting-3.0/uitspraken-121'
    with (here/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def first(rows,key):
    return next((x for x in rows if x[key]!=''),None)


class Uitspraak(unittest.TestCase):
    def test_oorsprong(self):
        basis=data('eerste')
        cases=data('dossiers')
        self.assertEqual(len(basis),272)
        self.assertEqual(len({x['id'] for x in basis}),272)
        self.assertEqual(sum(bool(x['AE_eerste'])+bool(x['AE_tweede']) for x in basis),19)
        for t in basis:
            dossier=sorted((x for x in cases if x['id']==t['id']),key=lambda x:int(x['jaar']))
            self.assertEqual(len({x['jaar'] for x in dossier}),len(dossier))
            for key,summary in [('loon_vanaf','loon_vanaf'),('negatieve_offerte','negatieve_offerte'),('eerste_maatregel','maatregel')]:
                x=first(dossier,key)
                if x is None:self.assertFalse(t[summary]);continue
                when=x[key] if key=='loon_vanaf' else 'S'+x['jaar']+' d'+x[key]
                self.assertEqual(when,t[summary])
            if t['loon_vanaf']:
                self.assertGreater(int(t['loon_spelers'])+int(t['loon_trainer']),0)
            if t['negatieve_offerte']:
                self.assertGreater(int(t['tekort']),0)
                self.assertEqual(int(t['loon_offerte'])-int(t['kas_offerte']),int(t['tekort']))
                self.assertTrue(t['reden'])
        self.assertEqual([sum(bool(x[k]) for x in basis) for k in ('loon_vanaf','negatieve_offerte','maatregel')],[99,93,92])
        self.assertEqual(len(data('tussentijds')),4)
        self.assertEqual(sum(t['bron']=='jaarafrekening' for t in basis),11)

    def test_eerste_vordering(self):
        claims=data('eerste_loondag')
        summary={x['id']:x for x in data('eerste') if x['loon_vanaf']}
        self.assertEqual(len(claims),len(summary))
        for x in claims:
            e=summary.pop(x['id'])
            self.assertEqual((e['club'],e['loon_vanaf']),(x['club'],'S'+x['jaar']+' d'+x['dag']))
            self.assertEqual(int(x['tekort']),int(e['loon_spelers'])+int(e['loon_trainer'])-int(e['kas_bij_loon']))
            money=sum(int(x[k]) for k in ('opening','vaste_ontvangsten','sponsor','afgestoten','overige_netto'))
            paid=sum(int(x[k]) for k in ('spelers_betaald','trainer_betaald','duelpremies'))
            self.assertEqual(money-paid,int(x['vooraf']))
            if x['spelers_einde_dag']:
                self.assertGreaterEqual(int(x['spelers_verschuldigd']),int(x['spelers_open']))
        self.assertFalse(summary)
        self.assertEqual(sum(int(x['open_einde_dag'])==0 for x in claims),5)
        v,=[x for x in claims if x['club']=='Vitesse']
        self.assertEqual(int(v['toen'])-int(v['premies_sinds_loondag']),int(v['vooraf']))
        self.assertEqual(int(v['vooraf'])+int(v['inkomsten_vast_dag']),int(v['kas_bij_achterstand']))

    def test_huur(self):
        root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/uitspraken-121'
        original,current,bank=[json.loads(line) for line in (root/'vos.jsonl').read_text().splitlines()]
        self.assertEqual(len({x['build'] for x in [original,current,bank]}),3)
        self.assertFalse(original['borrowed'])
        self.assertTrue(current['borrowed'])
        self.assertEqual(current['probe']['candidates'][0][:3],['Levi Vos',0,0])
        for x in [original,current,bank]:
            self.assertFalse(x['known'])
            self.assertEqual(x['probe']['unprompted'],0)
            self.assertEqual(x['result'],x['manager'])
            self.assertEqual(x['seats']+x['missing'],5)
        for k in ('checkpoint','club','owner','id','manager','cash','wages','cut','warning','vacanciesAfter'):
            self.assertEqual(original[k],current[k],k)
        self.assertEqual({k:v for k,v in current.items() if k!='build'},{k:v for k,v in bank.items() if k!='build'})

    def test_boedel(self):
        reports=data('boedels')
        checks=data('jaartoets')
        self.assertEqual({q['club'] for q in checks if int(q['duels'])==0},{'Heist','Vitesse'})
        self.assertEqual([q['club'] for q in checks if q['laatste_termijn']=='1'],['Heist'])
        for q in checks:
            if q['ruimte']:
                self.assertEqual(int(q['ruimte']),int(q['dekking'])-int(q['tekort_kas']))
            self.assertEqual(bool(q['boedel']),q['jaarbesluit']=='failliet')
        for q in reports:
            claim=sum(int(q[k]) for k in ('spelers','trainer','roodstand','hoofdsom','transfers'))
            self.assertEqual(claim,int(q['vorderingen']))
            self.assertEqual(claim,int(q['open'])+int(q['betaald']))
            b,=[x for x in data('bedragen') if (x['id'],x['jaar'])==(q['id'],q['jaar'])]
            if b['verschil']:
                supplement=sum(int(b[k]) for k in ('exploitatie','onderhoud','staf','rente','extra_spelers','extra_trainer','bij_intrekking_terug'))
                self.assertEqual(supplement,int(b['verschil']))
                self.assertEqual(claim,int(q['tekort'])+supplement)
        self.assertEqual(len(reports),3)

    def test_herstel(self):
        periods=data('saneringen')
        clear=[x for x in periods if x['einde']=='hersteld']
        again=[x for x in periods if x['eerdere_opheffing']]
        self.assertEqual(len(clear),165)
        self.assertEqual(len(again),103)
        for q in again:
            previous=next(x for x in clear if x['id']==q['id'] and x['tot']==q['eerdere_opheffing'])
            self.assertEqual(int(q['vanaf'])-int(previous['vanaf'])-int(previous['dagen']),int(q['terugval_na_dagen']))
        consistent=[x for x in clear if int(x['tot'].split()[0][1:])<5 and
                    not any(q['id']==x['id'] and q['eerdere_opheffing']==x['tot'] for q in again)]
        self.assertEqual(len({x['id'] for x in consistent}),40)

    def test_jaarafrekening(self):
        checks=data('slotstappen')
        self.assertEqual([(x['jaar'],x['club']) for x in checks if x['gelijk']=='0'],[('4','Heist')])
        self.assertEqual([x['gelijke_wereld'] for x in data('proefcode') if x['proef']=='afrekening' and x['versie']=='basis'],['1']*3)
        for q in checks:
            if q['vordering']:
                self.assertEqual(int(q['aantal']),7)
                self.assertEqual(int(q['einde_kas']),int(q['nieuwe_lening']))
                self.assertEqual(int(q['einde_trainer'])+int(q['einde_speler']),0)
        for q in data('inschrijving'):
            if q['dag']=='19' and q['jaar']=='5' and q['club'] in ['Vitesse','Heist']:
                self.assertEqual(q['wacht_op_inschrijving'],'1')
                self.assertEqual(q['verbod'],'1')
                self.assertEqual(q['jeugd_beschikbaar'],'0')
            if q['dag']=='19' and q['jaar']=='6':
                self.assertEqual(q['wacht_op_inschrijving'],'0')

    def test_jaarstromen(self):
        rows=data('kasverloop')
        self.assertEqual(len(rows),20)
        by_id={}
        for q in rows:
            fields=list(q)
            signed=fields[fields.index('rechten'):fields.index('betaald_aantrekken')]
            debit=fields[fields.index('betaald_aantrekken'):fields.index('spelersloon_kosten')]
            self.assertEqual(sum(int(q[k]) for k in signed)-sum(int(q[k]) for k in debit),int(q['netto']))
            self.assertEqual(int(q['opening'])+int(q['netto']),int(q['sluiting']))
            self.assertLessEqual(int(q['daarvan_duels']),int(q['spelerpremies']))
            previous=by_id.get(q['id'])
            self.assertEqual(int(q['jaar']),1 if not previous else int(previous['jaar'])+1)
            if previous:self.assertEqual(previous['sluiting'],q['opening'])
            by_id[q['id']]=q
        self.assertEqual({q['club'] for q in by_id.values()},{'Vitesse','Virton','Heist','Freiburg'})

    def test_depot(self):
        root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/uitspraken-121'
        transfer=json.loads((root/'laatstedepot.json').read_text())
        self.assertEqual(transfer['build'],data('proefcode')[0]['bron'])
        self.assertEqual(transfer['checks'],1570)
        heist,=[x for x in data('boedels') if x['club']=='Heist']
        self.assertEqual(transfer['estate'],int(heist['vorderingen']))
        self.assertEqual([x['day'] for x in transfer['daily']],list(range(27,36)))
        for x in transfer['daily']:
            self.assertEqual(x['depot'],28<=x['day']<35)
            self.assertEqual(x['agreed'],x['depot'])
            self.assertEqual(x['registered'],x['day']<35)
            self.assertEqual(x['free'],x['insolvent'])
            self.assertEqual(x['free'],x['day']==35)
        self.assertEqual([(x['key'],x['day']) for x in transfer['steps']],[('reserve14',28),('refund14',35)])
        for x,sign in zip(transfer['steps'],[1,-1],strict=True):
            self.assertEqual((x['from'],x['club'],x['due']),('c232','ADO Den Haag',164))
            self.assertEqual((x['fee'],x['signing']),(67000,1000))
            amount=sign*(x['fee']+x['signing'])
            self.assertEqual(x['before']['seller'],x['after']['seller'])
            self.assertEqual(x['before']['buyer']-x['after']['buyer'],amount)
            self.assertEqual(x['after']['reserved']-x['before']['reserved'],amount)

    def test_promotie(self):
        raw=data('koopafwegingen')
        original=[x for x in raw if x['versie']=='vergelijk' and x['dag']=='22']
        linked=[x for x in raw if x['versie']=='gekoppeld22']
        self.assertEqual(len(original),24)
        for a,b in zip(original,linked,strict=True):
            for field in set(b)-{'versie','eerdere_koop','daarvan_later','extra_tekort','risicoaftrek','waardering'}:
                self.assertEqual(a[field],b[field])
            if b['beding']!='promotion':
                self.assertEqual(a['waardering'],b['waardering']);continue
            due=int(b['te_betalen']);later=int(b['later'])
            earlier=int(b['eerdere_koop']);second=int(b['daarvan_later'])
            slot=int(b['raming_slot']);tomorrow=int(b['raming_dag_een'])
            def gap(amount,available):
                return max(0,amount-available)-max(0,-available)
            self.assertEqual(int(a['extra_tekort']),max(gap(due-later,slot),gap(due,tomorrow)))
            self.assertEqual(int(b['extra_tekort']),max(gap(due-later,slot-earlier+second),gap(due,tomorrow-earlier)))
        votes=[x for x in data('koopafspraken') if x['dag']=='22']
        self.assertEqual([(q['huur'],q['optie'],q['koop_bij']) for q in votes],[('527000','6676000','promotion'),('783000','6851000',''),('783000','6851000','')])


if __name__=='__main__':unittest.main()
