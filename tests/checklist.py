"""Controleer de bron, aanvullingen en de bestandsvoorvertoning zonder scripts."""
from collections import Counter
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from tools import voortgang

def check_variants(lines, rows):
    # Ook zonder videoaanvullingen moet de complete oude lijst leesbaar blijven.
    videos={r[0] for k,r in rows.items() if k.startswith('VID-')}
    original=[s for i,s in enumerate(lines) if i not in videos]
    base,_=voortgang.read(original)
    assert len(base)==2067+5+164
    i=base['35-10'][0]
    first='- [ ] **VID-35-01** Bekijk de kalender.'
    other='- [x] **VID-35-03** Controleer de terugweg.  →  Getoetst — Proef op de testkopie.'
    sample=original[:i]+[first,other]+original[i:]
    tested,_=voortgang.read(sample)
    assert len(tested)==2074+164
    assert tested['VID-35-01'][3]=='Open'
    assert tested['VID-35-03'][3]=='Getoetst'

    def reject(changed):
        try:
            voortgang.read(changed)
        except ValueError:
            return
        raise AssertionError('Beschadigde werklijst geaccepteerd')

    reject(sample[:i]+[first]+sample[i:])
    for bad in (first.replace('35-01','14-01'),first.replace('35-01','35-00'),
                first.replace('35-01','35'),first.replace('[ ]','[x]'),first+'  →  Bezig — '):
        reject(original[:i]+[bad]+original[i:])
    shuffled=original.copy()
    a,b=base['35-10'][0],base['35-11'][0]
    shuffled[a],shuffled[b]=shuffled[b],shuffled[a]
    reject(shuffled)
    for key in ('H-022','CL-01','UI-16-01'):
        index=base[key][0]
        reject(original[:index]+original[index+1:])
        for before,after in [(key,key+'9'),(base[key][2],'Gewijzigde opdracht')]:
            changed=original.copy()
            changed[index]=changed[index].replace(before,after,1)
            reject(changed)
    print('OK bronopdracht, clubwissels en losse videocontroles')

