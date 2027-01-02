"""De naam van een derby behoudt ook het soort wedstrijd, de tijd en beide clubs."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click
from facilities import load
from contrast49 import measure
from lezen import LARGE

def make(archive,root):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',root)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C}=await engine();
const w=oudeBeginstand(23901);
assert.ok(C.planFriendly(w,'c31',5));
writeFileSync(process.argv[1]+'/derby.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(root)],env={**environ,'SSL_SITE':str(root)},check=True)

def test(p,root,shots):
    load(p,root/'derby.json')
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(45000)
    area=p.locator('.upcoming21').first
    derby=area.locator('.fixture-ticket .derby49')
    kind=area.locator('.ticket-date span')
    expect(derby).to_have_text('Lichtstadderby')
    expect(kind).to_contain_text('Oefenwedstrijd')
    expect(area.locator('.look21')).to_have_count(2)
    expect(area.locator('.look21').first).to_contain_text('PSV')
    expect(area.locator('.look21').last).to_contain_text('Eindhoven')
    ax=p.context.new_cdp_session(p)
    before=area.inner_text()
    print(before.replace('\n',' '),flush=True)
    for width,height in [(320,568),(390,844),(820,1180)]:
        p.set_viewport_size(dict(width=width,height=height))
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            expect(kind).to_be_visible()
            expect(derby).to_be_visible()
            data=area.evaluate("""async e=>{
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
              e.scrollIntoView({block:'center',behavior:'instant'});
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
              const errors=[...e.querySelectorAll('.ticket-date,h2,b,.derby49,.ground21,span,button')].filter(el=>el.clientWidth&&
                (el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1));
              const node=e.querySelector('.look21:last-child b').firstChild;
              const text=document.createRange();
              text.setStart(node,node.textContent.indexOf('Eindhoven'));
              text.setEnd(node,node.textContent.length);
              if(text.getClientRects().length!==1)errors.push(node.parentElement);
              return errors.map(el=>[el.innerText,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]);
            }""")
            info=measure(p,f'derby-{width}-{scale}',ax,shots)
            assert not data and not info['unnamed'] and not info['failures'],(width,scale,data)
            if scale==2:p.evaluate('normal()')
    area.locator('.look21').last.tap()
    expect(p.locator('#sheet > header')).to_contain_text('Eindhoven')
    click(p,'close')
    assert area.inner_text()==before

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            make(opt.archive,Path(temp))
            with install(browser,opt.archive,touch=True) as p:test(p,Path(temp),opt.shots)
        finally:browser.close()
