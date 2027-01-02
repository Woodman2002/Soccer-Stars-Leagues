"""Test the public table, schedule, stakes and a delayed AI decision on mobile."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from wacht import wacht
from browser import Handler, ROOT, DIST, ZIP
from mobile import act, seed_next_draw, monitor_audio
from camera49 import monitor,results


def mobile_page(browser, site, width=360, height=780):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=True,
                            is_mobile=True, service_workers="block")
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    # Only the temporary page exposes a match.
    names = json.loads((ROOT / "src/bundles.json").read_text())["ui/game.js"]
    suffix = f"\nwindow.current=module{names.index('ui/live.js')}.liveState;"
    suffix += f"\nwindow.clock=module{names.index('core/clock.js')};"
    page.route("**/ui/game.js", lambda route: route.fulfill(content_type="application/javascript",
               body=(site / "ui/game.js").read_text()+suffix))
    return page, errors


def run(browser, url, site):
    page, errors = mobile_page(browser, site)
    # The worker runs its normal search. Hold delivery of its reply until
    # the planned time has passed.
    page.add_init_script("""window.Worker=class extends Worker {
      postMessage(data,...rest){
        if(data.job==='shot'){
          const ready=this.onmessage;
          window.planned=data.m.clock.aim;
          window.swaps=data.m.subs[data.m.turn];
          window.plannedSwap={turn:data.m.lastSub?.[data.m.turn],on:data.m.on[data.m.turn].slice(),
            used:data.m.used[data.m.turn].slice(),change:data.m.changes?.at(-1)};
          this.onmessage=e=>{window.deliver=()=>ready(e)};
        }
        super.postMessage(data,...rest);
      }
    }""")
    page.goto(url)
    monitor_audio(page)
    seed_next_draw(page, 0)
    act(page, "setup:local")
    seed_next_draw(page, 123)
    act(page, "newfree")
    expect(page.locator("#board")).to_be_visible()
    act(page, "pause")
    expect(page.get_by_text("Wat staat er op het spel?")).to_have_count(0)
    expect(page.get_by_text("Virtuele stand")).to_have_count(0)
    # Closing between two paints must not spend any of the time inside
    # a dialog. Simulate a slow synchronous layout in a disposable page.
    elapsed=page.evaluate("""async()=>{
      const dialog=document.querySelector('#sheet'),clock=current().m.clock;
      const before=clock.elapsed;
      const start=performance.now();
      while(performance.now()-start<180){}
      const resumed=performance.now();
      dialog.close();
      document.querySelector('[data-act="pause"]').click();
      await Promise.resolve();
      if(!dialog.open)throw Error('Niet opnieuw gepauzeerd');
      return {delta:clock.elapsed-before,live:performance.now()-resumed};
    }""")
    print('Sluitpauze',elapsed,flush=True)
    assert elapsed['delta']<=elapsed['live']*0.12+1,elapsed
    act(page, "close")
    page.evaluate("""() => {
      const m=current().m;
      Object.assign(m,{turn:0,half:2,count:16,score:[1,0],kick:false});
      m.clock.aim=0;m.clock.elapsed=Math.round(m.clock.regular*70/90);
      m.stakes=[{draw:'needWin',target19:1,secure19:4,
        label:'Winst nodig voor plaatsing · Zeker bij 4 goals verschil'},null];
      m.context=[null,{stake19:{draw:'enough',label:'Een punt volstaat voor plaatsing'}}];
      Object.assign(m.teams[0].roster[0],{fit:8,hurt21:1});
    }""")
    act(page, "pause")
    summary = page.get_by_text("Wat staat er op het spel?")
    summary.tap()
    sheet = page.locator("#sheet")
    expect(sheet).to_contain_text("Nog 3 goals voor zekerheid")
    expect(sheet).to_contain_text("Nog 1 goal nodig")
    assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    page.screenshot(path=DIST/"tempo-pauze.png")
    page.evaluate("""()=>{
      current().controls=[1];current().m.clock.aim=0;
    }""")
    monitor(page)
    act(page, "close")
    wacht(page, "window.deliver && current().m.clock.aim>planned+10", timeout=20000)
    assert page.evaluate("swaps===1 && current().m.subs[0]===0")
    assert page.evaluate("plannedSwap.turn===16 && current().m.lastSub?.[0]==null")
    assert not page.evaluate("samples.played.includes('applause')")
    page.evaluate("deliver()")
    wacht(page, "current().m.subs[0]===1", timeout=20000)
    assert page.evaluate("current().m.changes.length===1 && current().m.clock.aim<clock.turnLimit(current().m)")
    # A hypothetical bench decision belongs to the clone until the shot is ready.
    # Only the committed change should affect the coach's next turn.
    assert page.evaluate("""() => {
      const m=current().m;
      const {time:plannedTime,...expected}=plannedSwap.change;
      const {time:actualTime,...recorded}=m.changes[0];
      return m.lastSub?.[0]===plannedSwap.turn && m.lastSub?.[1]===null &&
        JSON.stringify(m.on[0])===JSON.stringify(plannedSwap.on) &&
        JSON.stringify(m.used[0])===JSON.stringify(plannedSwap.used) &&
        JSON.stringify(recorded)===JSON.stringify(expected);
    }""")
    assert not errors, errors
    wacht(page,"current().m.count>16",timeout=20000)
    camera=results(page,'uitvoering computerzet')
    assert len(camera['moving'])==1 and not camera['errors']
    assert page.evaluate("samples.played.filter(k=>k==='applause').length>=1"),page.evaluate("samples.played")
    print("OK beide voorwaarden, mobiel pauzescherm en vertraagde beslissing met één wissel")
    page.close()


def return_match(browser,url,site):
    page,errors=mobile_page(browser,site,width=320,height=568)
    page.goto(url)
    seed_next_draw(page,0)
    act(page,'setup:local')
    seed_next_draw(page,123)
    act(page,'newfree')
    expect(page.locator('#board')).to_be_visible()
    sheet=page.locator('#sheet')
    for half,score,golden,leading,trailing in (
       (1,[0,0],False,'2 goals voor verlenging','Deze stand volstaat'),
       (2,[1,0],False,'1 goal voor verlenging','Deze stand volstaat'),
       (2,[2,0],False,'Bij deze stand volgt verlenging','Bij deze stand volgt verlenging'),
       (2,[3,0],False,'Deze stand volstaat','1 goal voor verlenging'),
       (3,[2,0],False,'Bij deze stand volgen strafschoppen','Bij deze stand volgen strafschoppen'),
       (4,[2,1],False,'1 goal voor strafschoppen','Deze stand volstaat'),
       (3,[2,0],True,'De volgende goal beslist','De volgende goal beslist')):
        page.evaluate("""([half,score,golden])=>{
          const m=current().m;
          Object.assign(m,{leg:true,ko:true,half,score,agg:[1,3],goldenGoal:golden,kick:false});
          m.clock.elapsed=Math.round(m.clock.regular*[0,.2,.7,1.05,1.22][half]);m.clock.aim=0;
        }""",[half,score,golden])
        act(page,'pause')
        expect(sheet.locator('.context23').first).to_contain_text('Totaal '+str(score[0]+1)+'–'+str(score[1]+3))
        frozen=page.evaluate("JSON.stringify(current().m)")
        summary=sheet.get_by_text('Wat staat er op het spel?')
        expect(summary).to_have_count(1)
        summary.tap()
        rows=sheet.locator('details[open] .read16')
        expect(rows.nth(0)).to_contain_text(leading)
        expect(rows.nth(1)).to_contain_text(trailing)
        assert page.evaluate("JSON.stringify(current().m)") == frozen
        assert sheet.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        if half==2 and score==[1,0]:page.screenshot(path=DIST/'tweeluik-320.png')
        act(page,'close')
    assert not errors,errors
    page.close()
    print('OK zeven tussenstanden in return inclusief verlenging en Golden Goal',flush=True)


def standings(browser, url, site, cup):
    page, errors = mobile_page(browser, site) if cup else mobile_page(browser, site, 320, 640)
    page.goto(url)
    act(page, "setup:cup16" if cup else "setup:custom")
    seed_next_draw(page, 123)
    if cup:
        page.select_option("#local16", "2")
        act(page, "draw16:0")
    else:
        act(page, "newcustom")
        act(page, "advance")
    play = "play16" if cup else "cplay"
    act(page, play)
    expect(page.locator("#board")).to_be_visible()
    act(page, "pause")
    sheet = page.locator("#sheet")
    table = sheet.locator(".virtual34")
    schedule = sheet.locator("#games34")
    rounds = sheet.locator("#round34")
    rows = table.locator("tbody tr")
    sheet.locator("summary", has_text="Virtuele stand").tap()
    expect(rows).to_have_count(4)
    expect(table.locator(".my22")).to_have_count(2)
    assert rows.locator("td:nth-child(3)").all_text_contents() == ["1", "1", "0", "0"]
    assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    assert rows.locator("td:first-child").all_text_contents() == ["1", "1", "3", "3"]
    assert rows.locator("td:last-child").all_text_contents() == ["1", "1", "0", "0"]
    act(page, "close")
    page.evaluate("current().m.score=[2,1]")
    act(page, "pause")
    sheet.locator("summary", has_text="Virtuele stand").tap()
    expect(rows.first).to_contain_text("2–1")
    assert rows.locator("td:last-child").all_text_contents() == ["3", "0", "0", "0"]
    assert rows.locator("td:nth-child(3)").all_text_contents() == ["1", "0", "0", "1"]
    label = "toernooi" if cup else "competitie"
    page.screenshot(path=DIST/f"stand-{label}.png")
    before = page.evaluate("JSON.stringify(current().m)")
    sheet.locator("summary", has_text="Programma").tap()
    expect(schedule.locator(".fixture34")).to_have_count(2)
    assert sorted(schedule.locator("b").all_text_contents()) == ["2–1", "–"]
    first = schedule.inner_text()
    expect(rounds.locator("option")).to_have_count(3 if cup else 6)
    page.screenshot(path=DIST/f"programma-{label}.png")
    rounds.select_option("1")
    assert schedule.inner_text() != first
    assert schedule.locator("b").all_text_contents() == ["–", "–"]
    assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    rounds.select_option("0")
    assert schedule.inner_text() == first
    assert before == page.evaluate("JSON.stringify(current().m)")
    act(page, "exitlive")
    act(page, play)
    act(page, "pause")
    sheet.locator("summary", has_text="Virtuele stand").tap()
    expect(rows.first).to_contain_text("2–1")
    assert rows.locator("td:nth-child(3)").all_text_contents() == ["1", "0", "0", "1"]
    assert not errors, errors
    print("OK virtuele stand, gedeelde plaatsen, programma, wisselen van ronde en hervatten in", label)
    page.close()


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
            return_match(browser,url,site)
            run(browser, url, site)
            standings(browser, url, site, True)
            standings(browser, url, site, False)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
