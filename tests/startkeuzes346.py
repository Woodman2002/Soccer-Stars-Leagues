"""Drie nieuwe carrières via dezelfde offline spelsessie, zonder geïmporteerde spelstand.

Controleer de weg terug na een afgewezen eerste bod, het zelf afwijzen, een
ondertekening met dezelfde startwaarde en de vrije start na een clubvoorbeeld.
De enige gestuurde invoer buiten het scherm is de eerstvolgende toevalswaarde.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, install, export
from mobile import seed_next_draw


def tap(p, key):
    scope = p.locator('#sheet[open]') if p.locator('#sheet[open]').count() else p
    scope.locator('[data-act="'+key+'"]:visible').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy', 'true', timeout=90000)


def start(p):
    tap(p, 'setup:career')
    expect(p.locator('#careerChoice')).to_be_hidden()
    expect(p.locator('#sheet [data-act="newcareer"]')).not_to_be_visible()
    expect(p.locator('#sheet [data-act="newavailable"]')).to_be_visible()


def select(p, text, club):
    p.locator('#sheet .findTeam49').fill(text)
    tap(p, 'pickteam:'+club)
    expect(p.locator('#homeclub')).to_have_value(club)
    expect(p.locator('#careerChoice')).to_be_visible()


def preview(p, seed):
    seed_next_draw(p, seed)
    tap(p, 'previewClub')
    brief = p.locator('#careerChoice .challengeBrief')
    expect(brief).to_contain_text('In kas')
    return brief.text_content()


def reopen(p, count):
    assert p.reload().from_service_worker
    expect(p.locator('.landing31')).to_be_visible()
    expect(p.locator('#saves [data-act^="delete:"]')).to_have_count(count)


def cancel_setup(p):
    start(p)
    p.locator('#sheet .origin49 summary').tap()
    expect(p.locator('#sheet .origin49 p')).to_contain_text('solliciteren')
    p.locator('#sheet .findTeam49').fill('Geenbestaandeclubuitditspel')
    expect(p.locator('#sheet .pickResults49')).to_contain_text('Geen team')
    expect(p.locator('#careerChoice')).to_be_hidden()
    select(p, 'Den Haag', 'c16')
    first = preview(p, 23901)
    tap(p, 'pickroot')
    tap(p, 'pickcancel')
    expect(p.locator('#careerChoice .challengeBrief')).to_have_text(first)
    tap(p, 'pickroot')
    select(p, 'PSV', 'c0')
    expect(p.locator('#careerChoice .challengeBrief')).to_have_count(0)
    tap(p, 'previewClub')
    expect(p.locator('#careerChoice .challengeBrief')).to_contain_text('In kas')
    assert first != p.locator('#careerChoice .challengeBrief').text_content()
    tap(p, 'close')
    reopen(p, 0)
    expect(p.locator('.hero31 [data-act="setup:career"]')).to_be_visible()
    print('Zoekfout, voorbeeld behouden bij annuleren, club wisselen en afsluiten zonder opgeslagen carrière.', flush=True)


def free_world(w):
    assert w['day'] == 0 and w['year'] == 1
    assert w['unemployed20']['boss']['id'] == 'me'
    assert all(t['boss20']['id'] != 'me' for t in w['teams'].values())
    assert not w.get('jobOffer') and not w.get('invitation')
    a = w['private21']
    assert not a.get('contract') and not a.get('first34') and not a.get('contracts')
    assert a['cash'] == a['earned'] == 0 and not a['entries']
    assert not any(n['msg'].startswith('Welkom bij ') for n in w['news'])
    assert not any(s['id'] == 'me' and not s.get('national') for s in w['hall32']['spells'])


def decline(p, folder):
    start(p)
    select(p, 'psv', 'c0')
    proposed = preview(p, 13)
    tap(p, 'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_have_text(proposed)
    sign = p.locator('.ctStart [data-act="ct34:sign:c0"]')
    initial = sign.text_content()
    tap(p, 'ct34:edit:c0')
    p.locator('#ct-pay').fill('1000000000')
    tap(p, 'close')
    expect(sign).to_have_text(initial)
    tap(p, 'ct34:edit:c0')
    expect(p.locator('#ct-pay')).not_to_have_value('1000000000')
    p.locator('#sheet summary', has_text='Ontslag en overstap').tap()
    rest = p.locator('#ct-fullExit')
    fee = p.locator('#ct-exit')
    rest.select_option('0')
    fee.fill('1250')
    expect(p.locator('.coachReview')).to_contain_text('Controleer')
    rest.select_option('1')
    expect(fee).to_be_disabled()
    expect(fee).to_have_value('0')
    expect(p.locator('output[for=ct-exit]')).to_have_text('Vervalt')
    rest.select_option('0')
    expect(fee).to_have_value('1250')
    expect(p.locator('.coachReview')).to_contain_text('Controleer')
    rest.select_option('1')
    expect(p.locator('.coachReview')).not_to_contain_text('Controleer')
    p.locator('#ct-pay').fill('1000000000')
    # Raak de salarisregel zelf aan terwijl het invoerveld nog focus heeft.
    expect(p.locator('#ct-pay')).to_be_focused()
    p.locator('#sheet [data-act="ct34:propose:c0"] small').tap()
    expect(p.locator('.ctStart .ctStatus')).to_contain_text('Concept')
    expect(p.locator('.ctStart .coachDialogue')).to_contain_text('We wijzen dit pakket af')
    expect(sign).to_have_count(0)
    # Het geweigerde pakket is geen dienstverband. Hervat precies dit gesprek.
    p.locator('.ctStart [data-act="home"]').tap()
    expect(p.locator('.landing31')).to_be_visible()
    reopen(p, 1)
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.ctStart .ctStatus')).to_contain_text('Concept')
    expect(sign).to_have_count(0)
    tap(p, 'ct34:decline:c0')
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    expect(p.locator('.ctStart')).to_have_count(0)
    expect(p.locator('.nav15 [data-act="tab:Selectie"]')).to_have_count(0)
    w = export(p, folder/'afgewezen.gz')
    free_world(w)
    assert w['seed'] == 13 and w['private21']['available34']
    assert w['private21']['refusals']['c0']['until'] > w['day']
    assert any(r['id']=='c0' and r['state']=='Geweigerd' for r in w['applications'])
    print('Concept annuleren, weigering door PSV, na offline hervatten zelf afwijzen. Geen werkgever, loon of tekengeld.', flush=True)
    return w


def identity(p, folder, w):
    tap(p, 'tab:Trainer')
    tap(p, 'go15:Trainer:Profiel')
    hero = p.locator('.coach346[data-coach32="me"] .hero32')
    original = hero.locator('h3').inner_text()
    tap(p, 'profile34:edit')
    name, nation = p.locator('#nameCoach34'), p.locator('#natCoach34')
    for candidate, code in [('   ', 'POR'), ('Coach 123', 'POR'), ('Geschikte naam', '')]:
        name.fill(candidate)
        nation.select_option(code)
        tap(p, 'profile34:save')
        expect(p.locator('#sheet[open] #toast')).to_contain_text('Vul een naam in')
        expect(name).to_have_value(candidate)
    tap(p, 'close')
    expect(hero.locator('h3')).to_have_text(original)
    tap(p, 'profile34:edit')
    name.fill('  Joa\u0303o   d’Ávila-Smit  ')
    nation.select_option('POR')
    tap(p, 'profile34:save')
    expect(hero.locator('h3')).to_have_text('João d’Ávila-Smit')
    expect(hero.locator('.origin34')).to_contain_text('Portugal')
    tap(p, 'go15:Trainer:Vacatures')
    key = 'ct34:available:'+w['club']
    toggle = p.locator('[data-act="'+key+'"]')
    expect(toggle).to_have_text('Beschikbaarheid intrekken')
    tap(p, key)
    expect(toggle).to_have_text('Openbaar beschikbaar stellen')
    tap(p, 'tab:Overzicht')
    changed = export(p, folder/'profiel.gz')
    free_world(changed)
    assert changed['id'] == w['id'] and not changed['private21']['available34']
    assert changed['unemployed20']['boss']['profileName34'] == 'João d’Ávila-Smit'
    assert changed['unemployed20']['boss']['origin22'] == 'Portugal'
    for k in ('applications','fixtures','history','teams'):
        assert w.get(k) == changed.get(k), k
    print('Profiel weigert lege naam, cijfers of ontbrekend land. Annuleren, accenten en beschikbaarheid gecontroleerd.', flush=True)
    return changed


def more_starts(p, folder, original):
    reopen(p, 1)
    start(p)
    select(p, 'psv', 'c0')
    seed_next_draw(p, 13)
    tap(p, 'newcareer')
    tap(p, 'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    signed = export(p, folder/'getekend.gz')
    assert signed['id'] != original['id'] and signed['seed'] == original['seed']
    assert not signed.get('unemployed20') and not signed['private21'].get('first34')
    assert signed['teams']['c0']['boss20']['id'] == 'me'
    assert signed['private21']['contract']['club'] == 'c0'
    assert signed['private21']['contract']['signed34'] == [1,0]
    reopen(p, 2)
    start(p)
    select(p, 'Den Haag', 'c16')
    preview(p, 23901)
    seed_next_draw(p, 15)
    tap(p, 'newavailable')
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    free = export(p, folder/'vrij.gz')
    free_world(free)
    assert free['id'] not in (original['id'],signed['id']) and free['seed']==15
    assert free['private21']['available34'] and not free['private21']['refusals']
    assert not free.get('applications')
    reopen(p, 3)
    p.locator('#saves summary').first.tap()
    p.locator('#saves [data-act="load:'+original['id']+'"]').tap()
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    tap(p, 'tab:Trainer')
    tap(p, 'go15:Trainer:Profiel')
    expect(p.locator('.coach346 .hero32 h3')).to_have_text('João d’Ávila-Smit')
    tap(p, 'go15:Trainer:Vacatures')
    key = 'ct34:available:'+original['club']
    expect(p.locator('[data-act="'+key+'"]')).to_have_text('Openbaar beschikbaar stellen')
    tap(p, 'tab:Overzicht')
    recovered = export(p, folder/'terug.gz')
    for k in ('id','seed','year','day','unemployed20','private21','applications','history','fixtures'):
        assert recovered.get(k) == original.get(k), k
    tap(p, 'tab:Trainer')
    tap(p, 'go15:Trainer:Vacatures')
    tap(p, key)
    expect(p.locator('[data-act="'+key+'"]')).to_have_text('Beschikbaarheid intrekken')
    print('Aparte ondertekening bij dezelfde club en startwaarde. Vrije start na clubvoorbeeld. Eerste van drie carrières intact.', flush=True)


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    opt = args.parse_args()
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                page.set_default_timeout(30000)
                expect.set_options(timeout=20000)
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size(dict(width=320, height=660))
                cancel_setup(page)
                first = decline(page, Path(tmp))
                updated = identity(page, Path(tmp), first)
                page.set_viewport_size(dict(width=412, height=915))
                more_starts(page, Path(tmp), updated)
        finally:
            browser.close()
