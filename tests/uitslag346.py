"""One physical goal in an old save, player lines, assist, shot, replay and back."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, ZIP
from facilities import load, tap
from verslag346 import widths
from clubselectie345 import pair


def fixture(folder):
    with ZipFile(ZIP) as archive:
        for bundle in ('world/game-worker.js','world/game-round.js','ui/game.js'):
            archive.extract(bundle,folder)
    save=folder/'kaats.json.gz'
    run(['node','--test','--test-name-pattern=via maat · met film','tests/assist346.test.mjs'],
        check=True,env={**environ,'SSL_SITE':str(folder),'SSL_ASSIST_FIXTURE':str(save)})
    assert save.is_file()
    return save


def trial(p, save, shots):
    def shot(name):
        if not shots:return
        p.evaluate('document.fonts.ready')
        expect(p.locator('#toast')).to_be_hidden(timeout=8000)
        p.wait_for_timeout(225)
        p.screenshot(path=shots/(name+'.png'),animations='disabled')

    p.set_viewport_size(dict(width=412,height=915))
    p.set_default_timeout(12000)
    p.emulate_media(reduced_motion='reduce')
    load(p,save)
    tap(p,'tab:Selectie')
    pair(p,'goals','assists')
    for who,n in [('Virgil Mahabier',['0','1']),('Daan de Vries',['1','0'])]:
        player=p.locator('.line345').filter(has_text=who)
        assert player.locator('.stat345 strong').all_inner_texts()==n
    shot('assistselectie')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Agenda')
    if not p.locator('[data-act="report:f1142"]:visible').count(): tap(p,'agenda:past')
    tap(p,'report:f1142')
    box=p.locator('#sheet[open]')
    expect(box.locator('.fixture-pair strong')).to_have_text('0 – 1')
    expect(box.locator('.goalAssist346')).to_contain_text('Virgil Mahabier')
    expect(box.locator('.ssl-x strong').first).to_have_text('–')
    expect(box.locator('.ssl-x strong').last).to_have_text('0,65')
    shot('assistverslag')
    box.locator('.a21-film').tap()
    expect(box.locator('.reviewline')).to_contain_text('Daan de Vries')
    expect(box.locator('.reviewline')).to_contain_text('Virgil Mahabier')
    shot('assistfilm')
    box.locator('header .filmBack49').tap()
    for name in ['Daan de Vries','Virgil Mahabier']:
        box.locator('.ssl-goals .reportName346').filter(has_text=name).tap()
        expect(box.locator('.identity344,.story26').first).to_contain_text(name)
        box.locator('.return345,.back26').first.tap()
    for k,target,op in [('102','Assists','Assist'),('105','Goals','Doelpunt')]:
        box.locator('[data-set23="tab"][data-v="Spelers"]').tap()
        player=box.locator('details[data-player346="'+k+'"]')
        player.locator('summary').tap()
        player.locator('.shotTile346').filter(has_text=target).tap()
        expect(box.locator('[data-set23="player"]')).to_have_value(k)
        expect(box.locator('[data-set23="outcome"]')).to_have_value(op)
        expect(box.locator('.pick23')).to_contain_text('Daan de Vries')
        expect(box.locator('.pick23')).to_contain_text('assist van Virgil Mahabier')
        shot('assistschot'+k)
    widths(p,'.ssl-goals li,.ssl-goals button,.ssl-x,.pick23,.goalAssist346,.result346,.result346 .fixture-pair')
    print('Selectie, uitslag, film, namen, profielen en de filters Assist en Doelpunt horen bij dezelfde zet.')


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        save=fixture(Path(tmp))
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(b,ZIP,touch=True) as page:trial(page,save,opt.shots)
        finally:b.close()
