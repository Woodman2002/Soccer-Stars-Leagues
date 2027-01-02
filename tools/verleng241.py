"""Herleid de bron van 26-18 en controleer de herhaling op club- en spelersniveau."""
import argparse
import csv
from decimal import Decimal
from fractions import Fraction
import gzip
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

BUILD='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'
DOCUMENT='aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
TARGET=range(4,11)
COLUMNS=('einde','oud','referentie','vraag','minimum','getekend','tekengeld','tekengeld_jaar','inclusief_jaar')
HISTORICAL=(None,460110000,510940000,442910000,394930000,415120000,24820000,12060000,427180000)
FORMAT="fmt=(x,n=2)=>x==null?'—':x.toLocaleString('nl-NL',{minimumFractionDigits:n,maximumFractionDigits:n})"
# Independent regression points from the proposal and cash ledgers, in whole euros.
BY_TERM={1:(292,3798000),2:(396,8867000),3:(368,9533000),4:(92,2617000)}


def original(path):
    raw=path.read_bytes()
    assert sha256(raw).hexdigest()==DOCUMENT, 'Onbekende bron'
    text=raw.decode()
    assert text.count(FORMAT)==1
    head=text.split('const data=',1)[0]
    content=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',head))
    match=content[content.index('Ik heb de jaarafsluitingen 4 tot en met 10 opnieuw doorlopen'):]
    assert '1.148 getekende verlengingen tijdens de jaarovergang' in match
    assert 'Slechts 24 eindigen exact op het minimum' in match
    assert 'node tools/simulate.mjs --seed 23901 --half 20 --seasons 30 --workers 4 --audit' in content
    amounts=[int(Decimal(n.replace(',','.'))*10**6) for n in re.findall(r'€(\d+,\d+) mln',match)[:5]]
    assert tuple(amounts)==HISTORICAL[1:6]
    for n in ('24,82','12,06','427,18','32,93','68,03','27,79'):
        assert '€'+n+' miljoen' in match[:1900]
    assert sum(HISTORICAL[i] for i in [5,7])==HISTORICAL[8]
    assert HISTORICAL[1]-HISTORICAL[8]==32930000
    assert HISTORICAL[2]-HISTORICAL[3]==68030000
    assert HISTORICAL[3]-HISTORICAL[5]==27790000
    a=json.JSONDecoder().raw_decode(text.split('const data=',1)[1])[0]
    assert len(a['clubs'])==272 and len(a['years'])==11
    return a['clubs']


def load(path):
    with gzip.open(path) as stream:
        return json.load(stream)


def output(folder,name,rows):
    if not rows:return
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as stream:
        table=csv.DictWriter(stream,fieldnames=rows[0].keys(),delimiter=';',lineterminator='\n')
        table.writeheader()
        table.writerows(rows)


def verify(record,observed):
    return [k for k,v in observed.items() if record[k]!=v]


def compare(path,clubs):
    # Opening and post-window reports come from the original audit, never from
    # a rebuilt proposal. Keep full precision as published in the HTML.
    for year in range(1,12):
        for suffix,stage in [('opening','open'),('after-window','window'),('cash','years')]:
            file=path/f'season-{year}-{suffix}.json.gz'
            if not file.exists():continue
            summary=load(file)
            assert (summary['year'],summary['seed'],summary['build'])==(year,23901,BUILD)
            observed=summary['clubs']
            if stage!='years':assert summary['day']==(0 if stage=='open' else 28)
            assert set(observed)==set(clubs)
            missing=[]
            for cid,t in observed.items():
                reference=clubs[cid][stage][year-1]
                if stage=='years':
                    fields=dict(salary=t['ledger']['payroll'],closing=t['ledger']['closing'])
                else:
                    fields=dict(d=t['division'],cash=t['cash'],wage=t['annualWages'],
                                capacity=t['annualCapacity'],size=len(t['roster']),
                                manager=t['coachLevel'],q=t['quality'])
                errors=verify(reference,fields)
                for k in errors:
                    missing.append(f"{cid}/{k}/{reference[k]}/{fields[k]}")
            yield dict(jaar=year,peildag={'open':0,'window':28,'years':172}[stage],
                       clubs=len(observed),velden=','.join(fields),vergelijkingen=len(fields)*len(observed),
                       verschillen=len(missing),eerste=' | '.join(missing[:3]),sha256=sha256(file.read_bytes()).hexdigest())


