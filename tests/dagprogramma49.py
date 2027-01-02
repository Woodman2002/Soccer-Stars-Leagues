"""Agenda en drie eigen wedstrijdvoorbereidingen in de geïnstalleerde offline game."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from landen49 import go
from lezen import LARGE
from beslisagenda import SIZES

def sample(folder):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const w=oudeBeginstand(23901);
const save=(file,world=w)=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w:world}));
save('start');
const f=w.fixtures.find(f=>f.type==='league'&&[f.h,f.a].includes(w.club));
w.day=w.prepared=f.day;
for(const item of w.fixtures)if(item.day<w.day)item.sc=[0,0];
save('nu');
const {world_deals:D}=await engine(),owner=structuredClone(w),club=owner.teams.c95;
club.owner20='Consortium';
const price=D.shareQuote22(owner,club,51).ask;
D.payPrivate21(owner,price+6500,'Loopbaan','c1');
D.tradeOwner21(owner,club,51,price);
owner.fixtures.find(g=>g.id===f.id).sc=[1,0];
save('eigenaar',owner);
w.teams.c0.roster.slice(4).forEach(p=>p.suspended20=w.day+1);
save('tekort');
""",folder],check=True)

def layout(p,scope,route,targets=True):
    errors=[]
    for w,h in SIZES:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        for mode in ('normaal','dubbel','basis') if w in (320,390,820) else ('normaal',):
            if mode=='dubbel':
                p.evaluate(LARGE.replace('e=>e.clientWidth','e=>e.getClientRects().length'))
            if mode=='basis':
                p.evaluate("document.documentElement.style.fontSize='200%'")
            bad=p.evaluate("""([scope,targets])=>{
                const card=document.querySelector(scope), issues=[];
                for(const e of [document.documentElement,card,...card.querySelectorAll('button,summary,h3,b,small,span,div,strong,p')]){
                    if(!e.clientWidth||!e.clientHeight||!e.getClientRects().length)continue;
                    let problem=e.scrollWidth>e.clientWidth+2||(e!==document.documentElement&&e.scrollHeight>e.clientHeight+3)?'overloop':'';
                    if(targets&&e.matches('button,summary')&&Math.min(e.offsetWidth,e.offsetHeight)<44)problem='klein';
                    if(problem)issues.push([problem,e.className,e.textContent.slice(0,27),e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]);
                }
                // Words that fit on a line must not be squeezed into columns of single letters.
                for(const e of card.querySelectorAll('.foot28 button,.prepPair49 b,.prepLater49 b,.prepTools49 button')){
                    for(const node of e.childNodes)if(node.nodeType===3){
                        for(const word of node.data.matchAll(/[^ ]+/g)){
                            const r=document.createRange();
                            r.setStart(node,word.index);r.setEnd(node,word.index+word[0].length);
                            if(r.getClientRects().length>1)issues.push(['afgebroken',word[0]]);
                        }
                    }
                }
                return issues.slice(0,6);
            }""",[scope,targets])
            if bad:errors.append((w,mode,bad))
            if environ.get('SSL_DAG_SHOTS') and (w==320 or w in (390,844,1440) and mode=='normaal'):
                if w==390:
                    p.evaluate('window.scrollTo(0,0)')
                    p.screenshot(path=Path(environ['SSL_DAG_SHOTS'])/f'{route}-{w}-volledig.png',animations='disabled')
                p.locator(scope).evaluate("e=>e.scrollIntoView({block:'start'})")
                p.screenshot(path=Path(environ['SSL_DAG_SHOTS'])/f'{route}-{w}-{mode}.png',animations='disabled')
                if w==320 and route in ('agenda','opstelling-eigenaar'):
                    p.locator(scope).evaluate("e=>e.lastElementChild.scrollIntoView({block:'center'})")
                    p.screenshot(path=Path(environ['SSL_DAG_SHOTS'])/f'{route}-{w}-{mode}-einde.png',animations='disabled')
            if mode=='dubbel':p.evaluate('normal()')
            if mode=='basis':p.evaluate("document.documentElement.style.fontSize=''")
    p.set_viewport_size(dict(width=390,height=844))
    print(route,'zeven schermmaten en dubbele tekst',errors,flush=True)
    return errors

def report(p,button,team,date,keyboard=False,own='PSV'):
    if keyboard:
        button.focus()
        assert button.evaluate('e=>e===document.activeElement')
        button.press('Enter')
    else:button.tap()
    body=p.locator('#sheet[open] .op37')
    expect(body).to_be_visible()
    expect(body.locator('.tag37')).to_contain_text(date)
    expect(body.locator('.pair37')).to_contain_text(team)
    expect(body.locator('.pair37')).to_contain_text(own)
    expect(body.locator('.reportShape17')).to_have_count(0)
    expect(body.locator('[data-act=prep]')).to_have_count(0)
    tap(p,'close')

