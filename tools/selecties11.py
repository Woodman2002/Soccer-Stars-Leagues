"""Koppel de hele selectie per speler, club en tijdvak aan de gespeelde wedstrijden.

Input comes from tools/simulate.mjs --audit --observer --decisions --compact.
Never advances a game, edits an offer or writes into the observer directory.
"""
import argparse
from collections import Counter,defaultdict
import csv,gzip,json
from datetime import date as calendar_day,timedelta
from pathlib import Path


def read(path):
    with gzip.open(path) as stream:
        return json.load(stream)


def events(src,cache,year):
    """The last day's decisions may be flushed in the next yearly file."""
    own=src/f'season-{year}-events.jsonl.gz'
    extra=src/f'season-{year+1}-events.jsonl.gz'
    stamp=[3,str(src),own.stat().st_size,own.stat().st_mtime_ns,extra.exists()]
    file=cache/f'keuzes-{year}.json.gz'
    if file.exists():
        saved=read(file)
        if saved['stamp']==stamp:
            return saved['rows']
    rows=[]
    for path in [own,extra]:
        if not path.exists():continue
        with gzip.open(path) as stream:
            for line in stream:
                if path==extra and b'"day":0,' not in line[:38] and b'"year":'+str(year+1).encode()+b',' in line[:18]:break
                key=line.split(b'"event":"',1)[1].split(b'"',1)[0]
                if key not in (b'pre-arrival',b'signed',b'transfer-proposal',b'international-offer') and b'"squad":' not in line:continue
                event=json.loads(line)
                if event['year']==year:
                    if key in (b'annual',b'pre-arrival'):continue
                    rows.append(event)
                elif event['year']==year+1 and event['day']==0 and key in (b'annual',b'pre-arrival'):
                    rows.append(event)
    with gzip.open(file,'wt',compresslevel=1) as stream:
        json.dump({'stamp':stamp,'rows':rows},stream,separators=(',',':'),ensure_ascii=False)
    return rows


def moment(year,day):
    return year * 200 + day


def show(date):
    return f'S{date//200} d{date%200}' if date else ''


def ids(rows):
    return [p[0] for p in rows]


def rank(rows):
    # Stable: same order at ties as decision-audit's top(), never a statement
    # that the first player in a tie is the coach's preferred choice.
    return sorted(rows,key=lambda x:-x[1])


def top(rows):
    return sum(x[1] for x in rank(rows)[:5])/5 if len(rows)>=5 else None


def band(place):
    return ('vijf' if place<=5 else 'wissels' if place<=7 else 'groep') if place else ''


def boundary(rows,n):
    return len(rows)>n and rows[n-1][1]==rows[n][1]


def observation(lineups,duels):
    """Match-day squad. Missing or forfeited games are never 90-minute zeros."""
    assert not lineups['missing']
    year=lineups['year']
    results={x['id']:x for x in duels['results'] if x['type']!='intl'}
    assert len(results)==lineups['recorded']+lineups['forfeits']
    for game in lineups['games']:
        match=results.pop(game['id'])
        assert not match.get('forfeit') and match['day']==game['day']
        assert [x['club'] for x in game['teams']]==[match['h'],match['a']]
        for side,team in enumerate(game['teams']):
            available=team['entries']
            all_rows=available+team['unavailable']
            assert len({p['id'] for p in all_rows})==len(all_rows)==team['registered']
            assert sum(p['start'] for p in available)==5
            minutes=sum(p['minutes'] for p in available)
            # Late injury with all changes used. The actual minutes survive.
            # The other team establishes extra time independently.
            maximum=max(sum(p['minutes'] for p in t['entries']) for t in game['teams'])
            length=120 if maximum>450.01 else 90
            short=length*5-minutes
            forced=[x for x in match.get('injuries',[]) if x['s']==side and 'verder met' in x.get('text','')]
            assert -.01<short<length*len(forced)+.01,(year,game['id'],minutes,forced)
            assert all(0<=p['minutes']<=length+.01 for p in available)
            difference=game['score'][side]-game['score'][1-side]
            yield (game,team,length,difference,short)
    assert all(x.get('forfeit') for x in results.values())


