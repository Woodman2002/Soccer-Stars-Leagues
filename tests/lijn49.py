"""03-06/10/11/12/15/16 · vergelijk de zichtbare lijn, het gebaar en de eerste gespeelde snelheid."""
from math import hypot,atan2,cos,sin,radians,degrees,sqrt,floor
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,begin_match,Touch,match_record

def play(p,w,h,mode,revive):
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=w,height=h))
    begin_match(p,'training')
    board=p.locator('#board')
    power=p.locator('#pvalue')
    angle=p.locator('#arena22 .heading42')
    touch=Touch(p)
    key='match/training'
    def stored():return match_record(p,key=key)
    def frame():
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')
    def coords():
        frame()
        box=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
        x,y,r=box
        s=min(x/(516 if w<h else 984),y/(984 if w<h else 516))
        def point(a,b):
            dx,dy=(b-240,420-a) if w<h else (a-420,b-240)
            return (r['left']+(.5+dx*s/x)*r['width'],r['top']+(.5+dy*s/y)*r['height'])
        def field(a,b):
            dx=((a-r['left'])/r['width']-.5)*x/s
            dy=((b-r['top'])/r['height']-.5)*y/s
            return (420-dy,240+dx) if w<h else (420+dx,240+dy)
        return point,field
    before=stored()
    if revive:
        point,_=coords()
        for cancel in ['retreat','blur','rotate']:
            touch.send('Start',point(475,248))
            touch.send('Move',point(320,248))
            expect(power).to_have_text('100%')
            if cancel=='retreat':touch.send('Move',point(475,248))
            if cancel=='blur':p.evaluate("window.dispatchEvent(new Event('blur'))")
            if cancel=='rotate':p.set_viewport_size(dict(width=h,height=w))
            expect(angle).to_be_hidden()
            touch.send('End')
            if cancel=='rotate':p.set_viewport_size(dict(width=w,height=h))
            frame()
        act(p,'pause')
        act(p,'exitlive')
        expect(p.locator('[data-act=resumelab]').first).to_be_visible()
        after=stored()
        # A normal training clock runs while aiming. Every elapsed tick
        # must still count toward this exact turn after three cancellations.
        clock=after['clock']
        assert clock['aim']>before['clock']['aim']
        assert clock['elapsed']-before['clock']['elapsed']==clock['aim']-before['clock']['aim']
        assert clock['added']==before['clock']['added'] and clock['regular']==before['clock']['regular']
        for prop in ['board','turn','count','stats','on']:
            assert before[prop]==after[prop],(prop,before[prop],after[prop])
        assert [[x['fit'] for x in t['roster']] for t in before['teams']]==[[x['fit'] for x in t['roster']] for t in after['teams']]
        assert p.reload().from_service_worker
        act(p,'resumelab')
        expect(board).to_be_visible()
    point,field=coords()
    board.evaluate("""e=>{window.trace49=[];
       for(const k of ['pointerdown','pointermove','pointerup'])e.addEventListener(k,v=>trace49.push([k,v.clientX,v.clientY]),true)}""")
    target=8.5
    strength=.72
    d=22+(strength-.035)*131/.965
    start=point(475,248)
    end=point(475-d*cos(radians(target)),248-d*sin(radians(target)))
    if mode=='touch':
        touch.send('Start',start)
        touch.send('Move',end)
    else:
        p.mouse.move(*start)
        p.mouse.down()
        p.mouse.move(*end,steps=6)
    expect(angle).to_be_visible()
    label=float(angle.inner_text().replace(',','.')[:-1])
    shown=float(power.inner_text().replace(',','.')[:-1])
    if mode=='touch':touch.send('End')
    else:p.mouse.up()
    act(p,'pause')
    trace=p.evaluate('trace49')
    m=stored()
    shot=m.get('currentShot') or m['lastShot']
    b=shot['board'][4]
    first=field(*next(e[1:] for e in trace if e[0]=='pointerdown'))
    last=field(*next(e[1:] for e in reversed(trace) if e[0]=='pointermove'))
    dx,dy=first[0]-last[0],first[1]-last[1]
    raw=degrees(atan2(dy,dx))
    k=before['teams'][0]['roster'][4]
    cap=sqrt(k['fit']/100)
    precision=k['aim']*cap
    step=90/max(1,floor((52*cap+precision**2*(.086+.00068*max(0,precision-40)))/4+.5))
    expected=floor(raw/step+.5)*step
    actual=degrees(atan2(b['vy'],b['vx']))
    force=.035+.965*(hypot(dx,dy)-22)/131
    stat=k['power']
    speed=cap*(415+2.35*stat+.012*stat**2+.000390*stat**3+.017*max(0,stat-40)**2)
    print(w,h,mode,revive,'eerste',first,'laatste',last,'doel',target,strength,'hand',raw,'stap',step,'richting',label,'werkelijk',actual,'inzet',shown,force,shot['power'],flush=True)
    assert abs(actual-expected)<1e-8 and abs((actual+(0 if w<h else 90))%360-label)<.051
    assert abs(shown-force*100)<.51 and abs(force-shot['power'])<1e-6
    assert abs(speed*force-hypot(b['vx'],b['vy']))<.0001
    assert abs(force-strength)<.02 and abs(raw-target)<1.5
    assert m['count']<=1 and shot['slot']==4
    return (actual,force)
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for w,h in [(320,568),(568,320),(390,844),(844,390)]:
                for mode in ('touch','mouse'):
                    values=[]
                    for revive in [False,True]:
                        with install(browser,ZIP,touch=True) as page:values.append(play(page,w,h,mode,revive))
                    assert all(abs(a-b)<1e-6 for a,b in zip(*values)),values
        finally:browser.close()
