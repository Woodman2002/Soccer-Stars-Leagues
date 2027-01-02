"""Offline pass-and-play knockout using actual gestures and the match clock.

python3 tests/vriendenbeker.py [--archive dist/...zip]
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from time import monotonic
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,seed_next_draw,Touch,report
from lab_en_beker import snap,records
from series import penalty


def board(p):
    expect(p.locator('.cupNow')).to_be_visible(timeout=20000)
    snap(p,None,'schema')


def hand(p):
    ready=p.locator('#friendReady')
    expect(ready).to_be_visible()
    snap(p,None,'doorgeven')
    ready.tap()


def load(p):
    assert p.reload().from_service_worker
    act(p,'friendsCup')
    board(p)


def start(p):
    act(p,'playFriends')
    expect(p.locator('body')).to_have_class('match')


def saved(p):
    return records(p)['match/friends']['m']


def pause_resume(p):
    act(p,'pause')
    act(p,'exitlive')
    board(p)
    before=saved(p)
    load(p)
    start(p)
    assert saved(p)==before
    return before


def series(p,number):
    # No clock override. Both players allow all turns to expire. Action
    # screens and breaks must stop the clock without swallowing the next turn.
    start(p)
    first=p.locator('.cupPass h2')
    expect(first).to_be_visible()
    snap(p,None,'eerste aftrap')
    ready=p.locator('#friendReady')
    started=monotonic()
    halves=0
    while True:
        expect(p.locator('#friendReady:visible,[data-act=second]:visible').first).to_be_visible(timeout=25000)
        if p.locator('[data-act=second]:visible').count():
            halves+=1
            if halves==1:
                assert pause_resume(p)['phase']=='break'
            act(p,'second')
            expect(p.locator('[data-act=second]')).to_have_count(0)
            report('Hervat',game=number,half=halves+1)
        else:
            if 'nemers' in p.locator('.cupPass').inner_text():
                break
            ready.tap()
    assert halves==3 and len(saved(p)['periods'])==4
    report('Verlenging',game=number,seconds=round(monotonic()-started,1))
    for side in range(2):
        expect(p.locator('#penaction .orderRow21')).to_have_count(0)
        hand(p)
        if side==0:
            p.locator('#penaction [data-step="1"]').first.tap()
            private=p.locator('.orderRow21 b').first.inner_text()
        act(p,'pen:order')
    assert private not in p.locator('#penaction').inner_text()
    touch=Touch(p)
    for attempt in range(1,32):
        hand(p)
        expect(p.locator('#dive21')).to_be_visible()
        assert private not in p.locator('.penNext21').inner_text()
        penalty(p,touch,-.18 if attempt%2 else 0)
        p.wait_for_selector('#app[data-pen21="done"],#app[data-pen21="result"]')
        done=p.locator('#app').get_attribute('data-pen21')=='done'
        if attempt==1 or done:
            before=pause_resume(p)
            stage='done' if done else 'result'
            expect(p.locator('#app')).to_have_attribute('data-pen21',stage)
            assert len(before['series']['attempts'])==attempt
            assert before['series']['stage']==stage
            report('Offline hervatting',game=number,stage=stage,kicks=attempt,score=before['series']['goals'])
        if done:
            break
        act(p,'pen:next')
    assert done
    winner=before['winner']
    goals=before['series']['goals']
    assert goals[winner]>goals[1-winner]
    act(p,'finish')
    board(p)
    state=records(p)
    assert not state['match/friends']
    game=state['friends-cup']['games'][number-1]
    assert game['winner']==game['pair'][winner] and game['penalties']==goals
    assert game['score']==[0,0]
    return state['friends-cup']


def tournament(p):
    p.set_viewport_size(dict(width=320,height=568))
    seed_next_draw(p,2491003)
    act(p,'friendsCup')
    p.select_option('#friendCount','3')
    p.select_option('#friendTime','6')
    p.select_option('#friendOrder','entered')
    for i,name in enumerate(['Ada','Bo','Cleo']):
        p.locator('#friendName'+str(i)).fill(name)
    p.locator('[data-shift="0,1"]').tap()
    expect(p.locator('#friendName0')).to_have_value('Bo')
    expect(p.locator('#friendClub0')).to_have_value('c1')
    expect(p.locator('#friendPreview .cupWaiting')).to_contain_text('Cleo')
    expect(p.locator('#friendPreview .cupFixture')).to_have_count(2)
    snap(p,None,'vooraf')
    act(p,'drawFriends')
    board(p)
    first=series(p,1)
    assert first['games'][0]['pair']==[0,1]
    assert first['games'][1]['pair']==[first['games'][0]['winner'],2]
    act(p,'close')
    load(p)
    expect(p.locator('.cupNow')).to_contain_text('Finale')
    assert records(p)['friends-cup']==first
    p.set_viewport_size(dict(width=390,height=844))
    final=series(p,2)
    load(p)
    assert records(p)['friends-cup']==final
    assert len(final['games'])==2 and final['games'][1]['winner']==final['winner']
    expect(p.locator('.cupNow')).to_contain_text(final['players'][final['winner']]['name'])
    expect(p.locator('[data-act="playFriends"]')).to_have_count(0)
    report('Beker afgerond',winner=final['winner'])


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    a=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,a.archive,touch=True) as page:tournament(page)
        browser.close()
