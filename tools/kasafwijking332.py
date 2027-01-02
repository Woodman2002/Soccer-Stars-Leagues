"""Controleer op kopieën in het geheugen of zes kleine afwijkingen worden gevonden."""
from pathlib import Path
import sys
import json

from kasmeting332 import Books, read


def test(root):
    source=read(root/'kas-1.json.gz')['source']
    def analyse(verander):
        a=Books(root,root)
        u=a.inputs(1,source)
        if verander:
            # Zes afwijkingen van één euro in vijf invoerbestanden, uitsluitend in het geheugen.
            u['daily'][0][3]+=1  # deze kolom is al in hele euro's
            charge=next(x for x in u['banks'] if x['phase']=='financeYear10')['charges']
            charge['accrued']+=.001
            a.cash['clubs']['c1']['ledger']['balance9']['claim']+=.001
            a.market['externalFlows42'][0]['fee']+=.001
            a.following['c2']['cash']+=.001
            a.opening['c3']['cash']+=.001
        a.postings(u)
        a.balance(u,a.market_checks(u))
        return a.exceptions
    assert not analyse(False)
    found=analyse(True)
    expected={
        'Dagtotaal ', 'Rente over hoofdsom wijkt af', 'Openstaande vorderingen',
        'Transferrichting extern', 'Kas volgende werkstand', 'Openingsstand cash wijkt af',
    }
    matched=[]
    for reason in sorted(expected):
        cases=[f for f in found if f['oorzaak'].startswith(reason)]
        assert len(cases)==1 and abs(cases[0]['euro'])==1,(reason,cases)
        matched.extend(cases)
    # De extra euro bij de vordering moet ook de activa uit balans brengen.
    rest=[e for e in found if e not in matched]
    assert len(rest)==1 and rest[0]['oorzaak']=='Activa' and rest[0]['euro']==1
    assert not analyse(False)
    print(json.dumps(dict(bron=source['build'],jaar=1,afwijkingen=len(found),waargenomen=matched,gevolg=rest),indent=2))


if __name__=='__main__':
    if not __debug__: raise RuntimeError('Geen -O bij de controles.')
    test(Path(sys.argv[1]))
