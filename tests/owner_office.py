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
for(const kind of ['office','form','play','watch','apart']){
 const w=structuredClone(sample);
 w.day=1;
 C.academy14.open(w);
 if(['office','watch','apart'].includes(kind)){
  const t=w.teams[kind==='watch'?'c0':'c95'];
  t.owner20='Consortium';
  const price=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,price+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,price);
  if(w.owner21.active!==t.id)throw Error('Geen eigendom');
  if(kind==='office'){
   const p=t.roster.at(-1),buyer=w.teams.c83;
   I.submit28(w,buyer,{p,seller:t,deal:D.proposal(w,buyer,p,t,2),fee:114});
   if(!I.all28(D.office42(w,t)).length)throw Error('Geen bieding op de eigenaarstafel');
  }else if(kind==='watch'){
   const c=D.ownerCandidates21(w,t).find(x=>!x.reason);
   D.offerOwner21(w,t,c.id,c.pay,c.freedom);
   if(!w.unemployed20)throw Error('Geen aangestelde trainer');
  }
 }else if(kind==='form')D.payPrivate21(w,8200,'Loopbaan','c0');
 if(['play','watch','apart'].includes(kind)){
  const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes('c0')).sort((a,b)=>a.day-b.day)[0];
  w.day=w.prepared=f.day;
  if(kind==='apart'&&C.ownPending(w)!==f){
   const other=C.ownPending(w);
   if(!other||![other.h,other.a].includes(w.owner21.active))throw Error('Geen eigenaarsduel');
   C.simulateFixture(w,other,true);
   if(C.ownPending(w)!==f)throw Error('Geen trainersduel');
  }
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
    if kind in ("office", "form","apart"):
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
            "office42:Geld:Overzicht:sponsors42", "office42:Transfers:Internationaal", "office42:Transfers:Clubrelaties"} <= set(actions)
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
        if act == "office42:Transfers:Clubrelaties":
            page.fill('#pairQuery49','AZ')
            tap(page,'clubpair49:c3')
            panel=page.locator('#sheet .pairCard49')
            expect(panel).to_contain_text("Magdeburg en AZ")
            tap(page,'pairact49:c3:propose')
            expect(panel).to_contain_text("Voorstel verstuurd")
            tap(page,'pairact49:c3:withdraw')
            tap(page,'pairact49:c3:withdraw')
            expect(panel).to_contain_text("Geen samenwerking")
            tap(page,'close')
        if act == "go15:Eigendom:Spelers":
            import re
            expect(page.locator('.ownPlan14 .entry43 > details > summary > strong')).to_have_text(re.compile(r'^\d+ inzetbaar · '))
            expect(page.locator('.ownPlan14 .sqFacts')).to_contain_text('Stafadvies')
            page.locator(".ownerAuthority42 details").filter(has_text="Eigen jeugdcontracten delegeren").locator("summary").tap()
            tap(page, "delegate42:allow")
            tap(page, "delegate42:stop")
        home = "go15:Eigendom:Mijn club"
        tap(page, home if page.locator(f'[data-act="{home}"]:visible').count() else "back15")
        expect(page.locator(".oa42")).to_be_visible()
    print(len(set(actions)), "routes, spelersdossier en intrekken jeugdmandaat gecontroleerd")


def check_foundation(page):
    tap(page, "go15:Eigendom:Oprichten")
    page.fill("#ownPlace21", "Leiden")
    page.locator('.steps30 [data-step30="2"]').tap()
    page.fill("#ownName21", "Olympia")
    page.fill("#ownShort21", "OLY")
    page.locator('.steps30 [data-step30="3"]').tap()
    page.fill("#ownStadium21", "Olympiapark")
    page.select_option("#ownWait21", "Volgend seizoen")
    page.locator('.steps30 [data-step30="4"]').tap()
    page.fill("#ownCapital21", "2000000")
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
        tap(page, "pause")
        tap(page, "exitlive")
        expect(view).to_have_text("Verder kijken")
        note=page.locator('.simNote49:visible').first
        expect(note).to_contain_text('De trainer beslist')
        expect(note).to_contain_text('bewaarde stand')
        tap(page, "cplay")
        expect(speed).to_have_text("1×")
        for rate in [2,4,1]:
            tap(page, "speed22")
            expect(speed).to_have_text(str(rate)+"×")
            expect(speed).to_have_accessible_name("Kijksnelheid wijzigen, nu "+str(rate)+" keer")
        tap(page, "lineups")
        expect(page.locator("body")).to_contain_text("Je volgt de keuzes van de trainer.")
    print("Live meekijken gecontroleerd" if watch else "Zelf spelen gecontroleerd")


def test(browser, archive=ZIP):
    with TemporaryDirectory() as temp:
        folder = Path(temp)
        fixtures(archive, folder)
        for kind, width in [("apart",320), ("office", 320), ("form", 360), ("watch", 390), ("play", 390)]:
            with install(browser, archive, touch=True) as page:
                import_fixture(page, folder, kind, width)
                if kind == "apart":
                    expect(page.locator('.oaBanner42')).to_contain_text('Magdeburg')
                    expect(page.locator('.oaMove42')).to_contain_text('PSV')
                    expect(page.locator('.oaMove42 [data-act="csim"]')).to_have_count(0)
                    expect(page.locator('.oaMove42 [data-act="cplay"]')).to_have_count(0)
                    fits(page,'gescheiden wedstrijden')
                    page.locator('.oaMove42 [data-act="tab:Overzicht"]').tap()
                    expect(page.locator('[data-act="cplay"]:visible').first).to_have_text('Zelf spelen')
                    expect(page.locator('.dayChoices [data-act="csim"]')).to_be_visible()
                    print('Van Magdeburg naar de eigen wedstrijd zonder te spelen of te simuleren')
                elif kind == "office":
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
