"""Controleer de detailkaarten op de grens van één en twee kolommen, rechtstreeks uit de ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from owner_office import fixtures, import_fixture, fits
from facilities import ZIP, install, tap


def details(page, folder, shots):
    page.emulate_media(reduced_motion='reduce')
    import_fixture(page, folder, 'office', 390)
    tap(page, 'go15:Eigendom:Belangen')
    issues = []

    def measure(label, check):
        for width in (320, 390, 391, 412, 768, 1024):
            page.set_viewport_size(dict(width=width, height=844))
            page.evaluate("async()=>{await document.fonts.ready;scrollTo(0,0)}")
            fits(page, label)
            if shots:
                page.screenshot(path=shots/f'{label}-{width}.png', animations='disabled')
            if not check():
                issues.append((label, width))

    measure('Belangen', lambda: page.locator('.capital22').evaluate("""e=>{
        const art=x=>getComputedStyle(x,'::after');
        const a=art(e),b=art(e.closest('.panel').querySelector('h2'));
        return a.content==='none'||a.backgroundImage!==b.backgroundImage||
               Math.abs(parseFloat(a.backgroundPositionX)-parseFloat(b.backgroundPositionX))>1||
               Math.abs(parseFloat(a.backgroundPositionY)-parseFloat(b.backgroundPositionY))>1;
    }"""))
    tap(page, 'tab:Menu')
    tap(page, 'go15:Trainer:')
    tap(page, 'go15:Trainer:Investeringen')
    expect(page.locator('.cf34 .privateSplit10').first).to_be_visible()
    measure('Investeringen', lambda: page.locator('.cf34 .privateSplit10').evaluate_all("""rows=>rows.every(row=>{
        const [a,b]=row.children,style=getComputedStyle(b);
        return (a.offsetTop===b.offsetTop)?parseFloat(style.borderLeftWidth)>0:
          a.offsetLeft===b.offsetLeft&&!parseFloat(style.paddingLeft)&&!parseFloat(style.borderLeftWidth);
    })"""))
    tap(page, 'tab:Transfers')
    tap(page, 'go15:Transfers:Tegenbod')
    content=page.locator('.pages15')
    expect(content).to_contain_text('Geen lopende koopbiedingen')
    measure('Tegenbod', lambda: 'Actie nodig' not in content.inner_text())
    assert not issues, issues
    print('Belangen, Investeringen en leeg Tegenbod · 3 × 6 breedtes gecontroleerd')


if __name__ == '__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(opt.archive,Path(tmp))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                details(page,Path(tmp),opt.shots)
        finally:
            browser.close()
