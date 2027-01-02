"""Herbeoordeling, vrijwillige beëindiging en herladen uit één offline Pages-archief."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import ZIP,install,check,click,export,tap,load,menu


def main(browser, archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    saved=folder/"eigenaar.json"
    run(["node","--input-type=module","-e","""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
if(w.owner21.active!==t.id)throw Error('Geen zeggenschap');
t.cash=-500;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",saved],env={**environ,"SSL_SITE":str(folder)},check=True)
    with install(browser,archive,touch=True) as p:
        load(p,saved)
        click(p,"tab:Menu")
        click(p,"go15:Geld:")
        tap(p,"go15:Geld:Toezicht")
        for text in ["Eerste minstand in de raming","5 jul 2026","zonder deelname","met deelname","Herstelmogelijkheden","Kapitaal en krediet"]:
            expect(p.locator("body")).to_contain_text(text)
        check(p)
        print("Tekort, termijn, twee deelnamescenario’s en herstelopties zichtbaar",flush=True)
        menu(p)
        tap(p,"site37:view:stand");tap(p,"site37:sale:stand")
        expect(p.locator("#sheet")).to_contain_text("Vrijwillige afkoopsom service")
        check(p);tap(p,"site37:sell:stand")
        expect(p.locator(".unit37.stand")).to_contain_text("Bouwrechten")
        tap(p,"site37:view:stand")
        tap(p,"site37:service:stand")
        expect(p.locator("#sheet")).to_contain_text("De huur van het sportpark blijft")
        check(p)
        tap(p,"site37:view:stand")
        tap(p,"site37:service:stand")
        tap(p,"site37:payservice:stand")
        tap(p,"site37:log")
        expect(p.locator("#sheet")).to_contain_text("Afkoop stadionservice")
        click(p,"close")
        click(p,"tab:Overzicht")
        current=export(p,folder/"afkoop.gz")["teams"]["c0"]
        g=current["site37"]
        fee=current["flows"]["serviceExit44"]
        assert not g.get("exit44") and g["rent42"]==round(g["right42"]*.055,3)
        assert current["cash"]==round(g["right42"]-500-fee,3)
        assert [x[4] for x in g["history"] if x[2]=="service"]==[fee]
        print("Afkoop na annuleren en bevestigen",fee,"resthuur",g["rent42"],"recht",g["right42"],flush=True)
    with install(browser,archive,touch=True) as p:
        load(p,folder/"afkoop.gz")
        menu(p);tap(p,"site37:view:stand")
        expect(p.locator("#sheet")).to_contain_text("De stadionservice is afgekocht")
        expect(p.locator('[data-act="site37:service:stand"]')).to_have_count(0)
        check(p)
        print("Eenmalige afkoop na herladen, 320 × 568, 568 × 320 en 390 × 844",flush=True)


if __name__=="__main__":
    with sync_playwright() as pw, TemporaryDirectory() as work:
        browser=pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        try:
            main(browser,ZIP,Path(work))
        finally:
            browser.close()