def people_by_year(cache,year):
    files=(['before-1-0'] if year==1 else [])+[
        f'before-{year}-17',f'before-{year}-27',f'before-{year}-164',
        f'before-{year}-172-close',f'after-{year}']
    for title in files:
        yield read(cache/f'selectie-{title}.json.gz')


def store(folder,key,rows):
    if not rows:return
    with gzip.open(folder/f'{key}.csv.gz','wt',encoding='utf-8-sig',compresslevel=2,newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]),delimiter=';')
        writer.writeheader()
        writer.writerows(rows)


def wages(value):
    return round(1000*value) if value is not None else None


def catalogue(src,cache,end):
    snapshots={}
    measures=defaultdict(list)
    squads={}
    market=defaultdict(list)
    offers=[]
    notes=Counter()
    games=defaultdict(list)
    appearance=defaultdict(list)
    attendance=[]
    changes=[]
    exits=defaultdict(list)
    grads=set()
    pre=set()
    signed={}
    dates={}
    build=None
    for year in range(1,end+1):
        for poll in people_by_year(cache,year):
            assert poll['schema']==3
            if not build:build,seed=poll['build'],poll['seed']
            assert poll['build']==build and poll['seed']==seed
            date=moment(poll['year'],poll['day'])
            assert date not in snapshots
            if snapshots:
                previous=snapshots[max(snapshots)]
                missing=previous['people'].keys()-poll['people'].keys()
                assert not missing,(date,missing)
            snapshots[date]=poll
            dates[poll['year']]=calendar_day.fromisoformat(poll['start'])
            for key,person in poll['people'].items():
                measures[key].append((date,person))
        def get(stage):
            data=read(src/(f'season-{year}-{stage}.json.gz' if stage!='duels' else f'duels-{year}.json.gz'))
            assert data['year']==year and data['build']==build and data.get('seed',seed)==seed
            return data
        opening=get('opening')['clubs']
        for t,club in opening.items():
            first=[[p['id'],p['rating'],p.get('owner',t),p.get('weekly'),p['contract']] for p in club['roster']]
            if year>1:assert ids(squads[t])==ids(first)
            squads[t]=first
        data=get('players')
        for move in reversed(data['market']):
            assert move[0]==year
            market[move[2]].append(move)
        for grad in data['graduates']:grads.add((year,grad[0],grad[2]))
        lineup=get('lineups')
        notes['reglementair']+=lineup['forfeits']
        for g,team,length,diff,short in observation(lineup,get('duels')):
            t=team['club']
            date=moment(year,g['day'])
            games[t].append((date,g['type'],diff))
            everyone=sorted(team['entries']+team['unavailable'],key=lambda x:-x['rating'])
            ties=Counter(p['rating'] for p in everyone)
            notes['clubduels']+=1
            notes['uitval zonder vervanger']+=short>.01
            for i,p in enumerate(everyone,1):
                key=p['id']
                fit='minutes' in p
                absence=','.join(k for k in ['duty','injured','suspended'] if p.get(k))
                row=dict(jaar=year,dag=g['day'],duel=g['id'],type=g['type'],club=t,naam=team['name'],lengte=round(length),
                         aantal=len(everyone),inzetbaar=len(team['entries']),rang=i,gedeeld=ties[p['rating']]>1,
                         id=key,speler=p['name'],leeftijd=p['age'],rating=p['rating'],beschikbaar=fit,afwezig=absence,
                         basis=p.get('start',False),minuten=p.get('minutes',0),eigenaar=p.get('owner'),rust=p.get('rested'))
                attendance.append(row)
                appearance[t,key].append((date,row))
        for x in events(src,cache,year):
            kind=x['event']
            if kind=='signed':
                signed.setdefault((x['year'],x['player'],x['club']),x)
            if kind=='pre-arrival' and x['registered']:pre.add((x['year'],x['player'],x['club']))
            if kind in ('transfer-proposal','international-offer') and x.get('prior',x.get('from')) in squads:offers.append(x)
            if 'squad' not in x:continue
            t=x['club']
            old=squads[t]
            after=x['squad']
            leave=ids(x['out'])
            enter=ids(x['arrive'])
            assert set(ids(old))-set(leave)==set(ids(after))-set(enter)
            assert set(ids(old))-set(ids(after))==set(leave)
            assert set(ids(after))-set(ids(old))==set(enter)
            assert len(ids(after))==len(set(ids(after)))
            for when,rows in [('before',old),('after',after)]:
                assert x[when]['rating']==top(rows),(t,year,x['day'],kind)
                assert [r[:2] for r in rank(rows)[:5]]==x[when]['five']
            squads[t]=after
            if not (enter or leave):continue
            x['old']=rank(old)
            x['new']=rank(after)
            x['nr']=len(changes)+1
            for key in leave:exits[t,key].append(x)
            changes.append(x)
        for t,club in snapshots[moment(year+1,0)]['clubs'].items():
            assert ids(squads[t])==club['ids'],(t,year,'opening')
        print('S',year,'t/m volgende opening',len(squads),'clubs',len(market),'personen op markt',len(changes),'groepen cumulatief')
    for move in reversed(snapshots[max(snapshots)]['early']):
        assert move[0]==end+1 and move[1]==0
        market[move[2]].append(move)
    print(build,seed,'S1–'+str(end),notes)
    return dict(snapshots=snapshots,measures=measures,games=games,appearance=appearance,changes=changes,exits=exits,
                market=market,offers=offers,grads=grads,dates=dates,signed=signed,pre=pre,attendance=attendance)


