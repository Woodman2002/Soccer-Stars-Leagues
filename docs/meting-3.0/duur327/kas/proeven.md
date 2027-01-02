# Controle van de kasmeting bij hervatten en afsluiten

## Twee kalenderdagen vanaf de opening

[De proef](../../../../tools/kasproef332.mjs) leest telkens dezelfde opgeslagen opening. Ze controleert de drie spelbundels en de Node-versie aan de hand van de brongegevens. Eerst volgen twee dagen zonder [de waarnemer](../../../../tools/kasmeting332.mjs), dan met de waarnemer en ten slotte met een onderbreking na één dag. Na de onderbreking leest een nieuwe instantie de in V8 opgeslagen wereld en het afzonderlijke kasjournaal weer in. De proef vraagt de dagstand en opening opzettelijk twee keer op.

Op beide ochtenden moeten de drie volledige spelwerelden na omzetting naar JSON dezelfde SHA-256 hebben. Ook de twee kasjournalen moeten op beide ochtenden gelijk zijn. De volledige hashes staan in de gekoppelde bestanden. Elke rij is een zelfstandige proef op startwaarde 23901. Alleen de eindstand van de tweede ochtend staat in de tabel.

| Rekenversie en begin | Eerder uitgeschreven facturen behandeld | Daarvan opeisbaar | Nieuwe facturen | Mutaties per club en post | Journaal in bytes na gzip |
|---|---:|---:|---:|---:|---:|
| [883c5570, seizoen 2](opening-883c5570.json) | 43 | 27 | 4 | 109 | 8.120 |
| [0e9a468a, seizoen 1](opening-0e9a468a.json) | 0 | 0 | 1 | 23 | 4.773 |
| [f3a7e5e3, seizoen 1](opening-f3a7e5e3.json) | 0 | 0 | 1 | 23 | 4.772 |

**Afzonderlijke rekenproef.** Op een nieuwe kopie roept het script twee keer dezelfde termijnregeling aan voor dezelfde speler, clubs en dag. Uit een prijs van €603.000 volgt twee keer €301.000 uitstel, met telkens een voorwaardelijke bonus van €11.000. De vier facturen en beide paren van tegengestelde uitstelboekingen blijven afzonderlijk herkenbaar. Dit is een test van dubbeltellingen. De bedragen tellen nergens mee als natuurlijke handel.

## Jaarovergang en doorstart

[De jaargrensproef](../../../../tools/kasgrens332.mjs) gebruikt de eigen archieven van proef 257, rekenversie `b361f12f`. Per jaar begint de berekening bij de bestaande stand direct vóór de jaarovergang. Met en zonder waarnemer is de volgende wereld identiek. Bij een dubbele aanroep van afsluiten komen dezelfde 272 kassaldi, 272 schuldsaldi en openstaande facturen terug als in de bewaarde stukken. De tussenliggende kalenderdagen van dat boekjaar zijn hier overgeslagen.

* [Na seizoen 1](overgang257-1.json) was er nog geen boedel.
* [Na seizoen 8](overgang257-8.json) waren er dertien boedels, waarvan vier nieuwe. Brest (`c178`) begon met €43.000 schuld. Na €11.000 aflossing ging de resterende €32.000 naar de boedel. De nieuwe club kreeg €57.000 krediet. De netto geboekte hoofdsom is €46.000. De volgende openingsschuld is €43.000 + €46.000 − €32.000 = €57.000. De JSON-bedragen in deze twee bestanden zijn in duizenden euro's.

## Kan een onjuiste boeking ongemerkt doorgaan?

In [seizoen 1 van 0e9a468a](jaar-0e9a468a.csv) sluiten de bewaarde 272 clubboeken, 87 externe jaarrekeningen en 46 termijnregels aan. Van de 43 facturen voor de volgende opening zijn er 21 voorwaardelijk. In deze afzonderlijke proef gaat het om 539 dagmutaties. Het journaal bedroeg 28.208 bytes na compressie.

* [Regels 78 en 80](regels-0e9a468a.csv.gz) zijn een opzegvergoeding. Hamburger SV haalde Kai Hofmann op dag 112 terug van Arouca. Bij €179.000 oorspronkelijke huursom gingen [€68.190 terugbetaalde huur en €4.000 opzegvergoeding](teruggave-0e9a468a.csv.gz) naar Arouca. Alleen die €4.000 staat op de termijnrekening. De teruggaaf verlaagt de transferomzet van Hamburg en de transferuitgaven van Arouca.
* Sassuolo leende op dag 3 €63.000 en Lens op dag 165 €34.000. Tegen 5,5% over respectievelijk 169 en 7 van 172 dagen volgt na afronding per club €3.405 en €76 rente. Na €16.000 en €9.000 aflossing resteert €72.000 aan leningen.

