# Schermen en routes in 3.0

De schermeisen staan in de [checklist](werkopdracht.md). Dit is de broninventaris. Aanwezigheid van een route bewijst geen geslaagde bediening.

## Ingangen en voorbeelden

| Ingang | Referentie | Pagina’s |
|---|---|---|
| Overzicht | Volendam startpagina | Carrière, eigenaar, zonder club, eigen competitie, seizoenseinde |
| Menu | Volendam carrièremenu | Zoeken, favorieten, vier groepen, spelbeheer en uitleg |
| Eigendom | Clubbeheer en Financiën | Belangen, Mijn clubs, Aandelen, Oprichten, Spelers, Beleid, Organisatie, Staf, Overleg, Wedstrijden, Boekingen |
| Wereld | Wereldnieuws | Nieuws, Clubprestige, Clubranglijst, Toezicht, Reputatie, Spelers, Trainers, Prijzen, Records, Transfers, Archief |
| Scout | Scouting en Jeugd | Zoeken, Jeugd, Rapporten, Shortlist, Vergelijken, Tegenstander |
| Selectie | ADO-selectie | Spelers, Planning, Vergelijken, Kleedkamer, Rollen, Ratings, Waarde, Fitheid, Groei, Prestaties, Contracten, Landen |
| Tactiek | Roda en Volendam | Opstelling, Voorbereiding, Oefenduels |
| Transfers | Transfermarkt | Markt, Ontvangen, Verstuurd, Tegenbod, Scouting, Rapporten, Shortlist, Te koop, Huur, Clubrelaties, Bodarchief, Transacties |
| Kalender | Kalender | Agenda, Maand, Verjaardagen |
| Competities | Stand en ADO | Competitie, Beker, Coëfficiënten, Play-offs, Wachtkamer, Cijfers, Kampioenen |
| Europa | Stand en Wereldnieuws | Poule & KO, Deelnemers, Coëfficiënten, Prestaties, Winnaars |
| Interlands | Stand en Wereldnieuws | Toernooien, Landen, Selecties, Ranglijst, Oproepen, Winnaars |
| Bestuur | Clubbeheer en Accommodatie | Bestuur, Overleg, Directie, Supporters, Club, Accommodatie, Erelijst |
| Geld | Financiën | Overzicht, Toezicht, Boekhouding, Prognose, Contracten, Transfers, Premies, Verslagen, Afspraken, Clubs |
| Trainer | Trainer | Profiel, Contract, Opleidingen, Gesprekken, Vacatures, Vermogen, Investeringen, Cijfers, Loopbaan, Ranglijst, Aanbod |
| Statistieken | ADO en Financiën | Team, Spelers, Competitie, Interlands |
| Historie | ADO en Trainer | Seizoenen, Prijzen, Beoordeling |
| Inbox | Startpagina en Wereldnieuws | Post |
| Rolafhankelijk | Clubbeheer | Mijn club, Clubhistorie, eigenaarsbureau, werkloos, voorcontract |
| Clubprofiel | ADO | Club, Selectie, Statistieken, Erelijst, Prestige, Financiën |
| Spelersprofiel | Spelerskaart en ADO | Eigen, ander, vrij, huur, jeugd, loopbaan, acties |
| Spelkamer | Gedeelde stijl | Spelmodus, nieuw, laden, export, uitleg en instellingen |
| Lokale modi | Gedeelde stijl | Duel, lokaal, oefenveld, tactieklab, vriendenbeker, eigen competitie, landentoernooi |
| Wedstrijd | Veld en clubkleuren | Voorbereiding, live, pauze, wissels, formatie, rust, strafschoppen, replay en verslag |

## Bronnen per scherm

