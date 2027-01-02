"""Controleer de gemeten beginsituaties en druk medianen en maxima af."""
from json import loads
from pathlib import Path
from statistics import median

folder=Path(__file__).parent
def collect(file):
    head,*rows=[loads(s) for s in (folder/file).read_text().splitlines()]
    assert head['proef']=='versie' and len(rows)==12
    print(file,head['sha256'])
    result={}
    for day in ['offline','22','27','172-close']:
        runs=[r for r in rows if r['proef']==day]
        assert [r['reeks'] for r in runs]==[1,2,3]
        if day=='offline':
            fields=['installatieMs','filmMs']
            assert all(r['zetten']==11 and r['bestanden'] and r['audio'] for r in runs)
        else:
            fields=['wegschrijven0','lezen0','openen0','rekenen','opslag','bedienbaar','herlezen','maxGap']
            for r in runs:
                assert r['exact'] and r['clubs']==272 and r['perHalf']==20
                assert r['digest']==r['after']
                assert r['day']==int(day.split('-')[0])
                if day=='22':assert r['overstappen']==15
                if day=='27':assert r['duels']==128
                if day=='172-close':assert r['endYear']==2 and r['archief']==1
                for key in ['initial','before','after','digest','duels','overstappen','endDay','endYear']:
                    assert r[key]==runs[0][key]
            result[day]=runs[0]
        print(day,*(f"{key} {median(v):.1f}/{max(v):.1f}" for key in fields if (v:=[r[key] for r in runs])))
    return result

if __name__=='__main__':
    first=collect('tijden.jsonl')
    second=collect('herhaling.jsonl')
    for d,r in first.items():
        assert r['initial']==second[d]['initial']
        print(d,'gelijke eindtoestand',r['after']==second[d]['after'])
