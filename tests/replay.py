"""Browser regression for attribution in live, archived and partial films."""
from functools import partial
from http.server import ThreadingHTTPServer
import gzip
import json
from pathlib import Path
import shutil
import sys
from threading import Thread

from playwright.sync_api import sync_playwright, expect
from browser import Handler, ROOT


def run(page, site, url):
    names = json.loads((ROOT / "src/bundles.json").read_text())["ui/game.js"]
    # Only the test page gets access to the modules. No production hooks.
    modules = ["core/match.js", "world/career.js", "core/replay.js",
               "ui/review.js", "ui/shared.js", "core/match-stats.js", "ui/statistics.js"]
    aliases = [f"module{names.index(key)}" for key in modules]
    page.route("**/ui/game.js", lambda route: route.fulfill(
        content_type="application/javascript",
        body=(site / "ui/game.js").read_text() + "\nglobalThis.testFilm=[" + ",".join(aliases) + "];"))
    page.goto(url)
    expect(page.locator(".landing31")).to_be_visible()
    # Actual shot, player rows and goal log from 2.42X, before the new scoring rule.
    archive = json.loads(Path(__file__).with_name("pushed242X.json").read_text())
    # Reuse the two historical squads. A newly generated career has different
    # players from 2.47 onward, so it cannot reproduce this recorded shot.
    with gzip.open(Path(__file__).parent / "beginstanden" / "123.json.gz") as source:
        original=json.load(source)["w"]
    assert original["seed"]==123
    page.evaluate("teams => { window.teams=teams }",
                  {key:original["teams"][key] for key in (archive["h"],archive["a"])})

    for mode in ("nieuw", "eigen", "archief"):
        expected = page.evaluate("""([mode,old]) => {
          const [M,C,R,V,U,S,D]=testFilm;
          const m=M.createMatch(teams[old.h],teams[old.a],{seed:123,perHalf:6,first:0});
          const own=mode==='eigen',legacy=mode==='archief';
          m.kick=false;m.recordReplays=true;
          m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
          for(const [i,x] of [[0,480],[5,540],[10,600]])Object.assign(m.board[i],{x:own?840-x:x,y:240});
          if(!M.shoot(m,{slot:0,angle:own?Math.PI:0,power:1}))throw Error('Geen zet');
          if(legacy){M.tick(m);m.tracking=structuredClone(old.afterTick)}
          while(m.phase==='rolling')M.tick(m);
          const f=legacy?old:{h:old.h,a:old.a,sc:m.score,film21:R.pack21(m),goals:m.goals,expected:m.expected,stats:m.stats};
          f.analysis21=S.report21(m);
          window.liveFilm=m;window.savedFilm=f;
          window.openReport=()=>{U.modal('Verslag',D.matchDetail(f,[teams[f.h].name,teams[f.a].name]));V.bindFilm21(f)};
          V.showReplay(m);
          return {actor:m.lastShot.player,event:m.goals[0],digest:m.lastShot.digest23};
        }""", [mode, archive])
        print(mode, expected, flush=True)
        event = expected["event"]
        own, legacy = mode == "eigen", mode == "archief"
        if legacy:
            assert event == archive["goals"][0]
            assert event["pushed22"] and event["own"]
            assert expected["actor"] != event["player"]
        else:
            assert not event.get("pushed22")
            assert event["own"] == own and event["side"] == int(own)
            assert expected["actor"] == event["player"]
        if not own:
            assert expected["digest"] == archive["film21"][0][0]["digest23"]

        def check_line(route):
            line = page.locator(".reviewline")
            print(route, line.inner_text(), flush=True)
            expect(line).to_contain_text("Zet van " + expected["actor"])
            label = "Eigen doelpunt" if event["own"] else "Doelpunt"
            expect(line).to_contain_text(label + " van " + event["player"])
            if legacy:
                expect(line).to_contain_text("geduwd")
            else:
                expect(line).not_to_contain_text("geduwd")
            expect(page.locator(".a21-jumps")).to_contain_text("Eigen doelpunt" if event["own"] else "Goal")
            assert page.evaluate("document.querySelector('#sheet').scrollWidth <= document.querySelector('#sheet').clientWidth")

        check_line("live")
        hits=page.evaluate("""()=>{
          const hits=[];
          testFilm[2].replayFrames(liveFilm.lastShot,hits);
          const slider=document.querySelector('#replaystep');
          slider.value=0;slider.dispatchEvent(new Event('input'));
          const ordinary=testFilm[2].replayFrames(liveFilm.lastShot).frames;
          if(+slider.max!==ordinary.length-1)throw Error('Gewijzigde lengte van de oude film');
          for(const hit of hits)hit.sample=ordinary.findLastIndex(f=>f.step<=hit.step);
          return hits;
        }""")
        assert len(hits)>=2
        for direction,indices in [('Next',range(len(hits))),('Back',range(len(hits)-2,-1,-1))]:
            for i in indices:
                page.locator('#contact'+direction).tap()
                expect(page.locator('.contactNav output')).to_contain_text(f'{i+1} van {len(hits)}')
                expect(page.locator('#replaystep')).to_have_value(str(hits[i]['sample']))
                expect(page.locator('#replaystep')).to_have_attribute('data-tick',str(hits[i]['step']))
            expect(page.locator('#contact'+direction)).to_be_disabled()
        page.evaluate("openReport()")
        page.locator(".a21-film").click()
        check_line("film")
        page.evaluate("openReport()")
        page.locator('[data-set23=tab][data-v=Schoten]').click()
        page.locator('[data-set23=play]').first.click()
        check_line("schotkaart")
        page.evaluate("delete savedFilm.expected; openReport()")
        page.locator(".a21-film").click()
        check_line("zonder xG")
        assert page.evaluate("savedFilm.goals[0]") == event
    page.evaluate("testFilm[3].showReplay({...liveFilm,goals:[{player:'Fout',side:1,half:1,own:true}]})")
    expect(page.locator(".reviewline")).not_to_contain_text("Fout")
    expect(page.locator(".reviewline")).not_to_contain_text("geduwd")
    print("OK afwijkende historie toont geen onbevestigde doelpuntenmaker")


if __name__ == "__main__":
    site = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist/site"
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            page = browser.new_page(locale="nl-NL", viewport={"width": 360, "height": 780},
                                    has_touch=True, is_mobile=True, service_workers="block")
            page.set_default_timeout(5000)
            run(page, site, f"http://127.0.0.1:{server.server_port}/")
        finally:
            browser.close()
            server.shutdown()
