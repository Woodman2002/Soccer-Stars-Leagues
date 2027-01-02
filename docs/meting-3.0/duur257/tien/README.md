# Welke clubs haalden de inschrijving niet?

De [volledige proef 257](../README.md) begon met alle 272 clubs. In tien gespeelde seizoenen waren er 49 zomeropeningen met minder dan vijf spelers. Het gaat om clubseizoenen. Een club kan meermaals in de telling staan. [Alle betrokken selecties](voorinschrijving.csv) zijn teruggezocht in de laatste wedstrijdstand van het voorgaande jaar. Daarmee tellen we ook de clubs mee die hun probleem op tijd oplosten.

| Uitkomst bij de bond | Clubseizoenen | Eerder openstaand loon | Eerder gewoon resultaat onder nul | Spelers uit vorige groep die ontbraken bij opening |
|---|---:|---:|---:|---:|
| Hersteld | 21 | 4 | 20 | 87 |
| Niet ingeschreven | 28 | 26 | 25 | 84 |

Een slecht jaar kwam in beide groepen vaak voor. Onbetaald loon onderscheidt de twee groepen veel sterker. Bij een betalingsachterstand kan een transferverbod herstel bemoeilijken. Op dag 17 gold dat verbod in 25 van de 28 gemiste gevallen. De eerdere loonstand, licentie, eventuele kredietruimte en het spelersbestand hangen samen. Deze tabel zegt niets over wat dezelfde clubs zonder verbod zouden hebben gedaan.

## Wanneer verdween de speler?

Bij de 28 gemiste inschrijvingen voor 21 clubs ontbraken 84 spelers uit de voorafgaande selectie. Daaronder waren één huurling en één speler van 36 jaar die met een langer contract stopte. Van de 82 in hun laatste contractjaar waren er bij de opening 55 vrij, 21 elders en 6 gestopt. Voor de 83 vertrokken eigen spelers zijn in de bewaarde beslissingen 40 dossiers met een beoordeling en 43 zonder zo'n beoordeling gevonden. In de vastgelegde varianten is geen haalbare verlenging gevonden. Een ontbrekend onderzoek bewijst op zichzelf niets over andere contractvoorwaarden of een eerder moment.

De [30 afzonderlijke gevallen](risico.csv) bevatten alle 28 gemiste inschrijvingen plus twee clubs die wel speelden en failliet gingen. Bij alle 28 waren er al te weinig contracten aan het begin van de zomer. De laatste teldag bracht geen uitval meer door schorsingen, blessures of interlands. De situatie bij Volendam is [afzonderlijk nagegaan](../huurstart/README.md), inclusief de [reacties van de werkgevers en spelers](../huurbelofte/README.md).

## Voor en na een faillissement

Bij alle 22 uitspraken stond al bij de opening loon open. Bij 20 was ook de kas negatief. Geen van de 22 kon op dat moment extra bankkrediet krijgen. Geen van hen had bij de opening nog verkoopbare gebouwen met een positieve opbrengst in het onderzochte overzicht. Bij vijf van de twintig gevallen zonder wedstrijd was de prognose mét deelname nog positief. Deelname kon wel extra uitgaven voor spelers vragen. De prognose is dus geen bewijs dat een aanvulling het faillissement had voorkomen.

Van de twintig gevallen zonder wedstrijd verdwenen tussen laatste wedstrijd en opening 57 spelers, van wie 55 in hun laatste contractjaar. Bij de twee latere faillissementen na een doorstart speelde Mafra nog één duel en Oostende vijf. Van de 28 gemiste inschrijvingen leidden er acht in dat jaar niet tot een faillissement.

De [tijdlijn](eerste.csv) houdt de eerste 272 clubperiodes apart van 20 opvolgers binnen de meting. Bij de twee laatste opvolgers valt het eerste speeljaar buiten de tien jaren. Bij 153 oorspronkelijke clubs is een eerste betalingsprobleem gevonden, bij 149 een beperking van krediet en bij 139 een nieuwe maatregel. Over alle 2.720 clubjaren kwam dit respectievelijk 521, 454 en 493 keer voor. De kolom voor een letterlijke waarschuwing bevat geen gebeurtenis. Maatregelen en kredietbeperkingen zijn apart geteld.

In de [betalingsvolgorde](betaling.csv) staat ook een geval op de eerste dag van het nieuwe seizoen. Genk begon seizoen 9 met € 3.254. Van € 4.000 tekengeld voor de trainer kon de club € 3.254 betalen. De overige € 746 waren een nieuwe schuld. De meting controleert de slotstand, eerdere verplichtingen en de werkelijke aanstelling voordat ze zo'n verschil toeschrijft. Op dag 2 zag de club weer een positief saldo van € 156.107 en was het bedrag voldaan. Zie ook de [afwijkende openingsdagen](openingsdag.csv).

## Wachtkamer en vierde divisie

In de [vergelijking](wachtvergelijking.csv) zijn 165 paren gezocht voor hetzelfde land en jaar. Bij 45 paren lagen zowel openingskas als spelersloon binnen de vergelijkingsmarge van [de meetmethode](../../../../tools/wachtroutes49.py). Het gewone resultaat per jaar was gemiddeld −€ 368.405 bij de wachtkamerclub en −€ 12.687 in divisie vier. Bij 18 tegenover 5 gevallen werd te laat betaald. Het verschil in inkomsten uit wedstrijden was groot. Dezelfde club kan in meerdere jaren terugkomen. Het verschil in speelschema verklaart mogelijk een deel van het verschil. Het is geen geïsoleerde proef met uitsluitend een andere divisie.

## Controle herhalen

Gebruik de bij elkaar horende historische motor en bewaarde wedstrijdgegevens uit [proef 257](../README.md). De eerste stap maakt de financiële bronbestanden en de koppels per competitie. De scripts lezen bestaand spelverloop. Zij schrijven geen uitslagen of contracten in een carrière.

```sh
export SSL_SITE="$SITE257"
bash tools/jaarboeken49.sh "$SITE257" "$REEKS257" "$UIT" 10
mkdir -p "$UIT/basis" "$UIT/tien"
node tools/slotposten27.mjs "$REEKS257" 10 > "$UIT/slot.jsonl"
python3 -B tools/eerstesignalen27.py "$REEKS257" "$UIT/bronnen/toezicht" "$UIT/basis" "$UIT/slot.jsonl"
python3 -B tools/loonverklaring27.py "$REEKS257" "$UIT/basis"
python3 -B tools/eerste10_257.py "$REEKS257" "$UIT" "$UIT/tien"
python3 -B tools/voorinschrijving257.py "$REEKS257" "$UIT" "$UIT/tien"
for bestand in "$UIT"/tien/*.csv "$UIT/vergelijking/wachtvergelijking.csv"
do
    cmp "$bestand" "docs/meting-3.0/duur257/tien/$(basename "$bestand")"
done
```
