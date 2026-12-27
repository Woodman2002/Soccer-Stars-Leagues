"""Combine the supplied aggregate observations with a freshly opened AE world."""
import json
from pathlib import Path
import sys
base = Path(sys.argv[1] if len(sys.argv)>1 else '../Onderzoek-2.43')
opening = {x['club']: x for x in json.loads((base/'controles/AE-opening.json').read_text())}
years = {
    3: ['Virton','Boavista'], 5:['Heist'], 6:['Beerschot'], 7:['VVV-Venlo','FC Dordrecht'],
    8: ['Juve Stabia','FC Volendam','Bordeaux','Lokeren','Amarante'],
    9: ['Bari','Tubize','Knokke','Deinze','Oostende'], 10:['Eupen','Tubize','Deinze']
}
notes = {
    'Boavista':'Vijf → negen door vier korte contracten. Twee verkopen voor € 7.000 en € 4.000. Het aantal contractjaren en de loonbesparing per verkoop ontbreken.',
    'Juve Stabia':'Acht → één. De Santis koos een voorcontract, zes anderen werden vrij. De volgorde van de zeven eerste signalen ontbreekt.',
    'Bordeaux':'Onder vijf en al zonder duels in S7. Toen geen faillissement. Nog een seizoen zonder duels in S8.',
    'Oostende':'Ook in S2 zonder duel en toen verder. Het lange interval laat geen directe toeschrijving van de uitspraak aan S2 toe.',
    'Eupen':'€ 201.824 kas tegen € 603.460 jaarloon bij € 296.649 loonruimte. Van 1.866 toetsen voor 256 kandidaten strandden er 1.573 op budget.',
    'Tubize':'Nieuwe groep in S10. Eerste, negen duels, geen doorlopend contract bij de tweede toets.',
    'Deinze':'Nieuwe groep in S10. Tweede, negen duels, geen doorlopend contract bij de tweede toets.',
    'Knokke':'Nieuwe groep in S10. Vijfde, vijf contracten doorlopend. Toezicht en doorschuiven bij de volgende toets.'
}
rows=[]
for y,clubs in years.items():
    for club in clubs:
        t=opening[club]
        cash,credit,closing=[f"{round(1000*t[k]):,}".replace(',','.') for k in ['cash','credit','closing']]
        n=sum(p[2]==1 for p in t['players'])
        start=f"S1 · {cash} / {credit} / {closing} · {n} aflopend"
        end=f"S{y} zonder duel, eerste uitspraak → S{y+1} zeven semiprofs"
        info=notes.get(club,f"De precieze overgang uit S{y-1}, eerdere verkoopkansen en dekking bij de toets ontbreken.")
        if y==10 and club in ('Tubize','Deinze'):
            start='Na S9 · € 5.000 krediet tegen 5,5%, zeven aflopend'
            end='S10 met negen duels, herhaling → S11 zeven nieuwe namen'
            info=('€ 8.199 → −€ 11.569, scouting € 8.840. Eerste.' if club=='Tubize' else
                  '€ 5.207 → −€ 9.720, scouting € 9.637. Tweede.')
            info+=' Volledig loon betaald, € 3.000 lening over. Geen doorlopend contract.'
        rows.append(f"| {club} | {start} | {end} | {info} |")
