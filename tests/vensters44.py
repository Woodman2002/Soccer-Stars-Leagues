"""Twee offline tabbladen, gelijktijdige carrière en afgewezen import."""
from pathlib import Path
from sys import argv
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,ZIP,DIST
def start(p):
 p.locator('.hero31 [data-act^="load:"]').first.click()
 expect(p.locator('.bar15')).to_contain_text('Eigen competitie')
def length(p,n):
 click(p,'rulesworld')
 p.select_option('#careerlength',str(n))
 click(p,'setworld')
with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 with install(b,Path(argv[1]) if len(argv)>1 else ZIP) as page:
    click(page,'setup:custom')
    click(page,'newcustom')
    other=page.context.new_page()
    assert other.goto(page.url).from_service_worker
    start(other)
    length(page,6)
    length(other,16)
    def reload(p,n):
        assert p.reload().from_service_worker
        start(p)
        click(p,'rulesworld')
        print('Helftinstelling',p.locator('#careerlength').input_value(),flush=True)
        expect(p.locator('#careerlength')).to_have_value(str(n),timeout=1200)
        click(p,'close')
    reload(page,6)
    reload(other,6)
    length(other,16)
    page.reload()
    bad=Path(temp)/'onvolledig.json'
    bad.write_text('{"format":"ssl-backup-1","w":{"id":"ssl-oude"}}')
    with page.expect_file_chooser() as picker:
        click(page,'import')
    picker.value.set_files(bad)
    expect(page.locator('#toast')).to_contain_text('Ongeldige carrière')
    reload(page,16)
    print('Oud venster blokkeert, na herladen gaat door. Mislukte import bewaart de nieuwe versie.')
 b.close()
