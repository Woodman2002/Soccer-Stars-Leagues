"""Speel vanuit een lege offline carrière, controleer het echte verslag en hervat.

De seed bepaalt alleen de nieuwe wereld. Aanraakbewegingen, wedstrijdklok,
tegenstander, opslag en uitslag blijven volledig bij de Pages-versie.
"""
from argparse import ArgumentParser
from hashlib import sha256
from math import hypot
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, ZIP
from mobile import act, seed_next_draw, pitch, Touch, match_record


def tap(page, action):
    act(page, action)
    expect(page.locator("body")).not_to_have_attribute("aria-busy", "true", timeout=120000)


def plan(page, folder):
    sheet = page.locator("#sheet")
    tap(page, "setup:career")
    sheet.locator('[data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    sheet.locator('[data-act^="pickdivision:"]').first.tap()
    tap(page, "pickteam:c0")
    seed_next_draw(page, 23901)
    tap(page, "newcareer")
    tap(page, "ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV", timeout=60000)
    if page.locator("[data-act=guideSkip]:visible").count():
        tap(page, "guideSkip")
    tap(page, "manage49")
    page.select_option("#careerlength", "6")
    tap(page, "setworld")
    tap(page, "go15:Inbox:")
    tap(page, "mailbox:Actie nodig")
    page.locator(".letters14 .decision21").filter(has_text="oefenduel").tap()
    tap(page, "invite:yes")
    tap(page, "tab:Overzicht")
    tap(page, "tab:Kalender")
    tap(page, "go15:Kalender:Maand")
    page.locator('.month-grid [data-act="day:4"]').tap()
    tap(page, "sparDay:4")
    page.locator("#sparSearch").fill("Feirense")
    page.locator('#sparClubs [data-opp="c266"]').tap()
    tap(page, "addfriendly")
    expect(page.locator("#agenda346 .game28")).to_contain_text("Feirense")
    tap(page, "arrive:4")
    expect(page.locator(".bar15")).to_contain_text("9 jul")
    tap(page, "tab:Overzicht")
    world = export(page, folder/"voor.gz")
    assert world["day"] == 4 and world["perHalf"] == 6 and world["club"] == "c0"
    friendly = [f for f in world["fixtures"] if f["type"] == "friendly" and f["h"] == "c0"]
    assert {f["a"] for f in friendly} >= {"c244", "c266"}
    game, = [f for f in friendly if f["day"] == 4]
    assert game["a"] == "c266" and not game.get("sc")
    print("Nieuwe carrière, uitnodiging, kalender en twee oefenduels", world["id"], game["id"])
    return world["id"], game["id"]


def shoot(page, touch, board):
    # De laatste opgeslagen posities dienen alleen om op het midden van
    # de dichtstbijzijnde eigen schijf te kunnen drukken. Geen invoer in JS.
    x, y = board[10]["x"], board[10]["y"]
    def distance(piece):
        return hypot(piece["x"]-x, piece["y"]-y)
    disc = min((d for d in board[:5] if not d.get("off21")), key=distance)
    xy = pitch(page)
    a, b = disc["x"], disc["y"]
    pos = xy(a, b)
    factor = 165/distance(disc)
    target = xy(a+factor*(a-x), b+factor*(b-y))
    # Houd de vinger ook naast de zijlijn binnen het scherm.
    w, h = page.viewport_size["width"], page.viewport_size["height"]
    scale = min([1] + [(limit-2-p)/v if v > 0 else (2-p)/v
                       for p, v, limit in zip(pos, (target[0]-pos[0], target[1]-pos[1]), (w, h)) if v])
    assert 0 < scale <= 1, (pos, target)
    touch.drag(pos, tuple(p + scale*(q-p) for p, q in zip(pos, target)))


def play(page, career):
    touch = Touch(page)
    tap(page, "cplay")
    expect(page.locator("#board")).to_be_visible(timeout=30000)
    key = "match/" + career
    half = None
    played = []
    for _ in range(80):
        page.wait_for_function("""()=>document.body.dataset.possession==='human' ||
            ['Rust','Eindsignaal'].includes(document.querySelector('#turn').innerText)""",
            timeout=60000)
        turn = page.locator("#turn").inner_text()
        score = page.locator("#score").inner_text()
        m = match_record(page, key=key)
        if turn in ("Rust", "Eindsignaal"):
            if m["phase"] != ("break" if turn == "Rust" else "done"):
                page.wait_for_timeout(100)
                continue
            assert score == " – ".join(map(str, m["score"]))
            print(turn, score, page.locator("#clock").inner_text())
            if turn == "Rust":
                assert half is None
                half = m["score"]
                tap(page, "second")
                expect(page.locator("#turn")).not_to_have_text("Rust")
                continue
            assert m["periods"][0]["score"] == half
            assert m["periods"][1]["score"] == m["score"]
            assert m["periods"][1]["stats"] == m["stats"]
            assert m["perHalf"] == 6 and [t["id"] for t in m["teams"]] == ["c0", "c266"]
            own = [a["number"] for a in m["shots20"] if a["turn"] == 0]
            assert own == played and len(own) >= 2, (own, played)
            assert all(any(a["half"] == h and a["turn"] == 0 for a in m["shots20"]) for h in (1, 2))
            tap(page, "finish")
            expect(page.locator("#sheet h2").first).to_have_text("Wedstrijduitslag", timeout=60000)
            return m
        if m["phase"] != "aim" or m["turn"] != 0:
            page.wait_for_timeout(100)
            continue
        # Een sleepbeweging telt pas bij loslaten. Een fluitsignaal kan
        # ook tussen de eerste aanraking en dat moment vallen. Wacht bij
        # minder dan twee seconden tot de helft afloopt, zonder invoer.
        clock = m["clock"]
        left = 60 * (m["half"]/2 - clock["elapsed"]/clock["regular"])
        if left < 2:
            print("Geen schot gestart vlak voor het fluitsignaal", turn, round(left, 2), "s")
            expect(page.locator("#turn")).to_have_text("Rust" if m["half"] == 1 else "Eindsignaal",
                                                       timeout=15000)
            continue
        played.append(m["count"] + 1)
        shoot(page, touch, m["board"])
        page.wait_for_function("document.body.dataset.possession !== 'human'", timeout=5000)
    raise AssertionError("Geen eindsignaal")


def saved_game(page, career, fid):
    # De wereld en het tijdelijke wedstrijdslot in dezelfde leestransactie.
    return page.evaluate("""([id,fid])=>new Promise((resolve,reject)=>{
        const request=indexedDB.open('soccer-stars-leagues-v1');
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
            const db=request.result, tx=db.transaction('records','readonly');
            const records=tx.objectStore('records');
            const world=records.get(id), live=records.count('match/'+id);
            tx.onabort=()=>{db.close();reject(tx.error)};
            tx.oncomplete=()=>{
                db.close();
                const games=world.result.fixtures.filter(f=>f.id===fid);
                if(live.result!==0||games.length!==1)reject(Error('Wedstrijd niet één keer afgesloten'));
                else resolve(games[0]);
            };
        };
    })""", [career, fid])


def reconcile(m, game):
    assert game["human22"] == game["h"] == "c0" and game["a"] == "c266"
    for field in ("goals", "periods", "stats", "expected"):
        assert game[field] == m[field], field
    assert game["sc"] == m["score"]
    sides = (0, 1)
    report = game["analysis21"]
    shots = m["shots20"]
    actions = report["actions"]
    assert len(shots) == len(actions) == len(game["film21"]) == sum(s[0] for s in game["stats"])
    for shot, row, (header, board) in zip(shots, actions, game["film21"]):
        assert [row[0], row[1], row[3]] == [header["number"], header["turn"], header["half"]]
        assert row[0] == shot["number"] and header["digest23"] == shot["digest23"]
        assert [[p["x"], p["y"]] for p in shot["board"]] == [xy[:2] for xy in board]
        assert row[9] == (shot["goal"] if shot.get("valid") else -1)
    for side in sides:
        stats = game["stats"][side]
        team = [a for a in actions if a[1] == side]
        assert stats[0] == len(team)
        assert stats[2] == stats[3]+stats[4] == sum(bool(a[8] & 1) for a in team)
        assert stats[3] == sum(bool(a[8] & 2) for a in team)
        assert stats[10] == report["subs"][side]
        assert game["sc"][side] == sum(a[9] == side for a in actions)
        assert game["sc"][side] == sum(g["side"] == side for g in game["goals"])
        assert game["expected"][side][1] == sum(a[7] for a in team)
    print("Zetten en pogingen per ploeg", [(s[0], s[2]) for s in m["stats"]], "· xG × 1000", [v[1] for v in m["expected"]])


def table(page, target, stats):
    page.locator(target + " > summary").tap()
    rows = page.locator(target + " > table.match-stats tr")
    order = [2, 3, 4, 5, 7, 0, 1, 6, 8, 9, 10]
    expect(rows).to_have_count(len(order))
    displayed = rows.evaluate_all("rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),d=>Number(d.innerText)))")
    assert displayed == [[stats[0][i], stats[1][i]] for i in order], (target, displayed, stats)


def report(page, game):
    sheet = page.locator("#sheet")
    expect(sheet.locator(".fixture-pair strong")).to_have_text(" – ".join(map(str, game["sc"])))
    expect(sheet.locator(".fixture-pair b")).to_have_text(["PSV", "Feirense"])
    half, final = game["periods"]
    expect(sheet.locator(".halfTime49")).to_have_text("Ruststand " + "–".join(map(str, half["score"])))
    if len(game["goals"]) > 2:
        sheet.locator(".score346").tap()
    goals = sheet.locator(".ssl-goals li")
    expect(goals).to_have_count(len(game["goals"]))
    running = [0, 0]
    for i, g in enumerate(game["goals"]):
        row = goals.nth(i)
        running[g["side"]] += 1
        expect(row.locator("time")).to_have_text(g["time"])
        expect(row.locator("span")).to_contain_text(g["player"])
        expect(row.locator(":scope > b")).to_have_text("–".join(map(str, running)))
        assert ("eigen doelpunt" in row.inner_text()) == bool(g.get("own"))
        if g.get("assist346"):
            expect(row.locator(".goalAssist346")).to_contain_text(g["assist346"])
        else:
            expect(row.locator(".goalAssist346")).to_have_count(0)
    for tab in ("Schoten", "Zones", "Spelers", "Verloop", "Analyse", "Overzicht"):
        button = sheet.locator(f'[data-set23="tab"][data-v="{tab}"]')
        button.tap()
        expect(button).to_have_class("on23")
        assert sheet.evaluate("s=>s.scrollWidth<=s.clientWidth+1"), tab
    sheet.get_by_text("Meer teamcijfers", exact=True).tap()
    pairs = dict(sheet.locator(".bar23:visible").evaluate_all(
        "rows=>rows.map(r=>[r.querySelector('span').innerText,Array.from(r.querySelectorAll('b'),b=>b.innerText)])"))
    for label, i in [("Pogingen", 2), ("Op doel", 3), ("Buiten kader incl. paal", 4),
                     ("Blokken", 7), ("Zetten", 0), ("Wissels", 10)]:
        assert pairs[label] == [str(s[i]) for s in game["stats"]], (label, pairs[label])
    values = sheet.locator(".ssl-x > strong").all_inner_texts()
    assert pairs["xG"] == values and pairs["xGA"] == values[::-1]
    for side, text in enumerate(values):
        regular = [hdr for hdr, _ in game["film21"] if hdr["turn"] == side and not hdr["kick"]]
        if regular:
            assert abs(float(text.replace(",", ".")) - game["expected"][side][1]/1000) <= .005001
        else:
            assert text == "–"
    table(page, "#sheet [data-stats49]", game["stats"])
    table(page, '#sheet [data-half49="0"]', half["stats"])
    second = [[v-a for v, a in zip(end, start)] for end, start in zip(final["stats"], half["stats"])]
    table(page, '#sheet [data-half49="1"]', second)
    film = sheet.locator(".a21-film")
    expect(film).to_contain_text("Wedstrijd terugkijken")
    film.tap()
    picker = sheet.locator("#history20")
    expect(picker.locator("option")).to_have_count(len(game["film21"]))
    for index, (header, _) in enumerate(game["film21"]):
        picker.select_option(str(index))
        expect(picker).to_have_value(str(index))
        expect(sheet.locator("#replayboard")).to_be_visible()
        expect(sheet.locator(".filmPick49 > span")).to_contain_text("Zet " + str(header["number"]))
    sheet.locator(".filmBack49").tap()
    expect(sheet.locator(".fixture-pair strong")).to_have_text(" – ".join(map(str, game["sc"])))
    sheet.locator('.sheetbody [data-act="close"]').tap()
    expect(page.locator(".bar15")).to_be_visible()
    print("6 verslagtabbladen, doelpunten, 3 × 11 tabelrijen en", len(game["film21"]), "opnamen")


def run(browser, archive, width):
    print("Offline Chromium", browser.version, "· breedte", width)
    with TemporaryDirectory() as temp, install(browser, archive, touch=True) as page:
        folder = Path(temp)
        page.set_viewport_size(dict(width=width, height={320: 568, 390: 844, 820: 1180}[width]))
        page.set_default_timeout(30000)
        career, fid = plan(page, folder)
        m = play(page, career)
        game = saved_game(page, career, fid)
        reconcile(m, game)
        report(page, game)
        expect(page.locator(".bar15")).to_contain_text("PSV")
        for stage in ("na", "hervat"):
            if stage == "hervat":
                assert page.reload().from_service_worker
                # Chromium kan navigator.onLine waar laten. Een HEAD naar
                # hetzelfde bestand passeert de GET-cache van src/sw.js.
                assert page.evaluate("""async()=>fetch('./index.html',{method:'HEAD',cache:'no-store'})
                    .then(()=>false, error=>error instanceof TypeError)""")
                page.locator('.hero31 [data-act^="load:"]').first.tap()
                expect(page.locator(".bar15")).to_contain_text("PSV", timeout=60000)
                assert saved_game(page, career, fid) == game
            w = export(page, folder/(stage + ".gz"))
            assert w["id"] == career and w["club"] == "c0" and w["day"] == 4
            assert [f for f in w["fixtures"] if f["id"] == fid] == [game], stage
        tap(page, "tab:Kalender")
        tap(page, "go15:Kalender:Maand")
        card = page.locator(f'#agenda346 .game28[data-act="report:{fid}"]')
        expect(card).to_contain_text("–".join(map(str, game["sc"])))
        card.tap()
        report(page, game)
        print("OK · wedstrijdslot gewist, beide exports, offline herstart en heropend kalenderverslag")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--archive", type=Path, default=ZIP)
    parser.add_argument("--width", type=int, choices=[320, 390, 820], nargs="+", default=[390, 820])
    args = parser.parse_args()
    print(args.archive.name, sha256(args.archive.read_bytes()).hexdigest())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        try:
            for width in args.width:
                run(browser, args.archive, width)
        finally:
            browser.close()
