"""Eigen club op een telefoon. Onderscheid tussen tijdelijke invoer, lokaal ontwerp en carrière."""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from bekervensters import fail_write
from coach_upgrade import ZIP, export, install
from facilities import tap
from owner_office import fixtures, import_fixture


def step(p, number):
    expect(p.locator('#found22>section:visible')).to_have_count(1)
    expect(p.locator(f'#step30-{number}')).to_be_visible()
    expect(p.locator('.steps30 [aria-current="step"]')).to_have_attribute('data-step30', str(number))


def jump(p, number):
    p.locator(f'.steps30 [data-step30="{number}"]').tap()
    step(p, number)


def reload_form(p, career):
    assert p.reload().from_service_worker
    tap(p, 'load:' + career)
    tap(p, 'tab:Menu')
    tap(p, 'go15:Eigendom:')
    tap(p, 'go15:Eigendom:Oprichten')


def design(p):
    p.select_option('#ownLand21', 'Nederland')
    p.fill('#ownPlace21', 'Leiden')
    jump(p, 2)
    p.fill('#ownName21', 'Leidse Sportclub')
    p.fill('#ownShort21', 'LSC')
    p.select_option('#ownMark21', 'Bal')
    p.select_option('#ownShape21', 'Rond')
    p.select_option('#ownAwayPattern21', 'Helften')
    jump(p, 3)
    p.fill('#ownStadium21', 'De Singel')
    p.select_option('#ownWait21', 'Volgend seizoen')
    p.select_option('#ownVision21', 'Jeugd')
    jump(p, 4)
    p.fill('#ownCapital21', '2345000')
    expect(p.locator('#balance22')).to_contain_text('5.855.000')


def values(p):
    return p.locator('#found22 input,#found22 select').evaluate_all(
        'els=>Object.fromEntries(els.map(el=>[el.id,el.value]))'
    )


def stored(p, career):
    return p.evaluate("""id=>JSON.parse(localStorage.getItem('ssl.backup.'+id)||'{}').founder30||null""", career)


def check_private(p):
    expect(p.locator('.saveCard10')).to_contain_text('Eigen club')
    expect(p.locator('.saveCard10')).to_contain_text('2.345.000')
    expect(p.locator('.saveCard10')).to_contain_text('8.200.000')


def private_without_edits(p, career):
    # Ook zonder nieuwe invoer hoort Terug weer op Begroting uit te komen.
    # De in dit venster gekozen stap mag het lokale ontwerp niet overschrijven.
    prior, fields = stored(p, career), values(p)
    jump(p, 4)
    tap(p, 'go15:Trainer:Vermogen')
    expect(p.locator('[data-act="save10:compare"]')).to_be_visible()
    tap(p, 'back15')
    step(p, 4)
    assert values(p) == fields and stored(p, career) == prior


def navigate(p, career):
    step(p, 1)
    private_without_edits(p, career)
    jump(p, 1)
    design(p)
    edited = values(p)
    expect(p.locator('#step30-4 [data-act="go15:Trainer:Vermogen"]')).to_have_text('Privérekening')
    tap(p, 'go15:Trainer:Vermogen')
    expect(p.locator('[data-act="save10:compare"]')).to_be_visible()
    tap(p, 'back15')
    step(p, 4)
    assert values(p) == edited and stored(p, career) is None
    expect(p.locator('#clubDraft346')).to_contain_text(edited['ownName21'])
    tap(p, 'save10:budget')
    expect(p.locator('#step30-4')).to_contain_text('Spaardoel · € 2.345.000')
    assert stored(p, career) is None
    tap(p, 'go15:Trainer:Vermogen')
    check_private(p)
    # De gewone terugknop en die van de telefoon moeten dezelfde invoer herstellen.
    p.evaluate('history.back()')
    step(p, 4)
    assert values(p) == edited
    jump(p, 3)
    tap(p, 'tab:Menu')
    tap(p, 'back15')
    step(p, 3)
    assert values(p) == edited
    p.locator('#draftSave30').tap()
    expect(p.locator('#draftStatus30')).to_contain_text('op dit toestel bewaard')
    snapshot = stored(p, career)
    assert snapshot['step'] == 3 and snapshot['values'] == edited
    private_without_edits(p, career)
    jump(p, 3)
    p.fill('#ownStadium21', 'Andere naam zonder bewaren')
    jump(p, 4)
    p.fill('#ownCapital21', '1800000')
    # Laat alleen deze handmatige overschrijving mislukken. De eerder
    # opgeslagen versie moet na opnieuw laden nog intact zijn.
    p.evaluate("""id=>{
      const original=Storage.prototype.setItem
      Storage.prototype.setItem=function(key,value){
        if(key==='ssl.backup.'+id){
          Storage.prototype.setItem=original
          throw new DOMException('Vol','QuotaExceededError')
        }
        return original.call(this,key,value)
      }
    }""", career)
    p.locator('#draftSave30').tap()
    expect(p.locator('#draftStatus30')).to_contain_text('alleen in dit venster')
    assert stored(p, career) == snapshot
    reload_form(p, career)
    step(p, 3)
    assert values(p) == edited
    print('Privérekening, terug, spaardoel, tijdelijk ontwerp en offline hervatten in stap 3', flush=True)
    return edited


