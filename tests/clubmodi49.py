"""Controleer de uitgepakte ZIP offline in alle spelmodi met een clubkeuze buiten de carrière."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from mobile import act,seed_next_draw
from lab_en_beker import records
from vriendenbeker import board,start,saved,load
from oefenslot import save
from clubwissels49 import cases

ids=[row[0] for row in cases]
names=[row[2] for row in cases]
ratings=[69,69,70]
old={'c66','c67','c133'}

def pick(p,field,i):
    box=p.locator('.picker[data-field="'+field+'"]')
    box.locator('[data-act="pickroot"]').tap()
    box.locator('[data-act^="pickleague:"]').filter(has_text=cases[i][1]).tap()
    box.locator('[data-act^="pickdivision:"]').nth(2).tap()
    items=box.locator('[data-act^="pickteam:"]')
    assert items.count()==8
    values=[int(t) for t in items.locator('strong').all_text_contents()]
    assert values==sorted(values,reverse=True)
    if i<2:assert items.locator('span').all_text_contents()[-3:]==names[:2]+['Middlesbrough']
    act(p,'pickteam:'+ids[i])
    expect(box.locator('input')).to_have_value(ids[i])
    expect(box.locator('.picked')).to_contain_text(names[i])
    expect(box.locator('img')).to_have_attribute('src','./logos/'+cases[i][3]+'.webp')

def verify(t,i):
    assert (t['id'],t['name'],t['rating'],t['logo'])==(ids[i],names[i],ratings[i],'./logos/'+cases[i][3]+'.webp')
    assert len(t['roster'])>=5

def photo(p,folder,name):
    if folder:p.screenshot(path=folder/(name+'.png'),animations='disabled')

def free(p,mode,a,b,rule,folder):
    act(p,'setup:'+mode)
    pick(p,'homeclub',a)
    pick(p,'awayclub',b)
    if rule:p.select_option('#dueltype',rule)
    seed_next_draw(p,2491003)
    act(p,'newfree')
    if mode=='training':act(p,'scenario:direct')
    if rule=='pen':
        order=[]
        for _ in range(2):
            expect(p.locator('.penClub21 h2')).to_be_visible()
            order.append(p.locator('.penClub21 h2').inner_text())
            act(p,'pen:order')
        assert sorted(order)==sorted([names[a],names[b]])
        act(p,'pen:commit')
        act(p,'pen:ready')
    expect(p.locator('#board')).to_be_visible(timeout=30000)
    if rule!='pen':
        for side,i in enumerate([a,b]):
            label=p.locator('.team22 b').nth(side)
            expect(label).to_have_attribute('aria-label',names[i])
            assert label.inner_text() in (names[i],['Ipswich','Hull','Deportivo'][i],['IPS','HUL','DEP'][i])
            assert label.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    photo(p,folder,mode+'-'+str(rule or 'oefening'))
    save(p)
    lab=mode=='training'
    key='match/training' if lab else 'match/free'
    state=records(p,True)[key]
    m=state['m']
    for i,t in zip([a,b],m['teams'],strict=True):verify(t,i)
    assert m['public41']==[ratings[a],ratings[b]]
    assert state['controls']==([0] if mode=='quick' else [0,1])
    assert p.reload().from_service_worker
    act(p,'resumelab' if lab else 'resumefree')
    expect(p.locator('body')).to_have_class('match',timeout=30000)
    save(p)
    again=records(p,True)[key]['m']
    assert [t['id'] for t in again['teams']]==[ids[a],ids[b]]
    assert again['seed']==m['seed']
    print(mode,rule,names[a],names[b],'hervat',flush=True)

def custom(p,folder,tmp):
    act(p,'setup:custom')
    for _ in range(4):act(p,'removeclub:0')
    for i in range(3):
        pick(p,'addition',i)
        act(p,'addclub')
    act(p,'addclub')
    expect(p.locator('#sheet [data-act^="removeclub:"]')).to_have_count(4)
    photo(p,folder,'competitie')
    act(p,'newcustom')
    expect(p.locator('.bar15')).to_contain_text(names[0])
    act(p,'advance')
    expect(p.locator('[data-act="cplay"]').first).to_be_visible(timeout=30000)
    act(p,'csim')
    expect(p.locator('#sheet')).to_contain_text('Wedstrijduitslag',timeout=90000)
    act(p,'close')
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=60000)
    w=export(p,tmp/'competitie.gz',download_timeout=90000)
    assert len(w['teams'])==4 and not old.intersection(w['teams'])
    for i,id in enumerate(ids):
        verify(w['teams'][id],i)
        assert sorted(f['a'] for f in w['fixtures'] if f['h']==id)==sorted(set(w['teams'])-{id})
        assert sorted(f['h'] for f in w['fixtures'] if f['a']==id)==sorted(set(w['teams'])-{id})
    assert any(f.get('sc') for f in w['fixtures'])
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text(names[0])
    print('Eigen competitie met 4 deelnemers en 12 duels hervat',flush=True)

def friends(p,folder,manual):
    act(p,'friendsCup')
    p.select_option('#friendCount','3')
    if manual:p.select_option('#friendOrder','entered')
    for i,id in enumerate(ids):
        field=p.locator('#friendClub'+str(i))
        clubs=field.locator('option[value^="c"]').evaluate_all("els=>els.map(e=>e.value)")
        assert len(clubs)==len(set(clubs))==272 and not old.intersection(clubs)
        assert clubs[clubs.index(ids[0]):clubs.index(ids[0])+3]==ids[:2]+['c56']
        field.select_option(id)
    act(p,'drawFriends')
    board(p)
    photo(p,folder,'vrienden-'+str(manual))
    state=records(p)['friends-cup']
    assert {q['id'] for q in state['players']}==set(ids)
    start(p)
    expect(p.locator('#friendReady')).to_be_visible(timeout=30000)
    m=saved(p)
    act(p,'exitlive')
    board(p)
    load(p)
    start(p)
    expect(p.locator('#friendReady')).to_be_visible(timeout=30000)
    assert saved(p)==m
    for t in m['teams']:verify(t,ids.index(t['id']))
    if manual:assert [t['id'] for t in m['teams']]==ids[:2]
    print('Vriendenbeker',('vaste volgorde' if manual else 'loting'),[t['name'] for t in m['teams']],'hervat',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    args.add_argument('--only',nargs='*')
    opt=args.parse_args()
    if opt.images:opt.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            games=[('quick',0,1,'match'),('local',1,2,'ko'),('training',2,0,None),('local',0,1,'pen'),('quick',1,2,'golden')]
            for case in [*games,('custom',),('friends',False),('friends',True)]:
                if opt.only and case[0] not in opt.only:continue
                with install(browser,opt.archive,touch=True) as p:
                    print('Start',case,flush=True)
                    p.set_default_timeout(30000)
                    p.emulate_media(reduced_motion='reduce')
                    p.set_viewport_size(dict(width=360,height=780))
                    if case[0]=='custom':custom(p,opt.images,Path(temp))
                    elif case[0]=='friends':friends(p,opt.images,case[1])
                    else:free(p,*case,opt.images)
        finally:
            browser.close()
