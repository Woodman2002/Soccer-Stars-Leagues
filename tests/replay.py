"""Browser regression for attribution in live, archived and partial films."""
from functools import partial
from http.server import ThreadingHTTPServer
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
    expected = page.evaluate("""() => {
      const [M,C,R,V,U,S,D]=testFilm;
      const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
      const m=M.createMatch(teams.c0,teams.c1,{seed:123,perHalf:6,first:0});
      m.kick=false;m.recordReplays=true;
      m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
      for(const [i,x] of [[0,480],[5,540],[10,600]])Object.assign(m.board[i],{x,y:240});
      M.shoot(m,{slot:0,angle:0,power:1});
      while(m.phase==='rolling')M.tick(m);
      const f={h:'c0',a:'c1',sc:m.score,film21:R.pack21(m),goals:m.goals,expected:m.expected,stats:m.stats,analysis21:S.report21(m)};
      window.liveFilm=m;window.savedFilm=f;
      window.openReport=()=>{U.modal('Verslag',D.matchDetail(f,['PSV','Feyenoord']));V.bindFilm21(f)};
      V.showReplay(m);
      return {actor:m.lastShot.player,event:m.goals[0]};
    }""")
    print(expected, flush=True)
    assert expected["event"]["pushed22"] and expected["event"]["own"]
    assert expected["actor"] != expected["event"]["player"]

    def check_line(route):
        line = page.locator(".reviewline")
        print(route, line.inner_text(), flush=True)
        expect(line).to_contain_text(expected["actor"])
        expect(line).to_contain_text(expected["event"]["player"])
        expect(line).to_contain_text("geduwd")
        expect(page.locator(".a21-jumps")).to_contain_text("Eigen doelpunt")
        assert page.evaluate("document.querySelector('#sheet').scrollWidth <= document.querySelector('#sheet').clientWidth")

    check_line("live")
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
