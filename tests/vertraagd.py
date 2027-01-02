"""Controleer dat alleen een echte livewedstrijd betaalt voor een trage worker."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from browser import Handler, ROOT, DIST, ZIP
from mobile import act, seed_next_draw
from tempo import mobile_page
from wacht import wacht


def start(browser, site, url):
    p, errors = mobile_page(browser, site)
    p.unroute("**/ui/game.js")
    names = json.loads((ROOT / "src/bundles.json").read_text())["ui/game.js"]
    suffix = "".join(f"\nwindow.{alias}=module{names.index(src + '.js')};" for alias, src in [
        ("clubs", "data/clubs"), ("players", "core/players"), ("career", "world/career"),
        ("events49", "world/competitions"), ("live", "ui/live"), ("clock", "core/clock"), ("ai", "core/ai"),
        ("hand", "core/execution"), ("match", "core/match"), ("chance", "core/chance")])
    suffix += """
    window.current=live.liveState;
    window.shots=[];
    window.release=hand.release;
    window.estimate=chance.estimateChance;
    chance.estimateChance=(board,side,aim,player,sigma)=>{
      const result=estimate(board,side,aim,player,sigma);
      window.xgInput={side,aim,sigma,xg:result.xg};
      return result;
    };
    hand.release=(m,a,player)=>{
      const r=release(m,a,player);
      shots.push({at:m.clock.aim,pressure:hand.pressure(m),r,m:structuredClone(m),a,
        actualPlayer:player===match.active(m,a.slot)});
      return r;
    };"""
    p.route("**/ui/game.js", lambda route: route.fulfill(content_type="application/javascript",
        body=(site / "ui/game.js").read_text()+suffix))
    # No fake decisions. Either pause delivery of an actual worker reply,
    # or reject the request so that the synchronous fallback runs instead.
    p.add_init_script("""
    const now=performance.now.bind(performance), next=requestAnimationFrame.bind(window);
    performance.now=()=>window.controlNow??now();
    window.requestAnimationFrame=cb=>next(t=>cb(window.controlNow??t));
    window.Worker=class extends Worker{
      postMessage(data,...rest){
        if(data.job==='shot'){
          window.before49=structuredClone(current().m);
          window.planned=data.m.clock.aim;
          window.prepared=data.m;
          window.level=data.level;
          window.only=data.planOnly;
          if(window.offline)throw Error('Geen worker');
          const ready=this.onmessage;
          this.onmessage=e=>{
            window.reply=e.data.shot;
            window.deliver=()=>ready(e);
            if(window.direct)deliver();
          };
        }
        super.postMessage(data,...rest);
      }
    }""")
    p.goto(url)
    # Both club draws are fixed, then the separate match seed.
    p.evaluate("""()=>{
      let n=2;crypto.getRandomValues = values => {
        if(!--n)delete crypto.getRandomValues;
        values[0]=0;
        return values;
      }
    }""")
    act(p, "setup:local")
    seed_next_draw(p, 123)
    act(p, "newfree")
    expect(p.locator("#board")).to_be_visible()
    act(p, "pause")
    return p,errors

def proef(browser, site, url, soort):
    p,errors=start(browser,site,url)
    p.evaluate("""soort=>{
      window.controlNow=performance.now();
      const s=current(),m=s.m;
      s.controls=['kijken','rust'].includes(soort)?[]:[1];s.speed22=4;
      m.coaches17=[0,1].map(side=>!s.controls.includes(side));
      Object.assign(m,{turn:0,first:0,half:1,kick:false});
      m.clock.aim=0;
      m.clock.elapsed=clock.boundary(m)-(soort==='rust'?3:295);
      if(soort==='verstreken')m.limit21=205;
      window.offline=soort==='lokaal';
      window.direct=soort==='normaal';
    }""", soort)
    act(p, "close")
    if soort == 'rust':
        # No worker request is appropriate when preparation crosses half-time.
        p.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))")
        p.evaluate("controlNow+=600")
        wacht(p, "current().m.phase==='break'", timeout=6000)
        assert p.evaluate("shots.length===0 && !window.planned")
        assert not errors, errors
        print("OK ook bij kijken fluit de scheidsrechter na de resterende drie ticks", flush=True)
        p.close()
        return
    wacht(p, "window.offline && window.planned || !!window.deliver")
    if soort == 'verstreken':
        p.evaluate("controlNow+=1800")
        wacht(p, "window.deliver && current().m.turn===1")
        assert p.evaluate("""()=>{
          const m=current().m, before=m.count;
          deliver();
          return shots.length===0 && m.count===before && m.turn===1 &&
            m.log.some(x=>x.startsWith('Beurt verstreken'));
        }""")
        print("OK verstreken beurt, geen schot na achterstallig antwoord", flush=True)
    else:
        if soort == 'kijken':
            p.evaluate("controlNow+=3000")
            wacht(p, "window.deliver && current().m.clock.aim>=planned")
            p.evaluate("controlNow+=450")
            assert p.evaluate("current().m.clock.aim===planned && shots.length===0")
            p.evaluate("deliver()")
        if soort == 'laat':
            p.evaluate("controlNow+=(planned+29)*1000/120")
            wacht(p, "window.deliver && current().m.clock.aim>=planned+28")
            assert p.evaluate("shots.length===0")
            p.evaluate("deliver()")
        p.evaluate("controlNow+=2000")
        wacht(p, "shots.length>0", timeout=6000)
        data = p.evaluate("""()=>{
          const {at,pressure,r,m,a,actualPlayer}=shots[0];
          const same=(x,y)=>x.slot===y.slot && x.power===y.power && x.angle===y.angle;
          const originalPlan=ai.chooseShot(prepared,level);
          const draw=state=>release(state,originalPlan,match.active(state,originalPlan.slot));
          const sigma=hand.spread(match.active(m,a.slot),pressure);
          const rightChance=xgInput.side===m.turn && same(xgInput.aim,originalPlan) &&
            xgInput.sigma.power===sigma.power && xgInput.sigma.angle===sigma.angle &&
            current().m.tracking?.xg10===xgInput.xg;
          return {planned,at,pressure,rightChance,plannedPressure:hand.pressure(prepared),one:shots.length===1,
            only:only===true && !window.reply?.intent,actualPlayer,
            rightAim:same(a,originalPlan) && same(r.intent,originalPlan),
            rightShot:same(r,draw(m)),sameAsSimulation:same(r,draw(prepared))};
        }""")
        print(soort, json.dumps(data), flush=True)
        assert all(data[x] for x in ('only','actualPlayer','one','rightAim','rightShot','rightChance'))
        if soort == 'laat':
            assert data['at'] > data['planned'] and data['pressure'] > data['plannedPressure']
            assert not data['sameAsSimulation']
        else:
            assert data['at'] == data['planned'] and data['sameAsSimulation']
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        site = Path(temp)
        with ZipFile(ZIP) as z:
            z.extractall(site)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            for soort in ["normaal", "laat", "kijken", "verstreken", "lokaal", "rust"]:
                proef(browser, site, url, soort)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
