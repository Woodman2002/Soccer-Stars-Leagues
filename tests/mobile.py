"""Reproduceerbare Chromium-controles op de uitgepakte ZIP, ook zonder netwerk.

python3 tests/mobile.py --evidence dist/mobiel
python3 tests/mobile.py --archive pad/naar/basis.zip --evidence dist/basis --inspect
"""
import argparse
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import re
import shutil
import tempfile
import unicodedata
from threading import Thread
from time import monotonic
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from browser import Handler, DIST, ZIP


def report(name, **details):
    print(json.dumps({"test": name, **details}, ensure_ascii=False), flush=True)


def expect_fit(page, screen):
    result = page.evaluate(r"""() => {
      const shown = x => x.clientWidth && x.clientHeight && x.getClientRects().length;
      const all = [...document.querySelectorAll('button,summary,h1,h2,h3,b,strong,small,span')].filter(shown);
      const tiny = all.filter(x => x.matches('button,summary') && Math.min(x.offsetHeight,x.offsetWidth)<24);
      // An absolute 1 px label clipped to an empty rectangle is still
      // part of the button's accessible name. Test that name separately.
      const cut = all.filter(x => {
        if(x.scrollWidth <= x.clientWidth+2) return false;
        const css = getComputedStyle(x);
        const label = x.matches('span') && css.position === 'absolute' &&
          x.clientWidth === 1 && x.clientHeight === 1 && css.clipPath === 'inset(100%)';
        return !label && css.overflowX === 'hidden';
      });
      return {width: innerWidth, height: innerHeight, dpr:devicePixelRatio,
        excess:document.documentElement.scrollWidth-innerWidth,
        clipped:cut.slice(0,6).map(x=>x.innerText.slice(0,55)),under24:tiny.length,
        grammar:[...document.body.innerText.matchAll(/(?<![\d.,])1 (spelers|kandidaten|dagen|beoordelingen|filters|wedstrijden|duels|seizoenen|wissels|minuten|contracten|biedingen|punten|clubs|doelpunten|goals|weken|plaatsen|titels|beschikbare duels|gemeten duels)\b/g)].map(m=>m[0])};
    }""")
    report(screen, **result)
    assert result["excess"] <= 1, (screen, result)
    return result


def act(page, name):
    page.locator(f'[data-act="{name}"]:visible').first.tap()


def seed_next_draw(page, seed):
    # Override only the next random draw in this disposable test profile.
    page.evaluate("""seed => {
        crypto.getRandomValues = values => {
          delete crypto.getRandomValues;
          values[0] = seed;
          return values;
        };
    }""", seed)


