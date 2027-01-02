"""Controle 40-40 op de gebeurtenissen, de complete herhaling en alle directe proeven."""
from collections import Counter
import json
from pathlib import Path
import sys


def rows(folder, name):
    return [json.loads(line) for line in (folder / (name+'.jsonl')).read_text().splitlines()]


def compare_164(original,rerun,old,base,fixed):
    reference=[json.loads(line) for line in original.read_text().splitlines()]
    probe=[json.loads(line) for line in rerun.read_text().splitlines()]
    assert [r['worker'] for r in reference]==[old,base,base]
    assert [r['worker'] for r in probe]==[old,fixed,fixed]
    assert [r['zonderNiveau'] for r in reference]==[False,False,True]
    for saved,result in zip(reference,probe):
        assert result=={**saved,'worker':result['worker']}


def check(folder):
    old='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
    base='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
    fixed='833c15db4ba207350e4f191aeb021df00ef8504a10ec5fef3c3873473c01a19b'
    names=('121','257','257-zonder-divisiewissel-VVV','correctie','correctie-zonder-divisiewissel-VVV')
    builds=dict(zip(names,(old,base,base,fixed,fixed)))
    if len(sys.argv)>2:
        compare_164(Path('docs/meting-3.0/wachtkansen121/besluit.jsonl'),Path(sys.argv[2]),old,base,fixed)
    first, *snapshots=rows(folder,'venlo')
    assert first['build']==old and first['roundBuild']=='9f1c13a1e6077636f4cc4280899e8bb8cceef94e11d8c72eefa02475a6773f42'
    assert (first['first'],first['seed'],first['half'])==(27,23901,20)
    assert first['begin']=='92cde410b95ac3afe675ec0dab96a1bdc1b6876b0b586d6e6a75c160131a66a8'
    assert [s['day'] for s in snapshots]==[28,35,42,49,56,63,70,77,84,86,91,98,105,112,119,126,133,140,147,153,154,155,161,164]
    for prior, later in zip(snapshots,snapshots[1:]):
        assert prior['games']<=later['games'] and prior['moves']<=later['moves']
    last=snapshots[-1]
    assert last['herhaling']==last['bewaard']=='e8fb7e4ed9af43a6ec626720fd573f8e2c02ce5d4f53804e79d60d2bd749fe98'
    assert [last[k] for k in ('games','moves','youth','retired')]==[2360,2180,675,312]
    close={r['day']:r for r in snapshots}
    assert [close[d]['games'] for d in (153,154,155)]==[2296,2304,2304]
    assert close[154]['scores']=='f6176f0022c3b7ba142418ad4c9fad0f7a1ad57a7cbc10e72b37143701913607'
    assert close[154]['scores']==close[155]['scores']
    source=rows(folder,'bron')
    assert len(source)==7 and all(q['year']==4 for q in source)
    offers=[q for q in source if q['event']=='pre-offer']
    signed=[q for q in source if q['event']=='pre-decision']
    venlo,pedro,reo,diogo='c28','pfsnfno-0','p8y4czv-6','p8o4raw-7'
    assert [(q['day'],q['due'],q['club'],q['player'],q['prior']) for q in offers]==[
        (92,92,venlo,pedro,'c263'),(152,154,'c98',reo,'c255'),
        (153,154,venlo,reo,'c255'),(154,154,venlo,diogo,'c255')]
    assert all(q['submitted'] and not q['reason'] for q in offers)
    assert [(q['day'],q['player'],q['winner']) for q in signed]==[
        (92,pedro,venlo),(154,reo,venlo),(154,diogo,venlo)]
    for q in signed:
        assert q['offers']==[[r['club'],r['weekly'],r['years'],r['role'],r['signing']]
                             for r in offers if r['player']==q['player']]
    costs={q['player']:{'week':round(1000*q['weekly']),'teken':1000*q['signing'],
                      'jaren':q['years'],'rol':q['role']} for q in offers if q['club']==venlo}
    assert [costs[k]['week']*52 for k in (pedro,reo,diogo)]==[75556,86060,95056]
    side=rows(folder,'naast')
    assert all(r['year']==4 and 147<=r['day']<=154 and r['club']==venlo for r in side)
    assert Counter(q['event'] for q in side)==dict(retention=15,follow=2,negotiation=1,**{'fee-opening':1})
    alternative,=[r for r in side if r['event']=='negotiation']
    assert (alternative['day'],alternative['accepted'],alternative['contract'])==(154,True,0)
    cases=rows(folder,'dagen')
    index={(x['soort'],x['motor'],x.get('vanaf')):x for x in cases}
    assert len(cases)==len(index)==35
    assert all(x['build']==builds[x['motor']] for x in cases)
    real=index['markt','121',153]
    assert real['wedstrijd']==first['roundBuild']
    assert real['herkomst']==[
        '3c06a7f051df9e05b9670e80b037122b6988f1282b336dccf3798303463175af',
        '8c47c5746df4d90ddd87e170d2b7290a5f1b563c4c873a25882cd429ee547971',
        '49e06bdb65e8dfc1b3a6fd3a01b92d6a1582accf97c253252a719a1f06b878ee']
    assert [r['kas'] for r in real['ochtenden']]==[528139,528139,486139]
    assert [r['vergoeding'] for r in real['ochtenden']]==[39000,39000,81000]
    assert len(set(real['ochtenden'][0]['selectie']))==13
    assert all(r['selectie']==real['ochtenden'][0]['selectie'] for r in real['ochtenden'])
    reviewed=[r for r in real['dossier'] if r['stap']=='afweging']
    assert [(r['dag'],r['id'],r['gereserveerd'],r['toekomstig_weekloon']) for r in reviewed]==[
        (153,reo,0,0),(154,diogo,20000,1655)]
    assert [q['dag'] for q in real['ochtenden']]==[153,154,155]
    for motor in names:
        for day in ([153] if motor=='121' else [153,154]):
            case=index['markt',motor,day]
            assert case['bron']==case['herkomst'][0]==real['herkomst'][day-153]
            assert case['slot']==case['herkomst'][-1]
            assert len(case['herkomst'])==len(case['ochtenden'])==156-day
            table=case['stand']
            assert (table['divisie'],table['gepubliceerd'],table['duels'],table['laatste'])==(3,False,56,146)
            assert table['clubs'][-1][0]==venlo and [club[-1] for club in table['clubs'][-2:]]==[15,12]
            assert (table['lager'],table['aftrek'],table['reglementair'])==(8,0,0)
    inputs={}
    for step,player in [('voorstel153',reo),('voorstel154',diogo),('beslissingen',None),('na-eerste',diogo)]:
        data=[index[step,m,None] for m in names]
        assert len({q['bron'] for q in data})==1
        assert all(q['voor']==data[0]['voor'] for q in data)
        inputs[step]=data
        if player:
            assert all(q['speler']==player and q['bod']==costs[player] for q in data)
            assert data[0]['toegelaten'] and not data[0]['reden']
    assert inputs['voorstel153'][0]['bron']=='4bcf16aa6e95c2674bb2ea9b41812b0db65b7bd1334dc2ce3a3fe600b6c77299'
    assert inputs['voorstel154'][0]['bron']=='20e7723282b8fc714b4d3e81da7a29bd8205f0ce92b8aada3358bbefbfedc031'
    answer=inputs['beslissingen'][0]
    assert [q['id'] for q in answer['voor']['getekend']]==[pedro]
    assert [q['id'] for q in answer['na']['getekend']]==[pedro,reo,diogo]
    assert answer['voor']['kas']-answer['na']['kas']==42000
    assert answer['na']['vergoeding']-answer['voor']['vergoeding']==42000
    assert inputs['na-eerste'][0]['voor']['kas']==answer['voor']['kas']-20000
    assert inputs['na-eerste'][0]['voor']['kas']-answer['na']['kas']==22000
    assert real['ochtenden'][-1]['getekend']==answer['na']['getekend']
    recorded=[r for r in real['dossier'] if r['stap']=='indiening' and r['club']==venlo]
    assert [r['id'] for r in recorded]==[reo,diogo]
    for r in recorded:
        assert r['ingediend'] and r['beslisdag']==154
        assert all(r[k]==v for k,v in costs[r['id']].items())
    assert all(alternative['player'] not in r['selectie'] for r in real['ochtenden'])
    for withdrawn in [reo,diogo]:
        for m in ['121','257','correctie']:
            test=index['zonder-'+withdrawn,m,None]
            full=index['beslissingen',m,None]
            assert test['bron']==full['bron'] and test['voor']==full['voor']
            assert test['ingetrokken']==withdrawn
            left=[q for q in test['voor']['open'] if q['id']!=withdrawn or q['naar']!=venlo]
            assert test['naIntrekking']=={**test['voor'],'open':left}
            assert all(q['id']!=withdrawn for q in test['na']['getekend'])
            remaining=diogo if withdrawn==reo else reo
            assert [q['id'] for q in test['na']['getekend']]==[pedro,remaining]
            assert test['na']['kas']==528139-costs[remaining]['teken']
    expected={
        'voorstel153':(627640,(422582,-59592),(272641,-106256)),
        'voorstel154':(636636,(411586,-70588),(261645,-117252)),
        'na-eerste':(722696,(305526,-176648),(155585,-223312))}
    reason='Het bestuur wil meer reserve houden voor seizoen 5.'
    for step,(salary,before,after) in expected.items():
        for q in inputs[step]:
            proper=q['motor']=='correctie'
            refused=proper and step=='na-eerste'
            assert q['vervolgklasse']==(4 if proper else None)
            assert q['inkomen']==(592683 if proper else 746624)
            assert q['toegelaten']==q['begroting']['toegelaten']==(not refused)
            assert q['reden']==q['toestemming']==(reason if refused else '')
            row=q['begroting']['jaar'][1]
            assert (row['S'],row['omzet'],row['loon'])==(5,q['inkomen'],salary)
            assert (row['kas'],row['tegenvaller'])==(after if proper else before)
    for result in inputs['beslissingen']:
        proper=result['motor']=='correctie'
        assert [x['id'] for x in result['na']['getekend']]==([pedro,reo] if proper else [pedro,reo,diogo])
        assert result['na']['kas']==(508139 if proper else 486139)
        assert not result['na']['open']
        rivals=[x for x in result['dossier'] if x['stap']=='geldigheid' and x['club']=='c98']
        assert len(rivals)==1 and rivals[0]['kas']==304271
        # Bij de controle zonder de wijziging voor VVV blijft de klasse van Dresden wel meetellen.
        assert rivals[0]['reden']==(reason if result['build']==fixed else '')
    rivals=rows(folder,'concurrent')
    assert [r['build'] for r in rivals]==[old,base,fixed,fixed]
    assert [r['mode'] for r in rivals]==['121','257','correctie','correctie-zonder-divisiewissel-c98']
    for q in rivals:
        proper=q['mode']=='correctie'
        assert q['bron']==inputs['voorstel154'][0]['bron']
        assert (q['club'],q['land'],q['klasse'],q['kas'],q['loon'])==('c98','Duitsland',4,304271,751296)
        assert q['stand'][-1]==['c98',14,10] and q['stand'][-2][2]==16
        assert not q['gepubliceerd']
        assert q['volgend']==(5 if proper else None)
        assert q['toegelaten']==(not proper) and q['reden']==(reason if proper else '')
        assert (q['inkomen'],q['slot'])==((626785,-276212) if proper else (1144046,145913))
    # De extra waarnemingen veranderen op geen enkele gedeelde dag een byte van de spelwereld.
    selection='p1qmecga-3'
    sparta='px4qkcp-5'
    home='correctie-zonder-divisiewissel-VVV'
    away='correctie-zonder-divisiewissel-c98'
    more=rows(folder,'vervolg')
    paths={(q['motor'],q['vanaf']):q for q in more}
    assert len(more)==len(paths)==7
    expected_paths={
        ('257',153):([sparta,selection,diogo],1750,467767),
        ('correctie',153):([selection,diogo,reo],None,508767),
        (home,153):([sparta,diogo,selection,reo],None,487767),
        (away,153):([selection,diogo],1750,502767),
        ('257',154):([sparta,selection,diogo],1655,467767),
        ('correctie',154):([selection,diogo],1655,502767),
        (home,154):([sparta,selection,diogo],1655,467767)}
    for (mode,day),(order,week,end) in expected_paths.items():
        path=paths[mode,day]
        assert path['build']==(base if mode=='257' else fixed)
        assert path['wedstrijd']=='bb327bc2c757cc5e596f633c904e774d376278c0eefdeb6523310bc153e8f9a6'
        assert path['bron']==path['herkomst'][0]==real['herkomst'][day-153]
        assert path['slot']==path['herkomst'][-1]
        assert len(path['herkomst'])==158-day
        if mode!=away:
            main=index['markt',mode,day]
            assert path['herkomst'][:156-day]==main['herkomst']
        dates=path['ochtenden']
        assert [x['dag'] for x in dates]==list(range(day,158))
        if day==153:
            assert path['dresden']==dict(geldig=bool(week),reden='' if week else reason)
            calls,=[x for x in path['dossier'] if x['dag']==153 and x['stap']=='zoeken' and 'vragen' in x]
            assert not calls['nu'] and not calls['zomer']
            assert calls['vragen']==([reo] if week else [])
            bids=[x for x in path['dossier'] if x['stap']=='indiening' and x['club']==venlo and x['dag']==153]
            assert [(b['id'],b['week'],b['ingediend']) for b in bids]==([(reo,1750,True)] if week else [])
        else:
            assert [x['week'] for x in dates[0]['open'] if x['naar']==venlo and x['id']==reo]==[1655]
        rank,=[x['keuzes'] for x in path['dossier'] if x['dag']==154 and x['stap']=='volgorde']
        assert [x['id'] for x in rank]==order
        assert all(x['voorkeur']>y['voorkeur'] for x,y in zip(rank,rank[1:]))
        giordano=order[0]==sparta
        assert (rank[0]['zomer'],rank[0]['week'],rank[0]['teken'])==(
            (True,2700,35000) if giordano else (False,1325,14000))
        late=[x for x in path['dossier'] if x['stap']=='lopende biedingen']
        assert [x['dag'] for x in late]==([] if giordano else [155,156])
        assert all(x['over']==[dict(id=selection,van='free',dag=156)] for x in late)
        assert dates[-3]['kas']-dates[-2]['kas']==5372
        assert dates[-1]['kas']==end and not dates[-1]['open']
        assert dates[-1]['vergoeding']-dates[0]['vergoeding']==dates[0]['kas']-5372-end
        assert dates[-1]['selectie']==real['ochtenden'][0]['selectie']+([selection] if end==508767 else [])
        assert [(x['id'],x['week'],x['jaren'],x['teken']) for x in dates[-1]['getekend']]==(
            [(pedro,1453,4,7000)]+([(reo,week,4,20000)] if week else [])+([(sparta,2700,1,35000)] if giordano else []))
    completed=rows(folder,'aanstellingen')
    assert [q['vanaf'] for q in completed]==[153,154]
    for q in completed:
        day=q['vanaf']
        path=paths['correctie',day]
        assert q['build']==fixed and q['id']==selection
        assert q['bron']==path['herkomst'][2 if day==153 else 0]
        assert q['slot']==path['slot']
        expected_offer=dict(week=1325,teken=14000,jaren=4)
        assert q['voorstel']==expected_offer
        signed_now=day==153
        assert q['geboekt']==q['kasverschil']==(14000 if signed_now else 0)
        if signed_now:
            assert q['ingeschreven']==dict(naam='Kai Hartmann',**expected_offer,promotie=6900,titel=5800)
        else:
            assert q['ingeschreven'] is None
        assert q['beoordelingen']==[dict(geldig=signed_now,begroting=signed_now,
                                         reden='' if signed_now else reason,**expected_offer)]
    return index


if __name__=='__main__':
    check(Path(sys.argv[1] if len(sys.argv)>1 else 'docs/meting-3.0/venlo40'))
    print('VVV S4 • 7 voorcontractregels, 19 overige marktregels, 24 kalenderstanden, 35 rechtstreekse controles, 4 proeven bij de concurrent, 7 vrije markten en 2 eindbeslissingen.')