def routes(data):
    market=data['market']
    moves=defaultdict(list)
    for player,table in market.items():
        for move in table:
            if move[7]!='Koopoptie':moves[move[0],player,move[5]].append(move)
    joined=set()
    options=set()
    for change in data['changes']:
        year,day,team=change['year'],change['day'],change['club']
        incoming={}
        for p in ids(change['arrive']):
            key=(year,p,team)
            choices=[m for m in moves.get(key,[]) if tuple(m) not in joined and 0<=day-m[1]<=1]
            assert len(choices)<=1,(key,choices)
            move=choices[0] if choices else None
            if move:joined.add(tuple(move))
            if key in data['pre'] and change['event']=='annual':route='voorcontract'
            elif move:route=move[7]
            elif key in data['grads']:route='opleiding'
            else:
                # A purchase option changes ownership, not playing club.
                last=next((x for x in reversed(data['exits'][team,p]) if x['nr']<change['nr']),None)
                previous=next((row for date,row in reversed(data['measures'][p]) if date<moment(year,day)),{})
                loans=[m for m in market.get(p,[]) if m[4]==team and m[7]=='Huur' and
                       (m[0],m[1])<(year,day) and (not last or (m[0],m[1]+1)>=(last['year'],last['day']))]
                if previous.get('owner')==team or loans:route='terug uit huur'
                elif change['event']=='annual' and p.startswith('herstart-') and not previous:
                    # restartSquad42 creates new IDs only after dissolution.
                    prior=data['snapshots'][moment(year-1,172)]['clubs'][team]
                    assert prior['insolvent'] and not prior['ids'],(year,team,p)
                    route='proeftraining bij doorstart'
                else:route='overige instroom'
            incoming[p]=(route,move)
        change['incoming']=incoming
    for p,table in market.items():
        for m in table:
            if m[5] not in data['snapshots'][200]['clubs']:continue
            if m[7]=='Koopoptie':
                assert any(x[5]==m[5] and x[7]=='Huur' and (x[0],x[1])<(m[0],m[1]) for x in table),(p,m)
                options.add(tuple(m))
            else:assert tuple(m) in joined,m
    print('Markt met aankomst',len(joined),'koopopties zittende speler',len(options))


