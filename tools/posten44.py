"""Reconcile the read-only posting observer, in whole euros.

Run after dossier43.mjs. A journal alone is enough for isolated tests, but
only a season with both openings and the closed club books counts as measured.
"""
import csv
import gzip
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

KEYS = ('term20', 'principal20', 'finance20')


def euro(n):
    return math.floor(1000 * (n or 0) + .5)


def read(path, fallback=None):
    if not path.is_file():
        return fallback
    with gzip.open(path, 'rt', encoding='utf8') as f:
        return json.load(f)


def save(path, rows, header=()):
    keys = list(dict.fromkeys([*header, *(k for r in rows for k in r)]))
    with path.open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=keys, delimiter=';')
        writer.writeheader()
        writer.writerows(rows)


def fmt(n):
    return f'{n:,}'.replace(',', '.') if isinstance(n, int) else str(n)


class Audit:
    def __init__(self, src, out):
        self.src, self.out = src, out
        self.history = read(out/'dossiers.json.gz', [])
        self.hist = {a['year'] - 1: a['estates'] for a in self.history}
        self.books, self.flows, self.invoices, self.estates, self.annual, self.exceptions = [], [], [], [], [], []
        self.pending = {}
        self.sequence = 0

    def issue(self, reason, club='', day=None, delta=None, uncertain=False):
        self.exceptions.append(dict(S=self.year, dag=day, id=club, soort='grens' if uncertain else 'verschil',
                                    euro=delta, oorzaak=reason))

    def year_data(self, y):
        self.year = y
        self.previous = self.hist.get(y-1, [])
        self.current = self.hist.get(y, [])
        self.failed = {x['id']: (i, x) for i, x in enumerate(self.current, 1) if x['year'] == y}
        self.cash = read(self.src/f'season-{y}-cash.json.gz', {})
        self.opening = read(self.src/f'season-{y}-opening.json.gz', {}).get('clubs', {})
        self.following = read(self.src/f'season-{y+1}-opening.json.gz', {}).get('clubs', {})
        self.closed = bool(self.opening and self.cash and self.following)
        self.names = {c: t['name'] for c, t in self.opening.items()}
        for name, available in [('jaarboek', self.cash), ('opening', self.opening),
                                ('volgende opening', self.following), ('boedeldossier', y in self.hist)]:
            if not available:
                self.issue('Ontbrekend bestand voor '+name, uncertain=True)
        for error in self.cash.get('issues', []):
            self.issue('Afwijking jaaroverdracht '+str(error), error.get('id', ''))
        self.bank = defaultdict(list)
        self.bankflows = defaultdict(list)
        self.start, self.totals = {}, Counter()
        self.rows = []
        self.due = []
        self.term_index = defaultdict(list)
        self.receipts = Counter()
        n = self.last_position = 0
        first = len(self.books)
        with gzip.open(self.src/f'journaal-{y}.jsonl.gz', 'rt', encoding='utf8') as f:
            for n, line in enumerate(f, 1):
                e = json.loads(line)
                if e['year'] != y:
                    raise ValueError(f'Onjuiste jaargrens op regel {n}')
                event = e['event']
                if event == 'accounts':
                    self.accounts(e)
                if event == 'flow':
                    self.record(e, n)
                if event == 'bank':
                    self.bank[e['id']].append(e)
                if event == 'outstanding':
                    self.track(e['bills'], e['day'], e['phase'], n)
                if event == 'invoice':
                    self.collect(e, n)
        if self.cash:
            self.track(self.cash['bills'], 172, 'jaarovergang', n+1)
        if not self.start:
            self.issue('Geen journaal van de openingsdag', uncertain=True)
        for c in sorted(set(self.start) | set(self.cash.get('clubs', {})) | set(self.opening) | set(self.bank)):
            self.book(c)
        self.payments()
        estate_paid = self.estate()
        self.pair()
        self.flows.extend(self.rows)
        term = [r for r in self.rows if r['post'] == 'term20']
        actual = sum(r['bedrag'] for r in term)
        expected = estate_paid - sum(self.receipts.values())
        if actual != expected:
            self.issue('Netto termijnen na boedelontvangsten en uitdelingen', delta=actual-expected,
                       uncertain=y not in self.hist)
        tested = self.books[first:]
        self.annual.append(dict(S=y, afgesloten=int(self.closed), boeken=sum(r['boek'] for r in tested),
            sluitend=sum(r['sluitend'] for r in tested), termijnen=len(term),
            gekoppeld=sum(bool(r['koppeling']) for r in term), term_netto=actual,
            aan_boedel=sum(self.receipts.values()), uit_boedel=estate_paid, term_rest=actual-expected,
            verval=len(self.due), verschuldigd=sum(q['opeisbaar'] for q in self.due),
            volledig=sum(q['status']=='betaald' for q in self.due),
            voorwaarde_vervallen=sum(q['status']=='voorwaarde vervallen' for q in self.due),
            nog_open=len(self.pending), open_bedrag=sum(q['bedrag'] for q in self.pending.values()),
            opgenomen=sum(max(0, r['bedrag']) for r in self.rows if r['post']=='principal20'),
            afgelost=sum(max(0, -r['bedrag']) for r in self.rows if r['post']=='principal20'),
            rente=-sum(r['bedrag'] for r in self.rows if r['post']=='finance20'),
            open_schuld=sum(r['schuld_slot'] or 0 for r in tested), doorstart=sum(r['herstart'] for r in tested),
            rente_toets=sum(r['rente_rest'] is not None for r in tested),
            verschillen=sum(a['S']==y and a['soort']=='verschil' for a in self.exceptions)))

    def accounts(self, e):
        if e['phase'] == 'opening':
            self.start = e['clubs']
            for c, item in self.start.items():
                for k in KEYS:
                    original = euro(item['flows'].get(k))
                    if original != self.totals[c, k]:
                        self.issue('Openingspost vóór de meting '+k, c, e['day'], original-self.totals[c,k], True)
                        self.totals[c, k] = original
                if c in self.opening:
                    for k in ('cash', 'debt'):
                        gap = euro(item[k])-euro(self.opening[c][k])
                        if gap:
                            self.issue('Openingsstand '+k+' wijkt af', c, e['day'], gap)
        elif e['phase'] == 'before-close':
            for c, item in e['clubs'].items():
                for k in KEYS:
                    gap = euro(item['flows'].get(k))-self.totals[c, k]
                    if gap:
                        self.issue('Tussenstand voor afsluiting '+k, c, e['day'], gap)

    def record(self, e, n):
        c, k, v = e['id'], e['key'], euro(e['amount'])
        if k not in KEYS:
            return
        self.totals[c, k] += v
        gap = euro(e['accumulated'])-self.totals[c, k]
        if gap:
            self.issue('Cumulatieve post '+k, c, e['day'], gap)
        phase = e.get('phase') or ''
        label = ''
        if k == 'principal20':
            label = 'doorstart' if phase == 'restart22' else 'opname' if v > 0 else 'aflossing'
        if k == 'finance20':
            label = 'leningrente'
        row = dict(S=self.year, regel=n, dag=e['day'], id=c, club=self.names.get(c), post=k, bedrag=v,
                   fase=phase, kas_bij_aanroep=euro(e['balance']), cumulatief=euro(e['accumulated']),
                   verschil=gap, koppeling=label, factuur='', tegenpartij='', tegenregel='')
        self.rows.append(row)
        if k == 'term20':
            self.term_index[row['dag'], c, v].append(row)
        else:
            self.bankflows[c].append(row)

    def book(self, c):
        y = self.year
        first = self.start.get(c, self.opening.get(c, {}))
        a = self.cash.get('clubs', {}).get(c, {})
        ledger = a.get('ledger') or {}
        new = self.following.get(c, {})
        if self.closed and (not ledger or not first or not new or c not in self.start or c not in self.opening):
            self.issue('Onvolledige clubreeks over jaargrens', c)
        r = dict(S=y, id=c, club=self.names.get(c), boek=int(bool(ledger)), sluitend=0)
        for key in KEYS:
            r[key] = self.totals[c, key]
            r[key+'_boek'] = euro(ledger.get(key)) if ledger else None
            gap = r[key] - r[key+'_boek'] if ledger else None
            r[key+'_rest'] = gap
            if gap:
                self.issue('Journaal minus jaarboek '+key, c, delta=gap)
        r['sluitend'] = int(bool(ledger) and all(not r[k+'_rest'] for k in KEYS))
        estate = self.failed.get(c, (None, {}))[1]
        opening = euro(first.get('debt'))
        rows = [x for x in self.bankflows[c] if x['post']=='principal20']
        bridge = sum(x['bedrag'] for x in rows if x['fase']=='restart22')
        old = euro(estate.get('debt'))
        ordinary = sum(max(0, x['bedrag']) for x in rows if x['fase']!='restart22')
        paid = sum(max(0, -x['bedrag']) for x in rows)
        closing = euro(ledger['balance9'].get('debt')) if ledger and 'balance9' in ledger else None
        r.update(schuld_open=opening, opname=ordinary, afgelost=paid, boedelschuld=old,
                 herstart=bridge, schuld_slot=closing, schuld_volgend=euro(new['debt']) if new else None,
                 schuld_rest=None, rente_rest=None, rood_rest=None)
        if closing is not None:
            r['schuld_rest'] = opening+ordinary-paid-old+bridge-closing
            if r['schuld_rest']:
                self.issue('Beginlening plus netto hoofdsom min schuld naar boedel wijkt af', c,
                           delta=r['schuld_rest'], uncertain=y not in self.hist)
            if new and closing != r['schuld_volgend']:
                self.issue('Overdracht eindsaldo lening naar volgend jaar', c, delta=closing-r['schuld_volgend'])
            if r['principal20'] != ordinary + bridge - paid:
                self.issue('Hoofdsom zonder dagboeking', c, delta=r['principal20']-ordinary-bridge+paid)
        if y in self.hist and bridge != euro(estate.get('loan')):
            self.issue('Herstartkrediet wijkt af van dossier', c, delta=bridge-euro(estate.get('loan')))
        # The annual club book closes after the new legal entity receives
        # its loan. The failed company's principal is in the old estate.
        banks = self.bank[c]
        data = next((x for x in banks if x['phase']=='financeYear10'), banks[-1] if banks else None)
        if data:
            length, day = data['length'], data['day']
            charge = lambda n, rate: math.floor(n*rate/length+.5)
            borrowed = opening*day + sum(x['bedrag']*max(0, day-x['dag']) for x in rows)
            interest = charge(borrowed, .055)
            final = next((x for x in banks if x['phase']=='endSales9'), data)
            red = charge(final['negative'], .04)
            demand = euro(data['charges']['accrued'])
            repay = sum(max(0,-x['bedrag']) for x in rows if x['fase']=='financeYear10')
            r.update(afrekening=day, bankfase=data['phase'], leendagen=borrowed,
                     leendagen_bank=data['borrowed'], rente=interest, rente_bank=demand,
                     rente_rest=interest+r['finance20'], negatief_dagen=final['negative'],
                     rood_rente=red, rood_boek=euro(ledger.get('interest')) if ledger else None,
                     rood_rest=red-euro(ledger.get('interest')) if ledger else None,
                     jaaraflossing=repay, extra=euro(ledger.get('extraRepayment10')))
            if borrowed != data['borrowed']:
                self.issue('Eurodagen lening uit opnames en aflossingen wijken af', c, day)
            if r['rente_rest'] or interest != demand:
                self.issue('Rente over hoofdsom wijkt af', c, day, r['rente_rest'] or interest-demand)
            if r['rood_rest'] or red != euro(final['charges']['overdraftAccrued']):
                self.issue('Rente over roodstand wijkt af', c, day, r['rood_rest'] or red-euro(final['charges']['overdraftAccrued']))
            if data['phase']=='financeYear10' and ledger:
                principal = data['debt']
                due = euro(min(principal, math.floor(.24*principal+.5)+1))
                if repay != due + r['extra']:
                    self.issue('Contractuele en extra aflossing wijken af', c, day, repay-due-r['extra'])
        elif ledger:
            self.issue('Geen afrekening van krediet waargenomen', c, uncertain=True)
        self.books.append(r)

    def identity(self, b):
        owner = b['from']
        if b.get('estate22') and b['estate22'] <= len(self.current):
            owner = self.current[b['estate22']-1]['id']
        return (b['year'], b.get('day',1), b['to'], owner, euro(b['amount']), b.get('name',''),
                int(bool(b.get('conditional'))), b.get('base'))

    def track(self, bills, day, phase, line):
        previous, self.last_position = self.last_position, line
        # The game stores no immutable invoice number. Match its full
        # financial key and keep multiplicity instead of deduplicating.
        seen = Counter()
        for b in bills:
            key = self.identity(b)
            seen[key] += 1
            index = key, seen[key]
            if index not in self.pending:
                self.sequence += 1
                q = dict(factuur=self.sequence, S=self.year, dag=day, fase=phase, jaar_verval=key[0],
                         dag_verval=key[1], betaler=key[2], ontvanger=key[3], bedrag=key[4], naam=key[5],
                         voorwaardelijk=key[6], basis=key[7], gelijk_exemplaar=seen[key], boedel=None,
                         behandeld_S=None, behandeld_dag=None, opeisbaar=None, divisie=None,
                         status='open', laatste_stand=previous, eerste_stand=line, uitstel_plus='', uitstel_min='', betaling_plus='', betaling_min='')
                self.pending[index] = q
                self.invoices.append(q)
            q = self.pending[index]
            if b.get('estate22'):
                q['boedel'] = b['estate22']
        for index, q in list(self.pending.items()):
            if seen[index[0]] >= index[1]:
                continue
            del self.pending[index]
            if q['behandeld_S'] is not None:
                continue
            q.update(behandeld_S=self.year, behandeld_dag=day)
            if q['betaler'] in self.failed:
                number, estate = self.failed[q['betaler']]
                q.update(behandeld_dag=estate['day'], debiteur_boedel=number)
                claims = [x for x in estate['creditors11'] if x['kind']=='transfer' and self.identity(x)==index[0]]
                forfeited = q['voorwaardelijk'] and q['jaar_verval'] > self.year
                q['status'] = 'voorwaarde vervallen bij opheffing' if forfeited else 'naar schuldeiserslijst'
                if not forfeited and len(claims) < index[1]:
                    self.issue('Ontbrekende boedelvordering '+str(q['factuur']), q['betaler'], day, q['bedrag'])
            else:
                q['status'] = 'verdwenen zonder behandeling'
                self.issue('Verdwenen factuur '+str(q['factuur']), q['betaler'], day, q['bedrag'],
                           self.year not in self.hist)

    def collect(self, e, n):
        b = e['bill']
        key = self.identity(b)
        choice = next((r for (k,_), r in self.pending.items() if k==key and r['behandeld_S'] is None), None)
        if choice is None:
            self.issue('Dubbele of onbekende factuur op journaalregel '+str(n), b['to'], e['day'], key[4])
            return
        expected = not b.get('conditional') or (b['year']<=self.year and e.get('division', 99)<b['base'])
        choice.update(behandeld_S=self.year, behandeld_dag=e['day'], opeisbaar=int(e['isDue']),
                      divisie=e.get('division'), status='vervallen' if expected else 'voorwaarde vervallen')
        if expected != e['isDue']:
            self.issue('Sportieve voorwaarde onjuist toegepast', b['to'], e['day'], key[4])
        if (b['year'], b.get('day',1)) != (self.year, e['day']):
            self.issue('Behandeld buiten vervaldag', b['to'], e['day'], key[4])
        self.due.append(choice)

    def take(self, day, club, amount, phase):
        matches = self.term_index[day, club, amount]
        return next((r for r in matches if r['fase'] in phase and not r['koppeling']), None)

    @staticmethod
    def mark(r, other, reason, invoice='', pair=None):
        r.update(koppeling=reason, tegenpartij=other, factuur=invoice,
                 tegenregel=pair['regel'] if pair else '')

    def payments(self):
        for q in self.due:
            if not q['opeisbaar']:
                continue
            day = q['behandeld_dag']
            n, payer, seller, value, estate = (q[k] for k in ('factuur','betaler','ontvanger','bedrag','boedel'))
            debit = self.take(day, payer, -value, ('day20',))
            credit = None if estate else self.take(day, seller, value, ('day20',))
            if debit:
                self.mark(debit,'boedel '+str(estate) if estate else seller, 'betaling', n, credit)
                q['betaling_min'] = debit['regel']
                if estate:
                    self.receipts[estate] += value
            if credit:
                self.mark(credit, payer, 'ontvangst', n, debit)
                q['betaling_plus'] = credit['regel']
            if debit and (credit or estate):
                q['status'] = 'betaald'
            else:
                q['status'] = 'betaling onvolledig'
                self.issue('Ontbrekende boeking factuur '+str(n), payer, day, value)

    def estate(self):
        # Match the creditor at the time of payment. A later liquidation
        # can transfer an unpaid remainder to an entirely different estate.
        active = 0
        received = self.receipts.copy()
        for i, estate in enumerate(self.current, 1):
            credit = [x for x in estate['creditors11'] if x['kind']=='transfer']
            for x in estate['payments11']:
                if x['year'] != self.year or x['kind']!='transfer':
                    continue
                club, day, amount = x['to'], x['day'], euro(x['amount'])
                paid = self.take(day, club, amount, ('collectEstate11',''))
                if paid:
                    self.mark(paid, 'boedel '+str(i), 'uitdeling')
                    active += amount
                    continue
                targets = {v['estate22'] for v in credit if v.get('estate22') and v.get('from')==club}
                if len(targets)==1:
                    received[targets.pop()] += amount
                else:
                    self.issue('Uitdeling niet eenduidig herleidbaar vanuit boedel '+str(i), club, day, amount, bool(targets))
        for i, e in enumerate(self.current, 1):
            old = self.previous[i-1] if i<=len(self.previous) else {}
            club = e['id']
            payments = Counter()
            for item in e['payments11']:
                if item['year']==self.year:
                    payments[item['kind']] += euro(item['amount'])
            ledger = self.cash.get('clubs', {}).get(club, {}).get('ledger') or {}
            given = max(0, -euro(ledger.get('writeoff22'))) if e['year']==self.year else 0
            delta = euro(e['received']) - euro(old.get('received'))
            paid = euro(e['paid11']) - euro(old.get('paid11'))
            expected = sum(euro(v['amount']) for v in e['creditors11'])
            rest = delta-received[i]-given
            for why, gap in (('Ontvangsten boedel', rest), ('Uitdelingen boedel', paid-sum(payments.values())),
                             ('Schuldeisers boedel', expected-euro(e['claims11'])),
                             ('Open bedrag boedel', expected-euro(e['paid11'])-euro(e['unpaid11'])),
                             ('Betalingen per schuldeiser', sum(euro(v['paid']) for v in e['creditors11'])-euro(e['paid11']))):
                if gap:
                    self.issue(why+' '+str(i), club, delta=gap)
            self.estates.append(dict(S=self.year, boedel=i, id=club, club=e['name'], uitspraak=e['year'],
                begintotaal=expected, schuld_aan_bank=euro(e['debt']), inbreng=given,
                ontvangen=delta, rechtstreeks=self.receipts[i], doorbetaald_uit_andere=received[i]-self.receipts[i],
                verschil=rest, uitgekeerd=paid, rente_en_rood=payments['overdraft'], bank=payments['principal'],
                spelers=payments['players'], trainer=payments['salary'], transfers=payments['transfer'],
                openstaand=euro(e['unpaid11']), kas=euro(e['received'])-euro(e['paid11'])))
        return active

    def pair(self):
        local = [r for r in self.rows if r['post']=='term20' and not r['koppeling']]
        new = [q for q in self.invoices if q['S']==self.year and not q['voorwaardelijk'] and q['fase']!='opening']
        for i, a in enumerate(local):
            if a['koppeling']:
                continue
            b = local[i+1] if i+1 < len(local) else None
            if not b or a['fase'] in ('day20','collectEstate11') or b['dag']!=a['dag'] or b['fase']!=a['fase'] or a['id']==b['id'] or a['bedrag']!=-b['bedrag']:
                self.issue('Geen tegenpost op regel '+str(a['regel']), a['id'], a['dag'], a['bedrag'])
                continue
            pos, neg = (a,b) if a['bedrag']>0 else (b,a)
            candidate = [q for q in new if not q['uitstel_plus'] and q['betaler']==pos['id']
                         and q['ontvanger']==neg['id'] and q['dag']>=a['dag'] and q['bedrag']<=pos['bedrag']
                         and q['laatste_stand']<a['regel']<b['regel']<q['eerste_stand']]
            if a['fase']=='spread20':
                candidate = [q for q in candidate if q['bedrag']==pos['bedrag'] and q['dag']==a['dag']]
            elif a['fase'] in ('deposit28','end27'):
                candidate = []
            else:
                # A purchase after a rental nets the earlier advance
                # against the full fee. Only the remainder is a new bill.
                # The phase of the first observation need not be the
                # transaction that created a bill. A loan purchase may
                # first be seen on the next transfer's spread20 check.
                # Only pair entries in the proven observation interval.
                if len({q['bedrag'] for q in candidate}) > 1:
                    candidate = []
            candidate.sort(key=lambda q:(q['dag'], -q['bedrag'], q['factuur']))
            n = ''
            if candidate:
                q = candidate[0]
                n = q['factuur']
                q.update(uitstel_plus=pos['regel'], uitstel_min=neg['regel'], verrekening=pos['bedrag']-q['bedrag'])
                reason = 'uitstel' if not q['verrekening'] else 'uitstel en eerdere verrekening'
            elif a['fase']=='spread20':
                reason = 'uitstel zonder factuur'
                self.issue('Uitstel zonder factuur', pos['id'], a['dag'], pos['bedrag'])
            else:
                reason = {'deposit28':'huurvoorschot','end27':'huurafrekening','buyLoan':'verrekening koop'}
                reason = reason.get(a['fase'],'overige tegenboeking')
            self.mark(pos, neg['id'], reason, n, neg)
            self.mark(neg, pos['id'], reason, n, pos)
        for q in new:
            if not q['uitstel_plus']:
                self.issue('Ontstaan niet aan tegenpost gekoppeld, factuur '+str(q['factuur']),
                           q['betaler'], q['dag'], q['bedrag'], True)

    def finish(self):
        for q in self.pending.values():
            if q['behandeld_S'] is not None:
                self.issue('Reeds behandelde factuur blijft open '+str(q['factuur']), q['betaler'])
        for name, items, fields in [
            ('boeken',self.books,['S','id']), ('regels',self.flows,['S','regel']),
            ('facturen',self.invoices,['factuur','S','dag']), ('boedels',self.estates,['S','boedel','id']),
            ('verschillen',self.exceptions,['S','dag','id','soort','euro','oorzaak']),
            ('jaren',self.annual,['S'])]:
            save(self.out/f'posten{name}44.csv',items,fields)
        def table(head, fields, rows):
            return '\n'.join(['| '+head.replace('|',' | ')+' |','|'+'---|'*len(fields)+'|',
                              *['| '+' | '.join(fmt(r[k]) if r[k] is not None else '—' for k in fields)+' |' for r in rows]])
        def total(key):
            return fmt(sum(r[key] for r in self.annual))
        failures = [r for r in self.exceptions if r['soort']=='verschil']
        gaps = [r for r in self.exceptions if r['soort']=='grens']
        unsettled = sum(q['bedrag'] for q in self.pending.values() if q['voorwaardelijk'])
        other = [r for r in self.flows if r['koppeling']=='overige tegenboeking']
        doubles = sum(q['gelijk_exemplaar']>1 for q in self.invoices)
        interest = [q for q in self.books if q['rente_rest'] is not None]
        text = [
            '# Termijnen, boedels, hoofdsom en rente',
            f"Het journaal telt {fmt(len(self.flows))} afzonderlijke boekingen. Bij {total('sluitend')} van {total('boeken')} getoetste clubboeken sluiten termijnen, netto hoofdsom en leningrente alle drie op de euro aan. "
            f"De afzonderlijke controles leverden {fmt(len(failures))} verschillen en {fmt(len(gaps))} grenzen aan het bewijs op. Alle geldbedragen zijn euro’s.",
            '## Clubboeken en tegenboekingen',
            table('S|Boeken|Drie posten sluitend|Termijnregels|Gekoppeld|Netto|Aan boedel|Uit boedel|Rest|Verschillen',
                  ['S','boeken','sluitend','termijnen','gekoppeld','term_netto','aan_boedel','uit_boedel','term_rest','verschillen'],self.annual),
            'Per club is de tijdens de opening aanwezige boeking één keer opgenomen. Daarna is iedere mutatie bij de lopende som opgeteld en met de waargenomen tussenstand vergeleken. Voor en na de jaarafrekening zijn de drie totalen apart getoetst. De kolom rest vergelijkt het saldo van alle termijnregels met de werkelijke nettostroom tussen clubs en oude boedels. Een uitkering binnen een boedel raakt de actieve clubkas alleen bij betaling aan een actieve schuldeiser.',
            '## Facturen',
            table('S|Behandeld|Opeisbaar|Betaald|Voorwaarde vervallen|Nog open|Nominaal open',
                  ['S','verval','verschuldigd','volledig','voorwaarde_vervallen','nog_open','open_bedrag'],self.annual),
            f"Op de laatste waarneming stonden {fmt(len(self.pending))} facturen open, waarvan € {fmt(unsettled)} voorwaardelijk. In de reeks gingen {sum(q['status']=='naar schuldeiserslijst' for q in self.invoices)} onbetaalde facturen naar de schuldeiserslijst. Bij opheffing vervielen {sum(q['status']=='voorwaarde vervallen bij opheffing' for q in self.invoices)} nog onverdiende promotiebonussen. De eindgrens levert geen bewijs van latere betaling.",
            f"Een gespreide aankoop gebruikt de volledige transfersom in het verkoopboek. De termijnrekening corrigeert die voor het nog uitgestelde deel. Bij betaling loopt de richting om. Bij een huurkoop kan hetzelfde bedrag ook een eerder betaald voorschot terugnemen. Voor {fmt(len(other))} regels is wel een tegengestelde boeking op dezelfde dag gevonden, maar geeft het journaal geen specifiek contract. De velden jaar, dag, betaler, ontvanger, bedrag, spelersnaam en eventuele promotievoorwaarde onderscheiden de facturen. Het spel bewaart geen uniek factuurnummer. Voor {doubles} verder identieke exemplaren bepaalt de volgorde de koppeling. Iedere regel wordt hoogstens eenmaal gekoppeld.",
            '## Leningen en rente',
            table('S|Opgenomen|Waarvan doorstart|Afgelost|Leningsaldo slot|Leningrente|Rentetoetsen',
                  ['S','opgenomen','doorstart','afgelost','open_schuld','rente','rente_toets'],self.annual),
            f"Voor {fmt(len(interest))} afrekeningen is de hoofdsom per dag opgebouwd uit de openingsschuld en alle gedateerde mutaties. De rente van 5,5% volgt uit het aantal eurodagen gedeeld door de lengte van het boekjaar. Dezelfde dag telt bij opname en aflossing niet dubbel. De controle op de 4% debetrente gebruikt de opgetelde eurodagen van de bank. De bankstand op elke afzonderlijke dag is daarmee niet onafhankelijk gereconstrueerd. Bij een tussentijdse opheffing telt alleen de periode tot de uitspraak.",
            'De onbetaalde hoofdsom verhuist bij faillissement naar de oude boedel. Een herstartkrediet wordt nog vóór het sluiten van het boek op de nieuwe rechtspersoon geboekt. De aansluiting neemt de oude schuld één keer weg en telt het daadwerkelijk geboekte krediet één keer bij. Uitdelingen aan de bank lossen boedelschuld af en verlagen de nieuwe lening niet.',
            '## Afwijkingen en bewijsgrenzen',
            table('S|Dag|Club|Soort|Rest €|Controle',['S','dag','id','soort','euro','oorzaak'],self.exceptions[:40])
                if self.exceptions else 'Bij de beschreven aansluitingen zijn geen restverschillen of ontbrekende bestanden aangetroffen.',
            'postenboeken44.csv bevat de cijfers per club en jaar. postenregels44.csv geeft het regelnummer uit het journaal, het bedrag en de tegenboeking. De kas bij aanroep is de waarneming tijdens het boeken. Een verrekening kan al in de volledige transfersom zijn verwerkt. postenfacturen44.csv volgt de registratie tot de vervaldag, overgang naar de curator of meetgrens. postenboedels44.csv specificeert per jaar ontvangsten, uitdelingen en resterende vorderingen. postenverschillen44.csv noemt alle afwijkingen. De jaartotalen staan in postenjaren44.csv.'
        ]
        if not all(q['afgesloten'] for q in self.annual):
            text.insert(1,'**Onvolledige invoer.** Het journaal bevat een losse proef of een nog niet afgesloten seizoen. Deze cijfers zijn geen geldige duurmeting.')
        report = '\n\n'.join(text)
        (self.out/'posten44.md').write_text(report+'\n', encoding='utf8')
        print(text[2 if not all(q['afgesloten'] for q in self.annual) else 1])


def main(src, out):
    out.mkdir(parents=True, exist_ok=True)
    audit = Audit(src,out)
    year = 1
    while (src/f'journaal-{year}.jsonl.gz').is_file():
        # A completed run can also contain the next year's opening.
        if year > 1 and not (src/f'season-{year}-cash.json.gz').is_file():
            break
        audit.year_data(year)
        year += 1
    if not audit.annual:
        raise SystemExit('Geen journaal voor seizoen 1 gevonden.')
    audit.finish()


if __name__ == '__main__':
    main(Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20'),
         Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.44/data'))
