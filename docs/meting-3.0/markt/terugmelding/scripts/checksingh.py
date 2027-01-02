"""Controleer de identiteit, het onderscheid tussen volgen en bieden, en alle grensgevallen."""
import json,re,sys
from pathlib import Path
src=Path(sys.argv[1])if len(sys.argv)>1 else Path('bewijs')
fixtures=[('singh','6ec28b8',False),('singh','a654648',False)]
if (src/'singh310.jsonl').is_file():fixtures += [('singh310','controle310',f)for f in [False,True]]
for key,v,f in fixtures:
    tests=[json.loads(line)for line in (src/(key+'.jsonl')).read_text().splitlines()if line.strip()]
    cases={r['situation']:r for r in tests if r['rev']==v and r.get('isolated',False)==f}
    assert sorted(cases)==['expired','live','none','underpaid','unfunded'],(v,f,sorted(cases))
    for k,r in cases.items():
        assert r['from']=='PSV'and r['to']=='Feyenoord'and r['player']=='Finn Singh'
        assert r['valid']==(k in ('live','expired'))
        assert r['contact']==(k!='expired')
        assert bool(r['planned'])==(v=='controle310' and not f)
        expected=k=='live' and v!='6ec28b8'
        assert r['callback'] is (expected if v!='6ec28b8'else None)
        assert r['lookup']==int(expected)
        assert r['proposal']<=r['eligible']<=r['terms']
        assert re.fullmatch('[a-f0-9]{64}',r['hash'])
        assert not r['proposal']
    print(v,f,len(cases),'controle gelukt', {k:cases['live'][k] for k in ('planned','callback','lookup','terms','eligible','proposal')})
