#!/usr/bin/env python3
"""Lees de afgesloten jaren van één of meer passieve werelden.

python3 tools/seizoenen.py dist/sim-*-20 --uit dist/seizoenen --streng

Leest alleen de meetbestanden van simulate.mjs. De optionele oude V8-route
is voor lokale, vertrouwde eigen metingen van vóór de passieve jaarstappen.
Geen spelimport, wedstrijd, kalenderstap of hervatting.
"""
import argparse
import csv
import gzip
import json
import math
import re
import statistics
import subprocess
from collections import Counter, defaultdict
from pathlib import Path


def load(path):
    opener = gzip.open if path.suffix == '.gz' else open
    with opener(path, 'rt', encoding='utf-8') as stream:
        return json.load(stream)


def number(n):
    return isinstance(n, (int, float)) and math.isfinite(n)


def euro(n):
    return round(n * 1000) if number(n) else None


def pct(n, base):
    return round(n * 100 / base, 2) if number(n) and number(base) and base > 0 else None


def mean(values):
    xs = [x for x in values if number(x)]
    return round(statistics.mean(xs), 2) if xs else None


def fmt(x, decimals=0):
    if not number(x):
        return '—' if x is None else str(x).replace('|', ' / ').replace('\n', ' ')
    return f'{x:,.{decimals}f}'.translate(str.maketrans(',.', '.,'))


def cell(value):
    if value is None:
        return ''
    if isinstance(value, float):
        return str(value).replace('.', ',')
    if isinstance(value, str) and value.lstrip().startswith(('=', '+', '-', '@')):
        return "'" + value
    return value


def write_csv(path, rows, empty):
    with path.open('w', encoding='utf-8-sig', newline='') as stream:
        columns = list(rows[0]) if rows else empty
        writer = csv.writer(stream, delimiter=';')
        writer.writerow(columns)
        for row in rows:
            writer.writerow([cell(row.get(k)) for k in columns])


def table(heads, records):
    result = ['| ' + ' | '.join(heads) + ' |', '|' + '---|' * len(heads)]
    for record in records:
        result.append('| ' + ' | '.join(fmt(v) for v in record) + ' |')
    return '\n'.join(result) + '\n'


def level(n):
    if not number(n):
        return '—'
    return 'W' if n == 5 else 'D'+str(n)


def league(team):
    n = team.get('division')
    return n + 1 if number(n) else None


def distinct(rows, key):
    return len({r[key] for r in rows})