assert len(rows)==19 and sum(len(x) for x in years.values())==19
text="""# De 19 uitspraken van 2.42AE

**Bewijsgrens.** De aangewezen commit bevat de spelbron, het oude publicatiearchief, testcode en eerdere verslagen. De ruwe AE-jaaropeningen, beslislogboeken en de twee voorstellen uit `Onvoltooide-proeven-na-AE.patch` ontbreken. Het verslag in de repository bespreekt ook eerdere tussenversies. We hebben de actuele route uit de aangewezen commit gehaald en op dezelfde seed de eerste opening opnieuw berekend. Kolom twee geeft bij iedere eerste uitspraak de openingskas, kredietindicatie en geraamde eindkas in euro’s, plus het aantal aflopende contracten van S1. De kredietindicatie is geen toegezegde reddingslening. De volgende kolommen volgen de overdrachtscijfers. De oorspronkelijke tussenliggende bestanden zijn nodig om voor iedere club het laatste stabiele moment, de eerste waarschuwing, een toen nog haalbaar bod en het exacte oordeel op dag 172 vast te stellen.

| Club | Laatste hier beschikbare uitgangspunt | Verloop volgens overdracht | Afzonderlijk bekend of ontbrekend |
|---|---|---|---|
""" + '\n'.join(rows) + """

## Welke tellingen sluiten?

* Bij de zeventien eerste uitspraken resteerden 49 van de 123 spelers. Het verlies van 74 is 60,16%. Van hen werden er 61 vrij, tien hadden elders getekend en drie stopten. De 55 starters en drie andere invallers laten zestien zonder aangetoonde inzet. Voor deze zestien zijn nul minuten en ontbrekende registratie zonder persoonsbestand niet te scheiden.
* Van de 75 aanvankelijk aflopende contracten werden er zeven verkocht, drie verlengd en 65 gingen verloren bij de overgang. Negen van tien tussentijdse aanwinsten vielen ook weg. De aansluiting 65 + 9 = 74 is verenigbaar met de aantallen. De identiteit per werkgever blijft een open vraag.
* De 61 vrije vertrekkers bestaan uit 42 wensen, achttien gewenste verlengingen zonder akkoord en één bewuste vrijgave. De 42 redenen tellen op uit zestien minutenklachten, vijftien loonproblemen, acht degradaties, twee niveaukwesties en één ontbrekend verzoek. Een laatste beoordeling bij de achttien bewijst geen tijdige offerte. Voor een individueel oordeel zijn de datum van een opgelost verzoek, de offerte en de reactie nodig.
* De aparte vrijgaven **door** faillissement betreffen 61 registraties van 60 personen. Die groep kan dezelfde mensen bevatten als de eerdere vrije uitstroom. De twee reeksen mogen niet zonder koppeling worden opgeteld. De 19 herstarts leverden volgens de overdracht 133 andere registraties op, gemiddeld 32,41 en tussen 26 en 38.
* € 4.877.226 spelersloon + € 194.399 trainersloon + € 2.674.791 roodstand + € 6.000 resterende hoofdsom = **€ 7.752.416**. De € 301.000 aan nieuwe kredieten staat hier volledig buiten. Zonder de individuele boedels zijn verdeling per schuldeiser en latere ontvangsten niet vast te stellen.

## Oorzaak en tegenvoorbeelden

Vijftien van de zeventien begonnen al met een negatieve kas, dertien hadden achterstallig loon. De gemiste inschrijving kan zo’n eerdere achterstand niet hebben veroorzaakt. Ze schrapte daarna belangrijke inkomsten terwijl het contract en het terrein bleven kosten. Zestien kwamen bij de jaargrens onder vijf, Bordeaux zat er al onder. De zeventien eindigden bij de inschrijving met één tot vier spelers. Voor de andere drie seizoenen zonder duel, Oostende S2, Bordeaux S7 en Cádiz S10, volgde datzelfde jaar geen uitspraak. Dat maakt 17 van 20, oftewel 85% **binnen deze selectie**. De latere uitspraken bij Oostende en Bordeaux blijven aparte gebeurtenissen. De twee Belgische herhalingen mét duels laten zien dat deelnemen op zich geen bescherming biedt.

Juve Stabia maakt zichtbaar waarom het aantal contracten na de zomer ertoe doet. Een resterende speler vergt vier nieuwe handtekeningen plus inzetbaarheid en voorzieningen. Bij Boavista stond € 11.000 aan bekende verkoopsommen tegenover een bezetting die al op tijdelijke aanwinsten leunde. Zonder concrete bieders voor vervanging is achteraf geen optimaal verkoopbesluit aan te wijzen. Eupen zat € 306.811 boven de geraamde loonruimte. 84,3% van de toetsen strandde op budget. Gemiddeld 7,29 beoordelingen per kandidaat zegt niets over gewijzigde voorwaarden. De nieuwe registratie onderscheidt onder meer het loonvoorstel, looptijd, directe kosten, garantie, andere belangstellenden, begrotingsbezwaar en daadwerkelijk tot stand gekomen contract.

De terugkerende problemen zijn daarom afzonderlijk beproefd. Het losmaken van een oude uitspraak heropent overleg en scouting. De vergelijking per betaaldag heropent een deel van de financieel neutrale of gunstiger voorstellen. De inschrijvingsplanning kan een bestuur al vóór een verkoop laten zien wie overblijft. Geen van deze drie ingrepen garandeert bereidheid van de speler, een koper of een veilige eindkas. De ontbrekende patch kan niet regel voor regel of in beide combinaties worden beoordeeld.
"""
(base/'data/ae43.md').write_text(text)
