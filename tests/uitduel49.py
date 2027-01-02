"""S-040/041 · vanuit het analysecentrum een eigen uitvariant spelen."""
from gzip import decompress
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from mobile import match_record,act,Touch,pitch,center
from facilities import load,tap

def trial(browser,folder):
    source=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=source['w']
    # Two real, public results in the passive 2.48 reference run on the
    # identical schedule. The test only needs these two match sheets.
    results=[
     (27,'c6',[2,3],[[19,19,3,3,0,0,10,2,1,4,0],[19,18,6,5,1,1,12,1,3,3,0]],[1240,2332,2548,5115,5364]),
     (34,'c7',[4,1],[[19,19,8,6,2,0,13,0,4,4,0],[19,19,3,1,2,1,8,2,2,5,2]],[1040,2750,4406,4940,5064])]
    for day,team,sc,stats,grid in results:
        f=next(x for x in w['fixtures'] if x['h']=='c4' and x['a']==team and x['day']==day)
        f.update(sc=sc,stats=stats,openingGrid=[[1340,3569,3631,4952,5708],grid])
    w['day']=w['prepared']=48
    group=w['teams']['c0']['roster']
    ids=[group[i]['id'] for i in [3,0,6,2,4]]
    points=[[.113234,.51],[.191237,.1654321],[.22,.81],[.3946,.34],[.43218,.74]]
    name='Flanken afdekken'
    w['formationBook'][name]=points
    w['formationPlayers22']={name:ids}
    backup=folder/'tegenstander.json'
    backup.write_text(json.dumps(source))
    with install(browser,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=390,height=844))
        load(p,backup)
        p.set_default_timeout(12000)
        get=p.locator
        tap(p,'tab:Menu')
        tap(p,'go15:Tactiek:')
        tap(p,'go15:Tactiek:Voorbereiding')
        tap(p,'opposition')
        expect(get('.op37 section')).to_contain_text('23 van 38')
        expect(get('.op37 section')).to_contain_text('6 voor en 4 tegen')
        expect(get('.op37 section')).to_contain_text('0 van de 2')
        get('.field37 [aria-label^="Oudere"]').tap()
        expect(get('.field37')).to_contain_text('2 / 2')
        tap(p,'prep')
        tap(p,'tactics:prep')
        get('#choices22 [data-layout="'+name+'"]').first.tap()
        for i,k in enumerate([3,0,6,2,4]):
            expect(get(f'#starter22 [data-assignment="{i}"] .person345 span')).to_have_attribute('title',group[k]['name'])
        def read():
            return get('#formation [data-slot]').evaluate_all('xs=>xs.map(e=>[e.style.left,e.style.top])')
        before=read()
        first=get('#formation [data-slot="0"]')
        first.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        xy=center(first)
        Touch(p).drag(xy,(xy[0]+23,xy[1]))
        assert read()!=before
        get('#editTools17 [data-edit17=undo]').tap()
        assert read()==before
        # Bewaar dezelfde vijf in een tweede, gespiegeld plan. De startploeg
        # voor de wedstrijd blijft de eerste variant.
        copy='Flanken omgedraaid'
        expect(get('#book49')).to_have_text('Opgeslagen (1)')
        expect(get('#settings345')).to_contain_text('Tactiek')
        get('#editTools17 [data-edit17=mirror]').tap()
        get('#new17').tap()
        expect(get('#formname')).to_be_focused()
        get('#formname').fill(copy)
        get('#submit345').tap()
        expect(get('#book49')).to_have_text('Opgeslagen (2)')
        expect(get('#choices22 [data-manage]')).to_have_count(2)
        get('#choices22 [data-layout="'+name+'"]').first.tap()
        assert read()==before
        get('#once17').tap()
        expect(get('.fixture17')).to_contain_text(name)
        tap(p,'close')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'klaar.gz')
        assert after['formationBook'][name]==points
        assert after['formationBook'][copy]==[[x,1-y] for x,y in points]
        assert after['formationPlayers22'][copy]==ids
        plan=next(x for x in after['fixtures'] if x.get('start17'))['start17']
        assert plan==dict(name=name,points=points,ids=ids,club='c0')
        assert p.reload().from_service_worker
        get('.hero31 [data-act^="load:"]').first.tap()
        tap(p,'cplay')
        act(p,'pause')
        act(p,'exitlive')
        expect(get('.bar15')).to_be_visible(timeout=30000)
        m=match_record(p,key='match/'+after['id'])
        assert m['teams'][1]['id']=='c0' and m['teams'][0]['id']=='c4'
        assert [m['teams'][1]['roster'][i]['id'] for i in m['on'][1]]==ids
        assert m['active21'][1]['points']==points and m['active21'][1]['name']==name
        assert not m['count'] and m['kick']
        for k,(x,y) in enumerate(points):
            b=m['board'][5+k]
            assert b['x']==(1-x)*840 and b['y']==(1-y)*480
        print('Uit bij',m['teams'][0]['name'],'na 23 van 38 bandzetten. Vijf spelers en tien coördinaten exact gelijk aan het herladen plan.')

        # Place a direct shooting drill in this disposable copy. The restart
        # and halftime are the game's normal code. Never enter a result.
        key='match/'+after['id']
        p.evaluate('''key=>new Promise((resolve,reject)=>{
         const req=indexedDB.open('soccer-stars-leagues-v1',1);
         req.onsuccess=()=>{
          const db=req.result,tx=db.transaction('records','readwrite'),st=tx.objectStore('records'),q=st.get(key);
          q.onsuccess=()=>{
           const s=q.result,m=s.m;
           const pos=[[92,245],[205,85],[202,390],[340,330],[475,248],[770,356],[675,82],[684,404],[605,348],[575,146],[605,248]];
           pos.forEach(([x,y],i)=>Object.assign(m.board[i===10?10:(i+5)%10],{x:840-x,y:480-y}));
           m.kick=false;m.first=0;m.turn=1;m.clock.elapsed=m.clock.regular/2-1200;m.clock.aim=0;
           st.put(s,key)
          };
          tx.oncomplete=()=>{db.close();resolve(true)};tx.onabort=()=>reject(tx.error)
         }
        })''',key)
        tap(p,'cplay')
        act(p,'plan21')
        expect(get('#plan21 .hint21')).to_contain_text('aftrap na een goal of rust')
        expect(get('#bookLive49 option')).to_have_count(3)
        get('#liveEdit17 [data-edit17=mirror]').tap()
        get('#bookLive49').select_option(name)
        expect(get('#next17')).to_have_text(name)
        get('#bookLive49').select_option(copy)
        expect(get('#next17')).to_have_text(copy)
        expect(get('#commit21')).to_have_text('Verder')
        get('#commit21').tap()
        act(p,'pause')
        act(p,'exitlive')
        expect(get('.bar15')).to_be_visible(timeout=30000)
        staged=match_record(p,key=key)
        assert staged['pending21'][1]['name']==copy
        mirrored=staged['pending21'][1]['points']
        assert all(abs(q[1]+r[1]-1)<1e-10 and q[0]==r[0] for q,r in zip(mirrored,points))
        assert staged['active21'][1]['points']==points
        for key_name in ['on','subs','used']:
            assert staged[key_name][1]==m[key_name][1]
        assert staged['board'][9]['x']==365
        def verify(stage):
            for key_name in ['on','subs','used']:
                assert stage[key_name][1]==m[key_name][1]
            assert stage['active21'][1]['points']==mirrored
            assert not stage['pending21'][1]
            for i,(x,y) in enumerate(mirrored):
                b=stage['board'][5+i]
                assert b['x']==(1-x)*840 and b['y']==(1-y)*480,(i,b)
        assert p.reload().from_service_worker
        get('.hero31 [data-act^="load:"]').first.tap()
        tap(p,'cplay')
        expect(get('#board')).to_be_visible()
        field=pitch(p)
        Touch(p).drag(field(365,232),field(545,232))
        expect(get('#goalbanner')).to_be_visible(timeout=10000)
        expect(get('#score')).to_have_text('0 – 1')
        act(p,'goalShape17')
        expect(get('#plan21')).to_contain_text('AFTRAP NA DOELPUNT')
        verify(match_record(p,key=key))
        get('#commit21').tap()
        expect(get('#turn')).to_have_text('Rust',timeout=35000)
        act(p,'second')
        expect(get('#clock')).to_contain_text('H2')
        act(p,'pause')
        act(p,'exitlive')
        expect(get('.bar15')).to_be_visible(timeout=30000)
        half=match_record(p,key=key)
        assert half['half']==2
        verify(half)
        assert p.reload().from_service_worker
        get('.hero31 [data-act^="load:"]').first.tap()
        tap(p,'cplay')
        act(p,'pause')
        verify(match_record(p,key=key))
        print('Na slepen en direct ongedaan, gewijzigd tijdens duel, herladen, echte goal, aftrap, rust en herladen zijn de vijf plekken exact bewaard.')
if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp))
        finally:browser.close()