class Report:
    def __init__(self):
        self.seasons = []
        self.clubs = []
        self.titles = []
        self.licences = []
        self.storage = []
        self.issues = []
        self.runs = []

    def note(self, category, text, club=''):
        self.issues.append(dict(seed=self.seed, seizoen=self.year, club=club,
                                aard=category, toelichting=text))


    def scan(self, folder, args):
        self.seed, self.year = folder.name, None
        index = {}
        for file in folder.glob('season-*.json'):
            match = re.fullmatch(r'season-(\d+)\.json', file.name)
            if match:
                index[int(match[1])] = file
        steps = defaultdict(list)
        for file in folder.glob('step-*-*.json'):
            match = re.fullmatch(r'step-(\d+)-(\d+)\.json', file.name)
            if match:
                year, start = map(int, match.groups())
                steps[year].append((start, file))
        self.build = None
        run = dict(map=str(folder), seed=self.seed, worker='', jaren=0, laatste_stap='—')
        self.runs.append(run)
        for self.year in sorted(index.keys() | steps.keys()):
            if self.year > args.jaren:
                continue
            try:
                segments = []
                for start, file in sorted(steps[self.year]):
                    item = load(file)
                    if item.get('year') != self.year or item['day'] < start:
                        raise ValueError(f'Onjuiste stap {file.name}')
                    if self.build is None and not segments:
                        self.seed = item['seed']
                    if self.seed != item['seed']:
                        raise ValueError(f'Afwijkende seed in {file.name}')
                    run.update(seed=self.seed, laatste_stap=f'S{self.year} dag {item["day"]}')
                    if start != (segments[-1]['day'] if segments else 0):
                        self.note('Onvolledig', f'Ontbrekende of overlappende stap vóór dag {start}')
                    segments.append(item)
                if self.year not in index:
                    self.note('Onvolledig', 'Wel stapgegevens, geen afgesloten jaar')
                    continue
                season = load(index[self.year])
                if self.build is None:
                    self.build = season['build']
                    self.seed = season['seed']
                    run.update(seed=self.seed, worker=self.build)
                self.check_id(season, index[self.year])
                if segments and any(seg['seed'] != self.seed for seg in segments):
                    raise ValueError('Stappen en jaarrapport hebben verschillende seeds')
                if not segments and args.oude_standen:
                    closing = legacy(folder, self.seed, self.year, self.build)
                    run['laatste_stap'] = f'S{self.year} afgesloten (oud)'
                elif not segments or not segments[-1].get('finished'):
                    self.note('Onvolledig', 'Geen bevestigde jaarovergang in de stappen')
                    continue
                else:
                    closing = segments[-1]
                    if any(seg.get('finished') for seg in segments[:-1]):
                        raise ValueError('Meerdere sluitingen van hetzelfde jaar')
                self.analyse(folder, season, closing, segments)
                run['jaren'] += 1
            except (OSError, EOFError, ValueError, KeyError, TypeError, IndexError, subprocess.SubprocessError) as err:
                self.note('Fout', f'{folder.name} · {err}')
        self.year = None
        if run['jaren'] != args.jaren:
            self.note('Onvolledig', f"{run['jaren']} van {args.jaren} afgesloten seizoenen bruikbaar in {folder.name}")

    def check_id(self, data, path):
        if (data.get('seed'), data.get('year'), data.get('build')) != (self.seed, self.year, self.build):
            raise ValueError(f'Andere seed, seizoen of worker in {path.name}')

    def checkpoint(self, folder, stage):
        path = folder / f'season-{self.year}-{stage}.json.gz'
        data = load(path)
        self.check_id(data, path)
        return data


    def analyse(self, folder, season, closing, segments):
        prefix = dict(seed=self.seed, seizoen=self.year)
        if not season['finished'] or closing['nextYear'] != self.year+1:
            raise ValueError('Jaarwissel niet bevestigd')
        matches, technical = season['matches'], season['technical']
        if matches.get('perHalf') != 20:
            self.note('Fout', 'De instelling perHalf wijkt af van 20')
        if matches['missing'] or not technical['valid'] or technical['nonfinite'] or technical['problems']:
            self.note('Fout', 'Wedstrijd ontbreekt, wereld ongeldig of technische controles met afwijkingen')
        if matches['forfeits']:
            self.note('Onderzoek', f"{matches['forfeits']} reglementaire uitslagen, toets de beschikbaarheid afzonderlijk")
        if segments:
            if len(closing['estates']) != closing['closures']:
                self.note('Fout', 'Aantal boedels wijkt af van jaartelling')
            if not (closing['valid'] and closing['afterValid']) or closing['issues'] or closing['games'] != matches['games']:
                self.note('Fout', 'Controle wereld vóór en na jaargrens of aantal duels sluit niet aan')
            if not number(closing.get('unexplained42')) or euro(closing['unexplained42']):
                self.note('Fout', 'Transfers na buitenlandse geldstroom niet in balans')
        players = self.checkpoint(folder, 'players')
        cash = self.checkpoint(folder, 'cash')
        opening = self.checkpoint(folder, 'opening')['clubs']
        summer = self.checkpoint(folder, 'after-window')['clubs']
        teams = players['teams']
        standings = closing['standings']
        if cash['issues']:
            self.note('Fout', f"Kasovergang of onverklaarde boeking bij {len(cash['issues'])} clubs")
        for group in ('rows', 'external42'):
            for player in players[group]:
                if not number(player.get('age')) or not number(player.get('rating')):
                    raise ValueError(f"Ongeldige leeftijd of rating voor {player.get('id')}")
        everyone = players['rows'] + players['external42']
        if distinct(everyone, 'id') != len(everyone):
            self.note('Fout', 'Dubbel spelersnummer op de laatste speeldag')
        active = [p for p in players['rows'] if p['status']=='active']
        free = [p for p in players['rows'] if p['status']=='free']
        if len(active) != season['players']['status']['active'] or len(active) != sum(t['players'] for t in teams.values()):
            self.note('Fout', 'De telling van selecties en de spelerslijst wijken af')
        if not active:
            raise ValueError('Geen spelers op de loonlijst')
        players_by_club = defaultdict(list)
        for p in active:
            players_by_club[p['team']].append(p)
        market = self.transfer_rows(players, teams, season, closing)
        estates = {e['id']:e for e in closing['estates']}
        withdrawn = {e['club']:e for e in closing['withdrawals']}
        if len(estates) != len(closing['estates']) or len(withdrawn) != len(closing['withdrawals']):
            self.note('Fout', 'Meer dan één gelijksoortig besluit per clubjaar')
        for team in sorted(estates.keys() | withdrawn.keys()):
            estate, exit_record = estates.get(team, {}), withdrawn.get(team, {})
            t = teams.get(team, opening.get(team, {}))
            self.licences.append(dict(**prefix, id=team, club=t.get('name'), land=t.get('country'),
                failliet_dag=estate.get('day'), definitief_gesloten=estate.get('closed'),
                onbetaald_eur=euro(estate.get('unpaid')), schuld_eur=euro(estate.get('debt')),
                teruggetrokken_dag=exit_record.get('day'), niveau_bij_uitval=league(exit_record)))
        local = self.club_rows(prefix, teams, standings, cash, withdrawn, estates,
                               players_by_club, market, opening, summer)
        title_rows = self.champion_rows(prefix, local, teams, closing)
        books = [r for r in local if r['uitbetaald_eur'] is not None]
        payroll = sum(r['uitbetaald_eur'] for r in books)
        income = sum(r['inkomsten_eur'] for r in books)
        if segments and (closing['clubBooks'] != len(books) or euro(closing['paidWages']) != payroll):
            self.note('Fout', 'Aantal jaarboeken of totaal loon wijkt af van jaararchief')
        mid = next((s for s in segments if s['day']==112 and not s['finished']), {})
        if segments and not all(number(s.get('backupBytes')) and s['backupBytes'] > 0 for s in (mid, closing)):
            self.note('Onvolledig', 'Exportmeting dag 112 of na jaarwisseling ontbreekt')
        if not segments:
            self.note('Historisch', 'Oude meetreeks zonder stapgegevens en zonder gemeten exportgrootte')
        for seg in segments:
            if not all(number(seg.get(k)) and seg[k]>0 for k in ('rawBytes', 'bytes')):
                self.note('Onvolledig', 'Omvang van de wereld ontbreekt op dag '+str(seg['day']))
            self.storage.append(dict(**prefix, dag=seg['day'], stand='volgende opening' if seg['finished'] else 'tijdens seizoen',
                duels=seg['games'], json_bytes=seg['rawBytes'], hervatten_bytes=seg['bytes'],
                backup_bytes=seg.get('backupBytes'), backup_type=seg.get('backupType')))
        self.seasons.append(dict(**prefix, clubs=len(teams), duels=matches['games'], reglementair=matches['forfeits'],
            boeken=len(books), loon_eur=payroll, inkomsten_eur=income, loon_pct=pct(payroll,income),
            loon_boven_inkomsten=sum((r['loon_pct'] or 0)>100 for r in books),
            open_loon_eur=sum(r['open_loon_eur'] or 0 for r in books), failliet=len(estates),
            uitval=len(withdrawn), omhoog=None, omlaag=None, sport_omhoog=None, sport_omlaag=None,
            actief=len(active), leeftijd=mean(p['age'] for p in active),
            tm21=sum(p['age']<=21 for p in active), vanaf30=sum(p['age']>=30 for p in active),
            sterkte=mean(p['rating'] for p in active), sterkste=max(p['rating'] for p in active),
            vanaf90=sum(p['rating']>=90 for p in active),
            vrij=len(free), vrij_vanaf90=sum(p['rating']>=90 for p in free),
            vijf_na_zomer=mean(r['vijf_na_zomer'] for r in local), vijf_slot=mean(r['vijf_slot'] for r in local),
            onvolledig=sum(r['vijf_slot'] is None for r in local), opleiding=len(players['graduates']),
            **market['result'], export_d112_bytes=mid.get('backupBytes'), export_opening_bytes=closing.get('backupBytes'),
            json_opening_bytes=closing.get('rawBytes'), hervatten_opening_bytes=closing.get('bytes')))
        self.clubs.extend(local)
        self.titles.extend(title_rows)

    def transfer_rows(self, players, teams, season, closing):
        last_match = players['market']
        if len(last_match) != season['transfers']['all'] or any(row[0] != self.year for row in last_match):
            self.note('Fout', 'Transferregister en telling op de slotdag sluiten niet aan')
        # move20 puts new entries first. Compare complete rows, including
        # repeated moves of a player, without adding the two snapshots.
        markets = closing.get('annualTransfers', last_match)
        extra = None
        if 'annualTransfers' in closing:
            extra = len(markets) - len(last_match)
            if extra < 0 or markets[extra:] != last_match or any(row[0] != self.year for row in markets):
                raise ValueError('Transferregister na de jaarafsluiting wijkt af van de slotdag of bevat een ander seizoen')
        purchases, departures, registered = Counter(), Counter(), Counter()
        rentals, released, crossed, major, outlay = 0, 0, 0, None, 0
        for _, _, _, name, seller, buyer, fee, kind, *_ in markets:
            registered[buyer] += 1
            if seller != 'free':
                departures[seller] += 1
            if seller in teams and buyer in teams and teams[seller]['country'] != teams[buyer]['country']:
                crossed += 1
            if kind in ('Huur', 'Verhuur'):
                rentals += 1
            elif seller == 'free':
                released += 1
            else:
                purchases[buyer] += 1
                outlay += euro(fee)
                if not major or fee > major[0]:
                    major = fee, name, teams.get(seller, {}).get('name', seller), teams.get(buyer, {}).get('name', buyer)
        result = dict(transfers=len(markets), transfers_slotdag=len(last_match), transfers_bij_afsluiting=extra,
                      huur=rentals, vrij_gehaald=released, vast=len(markets)-rentals-released,
                      landsgrens_binnen_acht=crossed, som_eur=outlay, duurste_eur=euro(major[0]) if major else None,
                      speler=major[1] if major else '', van=major[2] if major else '', naar=major[3] if major else '')
        return dict(registered=registered, purchases=purchases, departures=departures, result=result)

    def club_rows(self, prefix, teams, standings, cash, withdrawn, estates,
                  players_by_club, market, opening, summer):
        local = []
        for team in sorted(teams.keys() | standings.keys() | cash['clubs'].keys()):
            t = teams.get(team, {})
            position = standings.get(team, {})
            book = cash['clubs'].get(team, {})
            ledger = book.get('ledger') or {}
            membership = position.get('withdrawn11') is not None
            if (team in withdrawn) != membership:
                self.note('Fout', 'Terugtrekking komt niet overeen met het archief', team)
            if not position or position.get('uncontested22') or membership:
                rank = None
            else:
                rank = position.get('place')
                if not number(rank) or rank < 1:
                    self.note('Fout', 'Ontbrekende eindplaats', team)
            actual = league(position)
            projected = position.get('next')
            staged = projected+1 if number(projected) else None
            sport = position.get('sport42')
            sporting = sport+1 if number(sport) else None
            if team not in estates and actual and actual != league(t):
                self.note('Onderzoek', 'Niveau op slotdag wijkt af van competitiearchief', team)
            money = position.get('money')
            if not ledger:
                self.note('Onvolledig', 'Geen jaarboek bij deze club', team)
            payroll = euro(ledger.get('payroll'))
            if money and payroll != euro(money[1]):
                self.note('Fout', 'Uitbetaald spelersloon in archief en kasboek wijkt af', team)
            if book.get('difference') or ledger.get('other'):
                self.note('Fout', 'Kasovergang of onverklaarde boeking', team)
            # Same cash components as closeBooks, excluding wage aid,
            # transition grants, financing, transfers and owner injections.
            # Europe and cup money are already included in prizes.
            gates = euro(sum(ledger.get(k, 0) for k in ('gate','catering37','merch9','goods9','event9'))) if ledger else None
            base = euro(ledger['income'] - ledger.get('wageAid42', 0) + ledger.get('sponsor20', 0)) if ledger else None
            awards = euro(ledger.get('merit', 0) + ledger.get('prizes', 0)) if ledger else None
            income = base + gates + awards if ledger else None
            if ledger and income <= 0:
                self.note('Onderzoek', 'Niet-positieve ontvangsten, geen afzonderlijk loonpercentage', team)
            roster = players_by_club[team]
            if len(roster) != t.get('players', 0):
                self.note('Fout', 'Afwijkende telling van profspelers', team)
            if team in teams and t.get('quality') is None and team not in estates:
                self.note('Onderzoek', 'Op slotdag minder dan vijf spelers, geen vaststelling over eerdere inzetbaarheid', team)
            info = t or opening.get(team, book)
            playoff = position.get('playoff42') or {}
            local.append(dict(**prefix, id=team, club=info.get('name',team), land=info.get('country'),
                niveau=actual, plaats=rank, sportief=sporting, na_jaarwisseling=staged,
                ingeschreven=position.get('admitted42'), vervolg=None, ontwikkeling='',
                play_off_winst=playoff.get('won'), licentie=position.get('licence'),
                plaats_vrij_door=position.get('vacancy'), teruggetrokken=team in withdrawn, failliet=team in estates,
                spelers=len(roster), leeftijd=mean(p['age'] for p in roster), ploeg=t.get('mean'),
                vijf_opening=opening.get(team,{}).get('quality'), vijf_na_zomer=summer.get(team,{}).get('quality'),
                vijf_slot=t.get('quality'), bank=t.get('bench'), sterkte_90=sum(p['rating']>=90 for p in roster),
                nieuw=market["registered"][team], aankopen=market["purchases"][team], weg=market["departures"][team],
                aankoopsom_boek_eur=euro(ledger.get('signings',0)) if ledger else None,
                verkoop_boek_eur=euro(ledger.get('sales',0)) if ledger else None,
                uitbetaald_eur=payroll, loonlast_eur=euro(ledger.get('playerCost11')),
                basis_eur=base, duels_netto_eur=gates, premies_eur=awards, inkomsten_eur=income,
                loon_pct=pct(payroll,income), saldo_eur=euro(ledger.get('closing')),
                schuld_eur=euro(book.get('debt')), open_loon_eur=euro(book.get('arrears'))))
        return local

    def champion_rows(self, prefix, local, teams, closing):
        by_id = {r['id']:r for r in local}
        if len(closing['champions']) != 8:
            self.note('Fout', 'Het kampioensregister bevat niet alle acht landen')
        title_rows = []
        for country in sorted({t['country'] for t in teams.values()}):
            winner = closing['champions'].get(country)
            first = [r for r in local if r['land']==country and r['niveau']==1 and r['plaats']==1]
            if len(first)!=1 or first[0]['id'] != winner:
                self.note('Fout', 'Kampioen en unieke nummer één sluiten niet aan in '+country, winner)
                continue
            title_rows.append(dict(**prefix,land=country,id=winner,kampioen=by_id[winner]['club'],
                vijf_na_zomer=by_id[winner]['vijf_na_zomer'], vijf_slot=by_id[winner]['vijf_slot'],
                loon_pct=by_id[winner]['loon_pct']))
        return title_rows


    def finish(self, args):
        self.seed, self.year = 'Alle', None
        if distinct(self.runs, 'seed') < 3:
            self.note('Onvolledig', 'Minder dan drie onafhankelijke startwerelden')
        if distinct(self.runs, 'seed') != len(self.runs):
            raise ValueError('Elke startwereld mag maar één keer in het verslag voorkomen')
        if distinct(self.runs, 'worker') > 1:
            self.note('Fout', 'Verschillende builds in dit overzicht, vergelijk deze uitkomsten niet als één versie')
        clubs = {(r['seed'],r['seizoen'],r['id']):r for r in self.clubs}
        annual = defaultdict(list)
        for t in self.clubs:
            year = t['seizoen']
            later = clubs.get((t['seed'],year+1,t['id']))
            annual[t['seed'],year].append(t)
            if not later:
                continue
            t['vervolg'] = later['niveau']
            if t['teruggetrokken'] or t['failliet']:
                t['ontwikkeling'] = 'na uitval'
                continue
            if t['niveau'] and t['vervolg']:
                diff = t['niveau'] - t['vervolg']
                t['ontwikkeling'] = 'stijging' if diff>0 else 'daling' if diff<0 else 'gelijk'
        for r in self.seasons:
            group = annual[r['seed'],r['seizoen']]
            if any(t['vervolg'] for t in group):
                r['omhoog'] = sum(t['ontwikkeling']=='stijging' for t in group)
                r['omlaag'] = sum(t['ontwikkeling']=='daling' for t in group)
            rights = [t for t in group if t['sportief'] and t['niveau'] and t['plaats']]
            if rights:
                r['sport_omhoog'] = sum(t['sportief'] < t['niveau'] for t in rights)
                r['sport_omlaag'] = sum(t['sportief'] > t['niveau'] for t in rights)
        out = args.uit
        out.mkdir(exist_ok=True, parents=True)
        for name,rows,empty in (
                ('seizoenen',self.seasons,['seed','seizoen']),
                ('kampioenen',self.titles,['seed','seizoen','land','kampioen']),
                ('clubjaren',self.clubs,['seed','seizoen','id','club']),
                ('faillissementen',self.licences,['seed','seizoen','id','club','land','failliet_dag','definitief_gesloten','onbetaald_eur','schuld_eur','teruggetrokken_dag','niveau_bij_uitval']),
                ('opslag',self.storage,['seed','seizoen','dag','stand','duels','json_bytes','hervatten_bytes','backup_bytes','backup_type']),
                ('signalen',self.issues,['seed','seizoen','club','aard','toelichting'])):
            write_csv(out / f'{name}.csv', rows, empty)
        (out/'seizoenen.md').write_text(self.markdown(args), encoding='utf-8')


    def markdown(self, args):
        lines = ['# Voetbalwereld over meerdere seizoenen']
        done = sum(r['jaren']==args.jaren for r in self.runs)
        lines.append(f'Werelden met alle gevraagde jaren tot en met S{args.jaren} · {done} van {len(self.runs)}. '
                     f'De gegevens omvatten samen {len(self.seasons)} afgesloten seizoenen, '
                     f'{fmt(len(self.clubs))} clubjaren en {fmt(sum(s["duels"] for s in self.seasons))} uitslagen inclusief interlands.')
        lines.append(table(['Seed','Jaren','Laatst aangetroffen','Worker (eerste 16 tekens)'],
                           ([str(r['seed']),r['jaren'],r['laatste_stap'],'\x60'+r['worker'][:16]+'\x60'] for r in self.runs)))
        flags = Counter(x['aard'] for x in self.issues)
        lines.append(f"**Controles** · fouten {flags['Fout']} · onvolledig {flags['Onvolledig']} · "
                     f"nader onderzoeken {flags['Onderzoek']}. Zie [signalen.csv](signalen.csv).")
        if flags['Historisch']:
            lines.append('Historische controle met lokale jaararchieven. Voor deze jaren ontbreken de exportmetingen en de tussenstappen.')
        if flags['Fout'] or flags['Onvolledig']:
            lines.append('**Voorlopig overzicht.** Interpreteer alleen de afzonderlijk verifieerbare gegevens. De volledige proef is hier niet aangetoond.')
        for run in self.runs:
            seed = run['seed']
            group = [r for r in self.seasons if r['seed']==seed]
            if not group:
                continue
            clubs = [t for t in self.clubs if t['seed']==seed]
            titles = [t for t in self.titles if t['seed']==seed]
            events = [e for e in self.licences if e['seed']==seed]
            lines.extend(self.world(seed, group, clubs, titles, events))
        lines.extend([
            '## Hoe de cijfers tot stand komen',
            '**Stand en mobiliteit.** Het jaararchief levert de kampioen. Alleen een overeenkomst met de unieke nummer één van divisie 1 telt. '
            'Een terugtrekking of een wachtkamer zonder tegenstander levert geen competitierang op. W staat voor de wachtkamer. '
            'Het sportieve recht volgt uit de stand en eventuele play-offs vóór de licentietoets. '
            'De werkelijk waargenomen stijging of daling vergelijkt de ingedeelde niveaus in twee opeenvolgende afgesloten jaren. '
            'Een faillissement of terugtrekking uit het eerste jaar telt daarbij apart. De laatste overgang blijft dus open.',
            '**Geld.** De verhouding is de som van het uitbetaalde spelersloon gedeeld door de gezamenlijke voetbalontvangsten. '
            'De jaarboeken leveren de nettorechten en verhuur plus sponsor, eindstand, prijzen, recettes, horeca en winkel na inkoop en wedstrijdorganisatie. '
            'Loonsteun, overgangsgeld, spelersverkoop, eigenaarsbijdragen en leningen tellen hier niet als voetbalontvangsten. '
            'Een club zonder positieve ontvangsten heeft geen eigen percentage. Open loon bij de nieuwe jaarstart omvat ook het loon van trainers. '
            'Een hoog percentage of een tekort bewijst geen faillissement. Alleen een nieuwe boedel telt als besluit. Terugtrekking kan hiermee samenvallen.',
            '**Spelers.** Leeftijd en sterkte betreffen de contractspelers bij de clubs van de acht competities op de laatste speeldag, inclusief huurders op hun speeladres. '
            'Vrije spelers staan apart. Een onvolledige selectie krijgt geen geschat gemiddelde voor de vijf sterksten. '
            'Het transferregister telt iedere registratie één keer, inclusief buitenlandse werkgevers. '
            'De extra registraties bij de jaarafsluiting, waaronder uitgeoefende koopopties, zitten al in het totaal. '
            'Overstappen op de eerste dag van het nieuwe seizoen tellen pas daar mee. '
            'Het bedrag betreft de vastgelegde transfersommen voor definitieve overstappen vanuit een club. Huur en transfervrij tellen apart. '
            'Deze bedragen kunnen door betalingen in termijnen, doorverkoop of verrekening afwijken van de kasboeken.',
            '**Opslag.** MB betekent een miljoen bytes. Dag 112 valt in het aangegeven jaar. De eindmeting is gemaakt na de overgang naar de volgende opening. '
            'JSON is de ongecomprimeerde wereld. V8 bevat ook hervattingsgegevens van de meting. '
            'De back-up is het echte exportbestand aangemaakt met de opslagfunctie van het spel. Geen van deze drie meet de fysieke schijfruimte van IndexedDB.',
            'De uitkomsten laten zien wat in deze werelden gebeurde. Ze bewijzen geen vaste kansen, spelsturing of oorzaak van een bijzondere uitkomst. '
            'Een streep betekent dat het gegeven ontbreekt of de vergelijking nog niet kan worden gemaakt.',
            '[Jaren](seizoenen.csv) · [Kampioenen](kampioenen.csv) · [Clubjaren](clubjaren.csv) · '
            '[Besluiten](faillissementen.csv) · [Opslag](opslag.csv) · [Controles](signalen.csv)'
        ])
        return '\n\n'.join(lines)+'\n'

    def world(self, seed, years, clubs, titles, events):
        def millions(value):
            return fmt(value/1_000_000, 2) if number(value) else '—'

        def change(key, places=0, suffix=''):
            return fmt(years[0][key], places)+suffix+' naar '+fmt(years[-1][key], places)+suffix

        lines = [f'## Seed {seed} · S{years[0]["seizoen"]} t/m S{years[-1]["seizoen"]}']
        if len(years)>1:
            lines.append('Van de eerste tot de laatste slotdag veranderde de groep van 90 of sterker van '
                         f'{change("vanaf90")} spelers. De gemiddelde leeftijd ging van {change("leeftijd",2)} jaar '
                         f'en het loon als percentage van de ontvangsten van {change("loon_pct",2,"%")}.')
        lines.append('### Landskampioenen')
        lookup = {(t['land'],t['seizoen']):t['kampioen'] for t in titles}
        league_rows = []
        for country in sorted({t['land'] for t in titles}):
            sequence = [lookup.get((country,r['seizoen'])) for r in years]
            wins = Counter(c for c in sequence if c)
            count = max(wins.values())
            leaders = ', '.join(c for c in wins if wins[c]==count)
            league_rows.append([country,len(wins),f'{leaders} ({count})',' · '.join(c or '—' for c in sequence)])
        lines.append(table(['Land','Verschillende','Vaakst (titels)','Per gemeten seizoen, oudste eerst'],league_rows))
        lines.append('### Posities en licenties')
        lines.append(table(['S','Sportief op','Sportief neer','Hoger gespeeld','Lager gespeeld','Failliet','Teruggetrokken','Reglementair'],
                           ([r[k] for k in ('seizoen','sport_omhoog','sport_omlaag','omhoog','omlaag','failliet','uitval','reglementair')] for r in years)))
        career = defaultdict(list)
        for t in clubs:
            career[t['id']].append(t)
        complete = [rows for rows in career.values() if len(rows)==len(years) and all(t['niveau'] for t in rows)]
        if len(years)>1 and complete:
            for direction, title in ((1,'Grootste nettostijging'),(-1,'Grootste nettodaling')):
                delta = lambda rows: direction*(rows[0]['niveau'] - rows[-1]['niveau'])
                row = max(complete,key=delta)
                if delta(row)>0:
                    n = sum(delta(other)==delta(row) for other in complete)
                    path = ' → '.join(level(t['niveau']) for t in row)
                    lines.append(f'**{title}** · {row[0]["club"]} ({row[0]["land"]}) · {path}. '
                                 f'Aantal clubs met dezelfde niveauverandering inclusief eventuele doorstarts · {n}.')
        different = [t for t in clubs if t['sportief'] and t['vervolg'] and t['sportief']!=t['vervolg']]
        if different:
            t = different[0]
            lines.append(f'{len(different)} keer wijkt het latere niveau af van het sportieve recht. '
                         f'{t["club"]} had na S{t["seizoen"]} recht op {level(t["sportief"])}. '
                         f'Bij de jaarwisseling stond de club op {level(t["na_jaarwisseling"])} en in S{t["seizoen"]+1} op {level(t["vervolg"])}.')
        if events:
            lines.append(table(['S','Club','Besluit op dag','Uitval op dag','Onbetaald (€)','Schuld (€)','Definitief gesloten'],
                ([e['seizoen'],e['club'],e['failliet_dag'],e['teruggetrokken_dag'],e['onbetaald_eur'],e['schuld_eur'],
                  'ja' if e['definitief_gesloten'] else 'nee' if e['definitief_gesloten'] is False else '—'] for e in events)))
        lines.append('### Spelersloon en voetbalontvangsten')
        lines.append(table(['S','Boeken','Loon (mln €)','Ontvangsten (mln €)','Loon (%)','Clubs boven 100%','Open loon (€)'],
            ([r['seizoen'],r['boeken'],millions(r['loon_eur']),millions(r['inkomsten_eur']),fmt(r['loon_pct'],2),
              r['loon_boven_inkomsten'],r['open_loon_eur']] for r in years)))
        ratios = [r for r in clubs if r['loon_pct'] is not None]
        if ratios:
            t = max(ratios,key=lambda r:r['loon_pct'])
            lines.append(f'Het hoogste afzonderlijke percentage was {fmt(t["loon_pct"],2)}% bij {t["club"]} in S{t["seizoen"]}. '
                         f'De club betaalde € {fmt(t["uitbetaald_eur"])} aan spelers bij € {fmt(t["inkomsten_eur"])} aan ontvangsten. '
                         'Bij geringe ontvangsten kan dit percentage sterk uitslaan.')
        lines.append('### Leeftijd en sterkte op de slotdag')
        lines.append(table(['S','Selectiespelers','Leeftijd','≤ 21','≥ 30','Sterkte','Sterkste vijf¹','Top','90+','Vrij (90+)'],
            ([r['seizoen'],r['actief'],fmt(r['leeftijd'],2),r['tm21'],r['vanaf30'],fmt(r['sterkte'],2),fmt(r['vijf_slot'],2),
              r['sterkste'],r['vanaf90'],f"{r['vrij']} ({r['vrij_vanaf90']})"] for r in years)))
        lines.append('¹ Gemiddeld per complete club. Zie clubjaren.csv voor de vergelijking tussen opening, na de zomermarkt en de slotdag.')
        lines.append('### Overstappen')
        if any(r['transfers_bij_afsluiting'] is None for r in years):
            lines.append('Bij een streep in de kolom “Bij afsluiting” ontbreekt het definitieve register. '
                         'Voor die jaren lopen alle transfercijfers tot en met de slotdag.')
        lines.append(table(['S','Slotdag','Bij afsluiting','Totaal','Definitief uit club','Huur','Transfervrij','Som (mln €)','Hoogste (€)'],
            ([r['seizoen'],r['transfers_slotdag'],r['transfers_bij_afsluiting'],r['transfers'],r['vast'],r['huur'],
              r['vrij_gehaald'],millions(r['som_eur']),r['duurste_eur']] for r in years)))
        r = max(years,key=lambda r:r['duurste_eur'] or 0)
        if r['duurste_eur']:
            lines.append(f'De grootste transfersom bedroeg € {fmt(r["duurste_eur"])} voor {r["speler"]}, van {r["van"]} naar {r["naar"]} in S{r["seizoen"]}.')
        lines.append('### Omvang per jaar in MB')
        lines.append(table(['S','Back-up dag 112','Back-up volgende opening','JSON volgende opening','V8 volgende opening'],
             ([r['seizoen']]+[millions(r[k]) for k in ('export_d112_bytes','export_opening_bytes','json_opening_bytes','hervatten_opening_bytes')] for r in years)))
        return lines


