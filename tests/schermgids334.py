"""Controleer de losse gids in Chromium zonder netwerk of spelinstallatie.
python3 -B tests/schermgids334.py UITVOER.html
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


REQUIRED = set("""overzicht inschrijving planning train prestaties cijfers speler quality compare
scouting loan stats clubs bod contract gesprek controle partnerZoek partnerWacht partnerUitnodiging
partnerSamen partnerBrief""".split())
EXTRA = {'partnerTermijn', 'partnerVandaag', 'huurTerug'}
GIDS = {'gids'+name for name in """
Afspraak Akkoord Bankdag Belofte Betalen Binden Brief Clubintro Doel Door Glijden Herstel
Huurvoorwaarden Inbox Jeugd Kaart Lichting Menu Oefenclub Oefendag Ondertekening Ontvangen
Opstelling Overboeking Proefveld Prof Rol Sollicitatie Start Stop Tactiek Tegenbod Termijnen
Trainer Vacature Verlenging Vervolg Voorbehoud Wachten Wedstrijd
""".split()}
EXAMPLES = {
    'gidsProf':'€ 58.500', 'gidsRol':'367 van de 450', 'gidsAfspraak':'52 minuten',
    'gidsWachten':'€ 170.000', 'gidsOntvangen':'€ 303.000', 'huurTerug':'€ 428.000',
    'gidsTermijnen':'€ 134.000', 'gidsVoorbehoud':'€ 2.200.000', 'gidsBankdag':'€ 30.500',
    'gidsVervolg':'seizoen 3', 'gidsGlijden':'107%', 'gidsStop':'huurcontracten blijven geldig',
}

# Controleer ook beelden die pas na het wisselen van breedte in beeld komen.
INVENTORY = """async () => {
 const pages=Array.from(document.querySelectorAll('article'));
 const images=Array.from(document.querySelectorAll('article img'));
 await Promise.all(images.map(i=>i.decode()));
 for(const i of images){
  if(!i.src.startsWith('data:image/png;base64,')||i.alt.length<20||i.naturalWidth!==Number(i.getAttribute('width'))||
     i.naturalHeight!==Number(i.getAttribute('height')))throw Error(i.alt);
 }
 for(const page of pages){
   const id=page.id, widths=Array.from(page.querySelectorAll('img')).map(i=>i.naturalWidth);
   const required=/^(partner|gids)/.test(id)?'360':id==='huurTerug'?'320':'360,320';
   if(widths.join(',')!==required)throw Error('Beeld ontbreekt bij '+id);
   for(const selector of ['h2','.route li','.task','.note'])
    if(!page.querySelector(selector)?.textContent.trim())throw Error(id+' mist '+selector);
 }
 const groups=Array.from(document.querySelectorAll('nav section'));
 if(groups.some(g=>!g.querySelector('h3')||!g.querySelector('a')||g.querySelectorAll('a').length>5))
     throw Error('Onvolledige of te grote groep');
 return {pages:pages.map(e=>e.id),nav:Array.from(document.querySelectorAll('nav a')).map(a=>a.hash.slice(1)),
         count:images.length,extras:Array.from(document.querySelectorAll('[src],[href]'))
               .filter(e=>e.hasAttribute('href')?!e.getAttribute('href').startsWith('#'):e.tagName!=='IMG').length};
}"""

WIDTH = """() => {
 const nodes=document.querySelectorAll('html,header,details,nav,nav a,main,article,.copy,.route,.keys,.shot,button,figure,dialog');
 return Array.from(nodes).filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1)
             .map(n=>[n.tagName,n.className,n.clientWidth,n.scrollWidth]);
}"""


def visit(page, width, ids):
    page.set_viewport_size(dict(width=width, height=568 if width==320 else 850))
    narrow = width==320
    toc = page.locator('#toc')
    visible = page.locator('article:visible')
    for key in ids:
        expect(visible).to_have_count(1)
        expect(visible).to_have_id(key)
        expect(page.locator('nav [aria-current=page]')).to_have_attribute('href', '#'+key)
        if narrow:
            assert not toc.evaluate('t=>t.open')
        img = visible.locator('img:visible')
        expect(img).to_have_count(1)
        if key in EXAMPLES:
            expect(visible.locator('.note')).to_contain_text(EXAMPLES[key])
        assert not (bad:=page.evaluate(WIDTH)), (key, width, bad)
        assert img.evaluate('e=>e.width>220 && e.width<=innerWidth && e.complete'), key
        if key=='cijfers':
            for size in (320,360):
                btn = visible.locator(f'[data-width="{size}"]')
                btn.click()
                expect(btn).to_have_attribute('aria-pressed','true')
                expect(img).to_have_attribute('width',str(size))
                assert not page.evaluate(WIDTH)
        if key=='controle':
            expect(visible.locator('.note')).to_contain_text('€ 847.000')
            opener=visible.locator('.zoom')
            opener.click()
            dialog=page.get_by_role('dialog')
            expect(dialog).to_be_visible()
            expect(dialog.locator('img')).to_be_visible()
            assert dialog.locator('img').evaluate('e=>e.src===document.querySelector("article:not([hidden]) img:not([hidden])").src')
            assert not page.evaluate(WIDTH)
            if narrow:
                dialog.get_by_role('button',name='Sluiten').click()
            else:
                page.keyboard.press('Escape')
            expect(dialog).to_have_count(0)
            expect(opener).to_be_focused()
        visible.locator('[rel=next]').click()
    expect(visible).to_have_id(ids[0])
    if narrow:
        toc.locator('summary').click()
    else:
        page.keyboard.press('/')
    query=page.get_by_role('searchbox')
    expect(query).to_be_visible()
    query.fill('zzzzzz')
    expect(page.locator('nav a:visible')).to_have_count(0)
    expect(page.locator('#hits')).to_contain_text('Geen resultaat')
    page.locator('#wis').click()
    expect(query).to_be_focused()
    query.fill('AZ')
    assert all(s.startswith('#partner') for s in page.locator('nav a:visible').evaluate_all('nodes=>nodes.map(a=>a.hash)'))
    expect(page.locator('nav a[href="#partnerZoek"]')).to_be_visible()
    query.fill('Graafschap clubprofiel')
    expect(page.locator('nav a:visible')).to_have_count(1)
    query.press('Enter')
    expect(visible).to_have_id('partnerBrief')
    expect(visible.locator('h2')).to_be_focused()
    visible.locator('[rel=prev]').click()
    expect(visible).to_have_id(ids[ids.index('partnerBrief')-1])
    page.keyboard.press('/')
    query.fill('Boaz precisie zeven')
    query.press('Enter')
    expect(visible).to_have_id('train')
    page.keyboard.press('/')
    query.fill('oefenduel gil')
    query.press('Enter')
    expect(visible).to_have_id('overzicht')
    if 'gidsStart' in ids:
        for search,key in [('onder voorbehoud Feyenoord','gidsVoorbehoud'),
                           ('Fabio Cruz Liverpool','gidsDoor'),('ik controleer Wout','gidsAkkoord'),
                           ('samen spelen Zo speel je','gidsStart')]:
            page.keyboard.press('/')
            query.fill(search)
            query.press('Enter')
            expect(visible).to_have_id(key)
    assert not page.evaluate(WIDTH)
    print(width, 'px · alle routes, zoeken, beeldkeuze, vergroten en toetsenbord gecontroleerd')


def run(path):
    if not __debug__:
        raise RuntimeError('Gebruik geen -O voor de controles.')
    html=path.read_text(encoding='utf-8')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for scripts in (True,False):
                context=browser.new_context(offline=True,java_script_enabled=scripts,service_workers='block')
                page=context.new_page()
                page.set_default_timeout(4000)
                errors,external=[],[]
                page.on('pageerror',lambda err:errors.append(str(err)))
                page.on('request',lambda r:external.append(r.url[:100]))
                # De testrunner kan lokale file-URL's blokkeren. Gebruik de volledige
                # ongewijzigde HTML als pagina zonder een server te starten.
                page.set_content(html,timeout=30000)
                inv=page.evaluate(INVENTORY)
                ids=inv['pages']
                assert REQUIRED<=set(ids)<=REQUIRED|EXTRA|GIDS and ids==inv['nav'] and len(ids)==len(set(ids))
                if GIDS.intersection(ids):
                    assert GIDS.issubset(ids),sorted(GIDS.difference(ids))
                assert inv['count']==len(ids)+17 and not inv['extras']
                if scripts:
                    for width in (320,1280):
                        visit(page,width,ids)
                else:
                    page.set_viewport_size(dict(width=320,height=568))
                    expect(page.locator('article:visible')).to_have_count(len(ids))
                    expect(page.locator('article img:visible')).to_have_count(inv['count'])
                    page.locator('nav a[href="#loan"]').click()
                    expect(page.locator('#loan h2')).to_be_in_viewport()
                    assert not page.evaluate(WIDTH)
                    print('Zonder JavaScript · alle',inv['count'],'beelden en directe links beschikbaar')
                assert not errors and not external,(errors,external)
                context.close()
        finally:
            browser.close()


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('uitvoer',type=Path)
    run(args.parse_args().uitvoer)

