# Proef 121 · Tiende seizoen en opening 11

**H-093, H-P10 en H-P11.** De opleving hield niet ieder jaar aan. Na twee jaren groei daalde het aantal externe profcontracten van 732 naar 699. Daarmee komt het uit op het peil van opening 9. Dezelfde werkgevers groeiden en krompen in verschillende jaren. De [eerste negen seizoenen](../README.md) blijven apart beschikbaar.

## Van 732 via 799 naar 699

[De 87 jaarrekeningen](werkgevers.csv) sluiten aan op de [398 mutaties](mutaties.csv) en op de vorige kas na aftrek van de al betaalde slotpremie.

| Moment | Naar de groep | Uit de groep | Saldo |
|---|---|---|---:|
| Tijdens S10 | 28 uit opleiding, 30 vrij en 14 gekocht | 5 verkocht | +67 |
| Jaarovergang | 46 zomercontracten | 26 zomercontracten, 52 gestopt en 68 vrij | −100 |

Er kwamen 118 externe banen bij, tegen 165 in S9. Er vertrokken 151 spelers, tegen 132 in S9. De grootste verandering was het aantal vrije spelers dat tekende, van 62 naar 30. De dertig in S10 omvatten acht spelers met een eerste profcontract en dertien die al eerder extern speelden. Het totale aantal eerste banen was 36. Twee betaalde transfers en 61 zomerwissels bleven binnen de groep. Van de 66 huurlingen keerden er 65 terug. Eén speler stopte.

Er waren 93 verlengingen vóór de afrekening. Van de toen nog 311 aflopende contracten werden er 114 verlengd. De andere 197 eindigden met 87 zomeroverstappen, 42 pensioneringen en 68 vrije periodes. Nog tien spelers stopten tijdens een doorlopend contract. Bij vrijval was 29 keer de financiële ruimte onvoldoende, 22 keer ontbrak de behoefte en 17 keer kwam er geen akkoord. Van de [55 eerder openstaande vrije periodes](vrij.csv) eindigden er 39 bij een speelbare club, tien bij een externe werkgever en twee bij pensionering. Vier duurden nog voort. Samen met de 68 nieuwe gevallen staan er bij opening 11 dus 72 open.

[Op de eerste ochtend](zoeken.csv) zochten beide werkgevers met minder dan vijf spelers. Zuid-Korea groeide van vier naar elf, Peru van drie naar tien. Omgekeerd begon Slovenië met zes profs en huurde er twee bij. Na twee zomerwissels, een pensionering en een afgelopen contract zonder akkoord bleven er bij opening 11 twee eigen profs. Het jaar sloot met € 2.258.707 in kas. De twee huurlingen keerden terug naar hun werkgevers.

**V-4.09.** Bij de 79 overige landen kwamen er 111 spelers bij en vertrokken er 144. Hun externe werkgevers gingen van 668 naar 635 profs. [De nationale teams](landen.csv) hadden 163 extra deelnames zonder verstek. Er waren 41 landen zonder wedstrijd, waaronder Panama en Oezbekistan die beide bij opening precies vijf beschikbare spelers hadden. Zij zijn dit jaar dus niet op het veld beproefd. In de tien seizoenen speelden de 79 landen samen 2.529 keer, waarbij elke deelnemende ploeg eenmaal telt.

## Voorcontracten bij de jaarovergang

**12-38 en H-M07.** [De handtekeningen van S10](zomer.json) sluiten op alle vier meetmomenten. Op de ochtend van dag 164 stonden er 226 open, op dag 172 vóór de beslissingen 242 en daarna 245. Van de 241 aansluitingen waren er 133 met ten minste één externe werkgever. Alle 133 sluiten op speler, oude en nieuwe werkgever en datum aan op de afzonderlijke mutaties. Vier toezeggingen vervielen door pensionering van Luca Wagner, Takumi Takahashi, Demarai Hector en Aubrey Mvala. Van de drie gelijknamige Luca Wagners hoort dit contract bij `p15p3xk3-1`. Zijn afspraak met de Boliviaanse werkgever van dag 104 mocht dus geen instroom worden.

