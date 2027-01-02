"""Tik vanuit elke geopende tab op iedere bestemming in dezelfde navigatiebalk."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from owner_office import fixtures,import_fixture
from schermen import office_palette


def visit(page):
    buttons=page.locator('.rail15 button[data-act]')
    def action(key):
        return page.locator('[data-act="'+key+'"]:visible').first
    def links():
        return buttons.evaluate_all("a=>a.map(e=>e.dataset.act)")
    def route():
        return page.evaluate("""()=>'go15:'+document.querySelector('#app').dataset.hub+':'+document.querySelector('.pages15').dataset.page""")
    def check(key):
        want=key.replace('go15:Scout:Shortlist','go15:Transfers:Shortlist')
        assert route()==want,(key,want,route())
        if key!='go15:Eigendom:Mijn club':
            expect(page.locator('.rail15 [aria-current="page"]')).to_have_attribute('data-act',want)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    def edge(key):
        node=page.locator('.rail15 [data-act="'+key+'"]')
        node.tap()
        check(key)
    def enter(target):
        if not page.locator('.hub15 .tile15:visible').count():
            action('tab:Menu').tap()
        page.locator('.hub15 [data-act="'+target+'"]').first.tap()
        if target=='go15:Eigendom:':
            action('go15:Eigendom:Belangen').tap()
    action('tab:Menu').tap()
    targets=page.locator('.hub15 [data-act^="go15:"]').evaluate_all("a=>a.map(b=>b.dataset.act)")
    assert len(targets)==16
    visited=set()
    more=set()
    total=0
    for target in targets:
        enter(target)
        choices=links()
        if target=='go15:Inbox:':
            assert not choices
            continue
        assert choices and len(choices)==len(set(choices))
        # De gedeelde volglijst opent de transferbalk. Het clubkantoor van
        # de eigenaar toont pas na 'Alle belangen' een horizontale balk.
        sources=[k for k in choices if k not in ('go15:Eigendom:Mijn club','go15:Scout:Shortlist')]
        pairs={(source,dest) for source in sources for dest in choices}
        total+=len(pairs)
        while pairs:
            current=route()
            if current=='go15:Eigendom:Mijn club':
                action('go15:Eigendom:Belangen').tap()
                current=route()
            if current not in sources:
                enter(target)
                current=route()
            if all(a!=current for a,b in pairs):
                current=next(k for k in sources if any(a==k for a,b in pairs))
                edge(current)
            assert choices==links()
            if current not in visited:
                office_palette(page,current)
                toggle=page.locator('.expand15:visible')
                if toggle.count():
                    toggle.tap()
                    expect(toggle).to_have_attribute('aria-expanded','true')
                    assert page.locator('.rail15.expanded15 button:visible').count()==len(choices)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                    toggle.tap()
                    expect(toggle).to_have_attribute('aria-expanded','false')
                    check(current)
                    more.add(current)
                visited.add(current)
            dest=next(k for k in choices if (current,k) in pairs)
            try:
                edge(dest)
            except Exception:
                print('Onderzoek',current,dest,route(),flush=True)
                raise
            pairs.remove((current,dest))
        print(target,len(sources),'tabbladen',len(sources)*len(choices),'combinaties',flush=True)
    assert len(visited)==111 and total==1018,(len(visited),total)
    print(len(visited),'bronnen',total,'paren',len(more),'keer open- en dichtgeklapt',flush=True)


def run(args):
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(args.archive,Path(tmp))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,args.archive,touch=True) as page:
                page.emulate_media(reduced_motion='reduce')
                import_fixture(page,Path(tmp),'office',args.width)
                expect(page.locator('#toast')).to_be_hidden(timeout=12000)
                page.set_default_timeout(5000)
                errors=[]
                page.on('pageerror',lambda error: errors.append(str(error)))
                visit(page)
                assert not errors,errors[:3]
        finally:
            browser.close()


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--width',type=int,default=390)
    run(args.parse_args())
