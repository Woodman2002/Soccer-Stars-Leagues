"""Vergelijk de originele marktregels met die uit de neutrale herhaling vanaf S4 dag 27."""
import argparse
import gzip
import json
from pathlib import Path


def select(folder):
    selected, context=[],[]
    with gzip.open(folder / 'season-4-events.jsonl.gz','rb') as f:
        for b in f:
            if b'"event":"pre-' not in b[:70] and b'"club":"c28"' not in b[:95]:
                continue
            e=json.loads(b)
            if e['year']!=4 or not 27<=e['day']<=154:
                continue
            if e.get('club')=='c28' and 147<=e['day']<=154:
                context.append(e)
            if e['event']=='pre-offer' and (e['club']=='c28' or e['player'] in ('p8y4czv-6','p8o4raw-7')):
                selected.append(e)
            if e['event']=='pre-decision' and (any(o[0]=='c28' for o in e['offers']) or e['player'] in ('p8y4czv-6','p8o4raw-7')):
                selected.append(e)
    return selected,context


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron',type=Path)
    parser.add_argument('herhaling',nargs='*',type=Path)
    parser.add_argument('--context',type=Path)
    args=parser.parse_args()
    report, context=select(args.bron)
    if args.herhaling:
        replay,other=[],[]
        for folder in args.herhaling:
            selected,extra=select(folder)
            replay.extend(selected)
            other.extend(extra)
        assert report==replay and context==other
    if args.context:
        # Alleen de overige stappen toevoegen. De twee voorstellen staan in de hoofdlijst.
        with args.context.open('x') as out:
            for q in context:
                if q not in report:
                    print(json.dumps(q,ensure_ascii=False,separators=(',',':')),file=out)
    for q in report:
        print(json.dumps(q,ensure_ascii=False,separators=(',',':')))


if __name__=='__main__':
    main()