[De eerdere dertien overgangen](../../markt/aansluitingen/slot.md) en deze veertiende tellen samen 2.983 toezeggingen, 2.956 inschrijvingen en 27 vastgelegde pensioneringen. De overeengekomen tekenpremies bedragen € 244.075.000, waarvan € 994.000 bij de 27 gestopte spelers. De 2.243 afspraken van de tien jaren van proef 121 sluiten ook op de volledige persoonlijke tijdlijnen bij opening 11 aan.

- Antoine Abubakar tekende op dag 87 voor drie jaar bij Monaco tegen € 8.070 per week en € 45.000 tekenpremie. Bij het faillissement van Cádiz op dag 172 bleef zijn voorcontract geldig. Hij sloot op dag 0 één keer bij Monaco aan. Dit is de zesde bewaard gebleven toezegging bij faillissement van de oude werkgever in deze reeks.
- Ilias Michiels werd na afloop van zijn contract bij Sheffield United vrij. Hij tekende op S10 dag 7 bij de werkgever op de Salomonseilanden voor € 541 per week. Op dag 172 verlengde hij er voor twee jaar tegen € 459 per week. Bij deze overstap was er geen voorcontract met MVV. De [historische vergelijking met MVV](../../markt/aansluitingen/michiels49.md) gebruikt een andere loopbaan.

Twee latere motoren (`fc374bb8…` en `a18aa61b…`) herhaalden de overgang vanaf de opgeslagen slotstand. Ze bevestigen alle 245 uitkomsten. De controle toetst voor de 241 ingeschreven spelers het overeengekomen loon, de rol, de duur en het tekengeld. Zowel bij inschrijving als bij herhaald aanroepen bleven de kassen en premieposten van de 156 toekomstige werkgevers ongewijzigd. Het op dag 172 nog te sluiten verlengingscontract van Michiels kwam in beide latere motoren uit op € 460. In die versies gaan nieuwe voorstellen van die omvang in stappen van € 10. De eerdere € 541 bleef in zijn tijdlijn staan.

## Herhalen

De eerste opdracht toetst de meegeleverde tabellen. Voor herleiding uit [de originele bestanden](bronnen.csv) zijn de [eerste negen jaren](../README.md#herhalen), de slotopnamen van proef 121 en de drie bijbehorende spelmotoren vereist. Gebruik voor `SIM` en `SITE` de reeks en motor van 121. `A` en `B` verwijzen naar de latere motoren in bovenstaande volgorde. Voor elke motor moet de bundelvolgorde bij de gebruikte programmaversie horen.

```sh
python3 -B tests/buitenslot49.py
werk=$(mktemp -d)
SSL_SITE="$SITE" node tools/extern49.mjs "$SIM" 1 10 >"$werk/zoek10.json"
node tools/aansluitingen49.mjs "$SIM" 10 --vanaf=10 p1t52ekv-1 >"$werk/aansluitingen.json"
node tools/voorcontractsporen.mjs "$SIM/after-10.v8" 'Ilias Michiels' 'Antoine Abubakar' 'Luca Wagner' 'Takumi Takahashi' 'Demarai Hector' 'Aubrey Mvala' >"$werk/personen10.json"
SSL_SITE="$A" node tools/voorcontractzomer49.mjs "$SIM/before-10-172-close.v8.gz" >"$werk/herhaling.json"
SSL_SITE="$B" node tools/voorcontractzomer49.mjs "$SIM/before-10-172-close.v8.gz" >"$werk/herhaling2.json"
python3 -B tools/buitenslot49.py "$SIM" "$werk" "$werk/uit"
python3 -B tests/buitenslot49.py "$werk/uit"
for pad in "$werk"/uit/*
do
  cmp "$pad" "docs/meting-3.0/buiten121/slot10/${pad##*/}"
done
```