def legacy(folder, seed, year, build):
    """Alleen eigen bestaande lokale v8-bestanden van eerdere proefversies."""
    path = folder / f'after-{year}.v8'
    if not path.exists():
        path = path.with_suffix('.v8.gz')
    if not path.exists():
        raise FileNotFoundError(f'Geen historische sluitstand voor S{year}')
    js = """
const fs=require('node:fs'),path=process.argv[1];
const source=fs.readFileSync(path);
const {build,seed,w}=require('node:v8').deserialize(path.endsWith('.gz')?require('node:zlib').gunzipSync(source):source);
const h=w.history[0],year=h.year;
const standings=Object.fromEntries(Object.entries(h.clubs).map(([id,t])=>{
 const {place,division,next,withdrawn11,uncontested22,money,sport42,admitted42,playoff42,vacancy}=t;
 return [id,{place,division,next,withdrawn11,uncontested22,money,sport42,admitted42,playoff42,vacancy,licence:t.licence?.action}];
}));
const estates=(w.estates22||[]).filter(e=>e.year===year).map(({id,day,closed,unpaid,debt})=>({id,day,closed,unpaid,debt}));
const withdrawals=Object.values(w.withdrawals22||{}).filter(x=>x.year===year).map(({club,day,division})=>({club,day,division}));
const annualTransfers=w.globe20?.transfers?.filter(row=>row[0]===year);
console.log(JSON.stringify({seed,year,build,nextYear:w.year,bytes:path.endsWith('.gz')?undefined:source.length,
 champions:h.champions,standings,estates,withdrawals,annualTransfers}));
"""
    proc = subprocess.run(['node', '-e', js, str(path.resolve())], text=True,
                          capture_output=True, timeout=90, check=True)
    data = json.loads(proc.stdout)
    if (data['seed'], data['year'], data['build']) != (seed, year, build):
        raise ValueError(f'Afwijkende historische stand {path.name}')
    return data


