"""Eindcontrole voor 40-17. Een deelmeting kan hier geen eindbewijs worden."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from subprocess import check_output
import json
import os
import sys
import jaarmeting331 as meting

scripts={'build':'world/game-worker.js','ui':'ui/game.js','round':'world/game-round.js'}


def read(path):
    return json.loads(path.read_bytes())


def validate(hist,source):
    assert hist['year']==11 and hist['day']==0
    assert [a['year'] for a in hist['years']]==list(range(1,11))
    assert hist['build']==source['build'] and source['seed']==hist['seed']==23901
    assert source['opstellingen'] is True and source['journaal332'] is True
    assert not hist.get('ingreep') and not source.get('ingreep')


def stamp(site, archive):
    with ZipFile(archive) as z:
        assert len(z.namelist())==len(set(z.namelist())) and 'index.html' in z.namelist()
        assert z.testzip() is None
        result={}
        for k,bundle in scripts.items():
            raw=z.read(bundle)
            assert raw==(site/bundle).read_bytes()
            result[k]=sha256(raw).hexdigest()
    return result


def compare(root,site,index,source):
    file=root/('laatste.v8.gz' if index==11 else f'opening-{index}.v8.gz')
    expected=read(root/f'herlaad-{index}.json')
    for k in scripts:
        assert expected[k]==source[k]
    assert expected['sourceHash']==sha256(file.read_bytes()).hexdigest()
    assert expected['year']==index and expected['day']==0 and expected['valid']
    env={**os.environ,'SSL_SITE':str(site)}
    repeated=json.loads(check_output(['node','tools/herlaad327.mjs',file,root],env=env))
    assert repeated==expected, index
    return dict(year=index,sourceHash=expected['sourceHash'],worldHash=expected['worldHash'],
                exportBytes=expected['exportBytes'])


def finish(root, out, site, archive):
    if not __debug__:
        raise RuntimeError('Start zonder -O.')
    hist=read(root/'jaren.json')
    source=read(root/'herlaad-1.json')
    validate(hist,source)
    sha=stamp(site,archive)
    assert all(sha[k]==source[k] for k in scripts)
    meting.run(root,out)
    assert not meting.data(out,'kasverschillen')
    for k in ['seizoenen','wedstrijdgroep','markt','invallers','kasjaren']:
        assert len(meting.data(out,k))==10
    assert len(meting.data(out,'openingen'))==11 and len(meting.data(out,'omvang'))==150
    assert all(int(x['clubs'])==272 and int(x['werkgevers'])==87 for x in meting.data(out,'openingen'))
    books=meting.data(out,'seizoenen')
    assert all(int(r['boeken'])==272 and int(r['geldverschil'])==0 and int(r['externe_boeken'])==87 for r in books)
    report=dict(begin=1,einde=11,seizoenen=10,peildagen=150,herladen=11,seed=hist['seed'],node=source['node'],
        uitslagen=sum(int(r['uitslagen']) for r in books),klok=source['seconds'],hashes=sha,
        zip=sha256(archive.read_bytes()).hexdigest(),boekjaren=2720,externe_boekjaren=870,
        opnieuw_geladen=[compare(root,site,n,source) for n in (1,2,5,8,11)])
    assert report['opnieuw_geladen'][-1]['sourceHash']==hist['hash']
    assert read(root/'jaren.json')==hist and stamp(site,archive)==sha
    assert report['zip']==sha256(archive.read_bytes()).hexdigest()
    (out/'eindcontrole.json').write_text(json.dumps(report,indent=2)+'\n')
    print(report['uitslagen'],report['zip'])


if __name__=='__main__':
    finish(*map(Path,sys.argv[1:]))
