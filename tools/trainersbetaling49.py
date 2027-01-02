"""Vergelijk ondertekening en daadwerkelijke uitbetaling naast de historische jaarafrekening."""
import csv
from pathlib import Path
import json
from sys import argv


def lees(path):
    tests={}
    for s in map(json.loads,Path(path).read_text().splitlines()):
        assert s['season'] not in tests
        tests[s['season']]=s
    return tests


def controle(origineel,voor,na,output):
    assert set(origineel)==set(voor)==set(na)
    rows=[]
    for y in sorted(origineel):
        a,b,c=origineel[y],voor[y],na[y]
        assert a['same'] and a['build']==a['source']==b['source']==c['source']
        assert a['fixture']==b['fixture']==c['fixture']
        def club(serie):
            items={q['id']:q for q in serie['rows']}
            assert len(items)==len(serie['rows'])
            return items
        basis,old,current=map(club,[a,b,c])
        assert old.keys()==current.keys()
        for i,row in current.items():
            previous=old[i]
            first=previous['offer']
            price=first['fee']
            offer,start,end=row['offer'],row['opening'],row['end']
            assert price==offer['fee'] and first['person']==offer['person']==end['person']
            assert offer['pay']==first['pay']
            # No invented receipt at signature. A direct, earlier hire in
            # this same season may still have cost the club money.
            assert previous['before']['flow']+price==first['flow']
            assert row['before']['flow']==offer['flow']
            assert first['earned']==offer['earned']+price
            assert first['cash']+price==offer['cash']
            assert row['before']==previous['before']
            assert start['person']==offer['person']
            paid=end['flow']-start['flow']
            assert price==paid+end['bill'] and start['bill']==0
            assert end['arrears']==start['arrears']+end['bill']
            assert end['earned']==start['earned']+paid
            assert start['cash']==end['cash']+paid
            reference=basis.get(i)
            equal=reference is not None and reference['offer']['person']==offer['person']
            rows.append(dict(seizoen=y,club=i,naam=row['name'],persoon=offer['person'],trainer=row['coach'],
                loon=offer['pay'],tekengeld=price,vergelijkbaar_met_121=int(equal),
                sluiting_121=reference['end']['closing'] if equal else '',sluiting_eerder=previous['end']['closing'],
                sluiting_nu=start['closing'],vóór_start=start['cash'],betaald=paid,schuld=end['bill'],
                kas_eerder=previous['end']['cash'],kas_nu=end['cash'],
                licentie_eerder=previous['ruling']['decision'],licentie_nu=row['ruling']['decision'],
                klasse_eerder=previous['end']['level'],klasse_nu=end['level'],
                bron=a['source'],opname=a['fixture'],eerder=b['build'],nu=c['build']))
    with Path(output).open('w',encoding='utf-8-sig',newline='') as target:
        writer=csv.DictWriter(target,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print(len(rows),sum(x['tekengeld'] for x in rows),sum(x['betaald'] for x in rows),sum(x['schuld'] for x in rows))
    for x in rows:
        if (x['schuld'] or x['sluiting_nu']!=x['sluiting_eerder']+x['tekengeld'] or
                x['licentie_eerder']!=x['licentie_nu'] or x['klasse_eerder']!=x['klasse_nu']):
            print(x['seizoen'],x['naam'],x['sluiting_eerder'],x['sluiting_nu'],x['tekengeld'],x['betaald'],x['schuld'],
                  x['licentie_eerder'],x['licentie_nu'])


if __name__=='__main__':
    controle(*map(lees,argv[1:4]),argv[4])
