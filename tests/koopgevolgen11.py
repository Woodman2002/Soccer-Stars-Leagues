"""Controleer de onderlinge aansluiting van de compacte markttabellen."""
from collections import Counter
import csv
import gzip
from pathlib import Path
import sys


def rows(folder, name):
    with gzip.open(folder / f'{name}.csv.gz', 'rt', encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream, delimiter=';'))


def verify(folder):
    teams=rows(folder,'breedte11')
    clubs={r['club']:r for r in teams}
    assert clubs and len(clubs)==len(teams)
    for r in teams:
        for main,source in [('vijf','vijf'),('bank','zes_zeven')]:
            diff=float(r[source+'_proef'])-float(r[source+'_eerder'])
            assert round(diff,2)==float(r['wijziging_'+main])
    bought=rows(folder,'koop11')
    borrowed=rows(folder,'huur11')
    for section in [bought,borrowed]:
        assert {p['variant'] for p in section}=={'basis','proef'}
        assert len({(p['id'],p['club'],p['dag'],p['variant']) for p in section})==len(section)
        for p in section:
            assert p['boven_mediaan']==clubs[p['club']]['boven_mediaan']
            assert 0<=int(p['dag'])<27 and int(p['prijs'])>=0
    for p in bought:
        assert int(p['prijs'])>0 and int(p['jaren'])>0 and int(p['beoordeeld'])<=int(p['dag'])
        assert p['koppeling'] in {'bod','uniek'}
        assert (p['afweging']=='positief')==(float(p['nieuw'])>0)
        if p['variant']=='proef':
            assert not any(p[k] for k in ['eerder','basis','minuten','bedrag','handelsresultaat'])
            continue
        assert float(p['eerder'])>0 and 0<=int(p['basis'])<=int(p['beschikbaar'])
        if p['verkocht']:
            income=int(p['bedrag'])-int(p['ingehouden'])+int(p['bijbetaling_uit'])
            expense=int(p['prijs'])+int(p['tekengeld'])+int(p['bijbetaling_in'])
            assert income==int(p['ontvangen']) and income-expense==int(p['handelsresultaat'])
        else:
            assert not p['handelsresultaat']
    for p in borrowed:
        assert int(p['tot'])>int(p['dag']) and 0<float(p['weken'])<=52
        if p['raming']:
            assert 0<=float(p['raming'])<=float(p['mogelijk'])+.001
        assert 0<=float(p['deel'])<=1
    print(len(clubs),'clubs, koop',Counter(p['variant'] for p in bought),'huur',Counter(p['variant'] for p in borrowed))


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    verify(Path(sys.argv[1]) if len(sys.argv)>1 else Path('docs/meting-3.0/koop'))
