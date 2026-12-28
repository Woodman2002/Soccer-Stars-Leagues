# Wanneer laat een speler een geldig voorcontract lopen?

Een speler kan op de beslisdag alle voorstellen laten verlopen. Hij blijft dan onder zijn bestaande contract spelen. De andere club betaalt geen tekengeld en reserveert geen zomerloon. Beide partijen kunnen later opnieuw onderhandelen. Wie tegen het einde van zijn contract nog geen nieuwe werkgever heeft, kan vrij op de markt komen. Ook een later vertrek, een verlenging of een einde van de loopbaan blijft mogelijk.

## Wat de speler vergelijkt

1. **Kan de club dit waarmaken?** Op de beslisdag controleert het spel opnieuw de registratie, de financiële ruimte en de bereidheid om onder deze voorwaarden te spelen. Een ingetrokken of inmiddels onbetaalbaar bod kan niet winnen.
2. **Waar heeft hij het beste concrete aanbod?** De speler vergelijkt de geldige voorstellen met een eventuele verlenging. Loon, tekengeld, de waarde van onzekere premies en de persoonlijke waardering van de baan tellen mee. De huidige werkgever kan bieden zolang de speler nog niet getekend heeft. Een externe werkgever weegt bij die verlenging ook de einddatums van andere contracten, de ingeschatte ontwikkeling en de loonlast mee.
3. **Is het verstandig zich al vast te leggen?** De speler weegt de beste baan af tegen verder zoeken. Hij kent zijn loon, zijn recente speeltijd of afgesproken rol, de geloofwaardigheid van de nieuwe rol en de arbeidsmarkt bij vergelijkbare functies. Een geduldige speler met andere contacten kan een salarisverlaging of een onzeker sportief vooruitzicht zwaarder laten wegen. Een goede beloning, een geloofwaardige kans op speeltijd en de zekerheid van een langer contract kunnen de doorslag geven om nu te tekenen.

Voor die laatste afweging telt alleen het nog betaalde deel van de huidige verbintenis als zoektijd met inkomen. Op de laatste contractdag is dat nul. Een andere club met actuele belangstelling kan reden zijn om af te wachten. De club die het bod doet, de huidige werkgever en de andere geldige bieders tellen daarbij niet opnieuw als losse contacten. Een vertrouwelijk scoutverslag is geen belofte. Er is geen informatie over toekomstige biedingen of toekomstige resultaten.

Een speler kan dezelfde dag beslissen. Een verbeterd bod schuift de afgesproken beslissing niet op. Bij een openstaand voorcontract geldt dezelfde afweging voor een verlenging vanuit het trainerskantoor en voor een eigenaar die zijn andere club bestuurt. De gebruikelijke sportieve en financiële voorwaarden voor een akkoord blijven gelden.

## Aanleiding uit de eerdere onderzoekswereld O

Bij de overgang van seizoen 1 naar 2 telden we bij 20 van de 39 clubs die onder 55 begonnen **28 nieuwe spelers in hun beste vijf via een voorcontract**. In alle 28 dossiers resteerde één voorstel van buiten de huidige club. Twintig spelers tekenden op de dag van het winnende voorstel en acht een dag later. In die versie leidde het beste overgebleven geldige bod zonder betere verlenging vanzelf tot een akkoord.

- Bij 21 spelers ging het vaste weekloon omhoog. Bij 25 lag het nieuwe vaste loon plus het over de contractsduur verdeelde tekengeld boven het vroegere vaste loon.
- Voor 24 spelers was een hogere rol afgesproken. Bij 24 spelers had de oude club al competitie- of wachtkamerwedstrijden gespeeld. Van die groep waren er 21 nog geen enkele keer gestart bij die club.
- Op de beslisdag vonden we 6 verlengplannen zonder uitvoerbaar aanbod. Voor 21 spelers ontbrak een geregistreerd verlengplan op die dag en bij 1 buitenlandse werkgever ontbrak deze meting. Uit die afwezigheid kunnen we de reden van de club niet afleiden.

| Speler en stap | Eerdere basisplaatsen | Contractrol | Vast weekloon | Wat maakte de keuze interessant? |
| --- | ---: | --- | --- | --- |
| Jesse Verhoeven, Sparta Rotterdam naar RKC Waalwijk | 0 uit 7 | Rotatie naar sleutelspeler | € 1.262,00 naar € 1.410,00 | Betere rol en meer loon |
| Antonio Ferri, MVV Maastricht naar Virton | 2 uit 2 | Sterspeler bij beide clubs | € 994,00 naar € 933,00 | Het nieuwe jaarcontract gaf € 13.000,00 tekengeld. MVV kreeg geen uitvoerbare verlenging rond. |
| Marko Đorđević, Oostende naar Roeselare | Nog geen gemeten competitieronde | Sterspeler naar reserve | € 357,00 naar € 341,00 | Het tekengeld van € 6.000,00 woog financieel op tegen de loondaling. Een ongunstiger rol kon hij toen bij gebrek aan een beter bod niet afzonderlijk afwegen tegen verder zoeken. |

Dit zijn waargenomen omstandigheden uit de eerdere proef. Het oude meetbestand bevat geen persoonlijke afweging tegen wachten. De beste vijf zijn de vijf hoogst gewaardeerde spelers op de openingsfoto na terugkeer uit huur. Bij 10 van de 28 wisselingen was de vijfde en zesde waardering aan minstens één van beide meetpunten gelijk. De uitkomsten zeggen niets over de kans dat een willekeurig voorstel slaagt.

## Controle

In de geïsoleerde proef met wereldcode 23901 kan dezelfde speler een geldig voorstel laten verlopen als drie andere contacten nog lopen. Een verbeterd bod op de slotdag kan hij direct accepteren. De tests controleren ook het vervallen van contacten, herladen, de geldstromen, verlenging door een trainer of een eigenaar en een buitenlandse werkgever die zijn contractduur zelf kiest. De eerste reeks van 29 gerichte proeven slaagde.

Na een lokale testbouw zijn de voorcontractproeven uit te voeren met Node en Bash.

```bash
node --test --test-concurrency=2 tests/{compare-renew42,precontract*,voorcontract-follow42,wachten-voorcontract42}.test.mjs
```

De nieuwe wereldmeting bewaart bij elk beslismoment met geldige aanbiedingen ook hoeveel daarvan uitvoerbaar waren, of de eigen werkgever een aanbod deed en of de speler koos voor blijven, vertrekken of afwachten. Deze informatie dient voor onderzoek. Een club ziet geen geheime bedragen van andere partijen.