def main():
    parser = argparse.ArgumentParser(description='Controleer en beschrijf de afgesloten jaren uit simulate.mjs --passive --audit --half 20.')
    parser.add_argument('mappen', type=Path, nargs='+', help='Eén sim-map per startwereld')
    parser.add_argument('-o','--uit', required=True, type=Path, help='Aparte map voor Markdown en Nederlandse CSV’s')
    parser.add_argument('--jaren', type=int, default=10, help='Rapporteer S1 t/m dit seizoen (standaard 10)')
    parser.add_argument('--streng', action='store_true', help='Foutstatus vanaf één onvolledige wereld, afwijkende controle of minder dan drie seeds')
    parser.add_argument('--oude-standen', action='store_true', help='Alleen voor eigen vertrouwde oude metingen zonder step-bestanden, lees dan after-Y.v8 met Node')
    args = parser.parse_args()
    if args.jaren < 1:
        parser.error('Kies minstens één seizoen')
    report = Report()
    for folder in args.mappen:
        if not folder.is_dir():
            parser.error(f'Geen map gevonden op {folder}')
        if folder.resolve() in (args.uit.resolve(), *args.uit.resolve().parents):
            parser.error('Schrijf het verslag buiten de simulatiemap')
        report.scan(folder, args)
    report.finish(args)
    print(f'{args.uit / "seizoenen.md"} · {len(report.seasons)} seizoenen · {len(report.issues)} meldingen')
    if args.streng and any(x['aard'] in {'Onvolledig', 'Fout', 'Historisch'} for x in report.issues):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
