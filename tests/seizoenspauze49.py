"""Controleer de datums op het afsluitscherm in een offline Pages-archief."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST
from beslisagenda import view
from datetime import date,timedelta

def snapshots(folder):
    with ZipFile(ZIP) as z:z.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const sample=C.createWorld('c0',123);
for(const [name,y,aug,long] of [['gewoon',1,false,false],['schrikkel',2,false,false],['oud',1,true,true]]){
 const w=structuredClone(sample);
 delete w.invitation;
 w.year=y;w.day=w.prepared=long?320:172;w.finished=true;w.long16=long;w.aug16=aug;
 for(const f of w.fixtures)f.sc=[0,0];
 writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)

def check(p,folder,name):
    w=view(p,folder,name)
    first=date(2025+w['year'],8 if w['aug16'] else 7,5)
    last=first+timedelta(days=w['day'])
    new=date(first.year+1,7,5)
    span=(new-last).days
    text=f'5 juli {new.year} · {span} dagen pauze'
    details=p.locator('.pause49')
    node=details.locator('summary')
    expect(node).to_have_text(text,timeout=3000)
    assert not details.evaluate("e=>e.open")
    assert node.evaluate("""n=>['::before','::after'].filter(k=>{
        const s=getComputedStyle(n,k)
        return s.display!=='none'&&!['none','normal'].includes(s.content)
    }).length===1""")
    node.tap()
    expect(details).to_contain_text('Spelers herstellen en worden ouder. Hun wedstrijdritme neemt af.')
    assert details.evaluate("e=>e.open")
    expect(p.locator('body')).not_to_contain_text('28 dagen herstel')
    for width,scale in ((390,1),(320,1),(320,2)):
        p.set_viewport_size(dict(width=width,height=814))
        p.evaluate("size=>document.documentElement.style.fontSize=size*100+'%'",scale)
        expect(node).to_be_visible()
        assert node.bounding_box()['height']>=44
        assert node.evaluate('n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth+1')
    node.tap()
    assert not details.evaluate("e=>e.open")
    print(name,last,new,span,flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            snapshots(Path(temp))
            for name in ('gewoon','schrikkel','oud'):
                with install(browser,ZIP,touch=True) as p:check(p,Path(temp),name)
        finally:browser.close()