def from_savings(p, career, edited, *, compare):
    # Begin bij Thuisbasis. Anders zou gewoon terugkeren ook stap 4 kunnen tonen.
    step(p, 3)
    tap(p, 'tab:Menu')
    tap(p, 'go15:Trainer:')
    tap(p, 'go15:Trainer:Vermogen')
    check_private(p)
    if compare:
        tap(p, 'save10:compare')
        expect(p.locator('#sheet [data-act="save10:found"]')).to_have_text('Oprichtingsbegroting')
        tap(p, 'save10:found')
    else:
        p.locator('.saveCard10').get_by_role('button', name='Begroting', exact=True).tap()
    expect(p.locator('#sheet')).not_to_be_visible()
    step(p, 4)
    assert values(p) == edited and stored(p, career)['step'] == 3
    tap(p, 'back15')
    check_private(p)
    reload_form(p, career)
    step(p, 3)
    print('Begroting via', 'Wat kan ik betalen?' if compare else 'spaardoel', flush=True)


def erase_and_save(p, career, edited):
    p.locator('#draftDelete30').tap()
    expect(p.locator('#draftStatus30')).to_contain_text('gewist')
    assert stored(p, career) is None and values(p) == edited
    reload_form(p, career)
    step(p, 1)
    blank = values(p)
    for field in ('Place', 'Name', 'Short', 'Stadium'):
        assert not blank['own'+field+'21']
    # Het onafhankelijke spaardoel blijft staan.
    assert blank['ownCapital21'] == edited['ownCapital21']
    design(p)
    p.fill('#ownCapital21', '1800000')
    p.locator('#draftSave30').tap()
    reload_form(p, career)
    step(p, 4)
    expect(p.locator('#ownCapital21')).to_have_value('1800000')
    expect(p.locator('#step30-4')).to_contain_text('Spaardoel · € 2.345.000')
    expect(p.locator('#balance22')).to_contain_text('6.400.000')
    p.fill('#ownCapital21', '2345000')
    p.locator('#draftSave30').tap()
    assert stored(p, career)['values'] == edited
    tap(p, 'own21:review22')
    expect(p.locator('#sheet')).to_contain_text(edited['ownName21'])
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).not_to_be_visible()
    step(p, 4)
    assert values(p) == edited
    print('Ontwerp wissen, schoon hervatten, opnieuw bewaren en bevestiging annuleren', flush=True)


def failed_commit(p, folder, career, edited):
    before = stored(p, career)
    tap(p, 'own21:review22')
    fail_write(p, 'put', career)
    tap(p, 'own21:found')
    expect(p.locator('#sheet #rescueSave')).to_be_visible(timeout=20000)
    expect(p.locator('#sheet')).to_contain_text('Opslaan mislukt')
    assert stored(p, career) == before
    # De noodkopie bevat de nieuw opgerichte club. De laatst geslaagde
    # opslag bevat de oude stand. Controleer beide via echte downloads.
    with p.expect_download() as save:
        p.locator('#rescueSave').tap()
    backup = folder / 'noodkopie.gz'
    save.value.save_as(backup)
    raw = backup.read_bytes()
    rescue = json.loads(gzip.decompress(raw) if raw.startswith(b'\x1f\x8b') else raw)['w']
    check_club(rescue, edited)
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).not_to_be_visible()
    expect(p.locator('#found22')).to_have_count(0)
    expect(p.locator('.oaBanner42')).to_contain_text(edited['ownName21'])
    expect(p.locator('.ownNote21')).to_contain_text('nog niet bewaard')
    expect(p.locator('#app')).to_contain_text('2.139.000')
    assert stored(p, career) == before
    reload_form(p, career)
    step(p, 4)
    assert values(p) == edited and stored(p, career) == before
    tap(p, 'tab:Overzicht')
    original = export(p, folder / 'voor.gz')
    assert original['private21']['cash'] == 8200 and len(original['teams']) == 272
    assert not original.get('owner21', {}).get('foundings')
    assert original['private21']['goal10']['kind'] == 'club'
    tap(p, 'tab:Menu')
    tap(p, 'go15:Eigendom:')
    tap(p, 'go15:Eigendom:Oprichten')
    step(p, 4)
    assert values(p) == edited
    tap(p, 'own21:review22')
    tap(p, 'own21:found')
    expect(p.locator('#sheet')).to_contain_text('Je club is opgericht', timeout=20000)
    tap(p, 'close')
    expect(p.locator('.oaBanner42')).to_contain_text(edited['ownName21'])
    assert stored(p, career) is None
    assert p.reload().from_service_worker
    tap(p, 'load:' + career)
    after = export(p, folder / 'na.gz')
    check_club(after, edited)
    assert after['owner21']['active'] == rescue['owner21']['active']
    print('Mislukte opslag, noodkopie, ongewijzigde oude stand en precies één geslaagde oprichting', flush=True)


def check_club(w, edited):
    owner = w['owner21']
    assert len(w['teams']) == 273 and owner['foundings'] == [owner['active']]
    team = w['teams'][owner['active']]
    assert team['name'] == edited['ownName21'] and team['founded21']['stadium'] == edited['ownStadium21']
    assert w['private21']['cash'] == 8200 - 2345
    assert team['cash'] == 2345 - sum(team['founded21']['fees'].values())
    assert [row['amount'] for row in owner['book'] if row['what'] == 'Oprichting'] == [-2345]


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    archive = parser.parse_args().archive.resolve()
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        folder = Path(temp)
        fixtures(archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser, archive, touch=True) as p:
                import_fixture(p, folder, 'form', 320)
                career = p.evaluate("JSON.parse(localStorage.getItem('ssl.backup.active')).id")
                assert career.startswith('ssl-')
                tap(p, 'go15:Eigendom:Oprichten')
                edited = navigate(p, career)
                from_savings(p, career, edited, compare=True)
                from_savings(p, career, edited, compare=False)
                erase_and_save(p, career, edited)
                failed_commit(p, folder, career, edited)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
