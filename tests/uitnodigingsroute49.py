"""Eenzelfde uitnodiging via het overzicht, de brief en de laatste reactiedag."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
from json import loads,dumps
from shutil import which
from playwright.sync_api import sync_playwright,expect
from oefenplanner import fixtures,view,install,DIST,ZIP,tap,export
from mobile import expect_fit


def verify(browser,root,archive,old,shots):
    fixtures(archive,root)
    data=loads((root/'opening.json').read_text())
    w=data['w']
    w['invitation'].update(until=w['day'],away=True)
    label=w['teams']['c1']['name']+' nodigt je uit voor een oefenduel op 17 jul'
    w['news']=[dict(year=w['year'],day=w['day'],aug16=False,office32=w['club'],msg=label)]
    (root/'laatste.json').write_text(dumps(data))
    with install(browser,archive,touch=True) as page:
        view(page,root,'laatste')
        page.set_default_timeout(60000)
        page.set_viewport_size(dict(width=320,height=660))
        def action(k):
            return page.locator('#sheet [data-act="'+k+'"]')
        def check(title):
            box=page.locator('#sheet')
            expect(action('invite:yes')).to_be_visible()
            expect(action('invite:no')).to_be_visible()
            change=action('sparCounter:c1')
            print(title,box.inner_text(),flush=True)
            if shots:box.screenshot(path=shots/(title+'.png'),animations='disabled')
            if old:
                expect(change).to_have_count(0)
                tap(page,'close')
                return
            expect(change).to_be_visible()
            expect(box).to_contain_text('Uit op 17 jul')
            assert not expect_fit(page,title)['clipped']
            change.tap()
            expect(page.locator('#sparVenue')).to_have_value('away')
            expect(page.locator('#friendlyday')).to_have_value('12')
            expect(action('sparSend:c1')).to_be_disabled()
            if title=='brief':
                tap(page,'close')
            else:
                page.select_option('#sparVenue','home')
                expect(action('sparSend:c1')).to_be_enabled()
                tap(page,'sparSend:c1')
        expect(page.locator('.inviteClub49')).to_contain_text('Uit op 17 jul')
        page.locator('.bar15 .post15').tap()
        if not old:
            topics=page.get_by_role('button',name='Filter op onderwerp')
            expect(topics).to_have_attribute('aria-expanded','false')
            topics.tap()
            expect(topics).to_have_attribute('aria-expanded','true')
            expect(page.locator('#topics21')).to_be_visible()
            topics.tap()
            expect(page.locator('#topics21')).to_be_hidden()
        letter=page.locator('[data-act^="letter:"]').filter(has_text='nodigt je uit')
        letter.first.tap()
        check('brief')
        tap(page,'tab:Overzicht')
        tap(page,'nextday')
        check('termijn')
        if old:return
        expect(page.locator('.inviteClub49')).to_have_count(0)
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        after=export(page,root/'nieuw.gz',download_timeout=90000)
        assert after['day']==w['day'] and not after.get('invitation')
        assert len(after['friendlyRequests'])==1
        new=after['friendlyRequests'][0]
        assert new['club']=='c1' and new['day']==12 and not new['away']
        assert after['teams']['c0']['cash']==w['teams']['c0']['cash']
        assert not any(f['type']=='friendly' and 'c0' in (f['h'],f['a']) and f['day']==12 for f in after['fixtures'])
        page.locator('.bar15 .post15').tap()
        letter.first.tap()
        for k in ('invite:yes','invite:no','sparCounter:c1'):expect(action(k)).to_have_count(0)
        print('Na herladen één nieuw voorstel, oude brief afgehandeld. De dag en kas zijn gelijk.')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--voor',type=Path)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:verify(browser,Path(folder),opt.voor or ZIP,opt.voor is not None,opt.shots)
        finally:browser.close()
