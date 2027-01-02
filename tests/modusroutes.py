"""Offline routes neighbouring the friends cup, on the unpacked Pages ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,seed_next_draw,report,match_record
from lab_en_beker import records,snap


def idle(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=150000)


def nations(p):
    act(p,'setup:cup16')
    act(p,'pickcup:2')
    p.select_option('#land16','nBOL')
    p.select_option('#time16','6')
    seed_next_draw(p,2493011)
    act(p,'draw16:2')
    idle(p)
    before=records(p,True)['cup16']
    assert len(set(sum(before['groups'],[])))==8
    assert before['id']=='nBOL'
    seen=False
    for _ in range(10):
        act(p,'sim16')
        idle(p)
        expect(p.locator('.cup16')).to_be_visible(timeout=90000)
        data=records(p,True)['cup16']
        assert all(g['sc'] for g in data['games'] if g['round']<data['round'])
        report('Landen',round=data['round'],winner=data.get('winner'),games=sum('sc' in g for g in data['games']))
        if not data.get('winner') and not p.locator('[data-act=play16]').count():
            expect(p.locator('.cup16')).to_contain_text('uitgeschakeld')
            seen=True
        assert p.reload().from_service_worker
        act(p,'setup:cup16')
        idle(p)
        assert records(p,True)['cup16']==data
        if data.get('winner'):break
    assert data.get('winner') and seen
    assert all(g['sc'] for g in data['games'])
    assert len([g for g in data['games'] if g['round']<3])==12
    assert data['games'][-1]['winner']==data['winner']
    expect(p.locator('.cup16')).to_contain_text('Winnaar')
    act(p,'replace16')
    act(p,'pickcup:0')
    p.select_option('#land16','nNED')
    p.select_option('#local16','2')
    act(p,'draw16:0')
    idle(p)
    state=records(p,True)['cup16']
    assert state['round']==0 and 'winner' not in state and state['local']
    assert len(set(sum(state['groups'],[])))==32
    expect(p.locator('.cup16')).to_contain_text('vóór de aftrap')
    act(p,'play16')
    act(p,'pause')
    act(p,'exitlive')
    idle(p)
    assert records(p,True)['match/cup16']['controls']==[0,1]
    assert p.reload().from_service_worker
    act(p,'setup:cup16')
    expect(p.locator('[data-act=play16]')).to_have_text('Hervatten')
    expect(p.locator('[data-act=sim16]')).to_have_count(0)
    expect(p.locator('.cup16')).to_contain_text('speel je zelf uit')


def swaps(p):
    p.set_viewport_size(dict(width=390,height=844))
    act(p,'setup:local')
    p.select_option('#length','6')
    seed_next_draw(p,2493018)
    act(p,'newfree')
    expect(p.locator('#board')).to_be_visible()
    first=match_record(p)['turn']
    for side in [first,1-first]:
        for n in range(2):
            act(p,'lineups')
            room=p.locator('#sheet')
            expect(room.locator('[data-act="swap:'+str(side)+'"]')).to_be_disabled()
            room.locator('[data-inspect]').nth(n).tap()
            room.locator('[data-inspect]').nth(5).tap()
            act(p,'swap:'+str(side))
            idle(p)
            assert match_record(p)['subs'][side]==n+1
        act(p,'lineups')
        expect(p.locator('#sheet')).to_contain_text('Beide wissels zijn gebruikt')
        expect(p.locator('[data-act^="swap:"]')).to_have_count(0)
        act(p,'close')
        act(p,'pass21')
        idle(p)
        assert match_record(p)['turn']==1-side
        p.set_viewport_size(dict(width=844,height=390))
        snap(p,None,'tweede ploeg')
    expect(p.locator('[data-act=second]')).to_be_visible(timeout=50000)
    act(p,'lineups')
    for s in [0,1]:
        expect(p.locator(f'[data-left23="{s}"]')).to_have_text('0 wissels over')
    act(p,'close')
    act(p,'pause')
    act(p,'exitlive')
    idle(p)
    saved=match_record(p)
    assert saved['subs']==[2,2] and len(saved['changes'])==4
    assert p.reload().from_service_worker
    act(p,'resumefree')
    act(p,'second')
    expect(p.locator('[data-act=second]')).to_have_count(0)
    act(p,'pause')
    assert match_record(p)['subs']==[2,2]
    act(p,'close')
    expect(p.locator('[data-act=finish]')).to_be_visible(timeout=50000)
    act(p,'finish')
    expect(p.locator('#sheet')).to_contain_text('Eindstand')
    report('Pass & play',substitutions=saved['subs'],changes=len(saved['changes']))


def quick(p):
    p.set_viewport_size(dict(width=390,height=844))
    act(p,'setup:quick')
    p.select_option('#level','52')
    p.select_option('#length','6')
    p.select_option('#dueltype','pen')
    for index,club in enumerate(['c0','c1']):
        p.locator('#sheet [data-act="pickroot"]').nth(index).tap()
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
        p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
        act(p,'pickteam:'+club)
        expect(p.locator('#level')).to_have_value('52')
        expect(p.locator('#sheet .formSel21:visible')).to_have_count(0)
        expect(p.locator('#length')).to_be_hidden()
        expect(p.locator('#relaxed')).to_be_hidden()
    p.select_option('#dueltype','match')
    expect(p.locator('#sheet .formSel21:visible')).to_have_count(1)
    p.locator('#relaxed').check()
    seed_next_draw(p,2490205)
    act(p,'newfree')
    act(p,'pause')
    act(p,'exitlive')
    idle(p)
    before=records(p,True)['match/free']
    assert [t['id'] for t in before['m']['teams']]==['c0','c1']
    assert before['level']==52 and before['m']['relaxedAim']
    assert p.reload().from_service_worker
    act(p,'resumefree')
    expect(p.locator('[data-act=second]')).to_be_visible(timeout=90000)
    act(p,'second')
    expect(p.locator('[data-act=finish]')).to_be_visible(timeout=90000)
    final=match_record(p)
    assert final['phase']=='done'
    act(p,'finish')
    expect(p.locator('#sheet .ssl-report')).to_be_visible()
    expect(p.locator('#sheet')).to_contain_text('Tweede helft')
    p.locator('#sheet [data-stats49]>summary').click()
    expect(p.locator('#sheet [data-stats49]>.match-stats')).to_have_count(1)
    expect(p.locator('#sheet .match-stats').first).to_be_attached()
    seed_next_draw(p,2490206)
    act(p,'replay:c0:c1')
    act(p,'pause')
    idle(p)
    replay=records(p,True)['match/free']
    assert replay['level']==52 and replay['m']['relaxedAim']
    assert replay['m']['perHalf']==6 and replay['m']['seed']==2490206
    assert replay['m']['score']==[0,0]
    report('Los duel en revanche',score=final['score'],level=replay['level'])


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--route',choices=['nations','swaps','quick'])
    a=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for test in (nations,swaps,quick):
            if a.route and a.route!=test.__name__:continue
            with install(browser,a.archive,touch=True) as page:test(page)
        browser.close()
