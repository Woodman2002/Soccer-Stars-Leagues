"""Vergelijk de contour van alle tien schijven in de echte browserweergave."""
from io import BytesIO
from math import cos,sin,pi
from shutil import which
from PIL import Image
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from mobile import seed_next_draw,act,match_record,pitch,Touch
from scorebord49 import stable

def bands(page,board,mode,matching=False):
    canvas=page.locator('#board').bounding_box()
    portrait=page.viewport_size['height']>=page.viewport_size['width']
    scale=min(canvas['width']/(516 if portrait else 984),canvas['height']/(984 if portrait else 516))
    path=DIST/f'rand-{page.viewport_size["width"]}-{mode}.png' if not matching else None
    shot=page.screenshot(path=path)
    visible=Image.open(BytesIO(shot)).convert('RGB')
    d=visible.width/page.viewport_size['width']
    project=pitch(page)
    # Bemonster de doorlopende velg op dezelfde straal bij beide teams.
    # Vergelijk ook de hoofdassen met de diagonalen om de oude afwisselende
    # donkere en lichte segmenten te herkennen.
    def sample(body):
        cx,cy=project(body['x'],body['y'])
        radius=(body['r']-2.45)*scale
        def tone(a):
            r,g,b=visible.getpixel((int((cx+cos(a)*radius)*d),int((cy+sin(a)*radius)*d)))
            return (299*r+587*g+114*b)/1000
        def arcs(offset):
            return sum(tone(pi*i/2+offset+dt) for i in range(4) for dt in [-.12,0,.12])/12
        level=sum(tone(2*pi*i/128) for i in range(128))/128
        return round(level),round(abs(arcs(pi/4)-arcs(0)))
    return [sample(body) for body in board[:10]]

def matching_kit(page,key):
    # Twee identieke tenues en hetzelfde embleem in het tijdelijke testprofiel.
    page.evaluate("""key=>new Promise((resolve,reject)=>{
        const req=indexedDB.open('soccer-stars-leagues-v1',1);
        req.onsuccess=()=>{
            const db=req.result,tx=db.transaction('records','readwrite');
            const records=tx.objectStore('records'),get=records.get(key);
            get.onsuccess=()=>{
                const state=get.result;
                for(const t of state.m.teams){
                    t.founded21={colour:'#7c2549',away:'#7c2549',trim:'#f1d683',awayTrim42:'#f1d683',pattern:'Banen'};
                    t.logo='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="24" cy="24" r="22" fill="#792146" stroke="#f1d683" stroke-width="4"/><path d="M8 24H40M24 8V40" stroke="#f1d683" stroke-width="6"/></svg>');
                }
                records.put(state,key);
            };
            tx.oncomplete=()=>{db.close();resolve()};
            tx.onabort=()=>reject(tx.error);
        };
        req.onerror=()=>reject(req.error);
    })""",key)
    assert page.reload().from_service_worker
    act(page,'resumelab')
    expect(page.locator('#board')).to_be_visible()
    stable(page)

def measure(page,touch,board,matching=False):
    results=[]
    for w,h in [(320,568),(568,320),(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        for mode in ['none','deuteranopia','protanopia','achromatopsia']:
            touch.cdp.send('Emulation.setEmulatedVisionDeficiency',dict(type=mode))
            stable(page)
            tones=bands(page,board,mode,matching)
            results.append((w,mode,max(v for v,_ in tones[:5]),min(v for v,_ in tones[5:]),max(d for _,d in tones[5:])))
            print('gelijk' if matching else 'standaard',*results[-1],flush=True)
    touch.cdp.send('Emulation.setEmulatedVisionDeficiency',dict(type='none'))
    return results

def run(browser):
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(12000)
        page.emulate_media(reduced_motion='reduce')
        page.set_viewport_size(dict(width=320,height=568))
        act(page,'setup:training')
        # Kies beide teams expliciet. De twee voorgestelde ploegen wisselen.
        for field,query,club in [('homeclub','Roda JC','c23'),('awayclub','Barcelona','c102')]:
            box=page.locator('.picker[data-field="'+field+'"]')
            box.locator('[data-act=pickroot]').tap()
            box.locator('.findTeam49').fill(query)
            act(page,'pickteam:'+club)
        page.select_option('#length','6')
        seed_next_draw(page,123)
        act(page,'newfree')
        act(page,'scenario:direct')
        stable(page)
        key='match/training'
        act(page,'pause')
        before=match_record(page,key=key)
        assert before['turn']==0
        assert [t['id'] for t in before['teams']]==['c23','c102']
        act(page,'close')
        touch=Touch(page)
        page.evaluate('''() => {
          const board=document.querySelector('#board');
          window.mismatch49=[];
          const check=new ResizeObserver(()=>{
            const {width:w,height:h}=board.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);
            if(Math.round(w*d)!==board.width || Math.round(h*d)!==board.height)
              mismatch49.push([board.width,board.height,w,h,d]);
          });
          check.observe(board);
        }''')
        results=measure(page,touch,before['board'])
        for w,h in [(320,568),(844,390)]:
            page.set_viewport_size(dict(width=w,height=h))
            stable(page)
            at=pitch(page)
            for x,y,side,slot in [(475,248,0,4),(575,146,1,4)]:
                player=before['teams'][side]['roster'][before['on'][side][slot]]
                if side:
                    touch.drag(at(x,y),at(x-155,y))
                    expect(page.locator('#pvalue')).to_be_hidden()
                    expect(page.locator('#extra22')).to_contain_text('Alleen bekijken')
                else:page.touchscreen.tap(*at(x,y))
                expect(page.locator('[data-act=profile22] b')).to_have_text(player['name'])
                act(page,'profile22')
                sheet=page.locator('#sheet')
                expect(sheet.locator('.profile22')).to_contain_text(player['name'])
                for item in ['Fitheid','Kracht','Precisie','Richtingen','Vrij bereik','Actietijd','Conditie','Massa']:
                    expect(sheet).to_contain_text(item)
                info=sheet.inner_text().lower()
                assert not any(word in info for word in ('aanleg','potentieel','salaris','marktwaarde'))
                act(page,'deselect')
                expect(page.locator('[data-act=profile22]')).to_have_count(0)
        assert page.evaluate('mismatch49')==[],page.evaluate('mismatch49')
        act(page,'pause')
        after=match_record(page,key=key)
        for k in ['on','turn','board','score','count','teams','subs','shots20']:
            assert before.get(k)==after.get(k),k
        matching_kit(page,key)
        results.extend(measure(page,Touch(page),before['board'],True))
        act(page,'pause')
        same=match_record(page,key=key)
        left,right=same['teams']
        assert left['logo']==right['logo'] and left['founded21']==right['founded21']
        assert same['board']==before['board']
        assert all(away>home+50 and away>180 and arcs<50 for _,_,home,away,arcs in results),results

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:run(browser)
        finally:browser.close()
