"""Offline telefoontoets voor de clubkleur van scherm, clubpagina en spelersprofiel.

python3 tests/achtergrond346.py [--archive dist/...zip] [--shots map]
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, install
from facilities import tap
from identiteit49 import chart
from owner_office import fixtures, import_fixture


# Vaste controlegegevens uit de clubregistratie, onafhankelijk van de gekozen pagina.
PSV = ('c0', 'PSV', '#e33445', '#ffffff')
MAGDEBURG = ('c95', 'Magdeburg', '#2064c7', '#ffffff')
ADO = ('c16', 'ADO Den Haag', '#109160', '#faca13')


def settle(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy', 'true', timeout=20000)
    p.evaluate('document.fonts.ready')
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')


def photo(p, folder, label):
    settle(p)
    overflow = p.evaluate("""()=>[...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody')]
        .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1)
        .map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])""")
    assert not overflow, (label, overflow)
    if folder:
        expect(p.locator('#toast')).to_be_hidden(timeout=12000)
        p.screenshot(path=folder/(label+'.png'), animations='disabled')


def colours(p, selector, team, keys=('ssl-club', 'ssl-trim')):
    target = p.locator(selector)
    expect(target).to_be_visible()
    result = target.evaluate("""(node, keys)=>keys.map(k=>
        getComputedStyle(node).getPropertyValue('--'+k).trim().toLowerCase())""", list(keys))
    assert tuple(result) == team[2:], (selector, team, result)


def gradient(p, selector):
    image = p.locator(selector).evaluate("e=>getComputedStyle(e).backgroundImage")
    assert 'gradient(' in image, (selector, image)
    return image


def backdrop(p):
    # Een ander stadionbestand alleen is geen andere tint. Vergelijk uitsluitend
    # de berekende verlopen van zichtbare lagen achter de inhoud en de clubbalk.
    layers = p.evaluate(r"""()=>{
        const layers={};
        for(const target of ['html','body','#app','.pages15']){
          const el=document.querySelector(target);
          for(const pseudo of [null,'::before','::after']){
            const style=getComputedStyle(el,pseudo);
            if(style.display==='none'||style.visibility==='hidden'||style.opacity==='0')continue;
            if(pseudo&&['none','normal'].includes(style.content))continue;
            const image=style.backgroundImage.replace(/url\([^)]*\)/g,'');
            if(image.includes('gradient('))layers[target+(pseudo||'')]=image;
          }
        }
        return layers;
    }""")
    assert layers, 'Geen verloop op de achtergrond van de carrière'
    return layers


def desk(p, team):
    settle(p)
    expect(p.locator('.bar15 .homeClub345')).to_have_attribute('data-act', 'clubpage:'+team[0])
    expect(p.locator('.bar15')).to_contain_text(team[1])
    for selector in ('.bar15', '.nav15', '.pages15'):
        colours(p, selector, team)
    return backdrop(p), gradient(p, '.bar15')


def club(p, team):
    settle(p)
    expect(p.locator('#sheet .dossier345')).to_have_attribute('data-club', team[0])
    expect(p.locator('#sheet .clubName345 strong')).to_contain_text(team[1])
    colours(p, '#sheet', team)
    colours(p, '#sheet .dossier345', team, ('club', 'trim'))
    return tuple(gradient(p, s) for s in ('#sheet', '#sheet .dossier345', '#sheet .prHead'))


def different(left, right, labels):
    for a, b, label in zip(left, right, labels, strict=True):
        if isinstance(a, dict):
            assert any(a[key]!=b[key] for key in a.keys() & b.keys()), (label, a, b)
        else:
            assert a != b, (label, a, b)


def visit(p, team, folder):
    """Ga vanuit dezelfde ranglijst naar een club, de selectie en een echt profiel."""
    code, name = team[:2]
    p.locator('.prRow[data-team="'+code+'"]').tap()
    club_images = club(p, team)
    # Het voorgrondvenster heeft een eigen club. De achterliggende carrière
    # en haar bevoegdheden blijven die van de werkgever.
    colours(p, '.pages15', PSV)
    photo(p, folder, code+'-club')
    tap(p, 'clubpage:'+code+':squad')
    assert club(p, team) == club_images
    row = p.locator('#sheet .roster345 .line345').first
    ident = row.get_attribute('data-person345')
    assert ident
    row.tap()
    settle(p)
    card = p.locator('#sheet .identity344')
    expect(card.locator('.passport344 .inlineClub345')).to_have_attribute('data-act', 'clubview:'+code)
    expect(card.locator('.passport344')).to_contain_text(name)
    colours(p, '#sheet', team)
    colours(p, '#sheet .identity344', team, ('kit', 'trim'))
    colours(p, '.pages15', PSV)
    profile_images = gradient(p, '#sheet'), gradient(p, '#sheet .identity344')
    photo(p, folder, code+'-speler')
    # Test de twee normale terugroutes zonder het dossier opnieuw te openen.
    if team == ADO:
        tap(p, 'close')
    else:
        p.keyboard.press('Escape')
    expect(row).to_be_focused()
    expect(row).to_have_attribute('data-person345', ident)
    expect(p.locator('#sheet .prTabs .sel')).to_have_text('Selectie')
    assert club(p, team) == club_images
    tap(p, 'close')
    expect(p.locator('#sheet')).to_be_hidden()
    expect(p.locator('#app')).to_have_attribute('data-hub', 'Wereld')
    desk(p, PSV)
    print(name, 'club, selectie, spelersprofiel en terug', flush=True)
    return club_images, profile_images


def check(p, folder, shots):
    # De gewone carrière heeft een baan bij PSV en een meerderheidsbelang
    # in Magdeburg. Geen wijziging van CSS, spelstatus of routes in de browser.
    import_fixture(p, folder, 'office', 390)
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('.oaBanner42')).to_contain_text(MAGDEBURG[1])
    owner = desk(p, MAGDEBURG)
    photo(p, shots, '01-eigenaar')
    tap(p, 'office42:Transfers:Ontvangen')
    expect(p.locator('#app')).to_have_attribute('data-hub', 'Transfers')
    desk(p, MAGDEBURG)
    tap(p, 'go15:Eigendom:Mijn club')
    expect(p.locator('.oaBanner42')).to_be_visible()
    assert desk(p, MAGDEBURG) == owner
    tap(p, 'tab:Overzicht')
    trainer = desk(p, PSV)
    different(owner, trainer, ('achtergrond carrière', 'clubbalk'))
    photo(p, shots, '02-trainer')
    # The compact headline must still open the complete, original article.
    headline = p.locator('.headline346').filter(has_text='Magdeburg')
    expect(headline.locator('b')).to_have_text('Magdeburg · Meerderheid in nieuwe handen')
    headline.tap()
    expect(p.locator('#sheet .story346 h3')).to_have_text('Magdeburg krijgt een nieuwe meerderheidsaandeelhouder.')
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).to_be_hidden()
    assert desk(p, PSV) == trainer
    chart(p)
    world = desk(p, PSV)
    home, home_player = visit(p, PSV, shots)
    away, away_player = visit(p, ADO, shots)
    # De tweede club behoort aan dezelfde manager. Vanuit de baan bij PSV
    # blijft Magdeburg een andere werkgever, ook na doorklikken op Loopbaan.
    p.locator('.prRow[data-team="c95"]').tap()
    tap(p, 'clubpage:c95:squad')
    row = p.locator('#sheet .roster345 .line345').first
    pid = row.get_attribute('data-person345')
    row.tap()
    rating = p.locator('#sheet .identity344 .estimate344')
    expect(rating).to_be_visible()
    value = rating.evaluate('e=>e.childNodes[1].textContent')
    assert '–' in value, value
    tap(p, 'story20:'+pid+':clubs')
    story = p.locator('#sheet .story26')
    story.locator(':scope > details > summary').tap()
    expect(story.locator('.bio26 strong')).to_have_text(value+'Schatting')
    expect(story).not_to_contain_text('Marktwaarde')
    expect(story).not_to_contain_text('Contractrol')
    expect(story).not_to_contain_text('/wk')
    colours(p, '#sheet', MAGDEBURG)
    colours(p, '.pages15', PSV)
    photo(p, shots, 'c95-schatting')
    p.locator('#sheet .back26').tap()
    expect(rating).to_be_visible()
    assert rating.evaluate('e=>e.childNodes[1].textContent') == value
    tap(p, 'close')
    expect(row).to_be_focused()
    tap(p, 'close')
    assert desk(p, PSV) == world
    print('PSV → Magdeburg → profiel → loopbaan en terug', value, flush=True)
    different(home, away, ('clubvenster', 'clubpagina', 'clubheader'))
    different(home_player, away_player, ('spelersvenster', 'spelersheader'))
    assert desk(p, PSV) == world
    # Ook een volgend nieuw dialoogvenster moet opnieuw de juiste kleur krijgen.
    tap(p, 'tab:Overzicht')
    assert desk(p, PSV) == trainer
    p.locator('.bar15 .homeClub345').tap()
    assert club(p, PSV) == home
    tap(p, 'close')
    expect(p.locator('#sheet')).to_be_hidden()
    assert desk(p, PSV) == trainer
    photo(p, shots, '03-terug-bij-psv')
    print('Verschillende achtergronden en correcte terugkeer bij drie clubs en twee functies', flush=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        fixtures(opt.archive, Path(temp))
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                check(page, Path(temp), opt.shots)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
