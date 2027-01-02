"""Controleer de financiële gevolgen van voorstellen voor ondertekening op een offline telefoonformaat."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from mobile import act, seed_next_draw


def proposed_exits(p):
    # Two distinct opening proposals from the 23901 career. An amount of
    # 7 in the game ledger must appear as € 7.000 in the editable field.
    for name,key,terms in [
        ('Dirk de Haan','c2:p1omitp7-4',('2','24','none','any','7.000')),
        ('Yasin Pettersson','c7:p1apge43-5',('3','0','half','injuries','0'))
    ]:
        p.locator('#markettext').fill(name)
        act(p,'findmarket')
        card=p.locator(f'[data-act="bid:{key}"]:visible')
        if name=='Yasin Pettersson':
            # No advert and no prior knowledge. Follow him from the public
            # roster, then ask for terms without publishing a private wage.
            expect(card).to_have_count(0)
            expect(p.locator('.none8')).to_contain_text('Je ziet aangeboden spelers')
            p.get_by_role('button',name='Zoek bij alle spelers',exact=True).tap()
            act(p,'bid:'+key)
            # The profile and the list now each have their own star.
            # The profile stays open so the player can still be scouted.
            watch=p.locator(f'#sheet [data-act="watch:{key}"]')
            expect(watch).to_have_attribute('aria-pressed','false')
            watch.tap()
            expect(watch).to_have_attribute('aria-pressed','true')
            p.keyboard.press('Escape')
            expect(p.locator('#sheet')).to_be_hidden()
            expect(p.locator(f'.pages15 [data-act="watch:{key}"]')).to_have_attribute('aria-pressed','true')
            act(p,'dealview:loan')
            expect(p.locator('#markettext')).to_have_value(name)
        expect(card).to_contain_text('Huur navragen')
        expect(card).not_to_contain_text('Weekloon')
        expect(card).not_to_contain_text('Huursom')
        act(p,'bid:'+key)
        p.locator('[data-bid-step=loan]').tap()
        for field,value in zip(('right27','goal27','refund42','cause42','penalty42'),terms):
            expect(p.locator('#'+field)).to_have_value(value)
        if terms[3]=='injuries':
            expect(p.locator('#causeHint49')).to_contain_text('alleen terughalen bij eigen blessures')
        p.keyboard.press('Escape')
        expect(p.locator('#sheet')).to_be_hidden()


def exit_terms(p):
    """Keep the original restriction when another term makes it impossible."""
    clause=p.locator('#cause42')
    hint=p.locator('#causeHint49')
    submit=p.locator('#sheet [data-act^="borrow:"]')
    def choices(*values):
        assert clause.locator('option:enabled').evaluate_all('a=>a.map(x=>x.value)')==list(values)
    p.select_option('#right27','3')
    p.locator('#goal27').fill('40')
    choices('any','minutes','injuries','poor')
    clause.select_option('minutes')
    expect(hint).to_contain_text('verhuurder mag alleen terughalen')
    expect(hint).to_contain_text('huurclub mag zonder extra voorwaarde terugsturen')
    p.locator('#goal27').fill('0')
    choices('any','injuries','poor')
    expect(clause).to_have_value('')
    expect(hint).to_contain_text('speelbelofte')
    expect(submit).to_be_disabled()
    p.locator('#goal27').fill('40')
    expect(clause).to_have_value('minutes')
    p.select_option('#right27','2')
    choices('any','poor')
    expect(clause).to_have_value('')
    expect(submit).to_be_disabled()
    clause.select_option('poor')
    expect(hint).to_contain_text('terugval of te weinig speeltijd')
    p.locator('#goal27').fill('0')
    expect(hint).to_contain_text('alleen terugsturen bij terugval.')
    expect(hint).not_to_contain_text('speeltijd')
    p.select_option('#right27','3')
    expect(hint).to_contain_text('verhuurder mag zonder extra voorwaarde terughalen')
    p.locator('#penalty42').fill('2000')
    p.select_option('#refund42','full')
    p.select_option('#buyoption','must')
    expect(p.locator('#right27')).to_have_value('0')
    expect(p.locator('#exitTerms42')).to_be_hidden()
    expect(p.locator('#trigger42')).to_have_value('games')
    expect(p.locator('#games42')).to_have_value('4')
    expect(p.locator('#security42')).to_have_value('half')
    expect(p.locator('#split42')).to_have_value('yes')
    p.select_option('#buyoption','no')
    expect(p.locator('#right27')).to_have_value('3')
    expect(clause).to_have_value('poor')
    expect(p.locator('#refund42')).to_have_value('full')
    expect(p.locator('#penalty42')).to_have_value('2.000')
    clause.select_option('any')
    p.select_option('#right27','0')
    choices('any')
    expect(hint).to_contain_text('opzegvergoeding')
    expect(submit).to_be_disabled()
    p.locator('#penalty42').fill('0')
    expect(hint).to_contain_text('Alleen samen beëindigen')
    expect(p.locator('#refund42')).to_be_visible()
    p.select_option('#refund42','legacy')
    p.select_option('#right27','1')
    choices('any','injuries')
    clause.select_option('injuries')
    expect(hint).to_contain_text('verhuurder mag alleen terughalen bij eigen blessures')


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
    proposed_exits(p)
    # The first six cards are ranked by fit. A suitable player may
    # still refuse a move. Review a real candidate who is open to a
    # zero-share loan and whose contract allows a full-season offer.
    p.locator('#markettext').fill('Joey Visser')
    act(p,'findmarket')
    offers=p.locator('.offer16[data-act^="bid:"]:visible')
    tested_purchase=False
    for i in range(offers.count()):
        offers.nth(i).tap()
        p.locator('[data-bid-step=loan]').tap()
        # A player in the final year can only be borrowed until winter.
        # Verify the restriction, then find a full loan for the purchase test.
        short=p.locator('input#buyoption[type="hidden"]')
        if short.count():
            expect(short).to_have_value('no')
            expect(p.locator('#sheet')).to_contain_text('Geen koopoptie of koopverplichting')
            expect(p.locator('select#buyoption')).to_have_count(0)
            p.keyboard.press('Escape')
            continue
        purchase=bool(p.locator('#buyoption option[value=must]').count())
        if purchase:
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
        if purchase:
            exit_terms(p)
        p.select_option('#right27','1')
        p.locator('#goal27').fill('0')
        if purchase and p.locator('[data-act^="borrow:"]').is_enabled():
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
            p.locator('.bidBack49 button').tap()
            p.locator('#skip17').tap()
            p.locator('#amount').fill('123000')
            expect(p.locator('#amount')).to_have_value('123.000')
            p.locator('#focusPay').tap()
            p.locator('.terms28 summary').tap()
            p.locator('[data-clause20="split"]').check()
            p.locator('#weekly17').fill('1337')
            expect(p.locator('#weekly17')).to_have_value('1.337')
            p.locator('#sign28').fill('7000')
            expect(p.locator('#sign28')).to_have_value('7.000')
            p.locator('[data-bid-step=review]').tap()
            expect(p.locator('#costpreview')).to_contain_text('61.000')
            expect(p.locator('#costpreview > div').filter(has_text='Loon per volledig seizoen')).to_contain_text('€ 69.524')
            expect(p.locator('#amount + span')).to_have_text('€ 123.000')
            expect(p.locator('#weekly17 + span')).to_have_text('€ 1.337')
            expect(p.locator('#sign28 + span')).to_have_text('€ 7.000')
        group=p.locator('#'+name)
        group.locator('summary').filter(has_text='Na betaling en reserveringen').tap()
        if name=='contractPlan42':
            expect(group).to_contain_text('Nieuwe vaste termijn')
        group.locator('summary:visible').filter(has_text='S2 ·').filter(has_text='lasten').tap()
        expect(group).to_contain_text('Kas bij tegenvallers')
        expect(group).to_contain_text('Vervangingsraming per jaar')
        for width,height in [(320,568),(412,915),(915,412)]:
            p.set_viewport_size(dict(width=width,height=height))
            group.scroll_into_view_if_needed()
            boxes=p.locator('html,#sheet,.sheetbody:visible,#'+name+' .moneyrow:visible')
            overflow=boxes.evaluate_all('rows => rows.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,100))')
            assert not overflow,(name,width,overflow)
        p.set_viewport_size(dict(width=412,height=915))
        print(name,group.locator('summary').filter(has_text='Na betaling en reserveringen').inner_text())
        group.locator('summary').filter(has_text='Na betaling en reserveringen').tap()
    # Only the selected rental is signed. The alternative transfer stays a preview.
    p.locator('.bidBack49 button').tap()
    p.locator('[data-bid-step=loan]').tap()
    p.locator('[data-act^="borrow:"]').tap()
    expect(p.locator('#sheet')).not_to_be_visible()
    act(p,'tab:Overzicht')
    saved=export(p,folder/'after.gz')
    loans=[q for q in saved['teams']['c0']['roster'] if 'loan' in q]
    assert len(loans)==1 and loans[0]['loan']['share']==0
    terms=loans[0]['loan']['pact27']
    assert (terms['rights'],terms['goal'],terms['cause42'],terms['refund42'])==(1,0,'injuries','legacy')
    assert not terms.get('penalty42')
    assert not saved['offers']
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    act(p,'tab:Menu')
    act(p,'go15:Transfers:')
    act(p,'go15:Transfers:Huur')
    act(p,'contract27:'+loans[0]['id']+':c0')
    expect(p.locator('#sheet')).to_contain_text('verhuurder mag alleen terughalen bij eigen blessures')
    act(p,'close')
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