def data(folder,requested):
    for year in requested:
        path=folder/f'verleng-{year}.json.gz'
        item=load(path)
        assert item['build']==BUILD and item['year']==year
        assert item['market']-item['early']==len(item['rows'])
        assert len({x['id'] for x in item['rows']})==len(item['rows'])
        assert all(x['year']==year and (('before' in x)==item['linked']) for x in item['rows'])
        yield item


def aggregate(rows,linked,*,exact=False):
    def total(key):
        if key=='reference':
            return sum(52*Fraction(str(r[key])) for r in rows)
        return sum(52*r[key] for r in rows)

    result=dict.fromkeys(COLUMNS)
    result['einde']=total('end')
    result['getekend']=total('salary')
    if linked:
        annual_fee=sum(Fraction(r['fee'],r['years']) for r in rows)
        result.update(oud=total('before'),referentie=total('reference'),vraag=total('ask'),
                      minimum=total('minimum'),tekengeld=sum(x['fee'] for x in rows),
                      tekengeld_jaar=annual_fee,inclusief_jaar=result['getekend']+annual_fee)
    return result if exact else {k:round(v) if v is not None else None for k,v in result.items()}


def display(values):
    # Use the known formatting expression, never execute a supplied document.
    code="const "+FORMAT+";console.log(JSON.stringify(JSON.parse(process.argv[1]).map(x=>fmt(x))))"
    millions=[float(Fraction(v,10**6)) for v in values]
    return json.loads(subprocess.check_output(['node','-e',code,json.dumps(millions)],text=True))


def rounded(value):
    # Positive amounts, exact half away from zero at a €10,000 step.
    assert value>=0
    steps,remainder=divmod(value,10000)
    return (steps+int(remainder>=5000))*10000


def label(value):
    assert value%10000==0
    return f'{value//10**6},{value//10000%100:02d}'


def boundaries():
    cases={24814999:24810000,24815000:24820000,24815001:24820000,24824999:24820000,24825000:24830000}
    for (value,expected),shown in zip(cases.items(),display(cases),strict=True):
        assert rounded(value)==expected and shown==label(expected)
        yield dict(euro=value,exact_afgerond=expected,html_formaat_mln=shown,komt_overeen_met_bron=int(expected==24820000))


def compare_target(rows):
    assert set(r['year'] for r in rows)==set(TARGET)
    sums=aggregate(rows,True,exact=True)
    for key,target,v in [('handtekeningen',1148,len(rows)),
                         ('op_minimum',24,sum(r['minimum']==r['salary'] for r in rows))]:
        yield dict(post=key,bron=target,herhaling=v,verschil=v-target,exact=v,afstand='',html_formaat_mln='',
                   oordeel='gelijk' if target==v else 'afwijkend')
    items=[(k,target,sums[k]) for k,target in zip(COLUMNS,HISTORICAL) if target is not None]
    items.extend([('referentie_min_vraag',68030000,sums['referentie']-sums['vraag']),
                  ('vraag_min_getekend',27790000,sums['vraag']-sums['getekend']),
                  ('oud_min_inclusief',32930000,sums['oud']-sums['inclusief_jaar'])])
    for (k,target,v),shown in zip(items,display([i[2] for i in items]),strict=True):
        delta=abs(target-v)
        within=delta<5000
        # A tie remains flagged. Only the exact, separately checked ledger
        # amount qualifies, and only if both renderings match the publication.
        tie=k=='tekengeld' and v==24815000 and delta==5000
        passed=(within or tie) and rounded(v)==target and shown==label(target)
        yield dict(post=k,bron=target,herhaling=round(v),verschil=round(v-target),exact=v,
                   afstand='< 5.000' if within else '= 5.000' if delta==5000 else '> 5.000',
                   html_formaat_mln=shown,oordeel='afwijkend' if not passed else
                   'ondergrens bevestigd' if tie else 'binnen afronding')


