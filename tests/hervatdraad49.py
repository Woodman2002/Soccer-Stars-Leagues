"""Combinatieproef ‘Ik pak de draad op’ met een ongewijzigd bestand uit 2.46.1."""
from argparse import ArgumentParser
from datetime import date,timedelta
from gzip import decompress
from json import loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export

def fixture(w):
    games=[f for f in w['fixtures'] if f['type']=='friendly' and set([f['h'],f['a']])=={'c0','c4'}]
    assert len(games)==1,games
    return games[0]

def play(p,temp,shots):
    file=Path(__file__).parent/'beginstanden/23901.json.gz'
    source=loads(decompress(file.read_bytes()))['w']
    assert source['invitation']==dict(club='c4',day=15,until=13)
    current=source['teams'][source['club']]['name']
    opponent=source['teams']['c4']['name']
    first=min((f for f in source['fixtures'] if source['club'] in [f['h'],f['a']]),key=lambda f:f['day'])
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=390,height=844))
    def shot(key):
        if shots:p.screenshot(path=shots/(key+'.png'),animations='disabled')
    with p.expect_file_chooser() as picker:click(p,'import')
    picker.value.set_files(file)
    home=p.locator('.hero31')
    expect(home).to_contain_text(current,timeout=45000)
    expect(home).to_contain_text(opponent)
    expect(home).to_contain_text('18 jul')
    shot('uitnodiging')
    resume=p.locator('.hero31 [data-act^="load:"]')
    resume.tap()
    expect(p.locator('.bar15')).to_contain_text(current,timeout=45000)
    expect(p.locator('.upcoming21').first).to_contain_text(source['teams'][first['a']]['name'])
    click(p,'manage49')
    channel=p.locator('#inboxCount49')
    channel.select_option('actions')
    p.locator('#controls49>summary').tap()
    click(p,'motion')
    expect(p.locator('#sheet [data-act="motion"]')).to_contain_text('altijd')
    p.locator('#careerlength').select_option('10')
    click(p,'setworld')
    click(p,'go15:Inbox:')
    click(p,'mailbox:Actie nodig')
    invite=p.locator('.letters14 .decision21').filter(has_text='oefenduel')
    expect(invite).to_have_count(1)
    invite.tap()
    expect(p.locator('#sheet')).to_contain_text(opponent)
    shot('bericht')
    click(p,'invite:yes')
    expect(invite).to_have_count(0)
    click(p,'tab:Overzicht')
    expect(p.locator('.upcoming21').first).to_contain_text(opponent)
    before=export(p,temp/'voor.gz')
    assert not before.get('invitation')
    assert fixture(before)['day']==15
    assert p.reload().from_service_worker
    expect(home).to_contain_text(opponent)
    expect(home).to_contain_text('20 jul')
    expect(home).not_to_contain_text('Uitnodiging')
    resume.tap()
    expect(p.locator('.bar15')).to_contain_text(current,timeout=45000)
    click(p,'nextday')
    expect(p.locator('.bar15')).to_contain_text('6 jul')
    after=export(p,temp/'na.gz')
    assert after['day']==1 and fixture(after)['day']-after['day']==14
    assert after['perHalf']==10 and not after.get('invitation')
    assert p.reload().from_service_worker
    bids=[o for o in [after.get('incoming'),*(after.get('inbox28') or [])]
          if o and o['owner']==after['club'] and after['day']<=o['until']<fixture(after)['day']]
    if bids:
        bid=min(bids,key=lambda o:o['until'])
        until=date(2026,7,5)+timedelta(days=bid['until'])
        expect(home).to_contain_text('Bod op '+bid['name']+' · '+current)
        expect(home).to_contain_text('vandaag' if bid['until']==after['day'] else f't/m {until.day} jul')
    else:
        expect(home).to_contain_text(opponent)
        expect(home).to_contain_text('20 jul')
    expect(home).not_to_contain_text('Uitnodiging')
    shot('hervatten')
    resume.tap()
    expect(p.locator('.bar15')).to_contain_text(current,timeout=45000)
    expect(p.locator('.upcoming21').first).to_contain_text(opponent)
    click(p,'manage49')
    expect(channel).to_have_value('actions')
    expect(p.locator('#careerlength')).to_have_value('10')
    p.locator('#controls49>summary').tap()
    expect(p.locator('#sheet [data-act="motion"]')).to_contain_text('altijd')
    click(p,'close')
    reopened=export(p,temp/'opnieuw.gz')
    for key in ['club','year','day','seed','perHalf','fixtures','invitation','incoming','inbox28']:
        assert after.get(key)==reopened.get(key),key
    print(current,opponent,fixture(reopened)['day']-reopened['day'],'dagen. Inbox, beweging, speelduur, club, loting en acceptatie na offline heropening gelijk.',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as root,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:
                try:play(p,Path(root),opt.shots)
                except Exception:
                    print(p.locator('body').inner_text()[:620],flush=True)
                    if opt.shots:p.screenshot(path=opt.shots/'fout.png')
                    raise
        finally:browser.close()
