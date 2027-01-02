"""Echte aanraakbediening, draaiing en de eerste wissel op een geïnstalleerde distributie."""
from shutil import which
from math import sqrt
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from mobile import begin_match,act,match_record,pitch,Touch

def stable(p):
    p.evaluate('''async()=>{await document.fonts.ready;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}''')

def current_player(p,player):
    profile=p.locator('[data-act=profile22]')
    factor=sqrt(player['fit']/100)
    def value(n):
        return f'{n*factor:.1f}'.removesuffix('.0').replace('.',',')
    expected=f"K{value(player['power'])} P{value(player['aim'])} · {int(player['fit']+.5)}%"
    expect(profile.locator('b')).to_have_text(player['name'])
    expect(profile.locator('small')).to_contain_text(expected)
    return expected

def geometry(p,stage):
    stable(p)
    result=p.evaluate('''()=>{
      const frame=document.querySelector('#arena22'),board=document.querySelector('#board').getBoundingClientRect();
      const tall=frame.dataset.dock==='portrait',s=Math.min(board.width/(tall?516:984),board.height/(tall?984:516));
      const rect=e=>e.getBoundingClientRect(), bad=[];
      for (const e of document.querySelectorAll('.team22 b,.team22 .crest,.way49,#turn,#clock,#score,#pause22 button,#matchtools button,#info button,.turnmeter output,.subs49')){
        const r=rect(e);
        if(!r.width||!r.height)continue;
        if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||e.scrollWidth-e.clientWidth>1||e.scrollHeight-e.clientHeight>2)
          bad.push([e.id||e.className,e.innerText,r.width,r.height,e.scrollWidth,e.scrollHeight]);
      }
      const directions=[...document.querySelectorAll('.way49')].map(e=>{
        const {a,b}=new DOMMatrix(getComputedStyle(e).transform);
        return [Math.round(a),Math.round(b),e.getAttribute('aria-label')];
      });
      return {bad,directions,tall,frame:[board.x,board.y,board.width,board.height],scale:s,
        names:[...document.querySelectorAll('.team22 b')].map(e=>e.innerText)};
    }''')
    assert not result['bad'],(stage,p.viewport_size,result)
    assert result['directions']==([[0,-1,'Speelt omhoog'],[0,1,'Speelt omlaag']] if result['tall']
           else [[1,0,'Speelt naar rechts'],[-1,0,'Speelt naar links']]),(stage,result)
    return result

def run(browser):
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(20000)
        p.set_viewport_size(dict(width=390,height=844))
        begin_match(p,'local')
        act(p,'pause')
        act(p,'exitlive')
        expect(p.locator('.landing31')).to_be_visible()
        match_record(p,'direct')
        act(p,'resumefree')
        act(p,'pause')
        before=match_record(p)
        assert before['subs']==[0,0]
        for width,height in [(320,568),(568,320),(360,640),(390,844),(844,390),(412,915),(768,1024),(1024,768),(1366,900)]:
            p.set_viewport_size(dict(width=width,height=height))
            a=geometry(p,'pauze')
            assert a['names']==(['SAZ','PSG'] if width in (320,390,568) else a['names'])
            expect(p.locator('#homebadge.possession')).to_have_count(1)
            assert p.locator('#matchtools .subs49').all_text_contents()==['2','2']
            assert a['tall']==(height>=width)
            print(width,height,a['names'],[round(n,1) for n in a['frame']],flush=True)
        assert before==match_record(p)
        p.set_viewport_size(dict(width=320,height=568))
        act(p,'close')
        first=geometry(p,'herstart')
        players=before['teams'][0]['roster']
        p.touchscreen.tap(*pitch(p)(475,248))
        old=current_player(p,players[4])
        act(p,'lineups')
        for i in [4,5]:p.locator(f'[data-inspect="{i}"]').tap()
        act(p,'swap:0')
        expect(p.locator('#matchtools .subs49')).to_have_text(['1','2'])
        assert geometry(p,'wissel')['frame']==first['frame']
        p.touchscreen.tap(*pitch(p)(475,248))
        new=current_player(p,players[5])
        assert old!=new
        print('Op dezelfde plek, direct na wissel',old,'→',new,flush=True)
        act(p,'pause')
        m=match_record(p)
        assert m['on']==[before['on'][0][:4]+[5],before['on'][1]] and m['subs']==[1,0]
        assert m.get('active21')==before.get('active21') and m.get('pending21')==before.get('pending21')
        act(p,'exitlive')
        expect(p.locator('.landing31')).to_be_visible()
        assert p.reload().from_service_worker
        act(p,'resumefree')
        expect(p.locator('#matchtools .subs49')).to_have_text(['1','2'])
        expect(p.locator('#score')).to_have_text('0 – 0')
        assert geometry(p,'offline')['frame']==first['frame']
        p.screenshot(path=DIST/'scorebord-320.png')
        act(p,'pause')
        p.set_viewport_size(dict(width=844,height=390))
        wide=geometry(p,'liggend')
        act(p,'close')
        p.screenshot(path=DIST/'scorebord-844.png')
        # Ook het aanraakpunt volgt het gedraaide veld na de hervatting.
        p.touchscreen.tap(*pitch(p)(475,248))
        assert current_player(p,players[5])==new
        assert geometry(p,'invaller')['frame']==wide['frame']
        print('Wissel, klok in pauze, tellers en invaller op dezelfde positie gecontroleerd.')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:run(browser)
        finally:browser.close()
