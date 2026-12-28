"""Controleer de financiële gevolgen van voorstellen voor ondertekening op een offline telefoonformaat."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from mobile import act, seed_next_draw


def run(p, folder, shots=None):
    p.set_default_timeout(30000)
    p.on('pageerror', lambda e: print(e))
    act(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(p,'pickteam:c0')
    # PSV can finance a recallable loan in this draw. In draw 123 the
    # new opening accounts leave no eligible deal at zero wage share.
    seed_next_draw(p,23901)
    act(p,'newcareer')
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    act(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    act(p,'tab:Menu')
    act(p,'go15:Transfers:')
    act(p,'dealview:loan')
    # A player and both clubs must accept the terms. The first dossier
    # can refuse. Continue with the next actual offer on that same day.
    offers=p.locator('.offer16[data-act^="bid:"]:visible')
    tested_purchase=False
    for i in range(offers.count()):
        offers.nth(i).tap()
        # A player in the final year can only be borrowed until winter.
        # Verify the restriction, then find a full loan for the purchase test.
        short=p.locator('input#buyoption[type="hidden"]')
        if short.count():
            expect(short).to_have_value('no')
            expect(p.locator('#sheet')).to_contain_text('Geen koopoptie of koopverplichting')
            expect(p.locator('select#buyoption')).to_have_count(0)
            p.keyboard.press('Escape')
            continue
        if p.locator('#buyoption option[value=must]').count():
            p.select_option('#buyoption','must')
            expect(p.locator('#right27')).to_be_disabled()
            p.select_option('#trigger42','games')
            p.locator('#games42').fill('4')
            p.select_option('#security42','half')
            p.select_option('#split42','yes')
            expect(p.locator('#buyTerms42')).to_be_visible()
            expect(p.locator('#exitTerms42')).not_to_be_visible()
            assert p.locator('#quote27').inner_text().strip()
            if shots and not tested_purchase:
                shots.mkdir(parents=True,exist_ok=True)
                p.locator('#buyTerms42').scroll_into_view_if_needed()
                p.locator('#buyTerms42').screenshot(path=shots/'koop42.png')
            tested_purchase=True
        p.select_option('#buyoption','no')
        expect(p.locator('#exitTerms42')).to_be_visible()
        expect(p.locator('#right27')).to_be_enabled()
        p.select_option('#loanshare','0')
        p.select_option('#right27','1')
        p.locator('#goal27').fill('0')
        if tested_purchase and p.locator('[data-act^="borrow:"]').is_enabled():
            break
        p.keyboard.press('Escape')
    else:
        raise AssertionError('Geen huurakkoord met terughaalrecht')
    expect(p.locator('#loanpreview')).to_contain_text('jouw loonlast')
    expect(p.locator('#loanpreview')).to_contain_text('0/week')
    print(p.locator('#loanpreview').inner_text())
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
        p.locator('#rentPlan42').scroll_into_view_if_needed()
        p.locator('#rentPlan42').screenshot(path=shots/'huur42.png')
    for name in ['rentPlan42','contractPlan42']:
        if name=='contractPlan42':
            p.locator('#amount').fill('123000')
            p.locator('.terms28 summary').tap()
            p.locator('[data-clause20="split"]').check()
            p.locator('#weekly17').fill('1337')
            p.locator('#sign28').fill('7000')
            expect(p.locator('#costpreview')).to_contain_text('61.000')
            expect(p.locator('#costpreview')).to_contain_text('69.524 per volledig seizoen')
            expect(p.locator('#amount + span')).to_have_text('€ 123.000')
            expect(p.locator('#weekly17 + span')).to_have_text('€ 1.337')
            expect(p.locator('#sign28 + span')).to_have_text('€ 7.000')
        group=p.locator('#'+name)
        group.locator('summary').first.tap()
        if name=='contractPlan42':
            expect(group).to_contain_text('Nieuwe vaste termijn')
        group.locator('details details summary').nth(1).tap()
        expect(group).to_contain_text('Kas bij tegenvallers')
        expect(group).to_contain_text('Vervangingsraming per jaar')
        for width,height in [(320,568),(412,915),(915,412)]:
            p.set_viewport_size(dict(width=width,height=height))
            group.scroll_into_view_if_needed()
            boxes=p.locator('html,#sheet,.sheetbody:visible,#'+name+' .moneyrow:visible')
            overflow=boxes.evaluate_all('rows => rows.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,100))')
            assert not overflow,(name,width,overflow)
        p.set_viewport_size(dict(width=412,height=915))
        print(name,group.locator('summary').first.inner_text())
        group.locator('summary').first.tap()
    # Only the selected rental is signed. The alternative transfer stays a preview.
    p.locator('[data-act^="borrow:"]').tap()
    expect(p.locator('#sheet')).not_to_be_visible()
    act(p,'tab:Overzicht')
    saved=export(p,folder/'after.gz')
    loans=[q for q in saved['teams']['c0']['roster'] if 'loan' in q]
    assert len(loans)==1 and loans[0]['loan']['share']==0
    assert not saved['offers']
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    act(p,'tab:Menu')
    act(p,'go15:Geld:')
    p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
    book=p.locator('summary').filter(has_text='Meerjarenbegroting').first
    book.tap()
    expect(p.locator('body')).to_contain_text('Vrij na reserveringen')
    print('OK offline huren, kas, termijnen, tegenvallers, opslaan en herladen')


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    archive=args.archive
    print('SHA-256',sha256(archive.read_bytes()).hexdigest())
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser,archive,touch=True) as page:
                run(page,Path(temp),args.shots)
        finally:
            browser.close()
