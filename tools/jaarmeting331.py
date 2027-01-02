"""Herbereken alle afgesloten jaren vanuit de opgeslagen carrière en controleer elke overgang."""
from pathlib import Path
import json
import sys
import csv
import shutil
from jaarcontrole327 import run as career
from marktomvang329 import main as market
from wedstrijdgroep331 import run as field
from invallers332 import run as substitutes
from jaaroverzicht332 import run as publish
from kasmeting332 import run as journal


def data(root,key):
    with (root/f'{key}.csv').open() as stream:
        return list(csv.DictReader(stream,delimiter=';'))


def run(root, out):
    if not __debug__:
        raise RuntimeError('Voer de controles uit zonder -O.')
    history=root/'jaren.json'
    last=json.loads(history.read_text())
    out.mkdir(exist_ok=True,parents=True)
    assert last['year']>=2 and not last['day'] and not last.get('ingreep')
    assert last['seed']==23901
    source=None
    for y in range(1,last['year']+1):
        p=root/f'herlaad-{y}.json'
        row=json.loads(p.read_text())
        key={k:row[k] for k in ['seed','node','build','round','ui','opstellingen']}
        if row.get('journaal332'):
            key['journaal332']=True
        if source is None:
            source=key
        assert source==key and not row.get('ingreep') and key['opstellingen'] and key['seed']==last['seed']
        assert key['build']==last['build'] and row['valid'] and row['year']==y and not row['day']
        assert row['history']==y-1 and row['seconds']==240 and row['games']==0
        if y==last['year']:
            assert row['sourceHash']==last['hash']
        if p.resolve()!=(out/p.name).resolve():
            shutil.copyfile(p,out/p.name)
    career(root,history,out)
    market(root,out)
    field(root,out)
    substitutes(root,out)
    if source.get('journaal332'):
        journal(root,out)
    for book,squad,totals in zip(data(out,'seizoenen'),data(out,'wedstrijdgroep'),data(out,'markt'),strict=True):
        assert book['jaar']==squad['jaar']==totals['jaar']
        assert int(squad['duels'])==2*int(book['clubduels'])
        assert int(book['reglementair'])==int(squad['reglementair'])+int(book['reglementair_interland'])
        assert int(totals['huur_nieuw'])==sum(int(squad[k]) for k in ('huur_intern','van_extern','naar_extern','tussen_extern'))
    counts=dict(jaren=len(last['years']),**source)
    (out/'controle.json').write_text(json.dumps(counts,indent=2)+'\n')
    publish(out)
    print(counts)


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