def career(page, evidence, inspect):
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page, 123)
    act(page, "newcareer")
    # --inspect also runs on older archives without a first proposal.
    if inspect:
        expect(page.locator("body")).not_to_have_attribute("aria-busy","true",timeout=60000)
    if not inspect or page.locator('[data-act="ct34:sign:c0"]').is_visible():
        act(page, "ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    expect_fit(page, "Overzicht")
    for day in range(2):
        act(page, "nextday")
        expect(page.locator("body")).not_to_have_attribute("aria-busy","true",timeout=60000)
    act(page, "tab:Menu")
    expect_fit(page, "Menu")
    act(page, "go15:Scout:")
    expect_fit(page, "Scouting")
    if not inspect:
        page.locator(".find20 > summary").tap()
        page.locator('[data-find20="minage"]').fill("21")
        act(page, "applyFind49")
        expect(page.locator(".find20 > summary")).to_contain_text("1 filter")
        assert "1 filters" not in page.locator(".find20 > summary").inner_text()
    act(page, "go15:Scout:Jeugd")
    youth = page.locator(".academy346, .panel").first
    expect(youth).to_contain_text("in de eerste lichting")
    line = next(s for s in youth.inner_text().splitlines() if 'eerste lichting' in s)
    report("Lichting", text=line, seed=123)
    expect_fit(page, "Jeugd")
    page.screenshot(path=evidence/"jeugd.png")
    if not inspect:
        assert line == "1 speler in de eerste lichting.", line
    act(page,"go15:Scout:Tegenstander")
    expect(page.locator(".stat29")).to_have_count(3)
    for width,height in [(320,568),(568,320),(430,932),(768,1024),(1024,768),(1366,768)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.evaluate("document.fonts.ready")
        rows = page.locator(".stat29").evaluate_all("""rows => rows.map(row=>{
            const [label,value]=[...row.children].map(c=>c.getBoundingClientRect());
            return {text:row.innerText, gap:value.left-label.right, excess:row.scrollWidth-row.clientWidth};
        })""")
        report("Labels", width=width, rows=rows)
        expect_fit(page, "Tegenstander")
        if width == 320:
            page.locator(".stat29").first.evaluate('e=>e.scrollIntoView({block:"center"})')
            page.screenshot(path=evidence/"tegenstander.png")
        if not inspect:
            assert all(x["gap"] >= 8 and x["excess"] <= 1 for x in rows)
    page.set_viewport_size(dict(width=320,height=568))
    for hub, tabs in {
        "Scout": ["Rapporten","Shortlist","Vergelijken"],
        "Selectie": ["Spelers","Planning","Vergelijken","Kleedkamer","Rollen","Ratings","Waarde","Fitheid","Groei","Prestaties","Contracten","Landen"],
        "Transfers": ["Markt","Ontvangen","Verstuurd","Tegenbod","Scouting","Rapporten","Shortlist","Te koop","Huur","Bodarchief","Transacties"],
        "Kalender": ["Agenda","Maand","Verjaardagen"],
        "Statistieken": ["Team","Spelers","Competitie","Interlands"],
        "Geld": ["Overzicht","Contracten","Transfers","Premies"],
        "Tactiek": ["Voorbereiding","Oefenduels","Opstelling"],
    }.items():
        if hub != "Scout":
            act(page,"tab:Menu")
            act(page,"go15:"+hub+":")
        for tab in tabs:
            page.locator(f'.rail15 [data-act="go15:{hub}:{tab}"]').tap()
            expect(page.locator(".rail15 .on")).to_contain_text("Verlanglijst" if tab=="Shortlist" else tab)
            result=expect_fit(page, hub+" / "+tab)
            if hub=="Scout" and tab in ("Rapporten","Shortlist"):
                # Reports stay in Scouting. The shortlist uses the transfer desk.
                target="Transfers" if tab=="Shortlist" else "Scout"
                expect(page.locator('.rail15 .on')).to_have_attribute('data-act','go15:'+target+':'+tab)
                act(page,'tab:Menu')
                act(page,'go15:Scout:')
            if not inspect and hub=="Selectie" and tab=="Planning":
                page.set_viewport_size(dict(width=384,height=832))
                page.locator(".cover42 summary").tap()
                expect(page.locator(".stages42 article")).to_have_count(3)
                expect(page.locator(".minute42").first).to_contain_text("%")
                assert not expect_fit(page,"Galaxy A36 · planning")["clipped"]
                page.locator(".stages42").scroll_into_view_if_needed()
                page.screenshot(path=evidence/"a36-planning.png")
                page.set_viewport_size(dict(width=832,height=384))
                expect_fit(page,"Galaxy A36 · liggend")
                page.set_viewport_size(dict(width=320,height=568))
            if not inspect and hub=="Transfers" and tab=="Markt":
                summary = page.locator(".market-summary small")
                expect(summary).to_contain_text("kandidaten")
                # Names are not unique. Match a player and his club together.
                act(page,"dealview:buy")
                card=page.locator('.offer16:has(.findBio49)').first
                player=card.locator(".offerhead16 strong").inner_text()
                parts=card.locator(".findBio49").inner_text().split(" · ")
                assert len(parts)==3 and parts[-1].strip(),parts
                club=parts[-1].strip()
                name=player+" "+club
                page.locator("#markettext").fill(name)
                act(page,"findmarket")
                # Discovery includes unscouted names. Listing is separate from knowing the player.
                expect(summary).to_have_text("1 kandidaat")
                expect(page.locator(".offer16")).to_have_count(1)
                expect(page.locator(".offer16")).to_contain_text(player)
                # This may be an external employer whose work country
                # is shown on the card. Search exactly what was visible.
                query=unicodedata.normalize("NFD",club+"   "+player)
                page.locator("#markettext").fill("".join(c for c in query if not unicodedata.combining(c)))
                page.locator("#markettext").press("Enter")
                expect(summary).to_have_text("1 kandidaat")
                expect(page.locator(".offer16")).to_contain_text(player)
                page.locator("#markettext").fill("Geen voetballer met deze onmogelijke naam")
                act(page,"findmarket")
                expect(summary).to_have_text("0 kandidaten")
                expect(page.locator(".offer16")).to_have_count(0)
                report("Markt",one=name,zero=True)
            if not inspect:
                assert not result['grammar'], (hub,tab,result['grammar'])
    page.screenshot(path=evidence/"opstelling.png")
    if not inspect:
        editor(page)
    page.locator('header.mast [data-act="home"]').tap()
    expect(page.locator(".landing31")).to_be_visible()


def center(loc):
    box=loc.bounding_box()
    return box["x"]+box["width"]/2, box["y"]+box["height"]/2


class Touch:
    """Use Chromium's event source to exercise the browser's real pointer capture."""
    def __init__(self,page):
        self.cdp=page.context.new_cdp_session(page)

    def send(self,event,*points):
        self.cdp.send("Input.dispatchTouchEvent",dict(type="touch"+event, touchPoints=[
            dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))

    def drag(self,start,target,ending='End'):
        self.send("Start",start)
        self.send("Move",((start[0]+target[0])/2,(start[1]+target[1])/2))
        self.send("Move",target)
        self.send(ending)


def undo_drag(page, button):
    # On a narrow display Undo starts behind the fixed toolbar. Chromium
    # can deliver touchend but suppress the click after a rapid drag.
    # Paint the new hit target and separate the two touch gestures.
    expect(button).to_be_enabled()
    button.evaluate("""button => {
        button.scrollIntoView({block:'center',behavior:'instant'});
        return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    }""")
    page.wait_for_timeout(350)
    assert button.evaluate("""button => {
        const r=button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }""")
    button.tap()
    # Only one edit was legal. Undo must empty the history.
    expect(button).to_be_disabled()


def editor(page):
    board=page.locator("#formation")
    board.evaluate('e=>e.scrollIntoView({block:"center"})')
    slots=board.locator("[data-slot]")
    expect(slots).to_have_count(5)
    read=lambda: slots.evaluate_all("ns=>ns.map(n=>[n.style.left,n.style.top,n.ariaLabel])")
    original=read()
    first,second=map(center,[slots.nth(0),slots.nth(1)])
    point=(first[0],first[1]-26)
    touch=Touch(page)
    touch.drag(first,point,'Cancel')
    expect(page.locator('#hint22')).to_contain_text('afgebroken')
    assert read()==original, "Geannuleerde sleepactie gewijzigd"
    touch.drag(first,second)
    expect(page.locator("#hint22")).to_contain_text("niet raken")
    assert read()==original
    touch.drag(first,point)
    expect(page.locator("#hint22")).to_contain_text("gewijzigd")
    assert read()!=original
    undo_drag(page, page.locator('#editTools17 [data-edit17=undo]'))
    expect(page.locator("#hint22")).to_contain_text("ongedaan")
    assert read()==original
    page.locator('#editTools17 [data-edit17=mirror]').tap()
    expect(page.locator("#hint22")).to_contain_text("gespiegeld")
    assert read()!=original
    page.locator('#cancel22').tap()
    expect(page.locator("#hint22")).to_contain_text("hersteld")
    assert read()==original
    for i in [0,1]:
        page.locator(f'[data-assignment="{i}"] .switch345').tap()
    expect(page.locator("#hint22")).to_contain_text("omgewisseld")
    assert read()[0][2]==original[1][2]
    page.locator("#reserves22 .switch345").first.tap()
    expect(page.locator("#hint22")).to_contain_text("op plek")
    shape=read()
    names=[s[2].split(" · ")[1] for s in shape]
    assert len(set(names))==5 and len(set(names)-{s[2].split(" · ")[1] for s in original})==1
    page.locator("#save22").tap()
    expect(page.locator("#formname")).to_be_focused()
    page.fill("#formname","Testopstelling")
    page.locator("#submit345").tap()
    expect(page.locator("#current31")).to_have_text("Testopstelling")
    page.locator("#settings345 summary").tap()
    page.locator("#star17").tap()
    expect(page.locator("#star17")).to_have_attribute("aria-pressed","true")
    page.locator("#settings345 summary").tap()
    page.locator('[data-manage="Testopstelling"]').tap()
    page.locator("#duplicate22").tap()
    expect(page.locator('#formname')).to_have_value('Testopstelling 2')
    page.locator("#submit345").tap()
    expect(page.locator("#current31")).to_have_text("Testopstelling 2")
    page.locator('[data-manage="Testopstelling 2"]').tap()
    page.locator("#delete22").tap()
    page.locator("#no22").tap()
    expect(page.locator("#current31")).to_have_text("Testopstelling 2")
    page.locator('[data-manage="Testopstelling 2"]').tap()
    page.locator("#delete22").tap()
    page.locator("#yes22").tap()
    expect(page.locator('#choices22 [data-layout="Testopstelling 2"]')).to_have_count(0)
    page.locator('#choices22 [data-layout="Testopstelling"]').tap()
    expect(page.locator("#current31")).to_have_text("Testopstelling")
    assert read()==shape
    page.locator("#device22 summary").tap()
    page.locator("#copy33").tap()
    expect(page.locator("#deviceNote33")).to_contain_text("beschikbaar")
    page.locator("#device22 summary").tap()
    page.locator("#apply22").tap()
    expect(page.locator("#toast")).to_contain_text("Basisopstelling ingesteld")
    page.locator("header.mast [data-act=home]").tap()
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    act(page,"tab:Menu")
    act(page,"go15:Tactiek:")
    expect(page.locator("#current31")).to_have_text("Testopstelling")
    assert read()==shape
    report("Editor",saved=names, restored=True, drag=True, cancel=True, undo=True, favorite=True)


def free_editor(page, evidence):
    # Load a career copy on both sides, then change just the home shape.
    act(page, "setup:local")
    home = page.locator('[data-source21="form"]')
    away = page.locator('[data-source21="away21"]')
    for row in [home, away]:
        row.locator('[data-layout="Testopstelling"]').tap()
    read = lambda: page.locator("#form").evaluate("el=>el.plan33")
    career = read()
    home.locator('[data-layout="Aanvallend"]').tap()
    home.locator("summary",has_text="Eigen opstelling maken").tap()
    board = home.locator(".formboard")
    board.evaluate('e=>e.scrollIntoView({block:"center"})')
    expect(board.locator(".lanes33 path")).to_have_count(3)
    page.screenshot(path=evidence/"eigen-opstelling.png")
    original = read()
    touch = Touch(page)
    first, second = [center(board.locator(f'[data-slot="{k}"]')) for k in [0,1]]
    touch.drag(first, second)
    assert read()==original
    touch.drag(first, (first[0],first[1]-25))
    variant = read()
    assert variant["points"] != original["points"]
    undo_drag(page, home.locator('[data-edit17=undo]'))
    assert read()==original
    home.locator('[data-edit17=mirror]').tap()
    flipped = read()
    assert flipped["points"] != original["points"]
    home.locator(".name33 input").fill("Eigen flank")
    home.locator(".name33 button").tap()
    expect(away.locator('[data-layout="Eigen flank"]')).to_have_count(1)
    home.locator('[data-edit17=mirror]').tap()
    home.locator(".name33 button").tap()
    home.locator(".confirm33 button").first.tap()
    assert page.evaluate("JSON.parse(localStorage['ssl.shapes.v1'])['Eigen flank']")==flipped["points"]
    home.locator('[data-reset21]').tap()
    assert read() is None
    home.locator('[data-layout="Eigen flank"]').tap()
    act(page,"newfree")
    act(page,"pause")
    act(page,"exitlive")
    saved=match_record(page)
    assert saved["active21"]==[dict(name="Eigen flank",points=flipped["points"]),career]
    assert page.reload().from_service_worker
    act(page,"resumefree")
    act(page,"pause")
    act(page,"leave16")
    act(page,"discard16")
    # Clear this duel's decoded audio buffers before the audio monitor is installed.
    expect(page.locator(".landing31")).to_be_visible()
    assert page.reload().from_service_worker
    expect(page.locator(".landing31")).to_be_visible()
    report("Eigen opstelling", careerCopy=True, separate=True, offline=True)


def pitch(page):
    box=page.locator("#board").bounding_box()
    portrait=page.locator("#arena22").get_attribute("data-dock")=="portrait"
    scale=min(box["width"]/(516 if portrait else 984), box["height"]/(984 if portrait else 516))
    def xy(x,y):
        dx,dy=(y-240,420-x) if portrait else (x-420,y-240)
        return box["x"]+box["width"]/2+dx*scale,box["y"]+box["height"]/2+dy*scale
    return xy


def begin_match(page, mode):
    seed_next_draw(page,0)
    act(page,"setup:"+mode)
    page.select_option("#length","6")
    seed_next_draw(page,123)
    act(page,"newfree")
    expect(page.locator("#board")).to_be_visible()
    if mode=='training':
        act(page,"scenario:direct")
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")


def start_timing(page):
    page.evaluate("""() => {
        let then;
        window.timings = [];
        function record(t){
            if (then!=null) timings.push(t-then);
            then=t;
            window.timingHandle=requestAnimationFrame(record);
        }
        requestAnimationFrame(record);
    }""")


def end_timing(page, test):
    times=page.evaluate("()=>{cancelAnimationFrame(timingHandle); return timings}")
    assert len(times)>5
    ordered=sorted(times)
    report(test, n=len(times), fps=round(len(times)*1000/sum(times),1),
           p50_ms=round(ordered[len(times)//2],1), p95_ms=round(ordered[int(len(times)*.95)],1),
           max_ms=round(ordered[-1],1), over50=sum(t>50 for t in times),
           heap_bytes=page.evaluate("performance.memory?.usedJSHeapSize"), intervals_ms=[round(t,1) for t in times])


def practice(page,evidence):
    begin_match(page,"training")
    touch=Touch(page)
    field=pitch(page)
    start=field(475,248)
    pull=field(280,248)
    power=page.locator("#pvalue")
    profile=page.locator('#info [data-act="profile22"]')
    page.touchscreen.tap(*field(605,248))
    expect(profile).to_have_count(0)
    touch.drag(start,field(470,248))
    expect(power).to_have_text("–")
    touch.send("Start",start)
    touch.send("Move",pull)
    expect(power).to_have_text("100%")
    touch.send("Move",start)
    touch.send("End")
    expect(profile).to_have_count(0)
    touch.drag(start,pull,'Cancel')
    expect(profile).to_have_count(0)
    touch.send("Start",start)
    touch.send("Move",pull)
    page.set_viewport_size(dict(width=568,height=320))
    expect(page.locator("#arena22")).not_to_have_attribute("data-dock","portrait")
    touch.send("End")
    expect(profile).to_have_count(0)
    expect(page.locator("#turn")).to_have_text("Oefenveld")
    expect_fit(page,"Wedstrijd liggend")
    field=pitch(page)
    start,pull=field(475,248),field(295,248)
    touch.send("Start",start)
    touch.send("Move",pull)
    expect(power).to_have_text("100%")
    touch.send("Start",pull,field(555,248))
    touch.send("Move",pull,field(555,264))
    expect(power).to_have_text("100%")
    page.screenshot(path=evidence/"twee-vingers.png")
    touch.send("Cancel")
    expect(profile).to_have_count(0)
    # A second contact on the disc holds the original power. Moving
    # the supporting thumb at the same time must not change that power.
    partial=field(355,248)
    touch.send("Start",start)
    touch.send("Move",partial)
    expect(power).to_have_text("76%")
    touch.send("Start",partial,start)
    touch.send("Move",field(335,248),field(475,267))
    expect(power).to_have_text("76%")
    touch.send("Move",field(375,248),field(475,228))
    expect(power).to_have_text("76%")
    touch.send("Cancel")
    expect(profile).to_have_count(0)
    report("Oefenveld", cancels=5, multiTouch=True, maxPower=True, fineAim=True)
    # Headless tabs stay visible. Exercise the app's visibility handler explicitly.
    touch.send("Start",start)
    touch.send("Move",pull)
    expect(power).to_have_text("100%")
    page.evaluate("""() => {
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    expect(profile).to_have_count(0)
    page.evaluate("""() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    expect(page.locator("#turn")).to_have_text("Oefenveld")
    touch.send("End")
    expect(profile).to_have_count(0)
    assert not page.evaluate('document.hidden')
    report("Onderbreking", syntheticVisibility=True, cancelled=True)
    act(page,"pause")
    assert not page.evaluate("window.pulses")
    expect(page.locator('[data-act="haptics"]')).to_have_text("Trillingen uit")
    act(page,"haptics")
    expect(page.locator('[data-act="haptics"]')).to_have_text("Trillingen aan")
    assert page.evaluate("window.pulses.splice(0)")==[12]
    percentages = {}
    for level in ["hoog","laag","normaal"]:
        act(page,"sensitivity")
        expect(page.locator('#sheet [data-act="sensitivity"]')).to_contain_text(level)
        act(page,"close")
        touch.send("Start",start)
        touch.send("Move",field(375,248))
        expect(power).to_have_text(re.compile(r"\d+%"))
        value=power.inner_text()
        percentages[level]=int(value[:-1])
        report("Gevoeligheid",level=level,display=value)
        touch.send("Move",field(255,248))
        expect(power).to_have_text("100%")
        touch.send("Cancel")
        act(page,"pause")
    assert percentages["laag"] < percentages["normaal"] < percentages["hoog"]
    act(page,"close")
    start_timing(page)
    touch.drag(start,pull)
    expect(page.locator('#extra22 [data-act="review"]')).to_be_visible(timeout=20000)
    end_timing(page,"Schot en animatie")
    pulses=page.evaluate("window.pulses.splice(0)")
    report("Trillingen bij oefenschot", calls=pulses)
    assert 12 in pulses
    act(page,"review")
    expect(page.locator("#replaytime")).to_have_text(re.compile(r"\d+,\d / \d+,\d s"))
    act(page,"close")
    act(page,"pause")
    act(page,"exitlive")
    expect(page.locator(".landing31")).to_be_visible()


def live(page,evidence):
    page.set_viewport_size(dict(width=390,height=844))
    begin_match(page,"local")
    expect_fit(page,"Wedstrijd staand")
    act(page,"lineups")
    confirm=page.locator('#sheet [data-act^="swap:"]')
    expect(confirm).to_be_disabled()
    side=int(confirm.get_attribute('data-act').split(':')[1])
    page.locator('[data-inspect="1"]').tap()
    expect(confirm).to_be_disabled()
    page.locator('[data-inspect="5"]').tap()
    expect(confirm).to_be_enabled()
    confirm.tap()
    expect(page.locator('#toast')).to_contain_text('Wissel')
    act(page,"plan21")
    # In pass & play the tactic panel defaults to whoever is on turn
    # when it opens. The turn clock resumes after the substitution.
    # Select the same side even if its turn has already expired.
    team=page.locator(f'#plan21 [data-side21="{side}"]')
    if team.get_attribute("aria-pressed")!="true":
        team.tap()
    expect(team).to_have_attribute("aria-pressed","true")
    layout=page.locator('#options21 [data-layout]').first
    plan=layout.get_attribute('data-layout')
    layout.tap()
    expect(page.locator('#next17')).to_have_text(plan)
    expect(page.locator('#commit21')).to_have_text('Verder')
    page.locator('#commit21').tap()

    act(page,"pause")
    act(page,"exitlive")
    expect(page.locator(".landing31")).to_be_visible()
    saved=match_record(page,"direct")
    assert saved["on"][side][1]==5 and saved["subs"][side]==1, (saved["on"],saved["subs"])
    assert saved["pending21"][side] and saved["pending21"][side]["name"]==plan, saved["pending21"]
    report("Live",side=side,sub=True,plan=plan,turn=saved["turn"],on=saved["on"][side])
    act(page,"resumefree")
    expect(page.locator("#turn")).to_have_text("Thuis aan zet")
    act(page,"pause")
    expect(page.locator("#sheet")).to_contain_text("De Klassieker")
    names=["Sportvereniging Amsterdam Zuidoost","Paris Saint-Germain"]
    for name in names:
        expect(page.locator(".pauseScore21")).to_contain_text(name)
    for width,height in [(320,568),(568,320),(1366,900),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
        labels=page.locator(".team22 b").evaluate_all("""labels => labels.map(b => ({
            text:b.innerText, full:b.getAttribute('aria-label'), width:b.clientWidth,
            excess:b.scrollWidth-b.clientWidth
        }))""")
        report("Clubnamen",width=width,labels=labels)
        assert [x["full"] for x in labels]==names
        expected=names if width==1366 else ["SAZ","PSG"]
        assert [x["text"] for x in labels]==expected
        assert all(x["excess"]<=0 for x in labels)
    act(page,"close")
    assert not expect_fit(page,"Derby met lange namen")["clipped"]
    field=pitch(page)
    start_timing(page)
    Touch(page).drag(field(475,248),field(295,248))
    expect(page.locator("#goalbanner")).to_be_visible(timeout=5000)
    expect(page.locator("#score")).to_have_text("1 – 0")
    expect(page.locator("#goalscorer23")).to_contain_text("Groot")
    page.wait_for_timeout(650)
    end_timing(page,"Doelpunt en viering")
    pulses=page.evaluate("window.pulses.splice(0)")
    report("Trillingen bij doelpunt", calls=pulses)
    assert 12 in pulses and [18,42,24] in pulses
    # Touch within the real three-second goal window, before the relatively
    # expensive full-resolution capture on a shared browser host.
    act(page,"goalShape17")
    expect(page.locator("#plan21")).to_contain_text("AFTRAP NA DOELPUNT")
    page.screenshot(path=evidence/"goal-plan.png")
    page.locator('#options21 [data-layout="Breed"]').tap()
    expect(page.locator("#next17")).to_have_text("Breed")
    page.locator("#commit21").tap()
    expect(page.locator("#plan21")).to_have_count(0)
    expect(page.locator("#goalbanner")).not_to_be_visible(timeout=6000)
    act(page,"lineups")
    page.locator('[data-inspect="2"]').tap()
    page.locator('[data-inspect="6"]').tap()
    act(page,"swap:1")
    expect(page.locator('#toast')).to_contain_text('Wissel')
    after=match_record(page)
    assert after["on"][1][2]==6 and after["active21"][1]["name"]=="Breed"
    report("Aftrap na doelpunt",side=1,on=after["on"][1],plan=after["active21"][1]["name"])
    expect(page.locator("#turn")).to_have_text("Rust",timeout=17000)
    act(page,"lineups")
    act(page,"team:0")
    page.locator('[data-source21="halfForm"] [data-layout="Ruit"]').tap()
    page.locator('[data-active21="3"]').tap()
    page.locator('[data-replace21="7"]').tap()
    expect(page.locator("#halfHint")).to_contain_text("Controleer de wissel")
    page.locator("#setFive").tap()
    expect(page.locator("#sheet")).not_to_be_visible()
    act(page,"second")
    expect(page.locator("#clock")).to_contain_text("H2")
    act(page,"pause")
    act(page,"exitlive")
    expect(page.locator(".landing31")).to_be_visible()
    final=match_record(page,"final")
    assert final["on"][0][3]==7 and final["active21"][0]["name"]=="Ruit"
    assert sum(final["subs"])==3 and final["half"]==2
    report("Rust",on=final["on"],subs=final["subs"],plan=final["active21"][0]["name"])
    act(page,"resumefree")
    act(page,"pause")
    expect(page.locator("#sheet")).to_contain_text("Bekerfinale")
    act(page,"haptics")
    expect(page.locator('[data-act="haptics"]')).to_have_text("Trillingen uit")
    for choice in ["uit","zacht","normaal"]:
        act(page,"terrace")
        expect(page.locator('[data-act="terrace"]')).to_contain_text(choice)
    act(page,"motion")
    expect(page.locator("html")).to_have_class(re.compile("quiet-motion"))
    act(page,"close")
    expect(page.locator("#turn")).to_be_visible()
    page.screenshot(path=evidence/"finale.png")
    audio=page.evaluate("window.samples")
    report("Stadion",**audio)
    songs = {"psv","psvBoeren"}
    assert songs.intersection(audio["decoded"]),audio
    assert set(audio["decoded"]) - songs - {"fullBed","smallBed"} == set("applause booWhistles localGoal smallGoal lateGoal penaltySave uitbarsting stadiongoal misEen misTwee schaam thuis uit tribune save finish disc post miss roar stands goal shot ball whistle near fluiten awayGoal bed".split())
    assert all(v["peak"]>0 for v in audio["decoded"].values())
    assert {"shot","ball","whistle"}<=set(audio["played"]),audio
    assert {"bed","tribune","fullBed","smallBed"}.intersection(audio["played"]) and {"goal","thuis","roar","uitbarsting","stadiongoal"}.intersection(audio["played"]),audio


def match_record(page,fixture="",key="match/free"):
    # Prepare a deterministic scene in our disposable profile, never a real save.
    # This is the game's direct-shot drill in a live duel. Scoring, substitutions,
    # halftime and the restart all run in the actual game, without simulation mocks.
    return page.evaluate("""([fixture,key])=>new Promise((resolve,reject)=>{
        const req=indexedDB.open('soccer-stars-leagues-v1',1);
        req.onsuccess=()=>{
            const db=req.result;
            const tx=db.transaction("records",fixture?"readwrite":"readonly");
            const store=tx.objectStore("records"), get=store.get(key);
            let before;
            get.onsuccess=()=>{
                const s=get.result,m=s.m;
                before=structuredClone(m);
                if (fixture==='direct'){
                    const points=[[92,245],[205,85],[202,390],[340,330],[475,248],[770,356],[675,82],[684,404],[605,348],[575,146],[605,248]];
                    points.forEach(([x,y],i)=>Object.assign(m.board[i],{x,y}));
                    m.kick=false;
                    m.turn=0;
                    m.clock.elapsed=m.clock.regular/2-1200;
                    m.clock.aim=0;
                    m.occasion='De Klassieker';
                    m.teams[0].name='Sportvereniging Amsterdam Zuidoost';
                    m.teams[1].name='Paris Saint-Germain';
                    m.teams[0].roster[4].name='Alexandrovitsj van den Groot';
                }
                if (fixture==='final') m.occasion='Bekerfinale';
                if (fixture) store.put(s,key);
            };
            tx.oncomplete=()=>{db.close();resolve(before)};
            tx.onabort=()=>reject(tx.error);
        };
        req.onerror=()=>reject(req.error);
    })""",[fixture,key])


def monitor_audio(page):
    # Observe the actual audio buffers and starts, including offline fetches.
    page.evaluate("""()=>{
        window.samples={decoded:{},played:[]};
        const paths=new WeakMap(), response=Response.prototype.arrayBuffer;
        Response.prototype.arrayBuffer=async function(...args){
            const data=await response.apply(this,args);
            if (this.url.endsWith('.mp3')) paths.set(data,this.url.split('/').pop().split('.')[0]);
            return data;
        };
        const decode=BaseAudioContext.prototype.decodeAudioData;
        BaseAudioContext.prototype.decodeAudioData=async function(data,...args){
            const key=paths.get(data), buffer=await decode.call(this,data,...args);
            if(key) {
                paths.set(buffer,key);
                let peak=0;
                for (const v of buffer.getChannelData(0)) peak=Math.max(peak,Math.abs(v));
                samples.decoded[key]={duration:+buffer.duration.toFixed(3), peak:+peak.toFixed(3)};
            }
            return buffer;
        };
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
            const result=start.apply(this,args);
            samples.played.push(paths.get(this.buffer));
            return result;
        };
    }""")


def no_haptics(browser,url):
    page=browser.new_page(locale="nl-NL",viewport=dict(width=1366,height=768))
    page.add_init_script("Object.defineProperty(navigator,'vibrate',{value:undefined})")
    page.goto(url)
    expect(page.locator(".landing31")).to_be_visible()
    expect_fit(page,"Desktop")
    for name in ["setup:local","newfree","pause"]:
        page.locator(f'[data-act="{name}"]:visible').first.click()
    expect(page.locator('[data-act="sensitivity"]')).to_be_visible()
    expect(page.locator('[data-act="haptics"]')).to_have_count(0)
    report("Geen trilfunctie",menu=False)
    page.context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive",type=Path,default=ZIP)
    parser.add_argument("--evidence",type=Path,default=DIST/"mobiel")
    parser.add_argument("--inspect",action="store_true",help="Alleen nulmeting op de oudere interface")
    args = parser.parse_args()
    args.evidence.mkdir(exist_ok=True,parents=True)
    start=monotonic()
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        site=Path(temp)
        with ZipFile(args.archive) as z:
            assert not z.testzip()
            z.extractall(site)
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=site))
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        browser=pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        report("Browseremulatie", chromium=browser.version, sha256=sha256(args.archive.read_bytes()).hexdigest())
        url=f"http://127.0.0.1:{server.server_port}/"
        errors=[]
        try:
            page=browser.new_page(locale="nl-NL",is_mobile=True,has_touch=True,device_scale_factor=2,
                                  viewport=dict(width=320,height=568))
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.set_default_timeout(15000)
            # API spy. This verifies calls, not physical vibrations.
            page.add_init_script("""window.pulses=[];
                Object.defineProperty(navigator,'vibrate',{value:pattern=>{pulses.push(pattern);return true}});""")
            page.goto(url)
            expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen",timeout=60000)
            if not args.inspect:
                page.locator('#sslSongs').click()
                expect(page.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=90000)
            page.context.set_offline(True)
            assert page.reload().from_service_worker
            expect(page.locator(".landing31")).to_be_visible()
            expect_fit(page,"Hoofdmenu offline")
            career(page,args.evidence,args.inspect)
            if not args.inspect:
                free_editor(page,args.evidence)
                monitor_audio(page)
                practice(page, args.evidence)
                live(page, args.evidence)
                no_haptics(browser,url)
            assert not errors,errors
            report("Klaar",duration=round(monotonic()-start,1), errors=errors)
        except Exception:
            report("Fout",body=page.locator("body").inner_text()[:750],errors=errors)
            page.screenshot(path=args.evidence/"fout.png")
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == "__main__":
    main()
