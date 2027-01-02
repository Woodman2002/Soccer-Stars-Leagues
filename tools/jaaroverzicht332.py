"""Publiceer alleen afgesloten en onderling vergelijkbare seizoenen van één versie."""
import csv
import json
import sys
from pathlib import Path


def data(folder,tag):
    with (folder/(tag+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=',' if tag in {'jaren','partners','ervaring','afspraken'} else ';'))


def number(v):
    return f'{int(v):,}'.replace(',','.')


def percent(x):
    return f'{x:.2f}'.replace('.',',')+'%'


def table(column,rows):
    fmt=lambda row:'| '+' | '.join(str(x) for x in row)+' |'
    return '\n'.join([fmt(column),fmt(['---:']*len(column)),*map(fmt,rows)])


def run(folder):
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    info=json.loads((folder/'controle.json').read_text())
    src=json.loads((folder/'bron.json').read_text())
    assert info['build']==src['build'] and info['seed']==src['seed']==23901
    assert not src.get('ingreep')
    assert info['jaren']==src['years']>0
    n=info['jaren']
    books,leases,market,teams,partners,field,changes=(data(folder,k) for k in (
        'seizoenen','jaren','markt','openingen','partners','wedstrijdgroep','invallers'))
    assert len(teams)==n+1 and all(len(x)==n for x in (books,leases,market,partners,field,changes))
    has_cash=info.get('journaal332')
    if has_cash:
        assert len(data(folder,'kasjaren'))==n and not data(folder,'kasverschillen')
    def total(xs,k):
        return sum(int(x[k]) for x in xs)
    no=total(leases,'huurvrij')
    score=total(leases,'doel_met_kans')
    missed=total(leases,'gemist')
    minutes=sum(float(x['minuten']) for x in market)
    played=sum(float(x['huurminuten']) for x in market)
    many=total(leases,'vier_of_meer')
    few='Eén club had minstens vier huurspelers.' if many==1 else f'Bij {number(many)} waarnemingen waren het er minstens vier.'
    none=total(leases,'geen_kans')
    no_time='Iedere huurspeler had inzetbare minuten.' if not none else (
        'Eén huurspeler had geen inzetbare minuten.' if none==1 else f'Bij {number(none)} huurperiodes ontbraken inzetbare minuten.')
    title=f'# Huur en bezetting tot en met seizoen {n}'
    text=[title,f"De {number(272*n)} waarnemingen hieronder zijn telkens dezelfde 272 clubs bij de sluiting van de zomermarkt op dag 27. In {number(no)} gevallen had een club geen huurspelers. {few} Over de hele periode speelden huurspelers {percent(100*played/minutes)} van alle geregistreerde clubminuten.",
          f"Van de {number(score)} beoordeelbare doelen voor speeltijd werden er {number(missed)} gemist. {no_time} Zonder doel is er geen gemiste belofte.",
          f"Startwaarde {info['seed']} op rekenkern `{info['build'][:8]}`. Alle clubs beslissen zelf. Geen enkele club heeft een menselijke eigenaar of trainer. Een afgewerkt seizoen in deze tabel is geen aftekening van de hele proef."]
    hires=[];rosters=[];results=[]
    for y,(x,l,m,p,f,c) in enumerate(zip(books,leases,market,partners,field,changes,strict=True),1):
        assert all(int(r['jaar'])==y for r in (x,l,m,p,f,c))
        assert l['huur']==m['huur_dag27'] and l['huurvrij']==m['huurvrij']
        assert m['vier_of_meer']==l['vier_of_meer']
        assert sum(int(l[k]) for k in ('huurvrij','een_tot_drie','vier_of_meer'))==272
        assert int(f['duels'])==2*int(x['clubduels'])
        assert int(c['ploegduels'])+int(c['reglementair'])==int(f['duels'])
        assert int(x['geldverschil'])==0 and int(x['boeken'])==272
        hires.append([y,l['huurvrij'],l['een_tot_drie'],l['vier_of_meer'],l['hoogste'],l['huur'],l['partners'],
                      f"{l['gemist']}/{l['doel_met_kans']}",percent(float(m['huur_pct']))])
        rosters.append([y,m['onder_vijf'],m['vijf_zes'],m['zeven'],m['acht_of_meer'],l['volgend_onder_zeven'],
                        number(c['ploegduels']),c['geen_wissels'],c['een_wissel'],c['bank_huur_een_of_meer']])
        results.append([y,number(x['uitslagen']),x['reglementair'],x['zonder_klassering'],x['failliet'],
                        p['begin'],p['volgende'],teams[y]['vrij'],number(teams[y]['bytes'])])
    text+=['## Huurders en speelminuten',
           table(['Seizoen','Geen','1–3','4 of meer','Hoogste','Huurspelers','Van partner','Doel gemist','Minuten'],hires),
           'Een partner is hier een officiële partner op dag 27. Dat bewijst niet dat een tip tot een overeenkomst leidde. De kolom Minuten is het aandeel van alle huurspelers in clubwedstrijden, gewogen naar de werkelijk gespeelde tijd.',
           '## Selectie en beschikbare wissels',
           table(['Seizoen','Onder 5','5–6','7','8 of meer','Volgende start onder 7','Opstellingen','Lege bank','Eén reserve','Huur op bank'],rosters),
           'De eerste vier kolommen na het seizoen tellen clubs op dag 27. De volgende opening valt ná terugkeer en contractafloop. De laatste vier kolommen tellen gespeelde ploegduels. Eén wedstrijd levert twee opstellingen. Huur op bank betekent dat minstens één beschikbare huurling geen minuut maakte.',
           '## Jaarovergang',
           table(['Seizoen','Uitslagen','Reglementair','Zonder klassering','Failliet','Partners begin','Partners na afloop','Vrij bij opening','Bytes bij opening'],results),
           'De laatste twee kolommen horen bij de volgende opening. Een samenwerking telt als één paar. Het aantal bytes geldt voor het onbewerkte spelbestand vóór archiefcompressie.',
           '[Spelers en afspraken](afspraken.csv) · [Vertrouwen](ervaring.csv) · [Markt](markt.csv) · [Opstellingen](wedstrijdgroep.csv) · [Invallers](invallers.csv) · [Jaarovergang](seizoenen.csv) · [Versie](controle.json)']
    if has_cash:
        text.append('[Kas per jaar](kasjaren.csv) · [Alle clubs](kasclubs.csv.gz) · [Facturen](kasfacturen.csv.gz) · [Afwijkingen en bewijsgrenzen](kasverschillen.csv)')
    temp=folder/'README.md.new'
    temp.write_text('\n\n'.join(text)+'\n')
    temp.replace(folder/'README.md')


if __name__=='__main__':
    run(Path(sys.argv[1]))
