"""Herbereken de kas, bank en facturen van een carrière met kasmeting332.mjs."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import gzip
import io
import json
import sys

from posten44 import Audit, euro, KEYS


def read(path):
    with (gzip.open(path, 'rt', encoding='utf8') if path.suffix=='.gz' else path.open(encoding='utf8')) as f:
        return json.load(f)


def save(path, records, base=()):
    fields=list(dict.fromkeys([*base, *(k for r in records for k in r)]))
    with (io.TextIOWrapper(gzip.GzipFile(path,'wb',mtime=0),encoding='utf8',newline='')
          if path.suffix=='.gz' else path.open('w',encoding='utf8',newline='')) as f:
        writer=csv.DictWriter(f, fieldnames=fields, delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(records)


PLUS='income merit transition prizes gate sales liquidation clubEvents rescue investor'.split()
MINUS='payroll operating maintenance interest fine signings fees projects coach'.split()
SIGNED=('catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 '
        'coach21 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus term20 principal20 takeover20 loan20').split()


def money(row, field):
    return euro(row.get(field))


def sum_fields(row, keys):
    return sum(money(row,k) for k in keys)


def bank_observation(e, year):
    # De jaarlijkse controle van posten44 rekent de hoofdsom vervolgens
    # afzonderlijk na uit de mutaties. Voor roodstand is er een banksaldo.
    b=e.get('bank') or {}
    if b.get('year')!=year:
        b={}
    elapsed=max(0,e['day']-b.get('day',0))
    assert not b.get('closed')
    return dict(**e,borrowed=b.get('borrowed',0)+euro(e['debt'])*elapsed,
                negative=b.get('negative',0)+(euro(max(0,-e['cash']))*elapsed if b else 0))


class Books(Audit):
    """Hergebruik van de boek-, rente-, factuur- en boedeltoetsen uit posten44."""
    def __init__(self,src,out):
        super().__init__(src,out)
        self.hist={}
        self.external=[]
        self.prior=None
        self.resale=[]
        self.loanfines=[]

    def equal(self, name, key, actual, expect, day=None):
        if actual!=expect:
            self.issue(name,key,day,actual-expect)

    def inputs(self, y, source):
        self.year=y
        u=read(self.src/f'kas-{y}.json.gz')
        assert u['source']==source and u['year']==y and u['format']==1 and u['last']==172
        assert u['source']['journaal332'] and u['source']['opstellingen'] and not u['source'].get('ingreep')
        for path in (f'herlaad-{y}.json',f'{y}-172-opslag.json',f'herlaad-{y+1}.json'):
            mark=read(self.src/path)
            assert all(mark[k]==v for k,v in source.items()) and not mark.get('ingreep'),path
        assert not self.prior or self.prior==u['opening'],(y,'aansluiting kaswaarnemer')
        self.prior=u['following']
        def get(year,tag):
            row=read(self.src/f'season-{year}-{tag}.json.gz')
            assert (row['seed'],row['build'],row['year'])==(source['seed'],source['build'],year)
            return row
        current=get(y,'opening')
        nxt=get(y+1,'opening')
        self.opening=current['clubs']
        self.following=nxt['clubs']
        self.cash=get(y,'cash')
        self.market=get(y,'players')
        self.other=nxt['externalEconomy42']
        assert len(self.opening)==272 and self.opening.keys()==self.following.keys()==self.cash['clubs'].keys()
        assert all(self.opening.keys()==u[phase]['clubs'].keys() for phase in ('opening','slot','following'))
        assert self.cash['checked']==272 and not self.cash['issues']
        assert self.market['bills']==u['slot']['bills'] and self.cash['bills']==u['following']['bills']
        self.names={k:t['name'] for k,t in self.opening.items()}
        self.current=u['following']['estates']
        self.previous=u['opening']['estates']
        self.hist[y]=self.current
        self.failed={e['id']:(i,e) for i,e in enumerate(self.current,1) if e['year']==y}
        assert len(self.failed)==len(self.current)-len(self.previous)
        self.bank=defaultdict(list)
        self.bankflows=defaultdict(list)
        self.start,self.totals={},Counter()
        self.rows=[]
        self.due=[]
        self.term_index=defaultdict(list)
        self.receipts=Counter()
        self.last_position=0
        self.closed=True
        return u

    def postings(self, u):
        first={k:{**t,'flows':dict(zip(u['keys'],t['flows'],strict=True))} for k,t in u['opening']['clubs'].items()}
        self.accounts(dict(phase='opening',clubs=first,day=0))
        for b in u['banks']:
            self.bank[b['id']].append(bank_observation(b,self.year))
        active=list(u['opening']['bills'])
        self.track(active,0,'opening',1)
        for invoice in u['invoices']:
            b=invoice['bill']
            self.collect({**invoice,'isDue':invoice['due']},2)
            active.remove(b)
        self.track(active,1,'day20',3)
        created=defaultdict(list)
        for x in u['issued']:
            b=x['bill']
            assert x['after']>=x['first'] and x['after']<=len(u['events'])
            if x['phase']=='spread20' and not b.get('conditional'):
                assert b['amount']==x['price']//2
                legs=u['events'][x['first']:x['after']]
                assert [(a[1],a[2],a[3]) for a in legs]==[(b['to'],'term20',b['amount']),(b['from'],'term20',-b['amount'])]
            created[x['after']].append(x)
        # Bij automatische koop na huur werkt de spelerroute soms met een
        # interne verwijzing. Alleen bij één overeenkomstige koop én één
        # passend paar termijnboekingen is het ontstaansmoment dan herleid.
        known=Counter(self.identity(b) for b in active)
        known.update(self.identity(x['bill']) for x in u['issued'])
        for b in u['slot']['bills']:
            k=self.identity(b)
            if known[k]:
                known[k]-=1
                continue
            candidates=[m for m in self.market['market'] if m[7]=='Koopoptie' and
                        m[3:6]==[b['name'],b['from'],b['to']] and m[6]>=2*b['amount']]
            if b.get('conditional'):
                self.issue('Voorwaardelijke factuur zonder waargenomen afspraak',b['to'],delta=euro(b['amount']),uncertain=True)
                continue
            if len(candidates)!=1:
                continue
            m=candidates[0]
            options=[]
            for n,(x,z) in enumerate(zip(u['events'],u['events'][1:]),2):
                if (x[:3]==[m[1],b['to'],'term20'] and z[:3]==[m[1],b['from'],'term20']
                        and x[3]==-z[3] and x[3]>=b['amount'] and x[4]==z[4] and x[4] in ('','buyLoan')):
                    options.append(n)
            if len(options)==1:
                created[options[0]].insert(0,dict(day=m[1],phase='koop herleid',bill=b))
        # Facturen die onder dezelfde naam zijn afgesloten blijven afzonderlijke
        # posten. De start en het einde van een uitstel zijn twee boekingen.
        for n in range(len(u['events'])+1):
            if n:
                d,k,key,amount,phase,balance,debt,cumulative=u['events'][n-1]
                if key in KEYS:
                    self.record(dict(day=d,id=k,key=key,amount=amount,phase=phase,balance=balance,
                                     debt=debt,accumulated=cumulative),10+2*n)
            if n in created:
                for x in created[n]:
                    active.append(x['bill'])
                    self.track(active,x['day'],x['phase'],11+2*n)
        self.track(self.cash['bills'],172,'jaarovergang',12+2*len(u['events']))
        # De dagelijkse mutaties omvatten ook rechtstreeks aangeroepen
        # boekingen. Controleer ze los van de bijkomende jaarafrekening.
        daily=Counter()
        for d,k,i,euros in u['daily']:
            assert 0<=d<=172 and k in first and 0<=i<len(u['keys'])
            daily[k,i]+=euros
        for k,t in u['slot']['clubs'].items():
            for i,key in enumerate(u['keys']):
                expected=money(first[k]['flows'],key)+daily[k,i]
                self.equal('Dagtotaal '+key,k,euro(t['flows'][i]),expected)
            self.book(k)
        self.payments()
        paid=self.estate()
        self.pair()
        self.flows.extend(self.rows)
        terms=[r for r in self.rows if r['post']=='term20']
        self.equal('Netto termijnboekingen na boedels','',sum(t['bedrag'] for t in terms),paid-sum(self.receipts.values()))
        return terms

    def market_checks(self, u):
        y=self.year
        employers={a['id'] for a in self.other}
        assert len(employers)==len(self.other)==87
        signed=Counter()
        counterpart=Counter()
        external=Counter()
        for year,d,p,name,old,new,price,kind,*_ in self.market['market']:
            assert year==y and old!=new
            assert old=='free' or old in self.names or old in employers
            assert new in self.names or new in employers
            if old!='free' and (old in employers or new in employers):
                counterpart[d,p,old,new,euro(price),kind=='Huur']+=1
            if price:
                signed[old,'sales']+=euro(price)
                signed[new,'signings']+=euro(price)
        for x in self.market['externalFlows42']:
            a,b,n=x['from'],x['to'],euro(x['price'])
            assert x['year']==y and x['external'] in employers and x['external'] in (a,b)
            counterpart[x['day'],x['id'],a,b,n,x['loan']]-=1
            external[a]+=n
            external[b]-=n
            self.equal('Transferrichting extern',x['external'],euro(x['fee']),n*((a in self.names)-(b in self.names)),x['day'])
        for key,n in counterpart.items():
            if n:
                self.issue('Verschil aantal externe transacties '+str(key),key[1],key[0])
        for a in self.other:
            k=a['id']
            t=a['last']
            assert t['year']==y
            n=money(t,'proceeds')
            self.equal('Handel externe werkgever',k,n,external[k])
            self.equal('Kasboek externe werkgever',k,sum_fields(t,['opening','receipts','proceeds']),
                       sum_fields(t,['fees','payroll','teaching','scouts','closing']))
            self.external.append(dict(S=y,id=k,handel=external[k],boek=n,verschil=external[k]-n))
        for r in u['resales'].values():
            assert r['year']==y
            amount=euro(r['share'])
            signed[r['from'],'sales']-=amount
            signed[r['beneficiary'],'sales']+=amount
            self.resale.append(dict(S=y,dag=r['day'],speler=r['id'],verkoper=r['from'],ontvanger=r['beneficiary'],euro=amount))
        # Vergoeding voor terugkeer en restitutie van de huursom volgen
        # verschillende boeken. De laatste komt op beide transferrekeningen.
        slot=read(self.src/f'{y}-172-slot.json.gz')
        assert slot['year']==y and slot['build']==u['source']['build']
        refunds=Counter()
        for x,z in zip(u['events'],u['events'][1:]):
            if x[2]=='sales' and x[3]<0 and z[2]=='signings' and z[3]==x[3] and x[0]==z[0]:
                refunds[x[0],x[1],z[1],-euro(x[3])]+=1
        lines={r['regel']:r for r in self.rows}
        for player,a in slot['settled']:
            vals=a[6]
            if a[2]!='Terug na huur' or len(vals)<8:
                continue
            d,owner,tenant=a[1],a[3],a[5]
            reason=vals[4]
            fine=(euro(vals[8]) if len(vals)>8 else 0)*(1 if reason=='recall' else -1)
            refund=euro(vals[7])-fine
            signed[owner,'sales']-=refund
            signed[tenant,'signings']-=refund
            if refund:
                refunds[d,owner,tenant,refund]-=1
            terms=[m for m in self.market['market'] if m[2]==player and m[7]=='Huur' and m[1]<=d
                   and m[4:6]==[owner,tenant] and euro(m[6])>=refund]
            if not terms:
                self.issue('Geen passende huursom bij teruggave '+player,owner,d,refund,True)
            match=None
            if fine:
                # Betaalregels van dezelfde richting, clubs, dag en omvang
                # slechts eenmaal gebruiken, ook bij identieke afrekeningen.
                for r in self.term_index[d,owner,-fine]:
                    z=lines.get(r['tegenregel'])
                    if (z and z['id']==tenant and z['bedrag']==fine and z['dag']==d
                            and r['koppeling'] in ('overige tegenboeking','huurafrekening')):
                        r['koppeling']=z['koppeling']='opzegvergoeding'
                        match=r['regel']
                        break
                if match is None:
                    self.issue('Niet gekoppelde opzegvergoeding '+player,owner,d,fine)
            self.loanfines.append(dict(S=y,dag=d,speler=player,verhuurder=owner,huurder=tenant,reden=reason,
                    huursom=euro(terms[0][6]) if len(terms)==1 else None,teruggaaf=refund,
                    boete_aan_huurder=fine,regel_verhuurder=match))
        for (day,owner,tenant,amount),count in refunds.items():
            if count:
                self.issue('Teruggave huursom met '+tenant+' wijkt af',owner,day,amount*count)
        return signed

    def balance(self, u, signed):
        bills=Counter()
        for b in self.cash['bills']:
            assert b['year']==self.year+1 and b.get('day',1)==1 and b['to'] in self.opening
            if not b.get('conditional'):
                bills[b['to'],'due']+=euro(b['amount'])
                if not b.get('estate22'):
                    bills[b['from'],'claim']+=euro(b['amount'])
        for k,t in self.cash['clubs'].items():
            l=t['ledger']
            eq=l['balance9']
            first,last=[u[phase]['clubs'][k] for phase in ['opening','following']]
            start=money(l,'opening')
            stop=money(l,'closing')
            plus=sum_fields(l,PLUS)
            minus=sum_fields(l,MINUS)
            net=plus-minus+sum_fields(l,SIGNED)
            def same(label,a,b):
                self.equal(label,k,a,b)
            same('Openingskas',start,money(first,'opening'))
            same('Kasmutatie uit posten',start+net,stop)
            same('Netto jaarresultaat in kas',net,money(l,'net'))
            same('Volgende openingskas',stop,money(last,'opening'))
            same('Kas na aanstellingen',stop-money(last,'coach')+money(last,'coach21'),money(last,'cash'))
            same('Kas volgende werkstand',money(last,'cash'),money(self.following[k],'cash'))
            same('Geld op balans',stop,money(eq,'cash'))
            same('Activa',max(0,stop)+sum_fields(eq,['buildings','claim','depot14']),money(eq,'assets'))
            same('Verplichtingen',max(0,-stop)+sum_fields(eq,['due','mediaAdvance44','deferred','debt','salaryDue','playerDue']),money(eq,'owed'))
            same('Eigen vermogen',money(eq,'assets')-money(eq,'owed'),money(eq,'equity'))
            same('Resultaat na financiering',sum_fields(eq,['opening','funding','profit']),money(eq,'equity'))
            same('Openstaande uitgaande termijnen',bills[k,'due'],money(eq,'due'))
            same('Openstaande vorderingen',bills[k,'claim'],money(eq,'claim'))
            same('Transferboek opbrengsten',signed[k,'sales'],money(l,'sales'))
            same('Transferboek uitgaven',signed[k,'signings'],money(l,'signings'))
            same('Achterstallig loon bij heropening',sum_fields(last,['salaryDue','playerDue']),money(t,'arrears'))
            same('Schuld bij heropening',money(eq,'debt'),money(t,'debt'))
            same('Overige kasbedragen',money(l,'other'),0)

    def year_data(self, y, source):
        u=self.inputs(y,source)
        terms=self.postings(u)
        signed=self.market_checks(u)
        self.balance(u,signed)
        books=[b for b in self.books if b['S']==y]
        self.annual.append(dict(jaar=y,boeken=len(books),extern=len(self.other),
            handel_extern=len(self.market['externalFlows42']),termijnregels=len(terms),
            gekoppeld=sum(bool(r['koppeling']) for r in terms),
            overige_tegenboeking=sum(r['koppeling']=='overige tegenboeking' for r in terms),
            dagmutaties=len(u['daily']),facturen_nieuw=len(u['issued']),
            koop_herleid=sum(q['S']==y and q['fase']=='koop herleid' for q in self.invoices),
            facturen=len(self.due),
            betaald=sum(q['status']=='betaald' for q in self.due),
            voorwaarde_vervallen=sum(q['status']=='voorwaarde vervallen' for q in self.due),
            open=len(self.pending),voorwaardelijk_open=sum(q['voorwaardelijk'] for q in self.pending.values()),
            boedels=len(self.failed),boedel_cumulatief=len(self.current),
            opgenomen=sum(b['opname'] for b in books),afgelost=sum(b['afgelost'] for b in books),
            herstart=sum(b['herstart'] for b in books),naar_boedel=sum(b['boedelschuld'] for b in books),
            schuld_slot=sum(b['schuld_slot'] for b in books),rente=-sum(b['finance20'] for b in books),
            rentetoetsen=sum(b['rente_rest'] is not None for b in books),
            verschillen=sum(a['S']==y and a['soort']=='verschil' for a in self.exceptions),
            grenzen=sum(a['S']==y and a['soort']=='grens' for a in self.exceptions)))


def run(root, out):
    if not __debug__: raise RuntimeError('Geen -O bij de controles.')
    out.mkdir(exist_ok=True,parents=True)
    state=read(root/'jaren.json')
    source=read(root/'kas-1.json.gz')['source']
    assert state['day']==0 and state['build']==source['build'] and state['seed']==source['seed']==23901
    assert not state.get('ingreep') and 1<=len(state['years'])==state['year']-1<=10
    audit=Books(root,out)
    for y,h in enumerate(state['years'],1):
        assert y==h['year']
        audit.year_data(y,source)
        assert set(audit.failed)=={q[0] for q in h['estates']}
    assert all(x['behandeld_S'] is None for x in audit.pending.values())
    save(out/'kasjaren.csv',audit.annual)
    save(out/'kasverschillen.csv',audit.exceptions,('S','dag','id','soort','euro','oorzaak'))
    for tag, rows in [('clubs',audit.books),('extern',audit.external),('regels',audit.flows),('facturen',audit.invoices),
                      ('boedels',audit.estates),('doorverkoop',audit.resale),('teruggave',audit.loanfines)]:
        save(out/('kas'+tag+'.csv.gz'),rows,['S'])
    print(source['build'][:8],audit.annual[-1])
    if audit.exceptions:
        print(audit.exceptions[:4])
        raise ValueError('Controleer de afwijkingen en bewijsgrenzen in kasverschillen.csv.')


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
