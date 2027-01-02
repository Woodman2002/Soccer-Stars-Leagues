"""Controleer de saldi van de vastgelegde beslissingen uit de 2.43-herhaling."""
from pathlib import Path
import json
from decimal import Decimal
from math import floor

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
chains=json.loads((root/'vrijewinst243.json').read_text(),parse_float=Decimal)
ledger=json.loads((root/'termijnen243.json').read_text())
assert chains['blokken']==ledger['blocks'] and len(ledger['blocks'])==22
assert chains['volgende_dag']==[2,126] and (chains['alle'],chains['snel'])==(8,3)
cases={x['id']:x for x in chains['ketens']}
assert len(cases)==3 and sum(len(g['stappen']) for g in cases.values())==10
for case in cases.values():
    steps=case['stappen']
    assert steps[1]['dag']-steps[0]['dag']<=26 and not steps[0]['som'] and not case['vergoeding_vrij']
    for step in steps:
        assert step['toestemming_contract'] and step['toestemming_bod'] and step['looneis']
        assert step['eerst_gezien']<=step['voorstel']<=step['dag']
        assert step['som']==step['eerste_deel']+step['termijn']
    for held,sale in zip(steps,steps[1:]):
        assert sale['afkoop_vorige']==held['nieuwe_afkoop']
        assert held['speler_verdiend']==held['teken']+held['loonkosten']+held['premies']
        assert held['speler_met_volgende_tekenpremie']==held['speler_verdiend']+sale['teken']
        # Som over alle partijen. De tekenpremie van de tweede club is
        # daarin eenmaal een betaling en eenmaal inkomen voor de speler.
        total=held['resultaat_vast']+held['speler_met_volgende_tekenpremie']+sale['afdracht']+held['som']
        assert total==sale['som']+sale['teken']
        assert held['saldo_zonder_open_termijnen']+sale['termijn']-held['termijn']==held['resultaat_vast']
mukau=cases['p1g3fm3i-0']
assert mukau['vorige_club']==mukau['stappen'][-1]['club']=='Marseille'
assert [r['som'] for r in mukau['stappen']]==[0,3250000,5088000]
assert [r['resultaat_vast'] for r in mukau['stappen'][:-1]]==[3030201,Decimal('1301380.42')]
lens=mukau['stappen'][0]
assert (len(lens['alternatief']),lens['loon_eerst'],lens['week'])==(8,11269,14127)
junior=cases['p1foy32j-0']
first,last=junior['stappen']
assert junior['vorige_club']==first['club']=='Magdeburg'
assert (first['loon_eerst'],first['week'],first['resultaat_vast'])==(2513,2686,1211884)
assert (first['saldo_zonder_open_termijnen'],last['termijn'])==(594884,617000)
levi=cases['p1er2h9s-2']['stappen']
assert [r['dag'] for r in levi]==[0,2,10,19,21]
assert levi[0]['resultaat_vast']+levi[3]['resultaat_vast']==434266
assert sum(r['promotie_verkoper'] for r in levi)==213000
assert levi[3]['nieuw_winstpercentage']==10 and not levi[4]['afdracht']
# Nogmaals afleiden uit prijs, divisiewissels en richting van iedere post.
for club,account in ledger['accounts'].items():
    start=second=0
    for row in ledger['commitments']:
        sign=(row['buyer']==club)-(row['seller']==club)
        part=row['part']
        assert part==0 or part==floor(row['price']/2)
        if row['season']==1:
            start+=sign*part
            earned=row['extra'] if row['next']<row['old'] else 0
            assert row['due']==earned+part
            second-=sign*(earned+part)
        else:
            assert row['due'] is None
            second+=sign*part
    assert (start,second)==(account['prior'],account['current'])
assert ledger['accounts']['c95']['current']==131 and ledger['accounts']['c245']['current']==-1697
print('Drie ketens, tien overeenkomsten, zeven doorverkopen en twee aansluitende rekeningen.')
