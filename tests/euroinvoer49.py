"""Lees en bewerk bedragen direct in het veld op een aanraakscherm."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import DIST,ZIP,install,export
from facilities import tap,load
from spelerskennis49 import example
from videos49 import step


def type_amount(field,digits):
    field.fill('')
    for i,digit in enumerate(digits):
        field.press(digit)
        expect(field).to_be_focused()
        expect(field).to_have_value(f'{int(digits[:i+1]):,}'.replace(',','.'))


def keyboard(p,field,digits):
    # Chromium mobile emulation: an input method can send both a provisional
    # and a committed digit. A quote must never rewrite the provisional one.
    field.fill('')
    field.tap()
    p.set_viewport_size(dict(width=320,height=275))
    expect(field).to_be_in_viewport(ratio=1)
    assert field.evaluate("""e=>{
        const r=e.getBoundingClientRect();
        return [r.top+2,r.bottom-2].every(y=>document.elementFromPoint(r.x+r.width/2,y)===e);
    }""")
    session=p.context.new_cdp_session(p)
    try:
        for i,digit in enumerate(digits):
            session.send('Input.imeSetComposition',dict(text=digit,selectionStart=1,selectionEnd=1))
            session.send('Input.insertText',dict(text=digit))
            expect(field).to_be_focused()
            expect(field).to_have_value(f'{int(digits[:i+1]):,}'.replace(',','.'))
        expect(field).to_have_attribute('aria-invalid','false')
    finally:
        session.detach()
        p.set_viewport_size(dict(width=320,height=660))


def trial(p,folder):
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=320,height=660))
    p.emulate_media(reduced_motion='reduce')
    p.context.grant_permissions(['clipboard-read','clipboard-write'])
    load(p,example())
    tap(p,'tab:Transfers')
    def paste(field,text):
        p.evaluate('(s)=>navigator.clipboard.writeText(s)',text)
        field.press('Control+a')
        field.press('Control+v')
    tap(p,'showfilters')
    tap(p,'filterpane:extra')
    limit=p.locator('[data-market=price]')
    paste(limit,'€ 4.321.002,01')
    tap(p,'applyfilters')
    expect(limit).to_be_focused()
    expect(limit).to_have_attribute('aria-invalid','true')
    paste(limit,'€ 4.321.002,00')
    tap(p,'applyfilters')
    expect(p.locator('#applied8')).to_contain_text('Waarde ≤ € 4.321.002')
    tap(p,'showfilters')
    tap(p,'filterpane:extra')
    expect(limit).to_have_value('4.321.002')
    tap(p,'clearfilters')
    tap(p,'dealview:buy')
    for card in p.locator('.offer16[data-act^="bid:"]:visible').all():
        card.tap()
        if p.locator('#skip17').count() and p.locator('[data-bid-step=loan]').count():break
        tap(p,'close')
    step(p,'club')
    amount=p.locator('#amount')
    expect(amount).to_have_attribute('inputmode','numeric')
    keyboard(p,amount,'1260000')
    expect(p.locator('#costpreview')).to_contain_text('1.260.000')
    type_amount(amount,'1234000')
    def position(a,b=None):
        amount.evaluate('(e,pos)=>e.setSelectionRange(...pos)',[a,a if b is None else b])
    def cursor(value,pos):
        expect(amount).to_have_value(value)
        assert amount.evaluate('e=>[e.selectionStart,e.selectionEnd]')==[pos,pos],(value,pos,amount.evaluate('e=>[e.selectionStart,e.selectionEnd]'))
    position(2,5)
    amount.press_sequentially('456')
    cursor('1.456.000',5)
    position(6)
    amount.press('Backspace')
    cursor('145.000',3)
    position(3)
    amount.press('Delete')
    cursor('14.500',4)
    position(1)
    amount.press('2')
    cursor('124.500',2)
    submit=p.locator('[data-act^="makebid:"]')
    for bad in ['12.34','1.2.000','1.000,01','-10.000','2e6','1 000','1.000.000.000.001']:
        paste(amount,bad)
        expect(amount).to_have_value(bad)
        expect(amount).to_have_attribute('aria-invalid','true')
        expect(submit).to_be_disabled()
        expect(p.locator('#contractPlan42')).to_be_empty()
    for supplied in ['€ 1.230.000,00','€ 1230000,00','1230000,00']:
        paste(amount,supplied)
        cursor('1.230.000',9)
        expect(p.locator('#costpreview')).to_contain_text('1.230.000')
    # A manually typed first zero after a comma must leave room for
    # the second decimal. Never reinterpret cents as extra whole euros.
    amount.fill('')
    amount.press_sequentially('1230000,01')
    expect(amount).to_have_value('1.230.000,01')
    expect(amount).to_have_attribute('aria-invalid','true')
    expect(submit).to_be_disabled()
    paste(amount,'780000')
    expect(amount).to_have_value('780.000')
    expect(amount).to_have_attribute('aria-invalid','false')
    step(p,'contract')
    wage=p.locator('#weekly17')
    keyboard(p,wage,'11375')
    type_amount(wage,'9052')
    sign=p.locator('#sign28')
    type_amount(sign,'67000')
    step(p,'review')
    preview=p.locator('#costpreview')
    for n in ('847.000','9.052','470.704'):
        expect(preview).to_contain_text(n)
    step(p,'profile')
    step(p,'loan')
    type_amount(p.locator('#fee28'),'742000')
    expect(p.locator('#fee28')).to_have_attribute('aria-invalid','false')
    p.locator('#fee28').fill('742.001')
    expect(p.locator('#fee28')).to_have_attribute('aria-invalid','true')
    expect(p.locator('[data-act^="borrow:"]')).to_be_disabled()
    tap(p,'close')
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Contracten')
    tap(p,'player:0:Beheer')
    listing=p.locator('#sheet [data-act^="listplayer:"]')
    pid=listing.get_attribute('data-act').split(':')[1]
    listing.tap()
    ask=p.locator('#listask')
    type_amount(ask,'4321000')
    save=p.locator('[data-act^="confirmlist:"]')
    expect(save).to_be_enabled()
    ask.fill('4321.00')
    expect(save).to_be_disabled()
    ask.fill('4.321.000')
    tap(p,'confirmlist:'+pid)
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p,'tab:Overzicht')
    world=export(p,folder/'vraagprijs.gz')
    assert world['saleListings'][pid]['ask']==4321
    assert not world['offers']
    print('Bedragen gegroepeerd tijdens invoer. Cursor, plakken, contract, huur en opgeslagen vraagprijs gecontroleerd.')


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                trial(page,Path(temp))
        finally:
            browser.close()
