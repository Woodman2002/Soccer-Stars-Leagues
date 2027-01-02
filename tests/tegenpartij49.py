"""Vergelijk de echte live-opdracht van de tegenpartij met dezelfde beurt in de motor."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
from browser import Handler, DIST, ZIP
from mobile import act
from wacht import wacht
from vertraagd import start

def run(browser,site,url,h,a,seed,side,career,late):
    p,errors=start(browser,site,url)
    p.evaluate("""({h,a,seed,side,career,late})=>{
      const s=current(),team=(id,n)=>players.teamFrom(clubs.clubs.find(t=>t.id===id),n);
      const controls=[1-side],home=controls[0]===0?h:a;
      let m;
      if(career){
        const w=window.career.createWorld(home,seed);
        const f=events49.fixture(w,0,h,a,'friendly','Niveau');
        m=window.career.matchFor(w,f);
      }else m=match.createMatch(team(h,seed),team(a,seed+7),{seed,perHalf:20,first:side});
      match.setupCoaches(m,controls);
      m.recordReplays=true;m.coaches17=[side===0,side===1];
      if(late){
        // Tired player at an ordinary restart, enough time for a substitution.
        m.count=30;m.half=2;m.clock.elapsed=Math.round(m.clock.regular*.82);
        match.active(m,side*5+2).fit=5;
      }
      m.turn=side;
      const ref=s.m;
      for(const k of Object.keys(ref))delete ref[k];
      Object.assign(ref,m);
      s.controls=controls;s.level=null;
      window.controlNow=performance.now();
      window.direct=true;
    }""",dict(h=h,a=a,seed=seed,side=side,career=career,late=late))
    act(p,"close")
    wacht(p,"window.reply!==undefined",timeout=30000)
    p.evaluate("controlNow+=(planned+6)*1000/120")
    wacht(p,"shots.length===1",timeout=12000)
    result=p.evaluate("""()=>{
      const {at,r,m,a,actualPlayer}=shots[0],x=structuredClone(before49),side=x.turn,other=1-side;
      x.coaches17=[true,true];delete x.clubMeeting21;
      const t=clock.preparation(x);
      match.advanceAim(x,t-x.clock.aim);
      const sub=match.autoSub(x,side);
      const trace={},plan=ai.chooseShot(x,null,ai.defaultWeights,trace);
      const expected=release(x,plan,match.active(x,plan.slot));
      const same=(lhs,rhs)=>lhs.slot===rhs.slot && lhs.angle===rhs.angle && lhs.power===rhs.power;
      const equal=k=>JSON.stringify(m[k])===JSON.stringify(x[k]);
      const copy=structuredClone(x);
      if(!match.shoot(copy,expected))throw Error('Geen uitvoerbare zet');
      const opponent=prepared.teams[other];
      return {team:x.teams[side].name,side,at,sub:!!sub,slot:plan.slot,budget:trace.budget,
        check:{
          human:current().controls.length===1&&current().controls[0]===other,
          worker:only===true&&!!reply&&level===null&&!reply.intent,
          start:before49.clock.aim===0,clock:t===planned&&t===at&&equal('clock'),
          line:equal('on')&&equal('lastSub')&&equal('changes')&&equal('subs'),
          privacy:!opponent.boss20?.book18&&!opponent.line14&&!prepared.pending21&&!prepared.breakDraft,
          plan:same(a,plan)&&same(reply,plan),release:actualPlayer&&same(r,expected),
          velocity:JSON.stringify(current().m.currentShot.board)===JSON.stringify(copy.currentShot.board),
          xg:current().m.tracking?.xg10===copy.tracking?.xg10
        }};
    }""")
    print(h,a,seed,'club' if career else 'los','laat' if late else 'start',json.dumps(result),flush=True)
    assert all(result['check'].values()),result
    assert not errors,errors
    p.close()
    return result

if __name__=="__main__":
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        site=Path(temp)
        with ZipFile(ZIP) as z:z.extractall(site)
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=site))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
        try:
            url=f"http://127.0.0.1:{server.server_port}/"
            rows=[]
            for h,a,seed in [('c103','c33',23901),('c33','c68',23902),('c23','c2',23903)]:
                for side in [0,1]:
                    for career in [False,True]:
                        for late in [False,True]:
                            rows.append(run(browser,site,url,h,a,seed,side,career,late))
            assert any(r['sub'] for r in rows) and any(not r['sub'] for r in rows)
            print(len(rows),'gelijke zetten,',sum(r['sub'] for r in rows),'met wissel')
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