def check():
    lines=voortgang.source.read_text().splitlines()
    rows,titles=voortgang.read(lines)
    check_variants(lines,rows)
    states=Counter(r[3] for r in rows.values())
    videos={k for k in rows if k.startswith('VID-')}
    summary=f"{states['Getoetst']:,} van {len(rows):,} afgevinkt".replace(',','.')
    markdown=Path('docs/voortgang.md').read_text()
    assert summary in markdown
    expected_groups=[]
    for g,name in titles.items():
        group=[r for r in rows.values() if r[1]==g]
        done=sum(r[3]=='Getoetst' for r in group)
        assert f'### {g} {name} · {done} van {len(group)}' in markdown
        expected_groups.append(f'{done} / {len(group)} afgevinkt')
    clubs={k for k in rows if k.startswith('CL-')}
    ui={k for k in rows if k.startswith("UI-")}
    assert len(ui)==164
    assert {'UI-21-10','UI-21-11','UI-24-06','UI-24-07'} <= ui
    parts=[]
    for label,keys in [('Interface',ui),('Oorspronkelijke opdracht',set(rows)-clubs-videos-ui),('Clubwissels',clubs),('Video',videos)]:
        if keys:
            parts.append(f"{label} {sum(rows[k][3]=='Getoetst' for k in keys):,} van {len(keys):,}".replace(',','.'))
    breakdown=' · '.join(parts)
    assert breakdown in markdown
    source = Path('docs/voortgang.html').read_text()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
        for script in (False, True):
            page = browser.new_page(java_script_enabled=script)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_content(source)
            actual=page.locator('#list article').evaluate_all("""articles=>articles.map(a=>[
                a.querySelector('b').textContent, a.closest('details').dataset.code,
                a.querySelector('p').textContent, a.dataset.state,
                a.querySelector('small')?.textContent || ''
            ])""")
            assert actual==[[k,*r[1:]] for k,r in rows.items()]
            assert summary in page.inner_text('#recent')
            assert breakdown in page.inner_text('#recent')
            assert page.locator('#list summary small').all_text_contents()==expected_groups
            assert page.locator('#list article b').filter(has_text='CL-0').count() == 5
            assert page.locator('#list details').count() == len(titles) == 73
            assert page.locator('#recent progress').get_attribute('value')==str(states['Getoetst'])
            assert page.locator('#recent progress').get_attribute('max')==str(len(rows))
            page.click('#questions summary')
            for row in Path('docs/vragen.txt').read_text().splitlines():
                if row:assert row.split('|',2)[-1] in page.inner_text('#questions')
            assert bool(page.inner_text('#work').strip())
            assert page.locator('#work article').count() <= 3
            assert page.locator('#last article').count() == 3
            assert page.locator('#last .Getoetst').count() == 3
            assert page.locator('#filters').is_visible() == script
            page.locator('#list summary').first.click()
            assert page.locator('#list article').first.is_visible()
            if script:
                page.fill('#q','39-11')
                hits=page.locator('#list article:visible b').all_text_contents()
                # Dezelfde code mag ook in een toelichting of videoactie staan.
                assert hits==[k for k,r in rows.items() if '39-11' in ' '.join((k,r[2],r[4]))]
                assert page.inner_text('#info')==('1 punt gevonden.' if len(hits)==1 else f'{len(hits)} punten gevonden.')
                if videos:
                    page.fill('#q','VID-')
                    assert videos<=set(page.locator('#list article:visible b').all_text_contents())
                    group=rows[min(videos)][1]
                    page.select_option('#group',group)
                    found=page.locator('#list article:visible b').all_text_contents()
                    assert min(videos) in found and all(rows[k][1]==group for k in found)
                    page.select_option('#group','')
                page.fill('#q','')
                for status,n in states.items():
                    page.click(f'button[value="{status}"]')
                    filtered=page.locator('#list article:not([hidden]) b').all_text_contents()
                    assert len(filtered)==n and filtered==[k for k,r in rows.items() if r[3]==status]
                page.click('button[value="Buiten opdracht"]')
                excluded=page.locator('#list article:visible').filter(has=page.get_by_text('664',exact=True))
                assert '37-10' in excluded.inner_text()
                page.click('button[value=Getoetst]')
                assert page.locator('#list article:visible').count() == page.locator('#list .Getoetst').count()
            for width in [320,390,800,1280]:
                page.set_viewport_size({'width':width,'height':800})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
            assert not errors, errors
            print('OK', 'interactief' if script else 'zonder scripts')
            page.close()
        page=browser.new_page(viewport={'width':320,'height':770},has_touch=True)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://ssl.test/voortgang.html',lambda route:route.fulfill(content_type='text/html; charset=utf-8',body=source))
        page.goto('https://ssl.test/voortgang.html')
        page.get_by_role('link',name='Controlelijst').click()
        ronde=set(('UI-04-01 UI-15-01 UI-20-05 UI-22-02 UI-23-02 UI-24-02 UI-24-07 '
                   'UI-26-11 UI-26-14 UI-27-02 UI-28-01 UI-28-02').split())
        resterend={k for k in ui if rows[k][3]!='Getoetst'}
        visible=lambda:set(page.locator('#list article:visible b').all_text_contents())
        page.tap('#ronde')
        assert len(ronde)==12 and visible()==ronde
        assert f'{len(ronde-resterend)} van de 12 afgevinkt' in page.inner_text('#info')
        page.click('button[value=Getoetst]')
        assert visible()==ronde-resterend
        page.click('#rest')
        assert visible()==resterend
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.reload()
        assert visible()==resterend
        assert page.locator('#rest').get_attribute('aria-pressed')=='true'
        page.click('#clear')
        assert page.locator('#list article:not([hidden])').count()==len(rows)
        # Dezelfde selectie moet bruikbaar blijven als een deel opnieuw is afgevinkt.
        clubs=set('H-C08 H-104 V-3.08 H-C07 40-39 40-40 H-E03 V-1.06 40-08 40-09 40-10 40-24 H-C10 H-105 V-3.09 40-26 40-27 40-29 40-30 V-3.10 V-3.11 25-05 H-E04 26-09 H-K07 H-F16 27-20 H-114 H-115 226 227 12-09 13-02 13-05 203 12-31'.split())
        bewezen={k for k in clubs if rows[k][3]=='Getoetst'}
        page.tap('#clubs')
        assert len(clubs)==36 and visible()==clubs
        assert f'{len(bewezen)} van de 36 opnieuw getoetst' in page.inner_text('#info')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.fill('#q','40-39')
        gevonden={k for k in clubs if '40-39' in ' '.join((k, rows[k][2],rows[k][4]))}
        assert visible()==gevonden and '40-39' in gevonden
        page.reload()
        assert page.locator('#clubs').get_attribute('aria-pressed')=='true' and visible()==gevonden
        page.fill('#q','')
        page.click('button[value=Getoetst]')
        assert visible()==bewezen
        page.tap('#clubs')
        assert page.locator('#list article:not([hidden])').count()==len(rows)
        page.click('#ronde')
        page.click('#interface')
        assert ui==set(page.locator('#list article:not([hidden]) b').all_text_contents())
        page.click('#video')
        assert videos==set(page.locator('#list article:visible b').all_text_contents())
        page.select_option('#group','11')
        page.fill('#q','zeven')
        page.click(f'button[value="{rows["VID-11-03"][3]}"]')
        found=page.locator('#list article:visible b').all_text_contents()
        assert 'VID-11-03' in found
        assert 'groep=11' in page.url
        with page.expect_navigation():
            page.click('#refresh')
        assert found==page.locator('#list article:visible b').all_text_contents()
        assert page.locator('#video').get_attribute('aria-pressed')=='true'
        assert page.locator('#q').input_value()=='zeven'
        assert page.locator('#group').input_value()=='11'
        page.click('#clear')
        assert page.locator('#list article:not([hidden])').count()==len(rows)
        assert not errors,errors
        print('OK filters behouden bij opnieuw openen en wissen bij 320 pixels')
        browser.close()

if __name__ == '__main__':
    check()
