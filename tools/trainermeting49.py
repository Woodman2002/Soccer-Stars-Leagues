"""Vergelijk vaste opstellingen met gelijke spelers en wisselende trainer."""
import json,sys
from pathlib import Path
from statistics import mean
from niveauverslag import read,result,range95,line

source=Path(sys.argv[1])
info,groups,_=read(source)
assert info['mode']=='trainer'
a,b,c=groups
assert [x[-1] for x in info['cases']]==[[15,85],[50,50],[85,15]]
controls={}
for record in source.read_text().splitlines()[1:]:
    row=json.loads(record)
    assert controls.setdefault(row['seed'],row['control'])==row['control']
changes=0
for seed in groups[a]:
    for triplet in zip(*(data[seed] for data in groups.values())):
        for key in ('teams','board49','initial','first','side'):
            assert all(m[key]==triplet[0][key] for m in triplet)
        assert triplet[0]['initial']==[[70]*5]*2
        assert [m['trainer'] for m in triplet]==[x[-1] for x in info['cases']]
        changes+=len({m['motion'] for m in triplet})>1
rows=['# Trainers met hetzelfde vijftal en dezelfde tegenstander','',
      f"{len(controls)} startwerelden, beide veldkanten en beide aftrappen. In alle {4*len(controls)} groepen van drie waren de opstelling, de identiteit en eigenschappen van de spelers en de aftrap gelijk. Alle spelers inclusief de reserves hebben voor elk van de vier kwaliteiten 70. De trainerwaarden worden verwisseld, inclusief vakkennis. Bij het begin van de proef gebruikt het spel de vaste plaatsing. De coach kiest de zetten en wissels met de normale regels.",'',
      'De getallen staan steeds vanuit hetzelfde team (Roda tegen TOP). De kolom saldo is het gemiddelde per duel.','',
      '| Trainers | W–G–V | Goals | Saldo | Aanvallen | Op doel | Kaatsen | Gemist |',
      '|---|---:|---:|---:|---:|---:|---:|---:|']
for label,data in groups.items():
    allgames=[game for pack in data.values() for game in pack]
    wins,tie,loss,total=result(allgames)
    def pair(values):return '–'.join(str(sum(values(m,s) for m in allgames)) for s in (0,1))
    rows.append(line([label,f'{wins}–{tie}–{loss}',pair(lambda m,s:m['score'][s]),f'{total/len(allgames):+.2f}'.replace('.',','),
        *(pair(lambda m,s:m['rows'][s][k]) for k in ('attack','on','bank','miss'))]))
gaps=[(result(groups[c][seed])[3]-result(groups[a][seed])[3])/4 for seed in groups[c]]
rows+=['',f"Het scoreverloop of de reeks zetten en posities verschilde in {changes} groepen en het verschil in saldo bij de omkering van 15–85 naar 85–15 was gemiddeld {mean(gaps):+.2f} doelpunten per duel (95% hersteekproef per startwereld van {range95(gaps)}).".replace('.',',',1),'',
       'Deze meting kan het eerder gemelde verschil van 2,91 uit de opdracht niet reconstrueren. Bij die waarneming ontbreken de oorspronkelijke startwerelden, instellingen en zetten. Er is geen doelwaarde in de motor gezet. Voor het omgekeerde experiment met dezelfde trainer en verschillende spelers zie vast.md.','',
       f"Reproduceren met `node tools/niveaureeks.mjs {info['first']} {info['amount']} trainer > trainer.jsonl` en `python3 tools/trainermeting49.py trainer.jsonl`. Rondeworker `{info['game']}`."]
source.with_suffix('.md').write_text('\n'.join(rows)+'\n')
