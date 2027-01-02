"""Eerste inschrijving na de titel en beide spelers met dezelfde naam."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from facilities import ZIP, install, load, tap


def trial(browser, archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js", folder)
    run(["node", "--input-type=module", "-e", """
import {writeFileSync} from 'node:fs';
import {champion,close,regular,register,id} from './tests/oostende27.mjs';
const w=champion();
function store(name){
 writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
store('kampioen');
close(w);
for(let d=1;d<=17;d++)regular(w,d);
store('inschrijving');
const t=w.teams[id],save=t.watch11;
t.watch11={level:6,ban:true,action:'ban',deadline:28,initial:100,deficit:100,shortfall:100,reserve:0,started:1,sinceYear:2,lateDay:1,lateYear:2};
store('verbod');t.watch11=save;
register(w);regular(w,18);store('gesloten');
""", folder], env={**environ, "SSL_SITE": str(folder)}, check=True)
    for stage in ['kampioen', 'inschrijving', 'verbod', 'gesloten']:
        with install(browser, archive, touch=True) as page:
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            load(page, folder / (stage + '.json'), 'Oostende')
            tap(page, 'tab:Selectie')
            page.locator('.rail15 [data-act="go15:Selectie:Planning"]').tap()
            box = page.locator('.entry43').first
            box.locator('summary').first.tap()
            if stage == 'gesloten':
                expect(box).to_contain_text('Inschrijving · S3 · 22 jul')
                expect(box).to_contain_text('De inschrijving voor S2 is gesloten.')
                expect(box).to_contain_text('Nog 3 nodig')
            else:
                expect(box).to_contain_text('Inschrijving · S2 · 22 jul')
                expect(box).to_contain_text('4 inzetbaar')
                expect(box).to_contain_text('Nog 1 nodig')
            action = 'go15:Selectie:Contracten' if stage == 'kampioen' else 'go15:Transfers:Markt'
            if stage == 'kampioen':
                expect(box).to_contain_text('Vandaag is de laatste contractronde.')
                rows = box.locator('.players43>div').filter(has_text='Arthur Jacobs')
                expect(rows).to_have_count(2)
                labels = [r.inner_text() for r in rows.all()]
                assert all('nr.' in row and 'jaar' in row for row in labels)
                assert len({row.split('nr. ')[1].split(' ')[0] for row in labels}) == 2, labels
                assert sum('Contract loopt af' in row for row in labels) == 1, labels
                print('Naamgenoten', labels, flush=True)
            elif stage == 'inschrijving':
                expect(box).to_contain_text('Vandaag antwoord vragen')
            elif stage == 'verbod':
                expect(box).to_contain_text('Door het transferverbod')
                expect(box).not_to_contain_text('Vandaag antwoord vragen')
                expect(box).to_contain_text('eerste profcontract')
                expect(page.locator('.plView > .panel').first.locator('.plRisk').nth(1)).to_contain_text('eigen jeugd')
                panes = page.locator('[data-topics=planning] .topicChoices button')
                panes.nth(2).tap()
                expect(page.locator('[data-topics=planning]')).to_contain_text('Financieel toezicht')
                expect(page.locator('[data-topics=planning]')).not_to_contain_text('Eigen spelers kunnen ook')
                panes.nth(1).tap()
                options = page.locator('#plAdd option').filter(has_text=' · Jeugd')
                assert options.count()
                page.locator('#plAdd').select_option(options.first.get_attribute('value'))
                expect(page.locator('#plResult')).to_contain_text('transferverbod')
                expect(page.locator('#plResult')).to_contain_text('Eigen jeugd')
            for width, height in [(320, 568), (390, 844), (832, 384)]:
                page.set_viewport_size(dict(width=width, height=height))
                overflow = box.locator('div,summary,b,button').evaluate_all(
                    'els=>els.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,60))')
                assert not overflow, overflow
            if stage in ['verbod', 'gesloten']:
                assert not errors, errors
                if stage == 'verbod':
                    box.locator('[data-act="go15:Geld:Toezicht"]').first.tap()
                    expect(page.locator('.control11').first).to_contain_text('Transferverbod')
                    expect(page.locator('.control11').first).to_contain_text('eerste profcontract')
                    assert not errors, errors
                print(stage, '· deadline', flush=True)
                continue
            box.locator('[data-act="' + action + '"]').first.tap()
            if stage == 'kampioen':
                expect(page.locator('body')).to_contain_text('Junior Bamba')
            else:
                expect(page.locator('body')).to_contain_text('Markt')
            assert not errors, errors
            print(stage, '·', action, flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser, Path(environ.get('PROEFZIP', ZIP)), Path(work))
        finally:
            browser.close()
