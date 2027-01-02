"""Controleer de uitkomst van de twee losse zittingen en de betekenis van 'herstel'."""
from collections import Counter
import csv
import json
from pathlib import Path


hier = Path(__file__).resolve().parent


def lees(naam, jaar='jaar', code='id'):
    with (hier.parent / naam).open(encoding='utf-8-sig', newline='') as f:
        regels = list(csv.DictReader(f, delimiter=';'))
    uit = {(int(r[jaar]), r[code]): r for r in regels}
    assert len(uit) == len(regels)
    return uit


def controle():
    zonder = lees('tien121/zonder-duel.csv')
    inschrijving = lees('duur121/Inschrijving.csv', code='club')
    wacht = lees('duur121/wachtclubs.csv', jaar='seizoen')
    assert len(inschrijving) == 2720 and len(wacht) == 172
    assert len(zonder) == 18
    assert set(zonder) == {k for k, r in inschrijving.items() if int(r['niet_ingeschreven'])}
    assert set(zonder) == {k for k, r in wacht.items() if int(r['gemist'])}
    assert [k for k, n in Counter(c for y, c in zonder).items() if n > 1] == ['c28']
    verwacht, onbekend = set(), set()
    for (jaar, club), r in zonder.items():
        later = jaar + 1, club
        vorig = wacht[jaar, club]
        if later not in inschrijving:
            assert jaar == 10 and not r['duels_volgend']
            onbekend.add(club)
            continue
        v = inschrijving[later]
        assert v['fit_open'] == r['spelers_volgend']
        assert v['uitgespeeld'] == r['duels_volgend']
        if int(v['niet_ingeschreven']):
            assert (jaar, club) in ((8, 'c28'), (9, 'c28'))
            assert vorig['doorstart'] == '0' and r['boedel'] == '0'
            continue
        assert vorig['doorstart'] == vorig['failliet'] == '1'
        assert int(r['boedel']) > 0 and v['fit_open'] == '7' and int(v['uitgespeeld']) > 0
        verwacht.add(later)
    assert len(verwacht) == 14 and onbekend == {'c28', 'c67'}
    assert verwacht == {k for k, r in wacht.items() if int(r['herstel'])}
    print('14 toelatingen na doorstart, 2 nieuwe gemiste inschrijvingen bij VVV, 2 volgende inschrijvingen onbekend.')

    proeven = [json.loads(r) for r in (hier / 'venlojaar.jsonl').read_text(encoding='utf-8').splitlines()]
    assert [x['jaar'] for x in proeven] == [8, 9]
    for x in proeven:
        historisch = zonder[x['jaar'], 'c28']
        assert x['club'] == historisch['club'] == 'VVV-Venlo'
        assert x['historisch'] == '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
        assert x['motor'] == 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
        assert x['bron'] == f"before-{x['jaar']}-172-close.v8.gz"
        assert not x['inschrijving_gesloten']
        assert x['tekort'] == int(historisch['tekort'])
        assert historisch['uitspraak'] == 'hogere licentie geweigerd'
        if x['jaar'] == 8:
            assert x['uitspraak'] == 'refuse' and not x['boedel'] and x['wacht']
            assert x['rechten'] == 1098000 and int(historisch['dekking']) == 1185000
            assert x['spelers'] == x['behouden'] == int(historisch['spelers_volgend']) == 2
            assert x['openingskas'] == int(historisch['kas_volgend']) == -77629
            assert x['open_loon'] == int(historisch['loonschuld_volgend']) == 299362
            assert x['nog_nodig'] == 3 and x['open_loon'] - x['openingskas'] == x['tekort'] == 376991
        else:
            assert x['uitspraak'] == 'bankrupt' and x['boedel'] and not x['wacht']
            assert x['rechten'] == 578000 and int(historisch['dekking']) == 640000
            assert x['tekort'] - x['rechten'] == 939
            assert x['oud_open_loon'] == int(historisch['loonschuld_volgend']) == 450510
            assert x['openingskas'] == x['schuld'] == 17000
            assert x['spelers'] == 7 and x['behouden'] == x['nog_nodig'] == x['open_loon'] == 0
    print('Afzonderlijke overgangen bij VVV, na S8 twee spelers, na S9 zeven bij de doorstarter.')


if __name__ == '__main__':
    controle()
