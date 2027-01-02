"""Vergelijk ranglijst, clubcijfers, puntenaftrek en hun bronduels in dezelfde carrière."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from indeling49 import prepare
from lezen import CHECK,LARGE
import json

def trial(p,folder):
    l=p.locator
    prepare(ZIP,folder,2)
    src=folder/'begin.json'
    w=json.loads(src.read_text())['w']
    # prepare() moves the artificial cup draw to year 3 by hand. Keep the
    # coach's fixture ledger in the same year, as a natural season change does.
    w['track32']['y']=w['year']
    src.write_text(json.dumps({'format':'ssl-backup-1','w':w}))
    club=w['club']
    real={str(f['id']) for f in w['fixtures'] if f.get('sc') and f['type']=='league' and club in (f['h'],f['a'])}
    assert len(real)==2
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=660))
    load(p,src)
    joined=l('.compact346 .my22 .scoreLink346')
    expect(joined.locator('.trio346 > *')).to_have_text(['2','5–2','1'])
    joined.tap()
    home=l('#sheet[open] .sportDetail346')
    expect(home).to_contain_text('1 gewonnen · 1 gelijk · 0 verloren · 5 voor · 2 tegen · 4 − 3 = 1 punt')
    expect(home.locator('[data-act^="report:"]')).to_have_count(2)
    tap(p,'close')
    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    expect(l('#toast')).not_to_be_visible(timeout=7500)
    for width in [320,390,412]:
        p.set_viewport_size(dict(width=width,height=750))
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
            bad=l('.stand22 th,.stand22 td,.stand22 button').evaluate_all('''xs=>xs.filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.textContent,n.className,n.clientWidth,n.scrollWidth])''')
            assert not bad,(width,scale,bad)
            if scale==2:p.evaluate('normal()')
    row=l('.stand22 tr.my22')
    expect(row.locator('.scoreLink346')).to_have_text(['2','5–2','1'])
    def drill(button,text,ids):
        button.tap()
        detail=l('#sheet[open] .sportDetail346')
        expect(detail).to_contain_text(text)
        refs=detail.locator('[data-act^="report:"]').evaluate_all("bs=>bs.map(b=>b.dataset.act.split(':')[1])")
        assert set(refs)==ids and len(refs)==len(ids),(refs,ids)
        tap(p,'close')
    for key,text in [('played','2 duels'),('goals','5 voor · 2 tegen · saldo +3'),('points','1 × 3 + 1 × 1 − 3 strafpunten = 1 punt')]:
        drill(row.locator('[data-act="sport346:'+key+'"]'),text,real)
    tap(p,'go15:Competities:Cijfers')
    drill(l('[data-act="sport346:average"]'),'7 doelpunten ÷ 2 duels = 3,50 per duel',real)
    drill(l('[data-act="sport346:nil"]'),'0 van 2 duels',set())
    tap(p,'tab:Menu')
    tap(p,'go15:Statistieken:')
    all_games=[f for f in w['fixtures'] if f.get('sc') and not f.get('withdrawn22') and not f.get('forfeit14') and f['type']!='friendly' and club in (f['h'],f['a'])]
    all_ids={str(f['id']) for f in all_games}
    for key in ['played','goals','average','record']:
        drill(l('[data-act="sport346:'+key+'"]'),'Eigen score vooraan',all_ids)
    clean={str(f['id']) for f in all_games if f['sc'][int(f['h']==club)]==0}
    drill(l('[data-act="sport346:clean"]'),str(len(clean))+' van '+str(len(all_games))+' duels',clean)
    for width in [320,390,412]:
        p.set_viewport_size(dict(width=width,height=750))
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            data=p.evaluate(CHECK)
            assert not data['hidden'] and data['over']<=1,(width,scale,data)
            if scale==2:p.evaluate('normal()')
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    mine=l('.coach346[data-coach32="me"]')
    actions=mine.locator('.coachResult346').evaluate_all("bs=>bs.map(b=>b.dataset.act.split(':')[1])")
    assert set(actions)==all_ids,(actions,all_ids)
    mine.locator('.coachResult346').last.tap()
    expect(l('#sheet[open]')).to_contain_text('PSV')
    tap(p,'close')
    mine.locator('[data-coach-value346="Cijfers"]').first.tap()
    expect(mine.locator('.results49 button[data-act^="report:"]')).to_have_count(len(all_ids))
    print('Twee duels · 5–2 · 4 min 3 strafpunten · bronduels, nul, gemiddelden en alle clubwedstrijden gecontroleerd.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:trial(page,Path(temp))
        finally:
            browser.close()