def fees_by_term(rows):
    assert all(r['years'] in BY_TERM and type(r['fee']) is int and r['fee']>=0 for r in rows)
    for years,expected in BY_TERM.items():
        items=[x['fee'] for x in rows if x['years']==years]
        assert (len(items),sum(items))==expected,f'Afwijkende contracten of tekengeld bij {years} jaar'
        yield dict(jaren=years,contracten=len(items),zonder_tekengeld=items.count(0),
                   tekengeld=sum(items),jaardeel=Fraction(sum(items),years))


def ledger(sim,folder,inputs):
    assert [i['year'] for i in inputs]==list(range(1,11))
    contracts=[];periods=[];rejected=[]
    for item in inputs:
        year=item['year']
        closed=json.loads((sim/f'season-{year}.json').read_text())
        assert (closed['year'],closed['seed'],closed['build'],closed['day'],closed['finished'])==(year,23901,BUILD,172,True)
        activity=closed['transfers']['activity']
        assert activity['early']==activity['renew']==item['early']
        assert item['linked']==(year>1)
        rows=item['rows']
        plans=load(folder/f'boekingen-{year}.json.gz') if item['linked'] else []
        assert len(plans)==item['planned']==len({x['id'] for x in plans})
        paid={x['id']:x for x in plans if not x['refused']}
        skipped=[x for x in plans if x['refused']]
        if item['linked']:
            assert set(paid)=={r['id'] for r in rows}
            for x in skipped:
                assert x['paid'] is None
                rejected.append((year,x['club'],x['id'],x['fee']))
            for r in rows:
                x=paid[r['id']]
                assert (r['player'],r['club'],r['fee'],r['fee'])==(x['player'],x['club'],x['fee'],x['paid'])
                if year in TARGET:
                    contracts.append(dict(jaar=year,club=r['club'],speler=r['id'],jaren=r['years'],
                        einde=r['end'],oud=r['before'],voor_clausules=r['raw'],vraag=r['ask'],minimum=r['minimum'],
                        normaal=r['normal'],getekend=r['salary'],tekengeld=r['fee'],geboekt=x['paid'],
                        rol_oud=r['oldRole'],rol=r['role'],premie_oud=','.join(r['former']),premie=','.join(r['bonus']),
                        clausules=','.join(k for k in ('exit','option','step','buyout') if r[k]),
                        een_jaar=r['oneYear'],vorige_rol=r['sameRole'],zonder_premies=r['noBonus'],
                        druk=int(r['pressure']),terugval=int(r['forced']),oud_geweigerd=int(r['oldBlocked']),
                        gebruikelijk_bod_geweigerd=int(r['normalBlocked'])))
        periods.append(dict(jaar=year,doelgroep=int(year in TARGET),markt=item['market'],vroeg=item['early'],
                    vroeg_op_slotdag=len(item.get('lastDay',[])) if item['linked'] else None,
                    voorstellen=len(plans) if item['linked'] else None,afgewezen=len(skipped) if item['linked'] else None,
                    slot=len(rows),gekoppeld=len(paid),geboekt=sum(x['paid'] for x in paid.values()) if item['linked'] else None))
    assert rejected==[(9,'c222','p1ol2qs9-8',0)]
    assert len(contracts)==1148 and sum(c['geboekt'] for c in contracts)==24815000
    assert len({c['speler'] for c in contracts})==879 and len({c['club'] for c in contracts})==240
    return periods,contracts


