"""KV-09. Controleer koop na huur op beide kantoren vanuit het offline Pages-archief."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from owner_office import import_fixture
from facilities import tap
from voorstel import role
from beslisagenda import layout


def euro(n):
    return f'{round(n*1000):,}'.replace(',','.')


def trial(p,d,case,baseline,shots=None):
    x=json.loads((d/(case+'-controle.json')).read_text())
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('dialog',lambda a:a.accept())
    p.emulate_media(reduced_motion='reduce')
    import_fixture(p,d,case,320)
    p.set_default_timeout(35000)
    if case=='geweigerd':
        before=json.loads((d/(case+'.json')).read_text())['w']
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        p.locator('#markettext').fill(x['naam'])
        tap(p,'findmarket')
        suffix=x['bron']+':'+x['id']
        tap(p,'bid:'+suffix)
        p.locator('#sheet [data-bid-step=loan]').tap()
        expect(p.locator('#buyoption')).to_have_value('yes')
        for share in ['0.75','0.5','0','1','0.75']:
            p.select_option('#loanshare',share)
            expect(p.locator('#quote27')).to_contain_text(x['reden'])
            expect(p.locator('[data-act="borrow:'+suffix+'"]')).to_be_disabled()
        for field,k in [('fee28','huur'),('price28','prijs')]:
            assert euro(x[k]) in p.locator('#'+field).get_attribute('placeholder')
        p.locator('#quote27').evaluate("e=>e.scrollIntoView({block:'center'})")
        if shots:shots.mkdir(parents=True,exist_ok=True)
        layout(p,shots,case,'#quote27')
        tap(p,'close')
        tap(p,'tab:Overzicht')
        after=export(p,d/'na.gz')
        for team in ['c16',x['bron']]:
            a,b=[w['teams'][team] for w in (after,before)]
            assert a['cash']==b['cash']
            assert sorted(q['id'] for q in a['roster'])==sorted(q['id'] for q in b['roster'])
        assert not errors,errors
        print('Huur geweigerd',x['naam'],x['reden'],flush=True)
        return
    owner=case in ('eigenaar','eigenaar-nu')
    if owner:
        tap(p,'tab:Menu')
        tap(p,'go15:Eigendom:')
        tap(p,'office42:Transfers:Huur')
    else:role(p,'Transfers','Huur')
    suffix=':'+x['id']+':c16'
    sheet=p.locator('#sheet')
    # Record both the DOM update and two animation frames. The latter
    # also includes time waiting for the browser to schedule a new frame.
    frames=[]
    forms=[]
    for i in range(9):
        p.evaluate("""()=>{window.loanPaint49=null;window.loanForm49=null;
          document.addEventListener('click',()=>{
            const start=performance.now();
            const observer=new MutationObserver(()=>{
              const sheet=document.getElementById('sheet');
              if(!sheet.open||!sheet.textContent.includes('Speelbelofte'))return;
              window.loanForm49=performance.now()-start;
              observer.disconnect();
            });
            observer.observe(document.getElementById('sheet'),{childList:true,subtree:true,attributes:true});
            requestAnimationFrame(()=>requestAnimationFrame(()=>{
              window.loanPaint49=performance.now()-start;
            }));
          },{once:true,capture:true});
        }""")
        tap(p,'contract27'+suffix)
        expect(sheet).to_contain_text('Speelbelofte')
        p.wait_for_function('()=>window.loanPaint49!==null&&window.loanForm49!==null')
        forms.append(round(p.evaluate('window.loanForm49'),1))
        frames.append(round(p.evaluate('window.loanPaint49')))
        if i<8:tap(p,'close')
    for what,times in [('getoond in DOM',forms),('na twee frames',frames)]:
        print(case,'huurcontract',what,'in ms',times,'mediaan',sorted(times)[4],flush=True)
    expect(sheet).to_contain_text(x['naam'])
    expect(sheet).to_contain_text('Koopoptie')
    if baseline:
        assert not sheet.locator('[data-act^="buyloan:"]').count()
        print('Contract zonder koopactie',case,flush=True)
        tap(p,'close')
    elif case=='tekort':
        expect(sheet).to_contain_text(x['reden'])
        expect(sheet.locator('[data-act^="buyloan:"]')).to_have_count(0)
        print('Afwijzing',x['reden'],flush=True)
        return
    else:
        expect(sheet).to_contain_text('tot en met')
        tap(p,'buyloan'+suffix)
        expect(sheet).to_contain_text('Koop bevestigen')
        tap(p,'contract27'+suffix)
        expect(sheet).to_contain_text('Speelbelofte')
        if not owner:tap(p,'close')
    if baseline or not owner:
        p.locator('[data-act^="player:"]:visible').filter(has_text='Speler en koopoptie').first.tap()
        expect(sheet).to_contain_text('Koopoptie lichten')
        tap(p,'buyloan:'+x['id']+('' if baseline else ':c16'))
    else:tap(p,'buyloan'+suffix)
    if not baseline:
        expect(sheet).to_contain_text('Koop bevestigen')
        expect(sheet).to_contain_text(('Eigenaar' if owner else 'Trainer')+' · ADO Den Haag')
        expect(sheet).to_contain_text('Rol na aankoop')
        expect(sheet).to_contain_text('Sleutelspeler')
        expect(sheet).to_contain_text('Richtlijn 69%')
        for k in ['prijs','kasNa','week','loonVoor','loonNa']:
            expect(sheet).to_contain_text(euro(x[k]))
        expect(sheet.locator('.contractTotal summary')).to_contain_text(euro(x['vast']))
        if shots:
            shots.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=shots/(case+'-controle.png'),animations='disabled')
        sheet.locator('.contractTotal summary').tap()
        expect(sheet).to_contain_text('Per volledig loonjaar')
        layout(p,None,case,'.reviewSale49')
        tap(p,'exercise49'+suffix)
    expect(sheet).to_be_hidden()
    if owner:tap(p,'go15:Eigendom:Mijn club')
    tap(p,'tab:Overzicht')
    def check(w):
        t=w['teams']['c16']
        a,=[q for q in t['roster'] if q['id']==x['id']]
        assert 'loan' not in a and a['week17']==x['week'] and a['contract']==x['eind']
        assert abs(t['cash']-x['kasNa'])<1e-6
        assert not any(q['id']==x['id'] for q in w['teams'][x['bron']]['roster'])
        assert w['club']==('c23' if owner else 'c16')
        assert len([z for z in w['globe20']['transfers'] if z[2]==x['id'] and z[7]=='Koopoptie'])==1
    w=export(p,d/'na.gz')
    check(w)
    assert p.reload().from_service_worker
    tap(p,'load:'+w['id'])
    check(export(p,d/'hervat.gz'))
    assert not errors,errors
    print(case,'direct' if baseline else 'bevestigd',x,flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--baseline',action='store_true')
    args.add_argument('--shots',type=Path,default=DIST/'huurkoop49')
    arg=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        d=Path(temp)
        with ZipFile(arg.archive) as z:
            z.extract('world/game-worker.js',d)
        run(['node','tests/marktkeuze49.mjs','--cases',str(d)]+(['--baseline'] if arg.baseline else []),
            check=True,env={**environ,'SSL_SITE':str(d)})
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in (['trainer','eigenaar'] if arg.baseline else ['geweigerd','trainer','eigenaar','tekort','eigenaar-nu']):
                with install(browser,arg.archive,touch=True) as page:trial(page,d,case,arg.baseline,arg.shots)
        finally:browser.close()