def age_on(data,key,year,day):
    birth=next((x.get('birth') for n,x in data['measures'][key] if x.get('birth')),None)
    if not birth:return None
    d=data['dates'][year]+timedelta(days=day)
    return d.year-birth[0]-int(d.month*100+d.day<birth[1])


def visits(data):
    rows=[]
    for x in data['changes']:
        t=x['club']
        year=x['year']
        day=x['day']
        date=moment(year,day)
        group=data['snapshots'][moment(year,0)]['clubs'][t]
        a,b=x['old'],x['new']
        old,now=ids(a),ids(b)
        arrive=ids(x['arrive'])
        leave=ids(x['out'])
        # When one arrival is stamped during the next morning scan,
        # attribute the displaced player's minutes to the real transfer day.
        only=x['incoming'][arrive[0]][1] if len(arrive)==1 and not leave else None
        for key in dict.fromkeys(old+now):
            source=old.index(key)+1 if key in old else None
            target=now.index(key)+1 if key in now else None
            row=(b[target-1] if target else a[source-1])
            route,move=x['incoming'].get(key,('',None))
            start=moment(year,(move or only)[1]) if move or only else date
            end=next((change for change in data['exits'][t,key] if change['nr']>=x['nr']),None)
            stop=moment(end['year'],end['day']) if end else 10**8
            # The opening is observed after annual arrivals but before first
            # day business. On other dates read the morning before choices.
            sequence=data['measures'][key]
            loc=[(n,r) for n,r in sequence if r['kind']=='club' and r['club']==t]
            # A pre-transfer reading belongs to the current spell only.
            previous_exit=next((change for change in reversed(data['exits'][t,key]) if change['nr']<x['nr']),None)
            lower=moment(previous_exit['year'],previous_exit['day']) if previous_exit else -1
            before=[(n,r) for n,r in loc if n>lower and (n<start or n==start and x['event']!='annual')]
            after=[(n,r) for n,r in loc if (n>start or n==start and x['event']=='annual') and
                   (n<stop or n==stop and end['event']!='annual')]
            prev_date,prev=before[-1] if before and source else (None,{})
            first_date,first=after[0] if after and target else (None,{})
            last_date,last=after[-1] if after and target else (None,{})
            seen=next((p for d,p in reversed(sequence) if d//200==year),None)
            age=age_on(data,key,year,start%200)
            # Keep all actual minutes until the first subsequent departure,
            # even if the player later returns to this same employer.
            samples=data['appearance'][t,key]
            duels=[r for n,r in samples if start<=n<=stop] if target else []
            # Count a later sale by the employer only while it holds
            # the contract. Lending a player does not transfer ownership.
            ownership=next((m for m in data['market'].get(key,[]) if m[7]!='Huur' and
                            moment(m[0],m[1])>=(start if target else start-1) and m!=move),None)
            sale=ownership if ownership and ownership[4]==t and ownership[7] in ('Transfer','Koopoptie') and row[2]==t else None
            tie5=boundary(a,5) or boundary(b,5)
            tie7=boundary(a,7) or boundary(b,7)
            rows.append(dict(
                groep=x['nr'],jaar=year,dag=day,actie=x['event'],club=t,naam=group['name'],klasse=group['division'],
                samen=len(arrive),uit=len(leave),ratingwijzigingen=len(x['change']),
                voor=top(a),na=top(b),gelijk5=tie5,gelijk7=tie7,
                id=key,speler=(seen or sequence[0][1])['name'],leeftijd=age,plaats=source,nieuw=target,
                eerder=band(source),nu=band(target),rating=row[1],eigenaar=row[2],weekloon=wages(row[3]),jaren=row[4],
                instroom=route,prijs=wages(move[6]) if move else None,transactie=move[1] if move else None,
                voorstand=show(prev_date),oude_rol=prev.get('role'),oude_tevredenheid=prev.get('satisfaction'),
                eerste_stand=show(first_date),rol=first.get('role'),tevredenheid=first.get('satisfaction'),
                laatste_stand=show(last_date),laatste_rol=last.get('role'),later_loon=wages(last.get('weekly')),
                later_tevreden=last.get('satisfaction'),verzoek=last.get('asked'),
                gevolgd=len(duels),minuten=round(sum(r['minuten'] for r in duels),4),
                beschikbaar=sum(r['beschikbaar'] for r in duels),basis=sum(r['basis'] for r in duels),
                vertrek=show(stop) if end else None,verkoop=show(moment(*sale[:2])) if sale else None,
                opbrengst=wages(sale[6]) if sale else None,koper=sale[5] if sale else None))
    return rows


def summary(data,rows):
    print('Instroom',Counter(r['instroom'] for r in rows if r['instroom']))
    print('Ontbrekende leeftijd',sum(not r['leeftijd'] for r in rows))
    print('Spelersrang',Counter((r['eerder'],r['nu']) for r in rows if r['eerder']!=r['nu']))
    print('Per clubwijziging ontbreekt naam, later meetpunt of later duel',sum(not r['speler'] for r in rows),
          sum(not r['eerste_stand'] for r in rows if r['nieuw']),sum(not r['gevolgd'] for r in rows if r['nieuw']))
    print('Kandidaten met meerdere vertrekken',sum(len(xs)>1 for xs in data['exits'].values()))
    print('Wedstrijddagen')
    for rank_value in [5,6,7]:
        group=[r for r in data['attendance'] if r['rang']==rank_value]
        print(rank_value,len(group),sum(r['beschikbaar'] for r in group),sum(r['basis'] for r in group),
              sum(r['minuten']>0 for r in group),round(sum(r['minuten'] for r in group),1),Counter(r['afwezig'] for r in group if not r['beschikbaar']))


def main():
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron',type=Path)
    parser.add_argument('doel',type=Path)
    parser.add_argument('jaren',type=int)
    args=parser.parse_args()
    src=args.bron.resolve()
    out=args.doel.resolve()
    assert args.jaren>0 and not out.is_relative_to(src)
    data=catalogue(src,out,args.jaren)
    transitions(src,out,data)
    age_groups(out,data)
    routes(data)
    rows=visits(data)
    summary(data,rows)
    strengthen(data,rows,out)
    clubs(data,out)
    store(out,'opstellingen',data['attendance'])
    store(out,'mutaties',rows)




def registration(src,year,teams):
    output={}
    with gzip.open(src/f'continuity-{year}.jsonl.gz') as stream:
        for line in stream:
            if b'"registration"' not in line[:55]:continue
            row=json.loads(line)
            if row[0]!=year or row[2]!='registration':continue
            assert row[1]==17 and row[3] not in output
            players={x[0]:x for x in row[21]}
            assert len(players)==len(row[21])
            assert sum(x[5] for x in players.values())==row[10]
            output[row[3]]=dict(players=players,pending=bool(row[9]))
    assert set(output)==set(teams)
    people=[i for t in output.values() for i in t['players']]
    assert len(people)==len(set(people))
    return output


def transitions(src,out,data):
    snapshots=data['snapshots']
    end=max(snapshots)//200-1
    forecasts=[]
    transfers=[]
    for year in range(1,end+1):
        info=snapshots[moment(year,0)]['clubs']
        actual=registration(src,year,info)
        for previous in [moment(year-1,17),moment(year-1,164),moment(year,0),moment(year,17)]:
            if previous not in snapshots:continue
            for team,group in snapshots[previous]['clubs'].items():
                estimate=group.get('predictions',{}).get(str(year))
                if not estimate:continue
                expected=set(estimate['rights'])
                result=actual[team]['players']
                after=set(result)
                out_ids=expected-after
                entered=after-expected
                assert len(after)==len(expected)-len(out_ids)+len(entered)
                forecasts.append(dict(jaar=year,peildatum=show(previous),club=team,naam=group['name'],
                    verwacht=len(expected),ontbreekt=len(out_ids),extra=len(entered),werkelijk=len(after),
                    inzetbaar_verwacht=len(estimate['fit']),inzetbaar=sum(x[5] for x in result.values()),
                    wacht=actual[team]['pending'],weg=' '.join(sorted(out_ids)),nieuw=' '.join(sorted(entered)),
                    reden=' | '.join(k+' '+note for k,note in estimate['rows'] if k in out_ids or k in entered)))
        close=snapshots[moment(year,172)]
        summer=snapshots[moment(year+1,0)]
        for team,observed in actual.items():
            first=observed['players']
            later=set(close['clubs'][team]['ids'])
            next_year=set(summer['clubs'][team]['ids'])
            for key in sorted(first.keys()|later|next_year):
                at_entry=first.get(key)
                last=close['people'].get(key,{})
                then=summer['people'][key]
                transfers.append(dict(jaar=year,club=team,naam=info[team]['name'],id=key,speler=then['name'],
                    ingeschreven=key in first,bij_slot=key in later,volgend=key in next_year,
                    contract=at_entry[2] if at_entry else None,huur=at_entry[4] if at_entry else None,
                    aflopend=bool(at_entry and at_entry[2]==1 and not at_entry[4]),
                    tussentijds=key in later and key not in first,
                    slotstatus=last.get('kind'),slotclub=last.get('club'),slotcontract=last.get('contract'),
                    vervolgstap=then['kind'],nieuwe_club=then.get('club'),nieuw_contract=then.get('contract')))
        section=[r for r in transfers if r['jaar']==year]
        print('Bezetting',year,*(sum(r[k] for r in section) for k in ['ingeschreven','bij_slot','volgend']),
              'aflopend',Counter((r['bij_slot'],r['volgend']) for r in section if r['aflopend']),
              'nieuw',Counter(r['volgend'] for r in section if r['tussentijds']))
    for year,date in sorted({(x['jaar'],x['peildatum']) for x in forecasts}):
        section=[r for r in forecasts if r['jaar']==year and r['peildatum']==date]
        print('Raming',date,'→ S'+str(year),*(sum(r[k] for r in section) for k in ['verwacht','ontbreekt','extra','werkelijk','inzetbaar_verwacht','inzetbaar']),
              'onder vijf',sum(r['inzetbaar_verwacht']<5 for r in section),sum(r['inzetbaar']<5 for r in section))
    store(out,'inschrijving',forecasts)
    store(out,'aansluiting',transfers)


def age_groups(out,data):
    jobs=defaultdict(list)
    for row in data['attendance']:
        jobs[row['id']].append(row)
    people=[]
    for key,dates in data['measures'].items():
        first=dates[0][1]
        school=next((x.get('school') for _,x in reversed(dates) if x.get('school')),[])
        last=dates[-1][1]
        observed=[(n,x) for n,x in dates if x['kind']=='club']
        earliest=observed[0][1] if observed else {}
        watched=jobs[key]
        full=next((n for n,x in dates if x['kind']=='gestopt'),None)
        contract_year=school[3] if len(school)>4 and school[4] else None
        sign=data['signed'].get((contract_year,key,school[4])) if contract_year else None
        if sign:
            actual=age_on(data,key,contract_year,sign['day'])
            assert actual is None or actual==sign['age'],(key,contract_year,sign['day'],actual,sign['age'])
        people.append(dict(id=key,speler=first['name'],eerste=show(dates[0][0]),status=first['kind'],leeftijd=first['age'],
            speelverleden=first.get('exposure'),opleiding=school[0] if school else None,lichting=school[1] if school else None,
            contractjaar=contract_year,club=school[4] if contract_year else None,contractdag=sign['day'] if sign else None,contractleeftijd=sign['age'] if sign else None,
            eerste_club=earliest.get('club'),eerste_leeftijd=earliest.get('age'),eerste_duur=earliest.get('contract'),
            debuut=last.get('first'),debuutleeftijd=last.get('debutAge'),duels=sum(x['minuten']>0 for x in watched),
            basis=sum(x['basis'] for x in watched),bank=sum(x['beschikbaar'] and not x['basis'] for x in watched),
            minuten=round(sum(x['minuten'] for x in watched),3),laatste=last['kind'],einde=show(full),laatste_leeftijd=last['age']))
    points=[]
    for date,obs in data['snapshots'].items():
        if date%200!=27:continue
        for t,club in obs['clubs'].items():
            players=obs['people']
            ranking=sorted(club['ids'],key=lambda x:-players[x]['rating'])
            for i,k in enumerate(ranking,1):
                p=players[k]
                active=[r for r in jobs[k] if r['jaar']==date//200 and r['club']==t]
                points.append(dict(jaar=date//200,club=t,id=k,naam=p['name'],leeftijd=p['age'],rang=i,groep=band(i),
                                   duur=p['contract'],gehuurd=bool(p.get('owner')),verleden=p.get('exposure'),
                                   opleiding=(p.get('school') or [None])[0],basis=sum(r['basis'] for r in active),
                                   inval=sum(r['minuten']>0 and not r['basis'] for r in active),
                                   bank=sum(r['beschikbaar'] and r['minuten']==0 for r in active),
                                   minuten=round(sum(r['minuten'] for r in active),3)))
    for year in sorted(set(r['jaar'] for r in points)):
        for place in ['vijf','wissels','groep']:
            section=[r for r in points if r['groep']==place and r['jaar']==year]
            averages=[round(sum(r[k] for r in section)/len(section),2) for k in ('leeftijd','duur','basis','minuten')]
            print('Generaties',year,place,len(section),*averages,'opgeleid',sum(bool(r['opleiding']) for r in section))
    print('Uitstroom uit carrièrebestand',Counter((r['status'],r['contractjaar'] or 'geen vastgesteld eerste contract') for r in people if r['einde']))
    print('Opleiding',Counter(r['contractjaar'] for r in people if r['opleiding']))
    print('Leeftijd bij eerste profcontract',Counter(r['contractleeftijd'] for r in people if r['contractjaar']))
    store(out,'leeftijden',points)
    store(out,'loopbanen',people)



def strengthen(data,rows,out):
    groups=defaultdict(list)
    for r in rows:groups[r['groep']].append(r)
    promotions=[]
    bench=[]
    for nr,team in groups.items():
        first=team[0]
        if first['ratingwijzigingen'] or first['gelijk5']:continue
        if first['samen']==1 and first['uit']==0:
            arrival=next(r for r in team if r['instroom'])
            if arrival['instroom']=='terug uit huur':continue
            lower=next((r for r in team if r['eerder']=='vijf' and r['nu']!='vijf'),None)
            if lower:
                assert arrival['nu']=='vijf'
                talent=[r for r in team if r['plaats'] and r['leeftijd'] is not None and r['leeftijd']<=20]
                bench.append(dict(groep=nr,jaar=first['jaar'],club=first['club'],naam=first['naam'],
                    nieuw=arrival['id'],route=arrival['instroom'],aanwinst_minuten=arrival['minuten'],uit_vijf=lower['id'],
                    duels=lower['gevolgd'],beschikbaar=lower['beschikbaar'],basis=lower['basis'],minuten=lower['minuten'],
                    verkoop=lower['verkoop'],jong=' '.join(r['id'] for r in talent),
                    jong_minuten=round(sum(r['minuten'] for r in talent),3) if talent else None))
        elif first['samen']==0 and first['uit']==1:
            departure=next(r for r in team if not r['nieuw'])
            if departure['eerder']!='vijf':continue
            reserve=next((r for r in team if r['plaats']==6 and r['nu']=='vijf'),None)
            if reserve:
                promotions.append(dict(groep=nr,jaar=first['jaar'],club=first['club'],naam=first['naam'],
                    weg=departure['id'],leeftijd=departure['leeftijd'],prijs=departure['opbrengst'],
                    opgeschoven=reserve['id'],beschikbaar=reserve['beschikbaar'],basis=reserve['basis'],
                    minuten=reserve['minuten'],sterkte=round(first['na']-first['voor'],1)))
    print('Wissel zonder gedeelde grens',len(bench),'gevolgd',sum(r['duels']>0 for r in bench),
          'met jong talent',sum(bool(r['jong']) and r['duels']>0 for r in bench),
          'latere verkoop',sum(bool(r['verkoop']) and r['duels']>0 for r in bench),
          'nul minuten ondanks inzetbaarheid',sum(r['beschikbaar']>0 and not r['minuten'] for r in bench))
    print('Zesde schuift op',len(promotions),'later gestart',sum(r['basis']>0 for r in promotions))
    store(out,'wissels',bench)
    store(out,'zesde',promotions)


def clubs(data,out):
    snapshots=data['snapshots']
    replacements=[]
    enquiries=[]
    for year in range(1,max(snapshots)//200):
        opening=snapshots[moment(year,0)]
        closing=snapshots[moment(year,172)]
        prior=snapshots.get(moment(year-1,0))
        def top_order(poll,t):
            team=poll['clubs'][t]
            return rank([(k,poll['people'][k]['rating']) for k in team['ids']])
        clubs=opening['clubs']
        scores=defaultdict(list)
        for t,club in clubs.items():
            value=top(top_order(opening,t))
            if club['division']==1 and value is not None:scores[club['country']].append(value)
        for t,club in clubs.items():
            before=top_order(opening,t)
            value=top(before)
            if club['division']!=1 or value is None:continue
            if sum(q>value for q in scores[club['country']])>1:continue
            after=top_order(closing,t)
            old=set(ids(before))
            new=set(ids(after))
            gone=[k for k in ids(before)[:5] if k not in new]
            joined=[k for k in ids(after)[:5] if k not in old]
            total=top(after)
            replacements.append(dict(jaar=year,club=t,naam=club['name'],land=club['country'],opening=value,slot=total,
                verschil=round(total-value,2) if total is not None else None,uit=len(gone),in_vijf=len(joined),
                vertrokken=' '.join(gone),nieuw=' '.join(joined),gedeeld=boundary(before,5) or boundary(after,5)))
        if not prior:continue
        for x in data['offers']:
            if x['year']!=year:continue
            t=x.get('prior',x.get('from'))
            if t not in prior['clubs'] or t not in clubs:continue
            a,b=prior['clubs'][t],clubs[t]
            if a['division']<=b['division']:continue
            key=x['player']
            arrived=next((m for m in data['market'].get(key,[]) if m[0]==year and m[1]>=x['day'] and
                m[4]==t and m[5]==x['club']),None)
            enquiries.append(dict(jaar=year,dag=x['day'],bron=x['event'],club=t,naam=b['name'],oud=a['division'],
                nieuw=b['division'],id=key,leeftijd=x['age'],koper=x['club'],bod=wages(x.get('fee')),
                bewaard=x.get('held'),weigering=x.get('refused'),overgang=arrived[7] if arrived else None,
                prijs=wages(arrived[6]) if arrived else None))
    focus=[r for r in replacements if r['uit']]
    print('Sterkste clubs',len(replacements),'vertrekkers',len(focus),
          'nieuwe spelers in vijf',sum(r['in_vijf']>0 for r in focus),
          'sterker',sum((r['verschil'] or 0)>0 for r in focus),'gelijk',sum(r['verschil']==0 for r in focus),
          'zwakker',sum((r['verschil'] or 0)<0 for r in focus))
    print('Promovendi met aanvragen',len({(r['jaar'],r['club']) for r in enquiries}),len(enquiries),
          'binnenlands tijdelijk vastgehouden',sum(bool(r['bewaard']) for r in enquiries))
    store(out,'vervanging',replacements)
    store(out,'belangstelling',enquiries)


if __name__=='__main__':main()
