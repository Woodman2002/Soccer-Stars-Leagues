# Controle per werkpunt · selectie en bank

Zie [selectieonderzoek](selectie-3.0.md) voor de getallen, proefclubs en bronbeperkingen. Testnamen zonder uitgang verwijzen naar `tests/<naam>.test.mjs`. De oorspronkelijke gegevens over de autonome loopbaan 23901 horen bij de toenmalige 3.0-worker, vóór het latere roladvies. De losse proeven controleren kleinere situaties.

| Punt | Uitgevoerd en uitkomst |
|---|---|
| 11-01 – 04 | Veertig gekoppelde starts, twee aanmaken per controle, bank, kas, uitval en vier opstellingen. Zie starts-3.0.csv en tools/bezetting.mjs. |
| 11-05 | opening-cash42, thuisduel45 en thuisspelen45. Berekening van openingskas en contractloon, één euro tekort, werkelijke verkoop. Bij Brescia sluiten −€84.705, alle kasbewegingen en €44.685 op elkaar aan. |
| 11-06 | groepsraming. De eigendoms-, huur-, beschikbaarheids- en opstellingskeuzes verschillen binnen één selectie. |
| 11-07 | groepsraming, bankkeuze, selectieproef.py. De 84 vervangt de 80 of wordt de eerste wissel voor de 64. Ook de tweede wissel, overige bank en aanstaande vertrekkers zijn zichtbaar. |
| 11-08 | bankkeuze en selectieproef.py. De menselijke speler kan Nunes tekenen, de AI vindt zelfstandig een verbetering bij vrije spelers tot 84. Onvoldoende kas en twaalf schietproeven inclusief daadwerkelijke invalbeurt. |
| 11-09 | groepsraming, role-book42, selectierisico en roladvies. Bindende en gepauzeerde afspraken, band, korte huur, kalender en vrij gekozen negende ster. Zie de aanvullende meting van het advies. |
| 11-10 | groepsraming, planning43 en markt-hercontrole44. Verkoop, aflopende huur, terugkeer, wel en niet verplichte koop, opleiding en voorcontract. Vijf verwachte spelers worden er vier bij werkelijk pensioen. Herhaalde afrekening houdt één identiteit en één kasboeking. |
| 11-11 | selectieproef.py, groepsraming, bench-planning42, bankdekking44 en bankminuten44. Vier inzetbaren, onzekere uitval en aflopers zichtbaar. Financiële ruimte, verschillende vervangers en echte uitval. Het effect van een transferverbod op het scherm is afzonderlijk te controleren. |
| 11-12 | bankkeuze, selectierisico en risicos46. Autonoom zoeken, achterblijvende vacature en dunne bank. In de eerste duurproef lag de vraag bij 66 en 145 clubs boven 450 minuten. |
| 11-13 | groepsraming, late-inschrijving en late_inschrijving.py. Vier, vijf en zes, open bod, echte vijfde huurspeler en herladen, dag 16, dag 17 vóór en na het besluit en dag 18. |
| 11-14 | groepsraming, selectierisico, late_inschrijving.py en risicos46. Blessure, schorsing, reis en gemiste wedstrijd. Reis blokkeert inzet en kan tegelijk juridisch toelaatbaar blijven. |
| 11-15 | selectieproef.py, beslisagenda.py, late_inschrijving.py en groepsraming. Dezelfde gedateerde rechten en herstelonzekerheid voor prognose, inschrijving en waarschuwingen. De controle van alle specifieke contractvarianten loopt door bij 13-13. |
| 11-16 | bankkeuze. Vijf afzonderlijke wijzigingen zonder wijziging van de vier vaste vaardigheden per basisspeler. |
| 11-17 | bankkeuze. Viermaal 88 plus 80, specialist 84 met precisie 91 en kracht 77. Team 86,4 naar 87,2. Alleen bankversterking bij vijfmaal 88, afgewezen bij ontoereikende kas. |
| 11-18 | selectieproef.py, groepsraming, bankkeuze en planning43. Drie tijdstippen, terugkeer en doorstroming, wijziging na koop en verkoop. |
| 11-19 | selectierisico en bankminuten44. Vier inzetbaren, drie alternatieven tegenover één ster, cumulatieve uitval en overlappende biedingen. |
| 11-20 | Deels. bankkeuze, selectieproef.py en heroverwegen42 volgen verplaatsing, weekloon, minuten, verkoop en onvrede. De volledige route met talent en uitleg na verdringing vraagt een aparte casus. |
| 11-21 en 22 | risicos46 en late_inschrijving.py. Tijdige huur, latere uitval en keuze bij weinig wedstrijden. |
| S-028 | selectieproef.py voert bij vier inzetbaren herstelroutes naar Fitheid en Planning uit. |
| S-029 | selectieproef.py simuleert vertrek, wisselt scherm, keert terug en controleert de ongewijzigde echte kas en selectie vóór het bod. |
| S-030 | selectieproef.py vergelijkt twee spelers en twee clubs met één leeftijdsfilter, ook na terugkeren. |
| S-032 | selectierisico en selectieproef.py. Vice neemt over, de contractrol blijft intact. |
| H-012 | tools/bezetting.mjs. Unieke ID's en sluitende in- en uitstroom per stand. [Zeventien oude clubjaren](meting-3.0/overgang/README.md) met nul instroom bij de jaarwisseling. Herlezing van 24 standen uit 121 en 257 met versie 313. |
| H-026 | markt44 en selectierisico toetsen afzonderlijke semiprofs, pakketten en effectieve aansluiting. De veertien historische offertes zijn niet beschikbaar. |
| H-030 | tools/bezetting.mjs. Aflopers en instroom per controle. De [vergelijking vanaf dag 0](meting-3.0/overgang/README.md) sluit de oude 75 en tien aan op 65 en negen vertrekken. In 121 zijn beide peildata ook op spelersnummer vergeleken. |
| H-034 | tools/bezetting.mjs. Prognose 2.225, min 515 ontbrekende en plus 936 aanvullende personen bij dezelfde club, 2.646 uiteindelijk. |
| H-035 | Zie 11-10. markt-hercontrole44 behandelt ook onderbreking door pensioen. |
| H-036 | bankkeuze. €100.000 ontvangen bij vertrek van de basisspeler, de kwaliteit van de vijf zakt van 87,2 naar 86,4. |
| H-037 | archief/planning-2.43.md en tools/bezetting.mjs. Oude dossiers geraadpleegd. Brest valt terug naar vier en werft vóór de volgende inschrijving. |
| H-038 en H-087 | bankkeuze en selectierisico. Vijfde plek, eerste reserve, afwijzing en te kleine groep. Zie X-07 en X-14. |
| H-067 en H-P01 | Deels. Twee inschrijvingen, leeftijden van basis en bank en contractfasen. Latere generaties en uitstroom volgen bij 15. De zeven oudere gevallen zijn geen steekproef van alle 1.888 pensioneringen. |
| H-097 | hercontrole-spelers44, tools/bezetting.mjs en starts-3.0.csv. Oude en nieuwe start vergeleken op ervaring, leeftijd, rollen, resterende duur en identiteit. |
| H-099 | groepsraming, planning43 en selectieproef.py. Inschrijving houdt eerdere en verwachte herstelgrens apart. Open opties en echte afspraken zijn afzonderlijk zichtbaar. |
| H-M03 | Oude vijf clubs en Boavista zonder individuele laatste offerte. Nieuwe controle met Brest en de Huesca-proef op dag 17 vóór en na het besluit. |
| H-M04 | selectierisico, groepsraming, markt44 en late-inschrijving. Drie voorstellen leveren in één tak twee spelers op. Tekort na terugkeer uit huur apart. |
| H-M08 | groepsraming, bankminuten44, risicos46 en late_inschrijving.py. Vijfde speler, twee wissels, uitval en korte huur per wedstrijddag naast inschrijving. |
| H-C05 | Deels. Nummer zes neemt over in bankkeuze. Vrije weigering en definitieve gevolgen bij de kleinere verkoper nader bij 12 en 15. |
| V-2.03 | bench-retention42, renew-deadline42 en heroverwegen42. Eerder overleg, aanhoudende bezwaren en laatste kans. |
| V-2.04 | Zie H-034 en H-037. Brest wijkt af door werkelijk vertrek en nieuwe ondertekening tijdens de transferperiode. |
| V-2.06, V-2.07 | Zie H-036 en 11-17. |
| V-3.02 | bankkeuze en tools/bezetting.mjs. Nieuwe titularis bij Arsenal, stijgende basis bij PSV tussen twee controles, zonder automatische aanvulling. |
| X-07 | bankkeuze en selectieproef.py. Echte werving, contract, inschrijving, vermoeidheid en N-08. Nunes speelt 7,2 minuten, de eerdere reserve nul. |
| X-14, X-15 | selectierisico. Autonome tegenover stilzittende trainer en herstel, reglementaire uitslagen, teruggave en hervatting bij Moreirense. |
