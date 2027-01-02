"""De veldles en hervatten in de geïnstalleerde distributie."""
from pathlib import Path
from shutil import which
from math import hypot
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import Touch

def run(p,w,h):
    p.set_viewport_size(dict(width=w,height=h))
    def go(k):
        p.locator('#learn [data-learn="'+str(k)+'"]').last.tap()
    def chapter(i):
        p.locator('#learnChapter').select_option(str(i))
    def fit():
        assert not p.evaluate("""()=>[...document.querySelectorAll('#sheet,#learn,#learnStage,#learn select,#learn button,#learn input')]
          .some(e=>e.offsetWidth&&((e.tagName!=='SELECT'&&e.scrollWidth>e.clientWidth+1)||
          (e.matches('input,select,button')&&Math.min(e.offsetHeight,e.offsetWidth)<44)))""")
    def start():
        p.locator('[data-act=firstSteps]').first.tap()
    start()
    chapter(3)
    fit()
    def shot():
        canvas=p.locator('#learnField')
        canvas.scroll_into_view_if_needed()
        p.wait_for_timeout(200)
        box=canvas.bounding_box()
        def point(x,y):
            scale=min(box['width']/984,box['height']/516)
            return (box['x']+box['width']/2+(x-420)*scale,box['y']+box['height']/2+(y-240)*scale)
        t=Touch(p)
        p.touchscreen.tap(*point(758,241))
        expect(p.locator('#learnCue')).to_contain_text('tegenstander')
        p.touchscreen.tap(*point(205,85))
        expect(p.locator('#learn #pmax')).to_be_visible()
        expect(p.locator('#learn #travel')).not_to_have_text('–')
        # Aim from the fifth piece through the centre of the ball at the rail.
        x,y=430,245
        dx,dy=128,-150
        a=153/hypot(dx,dy)
        begin,end=point(x,y),point(x-a*dx,y-a*dy)
        p.screenshot(path=str(Path('dist')/('les-'+str(w)+'.png')))
        t.drag(begin,end,'Cancel')
        expect(p.locator('#learnCue')).not_to_contain_text('Kaats gelukt')
        t.drag(begin,end)
        expect(p.locator('#learnCue')).to_contain_text('Kaats gelukt',timeout=15000)
        fit()
    shot()
    go('3')
    shot()
    chapter(4)
    expect(p.locator('#learnSign')).to_be_visible(timeout=45000)
    p.locator('#learnSign').fill('999.999.000')
    go('check')
    expect(p.locator('#learnBudget')).to_contain_text('Verlaag')
    fit()
    go('skip')
    assert p.reload().from_service_worker
    start()
    expect(p.locator('#learnChapter')).to_have_value('4')
    expect(p.locator('#learnSign')).to_be_visible(timeout=45000)
    assert '999.999.000'!=p.locator('#learnSign').input_value()
    go('check')
    expect(p.locator('#learnBudget')).to_contain_text('gedekt')
    go('back')
    expect(p.locator('#learnField')).to_be_visible()
    chapter(5)
    go('single')
    expect(p.locator('#learnChoice')).to_contain_text('één tegenstander')
    go('together')
    expect(p.locator('#learnChoice')).to_contain_text('Vriendenbeker')
    fit()
    chapter(0)
    go('skip')
    assert p.evaluate("""()=>Object.keys(JSON.parse(localStorage.getItem('ssl.lessons.v1'))).sort()""")==['done','page']
    print(w,h,'kaatsen, herstel, hervatten en vrije keuze gelukt',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
        with install(browser,ZIP,touch=True) as p:
            p.set_default_timeout(12000)
            for size in [(390,844),(320,568),(844,390),(1280,900)]:
                run(p,*size)
        browser.close()
