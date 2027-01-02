# Een club oprichten in Soccer Stars Leagues 3.0

De route loopt via Eigendom → Oprichten. De vier delen staan onder elkaar. De knoppen bovenaan en tussen de delen brengen je terug zonder de invoer te wissen. Bewaar een onaf ontwerp bij de carrière op hetzelfde toestel. Als opslag geweigerd is, meldt het scherm dat het ontwerp alleen in dit venster blijft. Een ontwerp is geen club, gaat niet met een carrière-export mee en geeft geen recht op deelname.

| Stap | Wat je hier bepaalt |
| --- | --- |
| 1. Vestiging | Land en plaats van de nieuwe club. Je begint onderaan de landelijke piramide. |
| 2. Identiteit | Clubnaam, afkorting, embleem, kleuren en twee tenues. Het voorbeeld gebruikt hetzelfde embleem als de clubpagina. Het scherm waarschuwt bij laag contrast. |
| 3. Thuisbasis | Naam van je eigen stadion, clubvisie en het eerste seizoen waarin je wilt deelnemen. De huidige kalender bepaalt wanneer dat kan. |
| 4. Begroting | De aankoop, licentie, inschrijfkosten, eerste loonbetaling en vaste lasten staan apart. Na aanpassing van je inleg zie je de gevolgen voor je privérekening en de clubkas. De laatste bevestiging boekt de inleg eenmaal. |

## Welke kosten lopen door?

In de geteste beginstand kostte het eigen stadion met 3.000 plaatsen € 138.000. Training kostte € 30.000 en de medische basis € 36.000. Alle drie voldoen op niveau 1 aan de bestaande eisen. De eerste bondslicentie van € 2.000 bracht het totaal op € 206.000. Er was geen afzonderlijk inschrijfgeld. De jeugdopleiding, scouting en commercie beginnen zonder voorzieningen.

Dat bedrag was geen veilige inleg. Bij een vrijwillig opbouwjaar zonder spelers, wedstrijden of andere inkomsten stond in Nederland na de eerste loondag € 58 open bij de interim-trainer. Bij de jaarafsluiting ging de club failliet. In een tweede proef met € 286.000 inleg bleef van de € 80.000 na aankoop en licentie nog € 68.000 over. Beide proeven gebruiken hetzelfde seizoen met een opgegeven eindstand voor andere clubs. Salarissen van spelers, tekengeld, aankopen, investeringen en latere licenties komen daar nog bij. Geen van deze bedragen is een adviesbedrag of een vast spelresultaat.

## Wie mag er spelen?

De controle vindt uiterlijk plaats na de reacties op dag 17. Een onbeantwoord bod levert geen speler op. Er moeten minimaal vijf geldige en beschikbare spelers zijn en de club heeft een speellocatie, trainingsmogelijkheid en medische basis nodig. Een latere blessure verandert de beschikbaarheid voor de wedstrijd. De club verliest daardoor niet met terugwerkende kracht haar inschrijving.

Na opladen van het ontwerp wordt de actuele kalender opnieuw geraadpleegd. Is de controle al geweest, dan noemt het scherm de volgende kans. Ook tijdens het wachten blijven de gewone marktregels en betalingen van toepassing. De trainer beslist over de sportieve keuzes zolang die functie niet aan jou toekomt. Een lopend contract bij een andere werkgever blijft na oprichting gelden.

## Uitgevoerde proeven

De bedragen in de beginstand, de datums, de rangschikkingen onder gecontroleerde omstandigheden en de toegekende proefvermogens horen uitsluitend bij de tests. Er is geen startbonus in de spelcode toegevoegd.

