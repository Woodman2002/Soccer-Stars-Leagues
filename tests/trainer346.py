"""Controleer eigen en andere trainers, de inhoud van de kaarten en de terugweg.

Het proefbestand geeft de trainer een eerder dienstverband en twee uitslagen.
De spelweergave krijgt uitsluitend het gewone back-upformaat.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap

def fixture(path):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_jobs:J,world_coach_record:R,hall32:H}=await engine();
const w=C.createWorld('c23',23903),y=H.current(w);
if(!R.personalise(w,'João da Conceição','POR'))throw Error('Geen identiteit');
y.form.me=[[1,'c23','league/Nederland/2',2,1,50,59,0,60,'c16',0,0,0,0]];
w.day=5;
J.changeEmployer(w,'c19',null,true);
w.private21.contract.club='c19';
H.sync(w);
w.day=7;
y.form.me.push([6,'c19','league/Nederland/2',1,1,0,60,0,60,'c16',0,0,0,0]);
y.prizes.push(['league/Nederland/2','T','me','c23',7,0]);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(path)],check=True)
    return json.loads(path.read_text())['w']

def trial(p,folder,shots):
    path=folder/'overstap.json'
    w=fixture(path)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    l=p.locator
    load(p,path,w['teams']['c19']['name'])
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    expect(l('#toast')).not_to_be_visible()
    mine=l('.coach346[data-coach32="me"]')
    expect(mine.locator('.hero32')).to_contain_text('João da Conceição')
    coach=w['teams']['c19']['boss20']
    assert coach.get('birth') is None
    expect(mine.locator('.hero32 .origin34')).to_contain_text(str(coach['age'])+' jaar')
    expect(mine.locator('.hero32')).to_contain_text('Portugal')
    expect(mine.locator('.coachEmployer346')).to_contain_text('FC Volendam')
    expect(mine.locator('.coachNumbers49 b')).to_have_count(6)
    assert mine.locator('.coachNumbers49 b').all_text_contents()[1:]==['2','1','1','0','3–2']
    assert mine.locator('.trainerCard346').nth(1).locator('i').count()==0
    assert mine.locator('.trainerCard346').nth(4).locator('.coachPair346 strong').all_text_contents()==['0','1','0']
    accent=mine.evaluate("e=>getComputedStyle(e).getPropertyValue('--ssl-accent')")
    expect(mine.locator('.profileGrid346 [data-act="clubview:c23"]')).to_contain_text('Roda JC')
    def sizes(root,prefix):
        for width,height in [(320,660),(390,844),(412,915),(844,390)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))) }')
            bad=root.evaluate("""e=>[document.documentElement,e,...e.querySelectorAll('p,span,h3,b,button,strong,small,.hero32,.cells32,.grade32,.trainerCard346,.deal32')]
             .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1&&getComputedStyle(n).visibility!=='hidden')
             .map(n=>[n.tagName,n.className,n.innerText.slice(0,40),n.clientWidth,n.scrollWidth])""")
            assert not bad,(prefix,width,bad[:5])
            if shots and width in [320,390]:
                p.screenshot(path=shots/f'{prefix}-{width}.png',animations='disabled')
        p.set_viewport_size(dict(width=390,height=844))
    sizes(mine,'eigen')
    # The fixture rows above are coach-only history. Do not invent a
    # clickable match when that fixture is absent from the real calendar.
    expect(mine.locator('.coachResult346')).to_have_count(0)
    mine.locator('[data-coach-value346="Cijfers"]').first.tap()
    expect(mine).to_have_attribute('data-tab32','Cijfers')
    expect(mine.locator('[data-q32="s"]')).to_have_value('1')
    expect(mine.locator('.results49 .item15')).to_have_count(2)
    expect(mine.locator('.results49 button')).to_have_count(0)
    # In een nieuwe carrière bevatten deze keuzelijsten alleen de algemene
    # optie. Hier staan twee officiële duels bij verschillende werkgevers.
    def choose(key,value):
        control=mine.locator('[data-q32="'+key+'"]')
        control.select_option(value)
        expect(control).to_have_value(value)
    choose('s','')
    choose('k','league/Nederland/2')
    choose('c','c23')
    expect(mine.locator('.results49 .item15')).to_have_count(1)
    expect(mine.locator('.results49 .item15')).to_contain_text('Roda JC')
    choose('s','1')
    expect(mine.locator('[data-q32="k"]')).to_have_value('league/Nederland/2')
    choose('c','c19')
    expect(mine.locator('.results49 .item15')).to_have_count(1)
    expect(mine.locator('.results49 .item15')).to_contain_text('Volendam')
    choose('k','')
    choose('c','')
    expect(mine.locator('.results49 .item15')).to_have_count(2)
    mine.locator('[data-bio32="Profiel"]').tap()
    # De kaart opent hetzelfde tabblad als de navigatiebalk. Oude werkgevers
    # zijn echte links. Terugkomen mag het dienstverband niet vervangen.
    mine.locator('[data-coach-tab346="Loopbaan"]').tap()
    expect(mine).to_have_attribute('data-tab32','Loopbaan')
    old=mine.locator('.deal32 [data-act="clubview:c23"]')
    choose('s','1')
    expect(old.locator('img')).to_be_visible()
    choose('s','')
    expect(old.locator('img')).to_be_visible()
    old.tap()
    expect(l('#sheet .dossier345')).to_have_attribute('data-club','c23')
    l('#sheet > header .close').tap()
    expect(mine).to_have_attribute('data-tab32','Loopbaan')
    expect(old).to_contain_text('Roda JC')
    for tab in ['Profiel','Kwaliteit','Beoordeling','Relaties','Transfers','Cijfers','Loopbaan','Prijzen','Contract']:
        mine.locator(f'[data-bio32="{tab}"]').tap()
        expect(mine).to_have_attribute('data-tab32',tab)
        expect(mine.locator(f'[data-bio32="{tab}"]')).to_have_attribute('aria-pressed','true')
        sizes(mine,'eigen-'+tab)
    tap(p,'go15:Trainer:Ranglijst')
    l('.ranks34 [data-q32="club"]').select_option('c0')
    row=l('.ranks34 .rankRow34').first
    row.tap()
    foreign=l('#sheet .coach346')
    expect(foreign.locator('.hero32')).to_contain_text(w['teams']['c0']['boss20']['name'])
    coach=w['teams']['c0']['boss20']
    assert coach.get('birth') is None
    expect(foreign.locator('.hero32 .origin34')).to_contain_text(str(coach['age'])+' jaar')
    expect(foreign.locator('.hero32')).to_contain_text('PSV')
    assert foreign.evaluate("e=>getComputedStyle(e).getPropertyValue('--ssl-accent')")!=accent
    assert foreign.locator('.trainerCard346').nth(1).locator('i').count()==4
    def check_club():
        # De hele dialoog en kop volgen de bezochte trainer, ook na een clubbezoek.
        values=l('#sheet,#sheet > header,#sheet .coach346').evaluate_all("""nodes=>nodes.map(el=>
            getComputedStyle(el).getPropertyValue('--ssl-club').trim().toLowerCase())""")
        assert values==['#e33445']*3,values
    check_club()
    sizes(foreign,'andere-trainer')
    foreign.locator('.coachEmployer346').tap()
    expect(l('#sheet .dossier345')).to_have_attribute('data-club','c0')
    l('#sheet .backClub345').tap()
    expect(foreign.locator('.hero32')).to_contain_text('PSV')
    for tab in ['Profiel','Kwaliteit','Beoordeling','Relaties','Transfers','Cijfers','Loopbaan','Prijzen','Contract']:
        foreign.locator(f'[data-bio32="{tab}"]').tap()
        expect(foreign).to_have_attribute('data-tab32',tab)
        assert not foreign.locator('[data-act^="profile34:"],[data-act^="ct34:"],[data-act^="own21:"],[data-act^="career21:"]').count()
        check_club()
        sizes(foreign,'andere-'+tab)
    print('Eigen trainer en PSV · alle negen tabbladen, 320–844 px, beginscores en onbekende waarden, clubwissel, historie en rechten')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                trial(page,Path(temp),opt.shots)
        finally:
            browser.close()