def start(p,folder):
    load(p,folder/'start.json')
    expect(p.locator('#toast')).to_be_hidden()
    tap(p,'tab:Kalender')
    errors=layout(p,'.cal28','agenda')
    expect(p.locator('.dates49')).to_contain_text('Morgen bekijken')
    expect(p.locator('.time49 [data-act=nextday]')).to_have_text('Verder')
    expect(p.locator('.time49 [data-act=advance]')).to_have_text('Doorspoelen')
    tap(p,'agenda:games')
    errors+=layout(p,'.cal28','duels')
    tap(p,'agenda:actions')
    errors+=layout(p,'.cal28','acties')
    tap(p,'agenda:upcoming')
    p.locator('.dates49 [data-act="day:1"]').press('Enter')
    expect(p.locator('#day28')).to_contain_text('6 juli')
    expect(p.locator('.today28')).to_contain_text('5 juli')
    errors+=layout(p,'.cal28','maand',False)
    tap(p,'back15')
    expect(p.locator('[data-act="agenda:upcoming"]')).to_have_attribute('aria-pressed','true')
    go(p,'Tactiek','Voorbereiding')
    errors+=layout(p,'.prep49','voorbereiding')
    expect(p.locator('.prepPair49')).to_contain_text('PSV')
    expect(p.locator('.prepPair49')).to_contain_text('AZ')
    report(p,p.locator('.prepActions49 [data-act="opposition"]'),'AZ','1 aug',True)
    rows=p.locator('.prepLater49')
    expect(rows).to_have_count(2)
    for i,team,day in [(0,'N.E.C.','8'),(1,'FC Twente','22')]:
        report(p,rows.nth(i).locator('[data-act^="opposition:"]'),team,day+' aug',bool(i))
        rows.nth(i).locator('.prepDate49').tap()
        expect(p.locator('#day28')).to_contain_text(day+' augustus')
        expect(p.locator('#day28')).to_contain_text(team)
        tap(p,'back15')
        expect(p.locator('.prep49')).to_be_visible()
    for action,inside in [('tactics','#formation'),('lineups','[data-act^="storelineup:"]'),('tacticsLab','.labRoom')]:
        tap(p,action)
        expect(p.locator('#sheet[open] '+inside).first).to_be_visible()
        if action=='tactics':p.locator('#sheet > header .close').tap()
        else:tap(p,'close')
        expect(p.locator('#sheet[open]')).to_have_count(0)
    tap(p,'go15:Selectie:Fitheid')
    expect(p.locator('.rail15 .on')).to_contain_text('Fitheid')
    tap(p,'back15')
    expect(p.locator('.prep49')).to_be_visible()
    tap(p,'tab:Overzicht')
    w=export(p,folder/'stand.gz')
    assert w['day']==0 and all(not f.get('sc') for f in w['fixtures'])
    print('Alle drie de analyses, twee latere kalenderdagen en vier hulpmiddelen geopend. Geen tijd verstreken.',flush=True)
    return errors

def match_day(p,folder,case):
    load(p,folder/(case+'.json'))
    expect(p.locator('#toast')).to_be_hidden()
    tap(p,'tab:Kalender')
    expect(p.locator('.quick28')).to_contain_text('Vandaag')
    expect(p.locator('.time49')).to_have_count(0)
    expect(p.locator('.cal28 [data-act=cplay]')).to_be_visible()
    expect(p.locator('.cal28 [data-act=csim]')).to_be_visible()
    go(p,'Tactiek','Voorbereiding')
    if case=='eigenaar':
        expect(p.locator('.prepMeta49')).to_contain_text('Eigenaar')
        expect(p.locator('.prep49 [data-act=prep]')).to_have_count(0)
        expect(p.locator('.prep49')).to_contain_text('Trainer van PSV')
        errors=layout(p,'.prep49','opstelling-'+case)
        report(p,p.locator('.prepActions49 [data-act="opposition"]'),'Arminia Bielefeld','1 aug',own='Magdeburg')
        both=p.locator('.prepLater49 [data-act^="opposition:"]')
        report(p,both.filter(has_text='Bochum'),'Bochum','8 aug',own='Magdeburg')
        report(p,both.filter(has_text='N.E.C.'),'N.E.C.','8 aug')
        print('Magdeburg als eigenaar bekeken. De volgende analyse ging weer over PSV als trainer.',flush=True)
        return errors
    expected='Kies je vijf' if case=='nu' else 'Bekijk spelerstekort'
    expect(p.locator('.prep49 [data-act=prep]')).to_have_text(expected)
    errors=layout(p,'.prep49','opstelling-'+case)
    tap(p,'prep')
    expect(p.locator('#sheet[open]')).to_contain_text('Wedstrijdvoorbereiding' if case=='nu' else 'Onvoldoende spelers')
    print(case,expected,flush=True)
    return errors

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        path=Path(temp)
        sample(path)
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as p:errors=start(p,path)
            for case in ('eigenaar','nu','tekort'):
                with install(browser,ZIP,touch=True) as p:errors+=match_day(p,path,case)
            assert not errors,errors[:2]
        finally:
            browser.close()