- De offline telefoonproef in Chromium gebruikt de Pages-ZIP, vier schermbreedtes van 320 tot 1.366 pixels en dubbele tekstgrootte bij 320 pixels. Zij test de lange naam, teruggaan, bewaren, te weinig privévermogen, te weinig clubgeld, annuleren, offline herladen en twee snelle bevestigingen. Van € 8.200.000 proefvermogen bleef na één inleg van € 2.000.000 precies € 6.200.000 privé en € 1.794.000 in de clubkas over.
- Het motortestbestand vergelijkt de raming voor alle acht landen op dag 1 en dag 83 met de echte kostenberekening en loonbetaling. Een herhaalde betaaldag levert geen tweede betaling op. Lege accommodaties, ontbrekende voorzieningen, verleende en geweigerde inschrijving en een blessure op de speeldag worden apart gecontroleerd.
- Ryan Brouwer wees de club af. De club wierf daarna vijf vrije spelers en kocht Lucas van der Heijden van De Graafschap voor € 68.000 met € 1.000 tekengeld. De bankspeler kwam van de gewone transfermarkt.
- Bij één en twee bestaande wachtclubs bleef elke bestaande club behouden. De toegelaten ploeg kreeg een bekerduel en respectievelijk twee of vier wachtduels. In de groep van drie speelde de motor alle zes wachtduels. Olympia uit Leiden werd tweede, verloor de play-off met 4–1 en bleef in de wachtkamer. Het seizoen van de overige landen is voor deze proef niet volledig uitgespeeld.
- Zonder publiek was er geen sponsoraanbod. Na thuisduels telde de club 59 supporters. Een te hoog tegenbod joeg Kaai Krediet weg. Gras Sport tekende wel. De proef op huur, betaald opleiden en de eerste inschrijving staat ook in preparation42.
- In een afzonderlijke proef werd na een echt gesimuleerd bekerduel een zwaar tekort ingesteld om de afwikkeling te bereiken. Na de uitspraak, seizoenswissel, tweede oprichting en export en import stond de uitslag 1–4 nog bij de opgeheven club c272. Het nieuwe dossier c273 had geen oude uitslagen. Het belang verviel één keer en de oorspronkelijke werkgever en de privérekening bleven behouden.
- Voor X-24 bouwde de club de school voor € 37.000 en stelde een trainer aan. Na het eerste opbouwjaar kwam een nieuwe lichting binnen. Op de beslisdag zijn twee kopieën vergeleken. Een contract dat de trainer al mocht tekenen, bleef geldig. Een onbevestigd voorstel werd na intrekken, trainerswissel en herladen weer aan de eigenaar voorgelegd. Het doorspoelen betaalde niets en de nieuwe trainer leidde het volgende duel.
- De trainer met een eenjarig contract vroeg in de proef eerst een ander loon. De eigenaar sprak hem vóór en na het bekerduel tegen TOP Oss, beoordeelde het duel eenmaal, verlengde het contract en betaalde daarna voor tussentijds ontslag.

## Zelf herhalen

Voer na de bouw vanuit de projectmap de volgende controles uit.

```sh
python3 tools/build.py --release
node --test --test-concurrency=1 tests/{oprichting30,preparation42,heritage42,owner-authority42,wait-plan42,vrijheid43,placement,herstart42,restart43,sponsortaak,eigenaar31}.test.mjs
python3 tests/oprichting30.py
python3 tests/owner_office.py
```

## Personeel in het opbouwjaar

Een gerichte proef met Olympia uit Leiden, wereld 24211, combineerde een andere werkgever, een aangestelde hoofdtrainer en intensievere medische begeleiding. Na zes spelerscontracten stelde de eigen club Calvin Danso aan voor € 5.000 per volledig seizoen. De clubkas liep bij de wissel van € 2.458.000 naar € 2.455.942. Na export en import werd de eerste loontermijn van € 96 precies één keer uit die clubkas betaald. De werkgever en de privérekening bleven buiten beide betalingen.

De bestaande medische basis kon in hetzelfde opbouwjaar worden uitgebreid van € 2.000 naar € 4.942 op de jaarafrekening. Het verschil van € 2.942 werd meegenomen in de raming zonder een tweede onmiddellijke afschrijving. De afspraak bleef na herladen behouden. De test staat als 526 in `tests/oprichting30.test.mjs`.