def diagnosis(period,rows):
    lower=[x for x in rows if x['salary']<x['before']]
    rises=sum(x['salary']>x['before'] for x in rows)
    def alt(key):
        possible=[x for x in lower if x[key] is not None]
        return {key+'_weigering':len(lower)-len(possible),
                key+'_bereikt_oud':sum(x[key]>=x['before']>x['ask'] for x in possible),
                key+'_hoger':sum(x[key]>x['ask'] for x in possible),
                key+'_gelijk':sum(x[key]==x['ask'] for x in possible),
                key+'_lager':sum(x[key]<x['ask'] for x in possible),
                key+'_verschil':sum((x[key]-x['ask'])*52 for x in possible)}
    decomposed=dict(jaar=period,handtekeningen=len(rows),lager=len(lower),hoger=rises,gelijk=len(rows)-len(lower)-rises,
        eerder_niveau_bijgesteld=sum(r['end']!=r['before'] for r in rows),
        onder_oud_bij_vraag=sum(x['ask']<x['before'] for x in lower),
        pas_daarna=sum(x['ask']>=x['before'] for x in lower),
        pas_door_druk_of_terugval=sum(x['normal']>=x['before'] for x in lower),
        tegenbod_normaal=sum(x['normal']*52 for x in rows),
        onderhandelingsruimte_benut=sum((x['ask']-x['normal'])*52 for x in rows),
        extra_door_druk=sum((x['normal']-x['salary'])*52 for x in rows if x['pressure']),
        extra_door_terugval=sum((x['normal']-x['salary'])*52 for x in rows if x['forced']),
        terugval_alle=sum(x['forced'] for x in rows),
        vraag_voor_clausules=sum(x['raw']*52 for x in rows),
        onder_oud_voor_clausules=sum(x['raw']<x['before'] for x in lower),
        referentie_zonder_arbeidsmarkt=round(sum(x['scale']*52 for x in rows)),
        op_minimum=sum(x['salary']==x['minimum'] for x in rows),
        meerjarig=sum(x['years']>1 for x in lower),andere_rol=sum(x['oldRole']!=x['role'] for x in lower),
        premie=sum(bool(x['bonus']) for x in lower),premie_nieuw=sum(bool(set(x['bonus'])-set(x['former'])) for x in lower),
        druk=sum(bool(x['pressure']) for x in lower),via_druk=sum(x['pressure'] and x['normal']>x['salary'] for x in lower),
        geweigerd_normaal=sum(x['normalBlocked'] for x in lower),
        druk_en_oud_geweigerd=sum(x['pressure'] and x['oldBlocked'] for x in lower),
        terugval_minimum=sum(x['forced'] for x in lower),geweigerd_oud=sum(x['oldBlocked'] for x in lower),
        tekengeld_dekt_daling_gehele_duur=sum((x['before']-x['salary'])*52*x['years']<=x['fee'] for x in lower),
        **alt('sameRole'),**alt('oneYear'),**alt('noBonus'))
    assert decomposed['lager']==decomposed['onder_oud_bij_vraag']+decomposed['pas_daarna']
    assert all(x['salary']==(x['minimum'] if x['pressure'] or x['forced'] else x['normal']) for x in rows)
    assert sum((x['ask']-x['salary'])*52 for x in rows)==sum(decomposed[col] for col in
        ('onderhandelingsruimte_benut','extra_door_druk','extra_door_terugval'))
    return decomposed


