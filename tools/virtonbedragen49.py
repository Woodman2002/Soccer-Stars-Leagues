"""Publiceer de gecontroleerde biedingen en de eerstvolgende openingskas."""
from pathlib import Path
import json,csv,sys
def generate(path,out):
    d=json.loads(path.read_text())
    rows=[]
    for mode in ('original','update'):
        source=d[mode]
        assert len(source['moves'])==1 and len(source['intents'])==1
        move=source['moves'][0]
        award=next(q for q in source['quotes']if q['p']==move['p'])
        assert source['intents'][0]['retained'] and source['intents'][0]['id']==move['p']
        grade=award['before']
        row=grade['plan']['rows'][0]
        for x in move['offers']:
            winner=x['club']==d['id']
            rows.append(dict(ronde=mode,versie=d['historical']if mode=='original'else d['candidate'],
                bron=d['checks'][0][1],jaar=d['year'],dag=x['day'],speler=move['p'],naam=move['name'],
                club=x['club'],weekbod=x['wage'],jaren=x['years'],keuze=move['day'],winnaar=int(winner),
                weekloon=move['weekly']if winner else '',tekengeld=award['sign']if winner else '',
                opening=source['views'][0]['cash'],slot_dag=source['views'][-1]['day'],kas=source['views'][-1]['cash'],
                ploegloon=source['views'][-1]['pay'],ruimte=source['views'][-1]['capacity'],positief=int(grade['score']>0),
                herwaardering=int(award.get('after',grade)['score']>0),raming=round(1000*row['cash']),
                laag=round(1000*row['downside']),hoog=round(1000*row['upside'])))
    with out.open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

if __name__=='__main__':generate(*map(Path,sys.argv[1:]))