[De tegenproef](../../../../tools/kasafwijking332.py) verhoogt in geheugen zes bedragen elk met één euro. De controle signaleerde alle zes, bij dagomzet, bankrente, openstaande vordering, externe transferstroom, kas bij aanvang en kas bij de volgende opening. Door dezelfde onjuiste vordering sloot ook het totaal van de activa niet meer aan. Dat verklaart [de zevende melding](afwijking-0e9a468a.json). Vóór en na deze tegenproef gaf de oorspronkelijke invoer nul meldingen.

**Herhaling op f3a7e5e3.** Bij de eerste jaarovergang van de hoofdreeks bedroeg het journaal 28.204 bytes. Na het herladen van seizoen 2 gaven de negen kasbestanden byte voor byte dezelfde uitvoer als bij de proef op 0e9a468a, ook voor de afrekening van Hofmann. De [zes aangebrachte afwijkingen en hun gevolg](afwijking-f3a7e5e3.json) kwamen ook hier alle zeven terug. De vergelijking geldt op deze ene jaargrens. Bij verdere verwerking krijgen de open facturen een latere betalingsstatus.

## Herhalen

Voer dit uit vanuit de projectmap met de overeenkomstige oude spelbundels en vertrouwde, ongewijzigde V8-archieven. De lokale mapnamen hieronder zijn die van de meting. De scripts lezen de originelen. De jaargrensproef ruimt het tijdelijk aangemaakte kasbestand in `dist` zelf op.

```sh
d=../scratch/controle327
SSL_SITE="$d/kandidaat/dist/site" node tools/kasproef332.mjs "$d/hoofd/opening-2.v8.gz"
SSL_SITE="$d/antwoord/dist/site" node tools/kasproef332.mjs "$d/boeken/opening-1.v8.gz"
SSL_SITE="$d/selectie332/dist/site" node tools/kasproef332.mjs "$d/selectie/opening-1.v8.gz"
python3 -B tools/kasmeting332.py "$d/boeken" /tmp/ssl-boekproef
python3 -B tools/kasafwijking332.py "$d/boeken"
python3 -B tools/kasafwijking332.py "$d/selectie"
p=../scratch/controle257/dist
SSL_SITE="$p/site" node tools/kasgrens332.mjs "$p/sim-23901-20" 1
SSL_SITE="$p/site" node tools/kasgrens332.mjs "$p/sim-23901-20" 8
```

## Wat controleert een volledige jaarmeting?

[De jaarmeting](../../../../tools/jaarmeting331.py) roept [de kascontrole](../../../../tools/kasmeting332.py) aan voor reeksen met `journaal332`. Voor een al afgesloten reeks kan het kasgedeelte ook los worden herhaald met `python3 -B tools/kasmeting332.py "$d/selectie" /tmp/ssl-kascontrole`. De invoer is de reeks met beide openingen en herlaadcontroles per jaar, de jaarboeken, transacties, stand na het laatste duel en het journaal. De uitkomsten staan in hele euro's. De controle loopt tot en met de laatst afgeronde jaargrens.

* De waarnemer registreert feitelijke mutaties en daarnaast veranderingen per dag van zeven cumulatieve posten. Die twee reeksen overlappen en worden afzonderlijk gecontroleerd. De nieuwe aanstellingen op dag nul verklaren het verschil tussen de afsluitende kas en de volgende werkstand.
* [De bestaande controles](../../../../tools/posten44.py) koppelen betalingen, uitstel, tegenposten, boedels en bankafrekeningen. Zonder spelnummer per factuur onderscheidt het onderzoek gelijke facturen op volgorde. Als een automatische koop na huur intern verloopt, vereist de reconstructie een unieke overeenkomst in het transferoverzicht en een passend paar termijnposten. Een ontbrekende koppeling bij onvoorwaardelijk uitstel komt als bewijsgrens in het verslag.
* Rente over een lening wordt uit de gedateerde wijzigingen van de hoofdsom herberekend. Voor roodstand zijn de door de bank getelde eurodagen het uitgangspunt. De controle reconstrueert dus niet alle tussentijdse roodstanden onafhankelijk. Een open factuur op de einddatum bewijst evenmin een latere betaling.
* De aanvullende berekening vergelijkt het transferoverzicht per club met de boeken, inclusief doorverkoop en teruggave na huur. Ze controleert ook externe werkgevers, nettokas en balans. `kasjaren.csv` geeft de aantallen per jaar, `kasverschillen.csv` vermeldt onverklaarde afwijkingen en bewijsgrenzen afzonderlijk. Bij beide stopt de controle met een foutmelding.

De korte proeven toetsen het meetgereedschap. Een uitspraak over tien seizoenen vereist daarnaast tien aansluitende jaarafsluitingen en de daadwerkelijk herladen opening van seizoen 11 op dezelfde versie.
