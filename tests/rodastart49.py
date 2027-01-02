"""X-01. Speel en hervat een nieuwe carrière in een afgeschermde, offline ZIP."""
from pathlib import Path
from argparse import ArgumentParser
from shutil import which
from time import perf_counter
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from mobile import seed_next_draw,match_record,pitch,Touch
from facilities import load

def button(p,key):
    scope=p.locator('#sheet[open]') if p.locator('#sheet[open]').count() else p
    return scope.locator('[data-act="'+key+'"]:visible').first

def act(p,key):
    b=button(p,key)
    b.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=200000)

def new(p):
    act(p,'firstSteps')
    p.locator('#learn [data-learn="skip"]:visible').first.tap()
    expect(p.locator('#learn')).not_to_be_visible()
    act(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    act(p,'pickteam:c23')
    seed_next_draw(p,23901)
    act(p,'previewClub')
    expect(p.locator('.challengeBrief')).to_contain_text('Bestuur')
    act(p,'newcareer')
    act(p,'ct34:sign:c23')
    expect(p.locator('.bar15')).to_contain_text('Roda JC Kerkrade')
    if button(p,'guideSkip').is_visible():act(p,'guideSkip')
    act(p,'rulesworld')
    p.locator('#careerlength').select_option('6')
    act(p,'setworld')
    days=[]
    for _ in range(90):
        # Een bevestiging of gebeurtenis later op de dag mag de datum gelijk laten.
        date=p.locator('.bar15 .homeClub345 small').inner_text().split(' · ')[1]
        if not days or days[-1]!=date:days.append(date)
        if button(p,'prep').is_visible():break
        print('Dagactie',p.locator('.bar15').inner_text().splitlines()[:3],flush=True)
        if p.locator('#sheet[open]').count():
            confirm=p.locator('#sheet [data-act^="expire21:"]:visible').first
            if confirm.is_visible():
                act(p,confirm.get_attribute('data-act'));continue
            raise ValueError(p.locator('#sheet').inner_text()[:320])
        expect(button(p,'nextday')).to_have_text('Verder')
        expect(p.locator('[data-act=advance],[data-act^="arrive:"]')).to_have_count(0)
        act(p,'nextday')
    expect(button(p,'prep')).to_be_visible(timeout=90000)
    state=export(p,DIST/'roda-voor.gz')
    assert state['club']=='c23' and state['perHalf']==6
    assert len(set(days))==len(days)==state['day']+1,(days,state['day'])
    print('Wedstrijddag',state['year'],state['day'],state['id'],flush=True)

def lineup(p):
    act(p,'prep')
    if not p.locator('.match-selection').evaluate('n=>n.open'):
        p.locator('.match-selection summary').tap()
    select=p.locator('#sheet select[data-slot]')
    expect(select).to_have_count(5)
    options=select.first.locator('option:not(:disabled)').evaluate_all('a=>a.map(x=>x.value).filter(Boolean)')
    ordered=options[1:6] if len(options)>=6 else options[:5]
    assert len(set(ordered))==5
    for i,uid in enumerate(ordered):select.nth(i).select_option(uid)
    act(p,'readyfive')
    assert select.evaluate_all('a=>a.map(e=>e.value)')==ordered
    act(p,'close')
    state=export(p,DIST/'roda-vijf.gz')
    assert [a['id'] for a in state['teams']['c23']['roster'][:5]]==ordered
    print('Vijf bevestigd',ordered,flush=True)
    return state

def play(p,w):
    pending=next(f for f in w['fixtures'] if f['day']==w['day'] and w['club'] in [f['h'],f['a']] and not f.get('sc'))
    side=int(pending['a']==w['club'])
    key='match/'+w['id']
    act(p,'cplay')
    expect(p.locator('#board')).to_be_visible(timeout=45000)
    p.screenshot(path=DIST/'roda-aftrap.png')
    moves=0;last=perf_counter();touch=Touch(p)
    while True:
        if perf_counter()-last>150:raise TimeoutError(p.locator('body').inner_text()[:420])
        if button(p,'finish').is_visible():
            act(p,'finish');break
        if button(p,'second').is_visible():
            act(p,'second');continue
        if button(p,'skipgoal').is_visible():
            act(p,'skipgoal');continue
        if p.locator('body').get_attribute('data-possession')!='human':
            p.wait_for_timeout(175);continue
        m=match_record(p,key=key)
        if m['phase'] in ['rolling','done','break']:
            p.wait_for_timeout(175);continue
        team=m['teams'][side]
        if not moves:
            ids=[team['roster'][i]['id'] for i in m['on'][side]]
            assert ids==[a['id'] for a in w['teams'][w['club']]['roster'][:5]]
        ball=m['board'][10]
        pieces=m['board'][side*5:side*5+5]
        player=min(pieces,key=lambda a:(a['x']-ball['x'])**2+(a['y']-ball['y'])**2)
        dx=player['x']-ball['x'];dy=player['y']-ball['y']
        scale=112/max((dx*dx+dy*dy)**.5,1)
        xy=pitch(p)
        touch.drag(xy(player['x'],player['y']),xy(player['x']+dx*scale,player['y']+dy*scale))
        p.wait_for_timeout(150)
        if p.locator('body').get_attribute('data-possession')=='human':
            if button(p,'pass21').is_visible():act(p,'pass21')
        else:
            moves+=1;last=perf_counter()
        if moves and moves%10==0:print('Zetten',moves,m['score'],flush=True)
    expect(p.locator('.bar15')).to_be_visible(timeout=120000)
    if p.locator('#sheet[open]').count():act(p,'close')
    after=export(p,DIST/'roda-na.gz')
    assert moves>0
    score=next(f['sc'] for f in after['fixtures'] if f['id']==pending['id'])
    assert p.reload().from_service_worker
    expect(p.locator('.hero31')).to_contain_text('Roda JC Kerkrade')
    p.screenshot(path=DIST/'roda-hervatten.png')
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text('Roda JC Kerkrade',timeout=45000)
    loaded=export(p,DIST/'roda-hervat.gz')
    for field in ('club','year','day','seed'):assert after[field]==loaded[field]
    keys=lambda a:[(f['id'],f['day'],f.get('sc')) for f in a['fixtures'] if a['club'] in [f['h'],f['a']]]
    assert keys(after)==keys(loaded)
    print('Hervat',pending['id'],score,moves,next((v for v in keys(loaded) if not v[-1]),None),flush=True)

def trial(p,checkpoint):
    p.set_default_timeout(20000)
    p.set_viewport_size(dict(width=320,height=568))
    p.emulate_media(reduced_motion='reduce')
    try:
        if checkpoint:load(p,checkpoint,'Roda JC Kerkrade')
        else:new(p)
        state=lineup(p)
        play(p,state)
    except Exception:
        print(p.locator('body').inner_text()[:680],flush=True)
        p.screenshot(path=DIST/'roda-fout.png')
        raise

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--checkpoint',type=Path)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:trial(p,opt.checkpoint)
        finally:browser.close()
