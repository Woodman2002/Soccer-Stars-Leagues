"""De richting volgt het echte schot. Test met Chromium op de offline Pages-ZIP."""
from shutil import which
from playwright.sync_api import sync_playwright,expect
from wacht import wacht
from coach_upgrade import install,click,seed_next_draw,DIST,ZIP


def check(browser):
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(10000)
        click(page,'setup:training')
        for field,country,division,club in [('homeclub','Duitsland',0,68),('awayclub','Nederland',4,33)]:
            page.locator(f'[data-field="{field}"] [data-act="pickroot"]').tap()
            page.locator('[data-act^="pickleague:"]').filter(has_text=country).tap()
            page.locator('[data-act^="pickdivision:"]').nth(division).tap()
            click(page,f'pickteam:c{club}')
        seed_next_draw(page,23901)
        click(page,'newfree')
        click(page,'scenario:direct')
        cdp=page.context.new_cdp_session(page)
        def touch(event,*points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[
                dict(id=i,x=x,y=y) for i,(x,y) in enumerate(points,1)]))

        angle=page.locator('#arena22 .heading42')
        board=page.locator('#board')
        for w,h in [(320,568),(568,320),(390,844),(844,390)]:
            page.set_viewport_size(dict(width=w,height=h))
            wacht(page, "()=>(document.querySelector('#arena22').dataset.dock==='portrait')===(innerWidth<innerHeight)", timeout=10000)
            page.evaluate("document.fonts.ready")
            box=board.bounding_box()
            portrait=w<h
            scale=min(box['width']/(516 if portrait else 984),box['height']/(984 if portrait else 516))
            # Oefenveld, Vrije doelpoging. Schijf 4 staat op (475,248).
            x=box['x']+box['width']/2+(8 if portrait else 55)*scale
            y=box['y']+box['height']/2+(-55 if portrait else 8)*scale
            start=(x,y)
            touch('Start',start)
            expect(page.locator('#info .live14')).to_be_visible()
            expect(angle).to_be_hidden()
            gauge=page.locator('#arena22 .ssl-gauge')
            before=gauge.bounding_box()
            # Bij 0,1° van de verticale as kiest zelfs de nauwkeurigste schijf nog 0°.
            pull=(x+.29*scale,y+164*scale)
            touch('Move',pull)
            expect(angle).to_have_text('0,0°')
            expect(angle).to_be_visible()
            touch('Start',pull,start)
            touch('Move',pull,(x-14*scale,y))
            wacht(page, "document.querySelector('.heading42').textContent.startsWith('359,')", timeout=10000)
            expect(gauge.locator('#pvalue')).to_have_text('100%')
            assert gauge.bounding_box()==before and board.bounding_box()==box
            assert gauge.evaluate('g=>g.scrollWidth<=g.clientWidth+1&&g.parentElement.scrollHeight<=44')
            page.screenshot(path=DIST/f'richting-{w}x{h}.png')
            print(w,h,angle.inner_text(),flush=True)
            touch('Cancel')
            expect(angle).to_be_hidden()
            expect(angle).to_be_empty()
            touch('Start',start)
            touch('Move',(x-120*scale,y))
            expect(angle).to_have_text('90,0°')
            touch('Move',start)
            expect(angle).to_be_hidden()
            touch('End')

            if w==320:
                touch('Start',start)
                touch('Move',pull)
                expect(angle).to_be_visible()
                page.set_viewport_size(dict(width=h,height=w))
                expect(angle).to_be_hidden()
                touch('Cancel')

        touch('Start',start)
        touch('Move',(x+100*scale,y))
        expect(angle).to_have_text('270,0°')
        click(page,'pause')
        expect(angle).to_be_hidden()
        touch('Cancel')
        click(page,'lineups')
        for i in [4,5]:
            page.locator('#sheet [data-inspect]').nth(i).tap()
        click(page,'swap:0')
        expect(angle).to_be_hidden()
        touch('Start',start)
        touch('Move',(x,y-100*scale))
        expect(angle).to_have_text('180,0°')
        touch('End')
        expect(angle).to_be_hidden()
        click(page,'pause')
        page.locator('#sheet [data-act="ruleslive"]').click()
        expect(page.locator('#sheet')).to_contain_text('90° rechts')
        print('OK richtstappen, fijnsturing, oriëntatie, annuleren, wissel en loslaten')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            check(browser)
        finally:
            browser.close()
