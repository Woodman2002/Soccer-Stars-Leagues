"""Offline telefoontoets op één gekozen Pages-archief. De fixtures bevatten testkapitaal."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from facilities import ZIP, install, tap


def fixtures(archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js", folder)
    run(["node", "--input-type=module", "-e", """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_incoming:I}=await engine();
const sample=C.createWorld('c0',23901);
for(const kind of ['office','form','play','watch']){
 const w=structuredClone(sample);
 w.day=1;
 C.academy14.open(w);
 if(kind==='office'||kind==='watch'){
  const t=w.teams[kind==='office'?'c95':'c0'];
  t.owner20='Consortium';
  const price=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,price+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,price);
  if(w.owner21.active!==t.id)throw Error('Geen eigendom');
  if(kind==='office'){
   const p=t.roster.at(-1),buyer=w.teams.c83;
   I.submit28(w,buyer,{p,seller:t,deal:D.proposal(w,buyer,p,t,2),fee:114});
   if(!I.all28(D.office42(w,t)).length)throw Error('Geen bieding op de eigenaarstafel');
  }else{
   const c=D.ownerCandidates21(w,t).find(x=>!x.reason);
   D.offerOwner21(w,t,c.id,c.pay,c.freedom);
   if(!w.unemployed20)throw Error('Geen aangestelde trainer');
  }
 }else if(kind==='form')D.payPrivate21(w,8200,'Loopbaan','c0');
 if(kind==='play'||kind==='watch'){
  const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes('c0')).sort((a,b)=>a.day-b.day)[0];
  w.day=w.prepared=f.day;
 }
 writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""", str(folder)], env={**environ, "SSL_SITE": str(folder)}, check=True)


def import_fixture(page, folder, kind, width):
    page.set_viewport_size({"width": width, "height": 790})
    page.set_default_timeout(12000)
    with page.expect_file_chooser() as picker:
        tap(page, "import")
    picker.value.set_files(folder / (kind+".json"))
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator(".bar15")).to_be_visible(timeout=20000)
    if kind in ("office", "form"):
        tap(page, "tab:Menu")
        tap(page, "go15:Eigendom:")


def fits(page, label):
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1"), label


def check_office(page):
    expect(page.locator(".oaBanner42")).to_contain_text("Magdeburg")
    expect(page.locator(".oaQueue42")).to_contain_text("Bod op")
    links = page.locator('.oa42 [data-act^="office42:"],.oa42 [data-act^="go15:Eigendom:"]')
    actions = links.evaluate_all("nodes=>nodes.map(n=>n.dataset.act)")
    assert {"office42:Transfers:Ontvangen", "office42:Scout:Jeugd", "go15:Eigendom:Staf",
            "office42:Geld:Overzicht:sponsors42", "office42:Transfers:Internationaal"} <= set(actions)
    for act in dict.fromkeys(actions):
        tap(page, act)
        fits(page, act)
        if act.count(":") == 3:
            key = act.split(":")[-1]
            if key == "commercial42" and not page.locator("#commercial42").count():
                key = "biz9ticket"
            expect(page.locator("#"+key)).to_be_in_viewport()
        if act == "office42:Selectie:Contracten":
            tap(page, "player:0:Beheer")
            expect(page.locator("#sheet")).to_be_visible()
            expect(page.locator('#sheet [data-act^="train:"],#sheet [data-act^="reorder:"]')).to_have_count(0)
            tap(page, "close")
        if act == "go15:Eigendom:Spelers":
            page.locator(".ownerAuthority42 details").filter(has_text="Eigen jeugdcontracten delegeren").locator("summary").tap()
            tap(page, "delegate42:allow")
            tap(page, "delegate42:stop")
        home = "go15:Eigendom:Mijn club"
        tap(page, home if page.locator(f'[data-act="{home}"]:visible').count() else "back15")
        expect(page.locator(".oa42")).to_be_visible()
    print(len(set(actions)), "routes, spelersdossier en intrekken jeugdmandaat gecontroleerd")


def check_foundation(page):
    tap(page, "go15:Eigendom:Oprichten")
    for key, value in [("Name", "Olympia"), ("Short", "OLY"), ("Place", "Leiden"),
                       ("Stadium", "Olympiapark"), ("Capital", "2000")]:
        page.fill("#own"+key+"21", value)
    page.select_option("#ownWait21", "Volgend seizoen")
    fits(page, "Oprichting")
    tap(page, "own21:review22")
    tap(page, "own21:found")
    tap(page, "close")
    expect(page.locator(".oaBanner42")).to_contain_text("Olympia")
    expect(page.locator(".oaBanner42")).to_contain_text("Opbouwjaar")
    expect(page.locator(".oaStart42")).to_contain_text("0 van 5")
    fits(page, "Opbouwjaar")
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(page, "tab:Menu")
    tap(page, "go15:Eigendom:")
    expect(page.locator(".oaBanner42")).to_contain_text("Leiden")
    expect(page.locator(".oaShirts42 img")).to_have_count(2)
    print("Oprichting, lege selectie en offline hervatten gecontroleerd")


def check_live(page, watch):
    view = page.locator('[data-act="cplay"]:visible').first
    expect(view).to_have_text("Live kijken" if watch else "Zelf spelen")
    tap(page, "cplay")
    speed, plan = (page.locator(f'[data-act="{key}"]') for key in ["speed22", "plan21"])
    expect(speed if watch else plan).to_be_visible()
    expect(plan if watch else speed).to_have_count(0)
    if watch:
        tap(page, "speed22")
        tap(page, "lineups")
        expect(page.locator("body")).to_contain_text("Je volgt de keuzes van de trainer.")
    print("Live meekijken gecontroleerd" if watch else "Zelf spelen gecontroleerd")


def test(browser, archive=ZIP):
    with TemporaryDirectory() as temp:
        folder = Path(temp)
        fixtures(archive, folder)
        for kind, width in [("office", 320), ("form", 360), ("watch", 390), ("play", 390)]:
            with install(browser, archive, touch=True) as page:
                import_fixture(page, folder, kind, width)
                if kind == "office":
                    check_office(page)
                elif kind == "form":
                    check_foundation(page)
                else:
                    check_live(page, kind == "watch")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("archive", nargs="?", type=Path, default=ZIP)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        try:
            test(browser, args.archive)
        finally:
            browser.close()