Ook schermen zonder afzonderlijk beeld volgen het centrale ontwerp. Het [register](interface-acties.tsv) bevat per bestand en regel de gevonden knoppen, links, velden, vensters, lokale events en dynamische routes. Tellingen zijn bronlocaties. Een lus kan meerdere bedieningen tonen en gedeelde functies worden op meerdere plaatsen gebruikt. Voorwaardelijke routes vragen een afzonderlijke spelproef.

| Bron onder src/ui | Acties | Vensters | Velden | Lokale events |
|---|---:|---:|---:|---:|
| public/index.html | 28 | 0 | 0 | 0 |
| public/ui/startup.js | 1 | 0 | 0 | 3 |
| accounts.js | 26 | 10 | 9 | 7 |
| analysis.js | 0 | 3 | 1 | 1 |
| app.js | 44 | 25 | 9 | 16 |
| audio.js | 0 | 0 | 0 | 2 |
| career/aandelen.js | 54 | 11 | 2 | 5 |
| career/acties.js | 60 | 119 | 9 | 11 |
| career/agenda.js | 29 | 4 | 1 | 0 |
| career/besluiten.js | 4 | 1 | 0 | 0 |
| career/biedingen.js | 10 | 4 | 1 | 0 |
| career/clubkantoor.js | 10 | 4 | 1 | 0 |
| career/clubrelaties.js | 7 | 3 | 1 | 1 |
| career/competitie.js | 10 | 2 | 2 | 0 |
| career/eigendom.js | 85 | 22 | 4 | 0 |
| career/favorieten.js | 5 | 2 | 0 | 0 |
| career/financien.js | 49 | 10 | 0 | 0 |
| career/huur.js | 55 | 28 | 0 | 0 |
| career/inschrijving.js | 34 | 22 | 5 | 6 |
| career/jaarboek.js | 14 | 4 | 0 | 0 |
| career/kleedkamer.js | 29 | 14 | 0 | 3 |
| career/loopbanen.js | 32 | 13 | 1 | 3 |
| career/navigatie.js | 46 | 4 | 1 | 3 |
| career/oefenduels.js | 21 | 9 | 4 | 5 |
| career/ontbinding.js | 18 | 2 | 1 | 1 |
| career/opleidingen.js | 18 | 14 | 2 | 0 |
| career/overzicht.js | 44 | 4 | 0 | 0 |
| career/planning.js | 12 | 14 | 2 | 5 |
| career/prijzen.js | 38 | 4 | 1 | 3 |
| career/records.js | 44 | 10 | 4 | 4 |
| career/scoutarchief.js | 8 | 4 | 2 | 0 |
| career/scouting.js | 59 | 36 | 8 | 5 |
| career/selectie.js | 28 | 10 | 3 | 5 |
| career/spelersbod.js | 13 | 2 | 2 | 1 |
| career/toernooien.js | 42 | 11 | 2 | 0 |
| career/toezicht.js | 36 | 15 | 5 | 5 |
| career/trainerscontract.js | 50 | 10 | 0 | 0 |
| career/trainersprofielen.js | 33 | 8 | 8 | 1 |
| career/trainschema.js | 3 | 2 | 2 | 2 |
| career/transfermarkt.js | 62 | 9 | 13 | 5 |
| career/verwerken.js | 3 | 3 | 0 | 1 |
| career/voorcontracten.js | 24 | 16 | 6 | 13 |
| career/wedstrijdgroep.js | 4 | 1 | 0 | 0 |
| career/weergave.js | 25 | 1 | 0 | 23 |
| career.js | 0 | 1 | 0 | 0 |
| club-dossier/club.js | 6 | 2 | 0 | 0 |
| club-dossier/header.js | 0 | 0 | 0 | 0 |
| club-dossier/results.js | 4 | 3 | 0 | 0 |
| club-dossier.js | 2 | 2 | 0 | 3 |
| club-squad.js | 7 | 2 | 2 | 5 |
| club-start.js | 2 | 3 | 0 | 0 |
| coach-finance.js | 7 | 7 | 1 | 0 |
| coach-record.js | 16 | 3 | 4 | 0 |
| coach-talk.js | 9 | 13 | 4 | 4 |
| competition-guide.js | 5 | 6 | 0 | 0 |
| continental.js | 2 | 3 | 0 | 0 |
| desk.js | 68 | 2 | 2 | 5 |
| device-settings.js | 7 | 6 | 1 | 1 |
| discs.js | 0 | 0 | 0 | 2 |
| drag.js | 0 | 1 | 0 | 9 |
| first-steps.js | 1 | 1 | 5 | 6 |
| fixture-report.js | 3 | 2 | 0 | 1 |
| friends-cup.js | 11 | 7 | 4 | 11 |
| ground.js | 8 | 6 | 0 | 0 |
| heritage42.js | 8 | 3 | 5 | 7 |
| install.js | 4 | 4 | 0 | 16 |
| landing.js | 4 | 0 | 0 | 0 |
| lesson-pitch.js | 0 | 0 | 0 | 2 |
| licensing.js | 3 | 1 | 0 | 1 |
| live.js | 31 | 11 | 0 | 13 |
| market-filters.js | 3 | 0 | 3 | 0 |
| match-effects.js | 0 | 3 | 1 | 1 |
| month.js | 4 | 0 | 0 | 0 |
| motion.js | 0 | 0 | 0 | 2 |
| national-squad.js | 2 | 2 | 1 | 1 |
| navigation.js | 0 | 0 | 0 | 0 |
| news.js | 16 | 6 | 2 | 6 |
| opposition.js | 7 | 5 | 2 | 7 |
| owner.js | 28 | 1 | 0 | 0 |
| pitch.js | 0 | 0 | 0 | 1 |
| player-dialogue.js | 4 | 3 | 2 | 2 |
| player-profile/presentatie.js | 1 | 0 | 1 | 1 |
| player-profile.js | 10 | 1 | 0 | 3 |
| practice/schotproef.js | 6 | 2 | 1 | 10 |
| practice.js | 3 | 3 | 4 | 7 |
| prestige.js | 11 | 10 | 2 | 4 |
| replay-practice.js | 1 | 1 | 0 | 2 |
| review.js | 12 | 3 | 2 | 15 |
| rivalry.js | 1 | 1 | 0 | 0 |
| round.js | 3 | 0 | 0 | 0 |
| saves.js | 7 | 4 | 1 | 3 |
| shared.js | 6 | 3 | 1 | 18 |
| shootout.js | 11 | 1 | 2 | 6 |
| shot-gauge.js | 0 | 0 | 0 | 0 |
| shot-input.js | 2 | 0 | 0 | 9 |
| shot-measurement.js | 4 | 5 | 0 | 9 |
| stadium.js | 0 | 0 | 0 | 0 |
| statistics/bronnen.js | 0 | 0 | 0 | 1 |
| statistics/kansduiding.js | 0 | 1 | 0 | 0 |
| statistics.js | 4 | 24 | 1 | 4 |
| substitutions.js | 25 | 7 | 6 | 24 |
| tactic-library.js | 0 | 1 | 0 | 0 |
| tactics-lab.js | 3 | 14 | 8 | 21 |
| team-picker.js | 9 | 1 | 2 | 2 |
| team-sheet/bewerken.js | 7 | 1 | 0 | 8 |
| team-sheet/slepen.js | 0 | 0 | 0 | 9 |
| team-sheet/veld.js | 6 | 3 | 1 | 0 |
| team-sheet.js | 34 | 28 | 9 | 39 |
| tournament-panels/jaarboek.js | 7 | 6 | 3 | 0 |
| tournament-panels.js | 6 | 4 | 1 | 0 |
| transfer-terms/speeltijd.js | 0 | 7 | 0 | 0 |
| transfer-terms.js | 11 | 9 | 22 | 23 |
| trial.js | 4 | 2 | 1 | 6 |
