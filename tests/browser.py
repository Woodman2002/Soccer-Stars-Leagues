"""Run real Chromium against a fresh extraction of the distribution ZIP."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
VERSION = (ROOT / "VERSION").read_text().strip()
ZIP = DIST / f"Soccer-Stars-Leagues-{VERSION}-Pages.zip"


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def run(page, url, directory):
    errors, workers = [], []
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("worker", lambda w: workers.append(w.url.split("/")[-1]))

    def act(key):
        page.locator(f'[data-act="{key}"]:visible').first.click()

    def home():
        page.locator("header.mast [data-act=home]").click()
        expect(page.locator(".landing31")).to_be_visible()

    def start(mode, penalty=False):
        act("setup:" + mode)
        page.select_option("#length", "6")
        if penalty:
            page.select_option("#dueltype", "pen")
        act("newfree")
        expect(page.locator("#board")).to_be_attached()

    def opening_plans():
        act("pause")
        act("opplive")
        names = page.locator(".reportShape17 > div > b:first-child")
        expect(names).to_have_count(2)
        plans = names.all_inner_texts()
        act("close")
        return plans

    def paused_group():
        # Round two, with the other fixture still unknown. Check the same
        # group after resuming from the offline cache.
        page.locator("#sheet summary", has_text="Virtuele stand").click()
        rows = page.locator("#sheet .virtual34 tbody tr")
        expect(rows).to_have_count(4)
        assert sorted(rows.locator("td:nth-child(3)").all_text_contents()) == ["1", "1", "2", "2"]
        page.locator("#sheet summary", has_text="Programma").click()
        expect(page.locator("#games34 .fixture34")).to_have_count(2)
        expect(page.locator("#games34 .fixture34:not(.my22) b")).to_have_text("–")
        expect(page.locator("#round34 option")).to_have_count(2)
        return rows.all_text_contents(), page.locator("#games34").inner_text()

    page.goto(url + "?utm_source=test")
    expect(page).to_have_url(url)
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=60000)
    expect(page.locator("body")).to_contain_text(VERSION.replace("-", " · ", 1).replace("-", " "))
    pack=page.locator('#sslSongs')
    expect(pack).to_contain_text('Clubliederen downloaden',timeout=15000)
    pack.click()
    expect(pack).to_contain_text('beschikbaar',timeout=90000)
    count = page.evaluate("""async () => {
      const names = await caches.keys();
      const cache = await caches.open(names.find(n => n.startsWith('ssl-table-v1:'+location.href+':')));
      return (await cache.keys()).length;
    }""")
    with ZipFile(ZIP) as archive:
        assert count == len(archive.namelist()) - 2
    assert page.evaluate("!!navigator.serviceWorker.controller")
    modes = page.locator(".modes31 button").evaluate_all("bs=>bs.map(b=>b.dataset.act)")
    assert len(modes)==8 and set(modes)=={'setup:quick','setup:local','setup:training','setup:custom','setup:cup16',
                                          'firstSteps','tacticsLab','friendsCup'}
    act("help")
    expect(page.locator("#sheet")).to_contain_text("Zo speel je")
    act("close")
    print(f"OK installatie, spelregels en {count} offlinebestanden", flush=True)

    for width, height in [(360, 800), (844, 390), (1366, 768)]:
        page.set_viewport_size({"width":width, "height":height})
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=DIST / f"menu-{width}.png", full_page=True, animations="disabled")
    page.set_viewport_size({"width":360,"height":780})
    act("setup:local")
    page.evaluate("""() => {
      document.querySelector('#homeclub').value='c23';
      document.querySelector('#awayclub').value='c230';
    }""")
    page.select_option("#length", "6")
    act("newfree")
    expect(page.locator("#homebadge b")).to_have_text("Roda JC")
    expect(page.locator("#homebadge b")).to_have_attribute("aria-label","Roda JC Kerkrade")
    expect(page.locator("#awaybadge b")).to_have_text("Virton")
    page.set_viewport_size({"width":1366,"height":768})
    expect(page.locator("#homebadge b")).to_have_text("Roda JC Kerkrade")
    expect(page.locator("#score")).to_contain_text("0")
    act("pause")
    act("sound")
    assert page.evaluate("localStorage.getItem('ssl-sound')") == "off"
    act("exitlive")
    page.reload()
    act("resumefree")
    expect(page.locator("#board")).to_be_visible()
    act("pause")
    act("leave16")
    act("discard16")
    expect(page.locator("[data-act=resumefree]")).to_have_count(0)
    print("OK drie venstergroottes, pass & play, geluid, opslaan, hervatten en wissen", flush=True)

    # New options survive pause, storage and reload, while the default duel stays regular.
    act("setup:local")
    expect(page.locator("#dueltype")).to_have_value("match")
    page.select_option("#dueltype", "golden")
    expect(page.locator("#sheet")).to_contain_text("eerste doelpunt in de verlenging")
    act("newfree")
    act("pause")
    expect(page.locator("#sheet")).to_contain_text("Golden Goal")
    act("sensitivity")
    expect(page.locator("[data-act=sensitivity]")).to_contain_text("hoog")
    if page.evaluate("typeof navigator.vibrate === 'function'"):
        act("haptics")
        expect(page.locator("[data-act=haptics]")).to_contain_text("aan")
        act("haptics")
    act("exitlive")
    page.reload()
    act("resumefree")
    act("pause")
    expect(page.locator("#sheet")).to_contain_text("Golden Goal")
    expect(page.locator("[data-act=sensitivity]")).to_contain_text("hoog")
    act("sensitivity")
    act("sensitivity")
    expect(page.locator("[data-act=sensitivity]")).to_contain_text("normaal")
    act("leave16")
    act("discard16")
    print("OK optionele spelregels, invoervoorkeuren en hervatten", flush=True)

    start("quick")
    expect(page.locator("#arena22")).to_be_visible()
    assert opening_plans()[1] != "Eigen vorm"
    act("pause")
    act("exitlive")
    start("local", penalty=True)
    act("pen:order")
    act("pen:order")
    expect(page.locator("#dive21")).to_be_visible()
    act("pen:commit")
    act("pen:ready")
    expect(page.locator("#board")).to_be_visible()
    act("pause")
    act("exitlive")
    print("OK los duel, strafschoppen, volgorde en keeper", flush=True)

    act("setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").click()
    page.locator('#sheet [data-act^="pickdivision:"]').first.click()
    act("pickteam:c0")
    act("newcareer")
    act("ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    for tab in ["Selectie", "Transfers", "Kalender", "Menu", "Overzicht"]:
        page.locator(f'nav [data-act="tab:{tab}"]').click()
        expect(page.locator("#app")).to_have_attribute("data-hub", tab)
    act("nextday")
    expect(page.locator("body")).not_to_have_attribute("aria-busy","true",timeout=60000)
    assert "game-worker.js" in workers
    home()
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').click()
    expect(page.locator(".bar15")).to_contain_text("PSV")
    home()
    print("OK clubcarrière PSV, navigatie, dagverwerking via worker en herladen", flush=True)

    act("setup:custom")
    act("newcustom")
    act("rulesworld")
    page.select_option("#careerlength","6")
    act("setworld")
    act("advance")
    expect(page.locator('[data-act="cplay"]').first).to_be_visible(timeout=30000)
    act("csim")
    expect(page.locator("#sheet")).to_contain_text("Wedstrijduitslag", timeout=60000)
    act("close")
    expect(page.locator("body")).not_to_have_attribute("aria-busy","true",timeout=60000)
    act("rulesworld")
    with page.expect_download() as save:
        act("exportworld")
    backup = directory / "backup.json"
    save.value.save_as(backup)
    data = json.loads(backup.read_bytes())
    assert data["format"] == "ssl-backup-1" and len(data["w"]["teams"]) == 4
    assert any(f.get("sc") for f in data["w"]["fixtures"])
    act("close")
    home()
    with page.expect_file_chooser() as picker:
        act("import")
    picker.value.set_files(backup)
    expect(page.locator("#saves summary")).to_contain_text("3 carrières")
    page.locator('.hero31 [data-act^="load:"]').click()
    expect(page.locator(".bar15")).to_contain_text("Eigen competitie")
    home()
    print("OK eigen competitie, simulatie, export, import als aparte carrière", flush=True)

    act("setup:cup16")
    act("pickcup:2")
    page.select_option("#time16", "6")
    act("draw16:2")
    act("sim16")
    expect(page.locator(".cup16")).to_contain_text("Groepsfase · ronde 2",timeout=90000)
    assert "game-round.js" in workers
    act("play16")
    plans = opening_plans()
    assert any(name != "Eigen vorm" for name in plans)
    act("pause")
    group = paused_group()
    act("exitlive")
    expect(page.locator('[data-act="play16"]')).to_have_text("Hervatten")
    home()
    print("OK landentoernooi Copa América, gesimuleerde ronde en aftrap", flush=True)

    page.context.set_offline(True)
    response = page.reload()
    assert response.from_service_worker
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen")
    expect(page.locator("#saves summary")).to_contain_text("3 carrières")
    durations = page.evaluate("""async () => {
      const ctx = new OfflineAudioContext(1, 1, 24000);
      return Promise.all(['Goal','Markt','Klap','Trom','Forza','Koor'].map(async name => {
        const response = await fetch('./assets/sound/roda'+name+'.mp3');
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        return buffer.getChannelData(0).some(v => Math.abs(v) > .05) ? buffer.duration : 0;
      }));
    }""")
    assert len(durations) == 6 and all(12 < d < 15 for d in durations), durations
    print("OK zes Roda-fragmenten offline gedecodeerd", flush=True)
    assert page.evaluate("""async names => {
      const ctx = new OfflineAudioContext(1, 1, 24000);
      for (const name of names) {
        const response = await fetch('./assets/sound/'+name+'.mp3');
        const b = await ctx.decodeAudioData(await response.arrayBuffer());
        const goal = ['thuis','uit'].includes(name);
        const duration = {applause:6.25, booWhistles:6.70, smallBed:14.70, fullBed:21.60, localGoal:7.86, smallGoal:4.81, penaltySave:4.27, lateGoal:8.44, benfica:18.34, unionBerlin:37.77, kaiserslautern:13.28, koeln:25.54, frankfurt:34.38, dortmund:27.25, charleroi:25.49, gent:23.48, unionSG:19.10, mechelen:33.47, beerschot:11.43, sunderland:14.48, palace:20.86, westHam:24.12, arsenal:25.86, leeds:28.25, newcastle:18.65, gladbach:33.70, werder:7.91, juve:22.46, bayern:20.80, vitoriaSC:15.58, porto:29.34, sporting:16.72, braga:22.16, bilbao:32.60, sevilla:26.76, barca:41.80, betis:34.40, atletico:18.08, atalanta:37.18, lazio:31.62, inter:25.46, milan:18.74, napoli:30.80, nantes:35.10, lyon:40.82, asse:27.11, psg:17.85, lens:35.00, magdeburg:20.50, bochum:26.69, hertha:17.65, stuttgart:15.82, nuernberg:14.78, rayo:29.13, valencia:23.28, palermo:23.55, genoa:29.86, fiorentina:25.46, portsmouth:22.81, forest:18.02, everton:25.30, villa:25.24, chelsea:14.40, manCity:26.63, strasbourg:30.78, bastia:24.72, stvv:18.11, hsv:18.83, stPauli:16.24, genk:33.60, antwerp:15.70, roma:63.33, rkc:21.63, almere:11.70, eindhoven:13.37, oss:15.71, volendam:11.14, fortuna:12.28, mvv:14.45, feyenoordVandaag:16.49, dordrecht:19.07, excelsior:12.90, emmen:13.20, standard:27.92, anderlecht:16.36, brugge:19.53, vvv:20.26, denBosch:23.40, pec:11.86, heerenveen:13.95, utrecht:18.00, eagles:14.28, cambuur:11.89, psvBoeren:11.86, schalke:25.06, nec:7.98, spurs:26.91, manUtd:11.97, groningen:10.8, heracles:17.26, helmond:20.44, vitesse:13.61, graafschap:12.94, uitbarsting:7, stadiongoal:3.68, schaam:7.65, misEen:4.4, misTwee:3.65}[name];
        if (duration) {
          if (Math.abs(b.duration - duration) > .08) return false;
          if (name === 'uitbarsting') {
            const data = b.getChannelData(0);
            const power = start => data.slice(start,start+7200).reduce((sum,v)=>sum+v*v,0);
            if (power(19200) < 5*power(0)) return false;
          }
        } else if (name === 'ajaxZang') {
          if (Math.abs(b.duration - 27.2) > .05) return false;
          for(let offset=12;offset<14;offset+=.1){
            const i=Math.round(offset*b.sampleRate);
            if(!b.getChannelData(0).slice(i,i+2400).some(v=>Math.abs(v)>.04)) return false;
          }
        } else if (b.duration < (goal ? 4 : 9) || b.duration > 18) return false;
        if (!b.getChannelData(0).some(v=>Math.abs(v)>.05)) return false;
        if (goal && !b.getChannelData(0).slice(0,2400).some(v=>Math.abs(v)>.05)) return false;
      }
      return true;
    }""", ['psv', 'feyenoord', 'ajaxZang', 'spartaMars', 'telstar', 'ado', 'az', 'nac', 'willemII', 'twenteVak', 'twenteStad', 'twenteHel', 'twenteTrom', 'liverpool', 'dresden', 'realMadrid', 'marseille', 'tribune', 'thuis', 'uit', 'uitbarsting', 'stadiongoal', 'schaam', 'misEen', 'misTwee', 'groningen', 'heracles', 'helmond', 'vitesse', 'graafschap', 'schalke', 'nec', 'spurs', 'manUtd', 'heerenveen', 'utrecht', 'eagles', 'cambuur', 'psvBoeren', 'emmen', 'standard', 'anderlecht', 'brugge', 'vvv', 'denBosch', 'pec', 'eindhoven', 'oss', 'volendam', 'fortuna', 'mvv', 'feyenoordVandaag', 'dordrecht', 'excelsior', 'almere', 'hsv', 'stPauli', 'genk', 'antwerp', 'roma', 'rkc', 'magdeburg', 'bochum', 'hertha', 'stuttgart', 'nuernberg', 'rayo', 'valencia', 'palermo', 'genoa', 'fiorentina', 'portsmouth', 'forest', 'everton', 'villa', 'chelsea', 'manCity', 'strasbourg', 'bastia', 'stvv', 'gladbach', 'werder', 'juve', 'bayern', 'vitoriaSC', 'porto', 'sporting', 'braga', 'bilbao', 'sevilla', 'barca', 'betis', 'atletico', 'atalanta', 'lazio', 'inter', 'milan', 'napoli', 'nantes', 'lyon', 'asse', 'psg', 'lens', 'unionBerlin', 'kaiserslautern', 'koeln', 'frankfurt', 'dortmund', 'charleroi', 'gent', 'unionSG', 'mechelen', 'beerschot', 'sunderland', 'palace', 'westHam', 'arsenal', 'leeds', 'newcastle', 'benfica', 'smallBed', 'fullBed', 'localGoal', 'smallGoal', 'penaltySave', 'lateGoal', 'applause', 'booWhistles'])
    act("setup:cup16")
    expect(page.locator(".cup16")).to_contain_text("Groepsfase · ronde 2")
    act("play16")
    assert opening_plans() == plans
    act("pause")
    assert group == paused_group()
    act("exitlive")
    expect(page.locator('[data-act="play16"]')).to_have_text("Hervatten")
    home()
    start("training")
    act("scenario:direct")
    board = page.locator("#board")
    expect(board).to_be_visible()
    box = board.bounding_box()
    # Direct practice preset, fifth home disc at (475, 248) on the 840 x 480 pitch.
    scale = min(box["width"]/984, box["height"]/516)
    x = box["x"] + box["width"]/2 + 55*scale
    y = box["y"] + box["height"]/2 + 8*scale
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x-225*scale,y,steps=10)
    page.mouse.up()
    expect(page.locator('#extra22 [data-act="review"]')).to_be_visible(timeout=20000)
    act("labreset")
    act("retrylab")
    act("pause")
    act("exitlive")
    page.set_viewport_size({"width":390, "height":844})
    start("local")
    expect(page.locator("#arena22")).to_have_attribute("data-dock", "portrait")
    assert page.locator("#board").bounding_box()["height"] > 400
    page.screenshot(path=DIST / "veld-390.png")
    assert not errors, errors
    print("OK offline herstart, toernooi, oefenschot, opnieuw proberen en mobiel veld", flush=True)


def main():
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory = Path(temp)
        site = directory / "site"
        with ZipFile(ZIP) as archive:
            archive.extractall(site)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        page = browser.new_page(locale="nl-NL")
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            run(page, url, directory)
            # GitHub Pages serves the same files at a project path. Isolate
            # this second origin scope from the Cloudflare-style root test.
            page = browser.new_page(locale="nl-NL", has_touch=True, is_mobile=True,
                                    viewport={"width":390, "height":844})
            shutil.copytree(site, directory / "subsite")
            (directory / "subsite").rename(site / "Soccer-Stars-Leagues")
            page.goto(url + "Soccer-Stars-Leagues/")
            expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=60000)
            page.context.set_offline(True)
            assert page.reload().from_service_worker
            page.locator('[data-act="setup:training"]').tap()
            page.locator('[data-act="newfree"]').tap()
            page.locator('[data-act="scenario:band"]').tap()
            board = page.locator("#board")
            expect(board).to_be_visible()
            page.locator('[data-act="labreset"]').tap()
            page.locator('[data-act="scenario:direct"]').tap()
            # Test a real touch drag in the rotated portrait transform.
            box = board.bounding_box()
            scale = min(box["width"]/516, box["height"]/984)
            x = box["x"] + box["width"]/2 + 8*scale
            y = box["y"] + box["height"]/2 - 55*scale
            cdp = page.context.new_cdp_session(page)
            for step in range(11):
                cdp.send("Input.dispatchTouchEvent", {
                    "type": "touchMove" if step else "touchStart",
                    "touchPoints": [{"x": x, "y": y + step*16*scale}],
                })
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            expect(page.locator('#extra22 [data-act="review"]')).to_be_visible(timeout=20000)
            page.locator('[data-act="labreset"]').tap()
            page.locator('[data-act="retrylab"]').tap()
            expect(board).to_be_visible()
            print("OK subpad GitHub Pages, offline touchschot en opnieuw proberen", flush=True)
        except Exception:
            print(page.locator("body").inner_text()[:750])
            page.screenshot(path=DIST / "browser-fout.png")
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == "__main__":
    main()
