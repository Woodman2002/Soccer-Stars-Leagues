"""Terugkoppeling 07 · Roda-goal, beslissende kaats en tegengoal uit hetzelfde duel."""
import json,subprocess
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record
from slotbal49 import restore
from browser import ROOT

trial=json.loads(subprocess.check_output(['node','tests/rodakaats49.mjs'],cwd=ROOT))
print('Zelfde aanval, één verdediger verplaatst',trial['seed'],trial['home']['alt'],flush=True)
def check(p,key):
    p.set_viewport_size(dict(width=390,height=844))
    data=trial[key]
    p.set_default_timeout(12000)
    restore(p,data['snapshot'])
    expect(p.locator('#goalscorer23')).to_have_text(data['actor'])
    expect(p.locator('#goalminute')).to_contain_text('–'.join(map(str,data['score'])))
    expect(p.locator('#goalbanner')).to_be_hidden()
    act(p,'pause')
    act(p,'review')
    expect(p.locator('.reviewline')).to_contain_text('Doelpunt van '+data['actor'])
    played=p.evaluate('samples.played')
    print(key,data['actor'],data['score'],played,flush=True)
    pool={'uitbarsting','stadiongoal'}|({'goal','thuis','roar','lateGoal'} if key=='home' else {'awayGoal','uit'})
    assert sum(k in pool for k in played)==1
    if key=='home':
        hits=data['contacts']
        rail=next(i for i,v in enumerate(hits) if v['a']==10 and v['kind']=='rail')
        slider=p.locator('#replaystep')
        slider.evaluate("""e=>{e.value=e.max;e.dispatchEvent(new Event('input'))}""")
        for i in reversed(range(rail,len(hits))):
            p.locator('#contactBack').tap()
            expect(slider).to_have_attribute('data-tick',str(hits[i]['step']))
        expect(p.locator('.contactNav output')).to_contain_text('Band')
        print(data['hits'],p.locator('.contactNav output').inner_text(),slider.get_attribute('data-tick'),flush=True)
    act(p,'close')
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    saved=match_record(p)
    assert saved['goals']==data['goals'] and saved['score']==data['score']
    assert saved['count']==data['shot'] and saved['turn']==data['turn'] and saved['kick']
    assert p.reload().from_service_worker
    act(p,'resumefree')
    expect(p.locator('#board')).to_be_visible()
    act(p,'pause')
    restored=match_record(p)
    for k in ['score','goals','stats','on','board','turn','count','lastShot','periods','actions20']:
        assert restored.get(k)==saved.get(k),k
    assert restored['clock']['elapsed']>=saved['clock']['elapsed']
    print(key,'offline hervat',restored['score'],restored['turn'],restored['count'],flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for k in ['home','away']:
        with install(browser,ZIP,touch=True) as page:check(page,k)
    browser.close()