def examples(year,rows,clubs):
    # Pick a reproducible case per mechanism, not the most dramatic pay cut.
    lower=sorted((r for r in rows if r['salary']<r['before']),key=lambda r:(r['club'],r['id']))
    tests={'duurder bij één jaar':lambda r:r['oneYear'] and r['oneYear']>r['ask'],
           'duurder bij vorige rol':lambda r:r['sameRole'] and r['sameRole']>r['ask'],
           'duurder zonder premies':lambda r:r['noBonus']>r['ask'],
           'oude loon afgewezen':lambda r:r['oldBlocked'],
           'druk tot minimum':lambda r:r['pressure'] and r['normal']>r['salary'],
           'daling pas na vraag':lambda r:r['ask']>=r['before'],
           'verandering door niveau':lambda r:r['before']!=r['end'],
           'richting keert om':lambda r:r['salary']>r['end']}
    for case,test in tests.items():
        r=next((x for x in lower if test(x)),None)
        if r is None:continue
        yield dict(jaar=year,aanleiding=case,club=clubs[r['club']]['name'],speler=r['player'],id=r['id'],
                   einde=r['end'],oud=r['before'],rol_oud=r['oldRole'],rol=r['role'],jaren=r['years'],
                   premie=','.join(r['bonus']),vraag=r['ask'],minimum=r['minimum'],getekend=r['salary'],
                   tekengeld=r['fee'],vorige_rol=r['sameRole'],een_jaar=r['oneYear'],zonder_premies=r['noBonus'],
                   bod_zonder_extra_druk=r['normal'],oud_geweigerd=int(r['oldBlocked']),
                   gebruikelijk_bod_geweigerd=int(r['normalBlocked']))


def main(args):
    clubs=original(args.html)
    aligned=list(compare(args.sim,clubs))
    out=args.dest
    out.mkdir(parents=True,exist_ok=True)
    output(out,'aansluiting241',aligned)
    assert aligned and not any(r['verschillen'] for r in aligned),'Zie aansluiting241.csv'
    inputs=list(data(args.series,sorted(set(args.years))))
    counts=[];outcomes=[];target=[];individual=[]
    covered={(x['jaar'],x['peildag']) for x in aligned}
    for item in inputs:
        y=item['year'];rows=item['rows'];link=item['linked']
        assert {(y,0),(y,28),(y,172),(y+1,0)} <= covered
        counts.append(dict(jaar=y,doelgroep=int(y in TARGET),markt=item['market'],vroeg=item['early'],
                           slot=len(rows),koppelingen=len(rows) if link else 0,
                           lager_tegen_eindloon=sum(x['salary']<x['end'] for x in rows),
                           **aggregate(rows,link),vingerafdruk=item['fingerprint'],controlepunt=item['source']))
        if link:
            outcomes.append(diagnosis(y,rows))
            individual.extend(examples(y,rows,clubs))
            if y in TARGET:target.extend(rows)
    output(out,'lonen241',counts)
    complete=set(x['year'] for x in target)==set(TARGET)
    if target:outcomes.append(diagnosis('S4–10' if complete else 'deel S4–10',target))
    output(out,'invloed241',outcomes)
    output(out,'voorbeelden241',individual)
    print(sum(x['vergelijkingen'] for x in aligned),'vergelijkingen,',len(target),'gekoppeld uit S4–10',flush=True)
    if complete:
        check=list(compare_target(target))
        output(out,'herleiding241',check)
        assert not any(x['oordeel']=='afwijkend' for x in check),'Zie herleiding241.csv'
        output(out,'looptijd241',list(fees_by_term(target)))
        output(out,'afronding241',list(boundaries()))
    elif args.volledig:
        raise ValueError('Ondertekeningen missen uit '+str(sorted(set(TARGET)-{x['year'] for x in target})))
    if args.boekingen:
        assert len(aligned)==31 and sum(x['vergelijkingen'] for x in aligned)==45424
        periods,contracts=ledger(args.sim,args.boekingen,inputs)
        output(out,'perioden241',periods)
        output(out,'contracten241',contracts)
        print('Tien jaar gecontroleerd,',len(contracts),'boekingen S4–10 voor',sum(c['geboekt'] for c in contracts),'euro')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for path in ('html','sim','series','dest'):p.add_argument(path,type=Path)
    p.add_argument('years',nargs='+',type=int)
    p.add_argument('--volledig',action='store_true')
    p.add_argument('--boekingen',type=Path,help='Controleer ook alle tien seizoenen en de aparte boekingen bij ondertekening')
    if not __debug__:p.error('Voer de controle zonder -O uit')
    main(p.parse_args())
