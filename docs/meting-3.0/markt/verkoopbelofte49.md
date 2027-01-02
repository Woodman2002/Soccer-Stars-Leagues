# Na een nagekomen verkoopafspraak

Bij een toezegging door een AI-club kreeg de speler wel het kenmerk ‘beschikbaar’, maar geen publicatiedatum. Daardoor bleef de verstreken tijd op nul staan. Het bestuur kon een haalbare verlenging tot vlak voor het einde van het seizoen blijven uitstellen. Een nieuw aanbod aan de speler vereist nog steeds instemming van beide partijen.

## Dezelfde speler en dezelfde beslissing

De proef in `tests/verkoopbelofte49.test.mjs` gebruikt de opening met PSV, startgetal 23901, en het voor die proef benodigde tweede kantoor van Feyenoord. We gaan rechtstreeks naar de beslisdagen. De uitslag beschrijft een gecontroleerde vergelijking, geen nagespeeld seizoen.

Feyenoord biedt op dag 7 Klaus Hasani aan en komt daarmee zijn toezegging na. Op dag 8 staat dat in het dossier. Voor de vergelijking krijgen beide kopieën dezelfde opgeslagen toestand zonder de geschiedenis van de toezegging. Alleen de publicatiedatum verschilt.

| Situatie | Gevolg op dag 85 |
| --- | --- |
| Datum bekend en geen bod | Feyenoord verlengt tot drie contractjaren en betaalt € 31.000 meer dan in de andere kopie. De vermelding verdwijnt. |
| Datum en bewijs van nakoming ontbreken | Het laatste contractjaar loopt door. Een nieuwe beoordeling op dag 171 leidt in deze situatie alsnog tot een verlenging. |
| De speler wil nog steeds weg | Hij verlengt niet. |
| Een afspraak om vertrek mogelijk te maken loopt nog | Het bestuur houdt die afspraak aan. De eerste publicatiedatum blijft staan. |
| PSV biedt de actuele vraagprijs met voldoende dekking | Het uitvoerbare bod blijft staan. Feyenoord verlengt niet tussendoor. Voor deze variant kreeg alleen PSV € 10 miljoen extra kasruimte om de vraagprijs te kunnen bieden. |

De eerste twee rijen zijn de vergelijking tussen kopieën. De volgende drie liggen apart. De proef controleert ook verhuur, een getekende overstap, een eigenaar met eigen beslissingsrecht en de registratie van een harde afspraak en een inspanningsverplichting.

## Eerdere loopbanen

In de bewaarde meting 121, seizoen 1 voor dag 164, hadden 230 binnenlandse spelers een actuele vermelding zonder publicatiedatum én een nagekomen afspraak bij hun club van dat seizoen. Acht contracten liepen af. Bij vijf lag al een overstap vast, onder wie Elias Larsen van Newcastle United. Arnór Skúlason, Fermín Rodríguez en Loïs Renard wilden nog vertrekken. Ook een tegenproef met de dag van nakoming als begindatum leverde voor deze acht die dag geen verlenging op.

Bij een ontbrekende publicatiedatum mag de laatst nagekomen verkoopafspraak alleen een nieuw gesprek helpen openen als de vermelding nog geldt en de afspraak bij dezelfde AI-trainer, club, lopende overeenkomst en hetzelfde seizoen hoort. De beoordeling telt dan vanaf de bevestiging van nakoming. Een latere mislukte afspraak, een ingreep van de eigenaar, een nieuwe overeenkomst of terugkeer uit huur onderbreekt dit bewijs. De historische bevestiging verandert geen marktprijs of vertrekvergoeding en vult geen datum in de opslag aan.

Herhaal na de bouw met `node --test --test-concurrency=1 tests/verkoopbelofte49.test.mjs tests/planning43.test.mjs tests/ontbinding.test.mjs`.
