"""X-02. Plaats uitsluitend een echte, al gelanceerde zet in de lege proefinstallatie."""
import json,subprocess
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record,monitor_audio
from browser import ROOT

SCENE="""
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
const {core_clock:K,core_match:M,core_players:U,data_clubs:{clubs}}=await engine();
const teams=[1,3].map(i=>U.teamFrom(clubs[i],5));
const m=M.createMatch(...teams,{seed:23901,perHalf:20,first:0,ko:true});
m.recordReplays=true;m.kick=false;m.half=2;
m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
for(const [i,x] of [[0,480],[5,540],[10,600]])Object.assign(m.board[i],{x,y:240});
m.clock.elapsed=K.boundary(m)-1;
assert.ok(M.shoot(m,{slot:0,angle:0,power:1}));
M.tick(m);assert.equal(m.phase,'rolling');
const snapshot=structuredClone(m);
while(m.phase==='rolling')M.tick(m);
assert.deepEqual(m.score,[1,0]);
assert.equal(m.winner,0);
assert.equal(m.goals[0].player,teams[0].roster[0].name);
assert.equal(m.goals[0].own,false);
console.log(JSON.stringify({snapshot,final:m}));
"""
def restore(p,before,prepare=None):
    p.evaluate("""m=>new Promise((resolve,reject)=>{
       const req=indexedDB.open('soccer-stars-leagues-v1',1);
       req.onsuccess=()=>{
          const db=req.result,tx=db.transaction('records','readwrite');
          tx.objectStore('records').put({m,controls:[0,1],lab:false,level:null},'match/free');
          tx.oncomplete=()=>{db.close();resolve(true)};tx.onabort=()=>reject(tx.error)
       };req.onerror=()=>reject(req.error);
    })""",before)
    assert p.reload().from_service_worker
    monitor_audio(p)
    if prepare:prepare(p)
    act(p,'resumefree')

def trial(p):
    p.set_viewport_size(dict(width=390,height=844))
    data=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCENE],cwd=ROOT))
    before,final=data['snapshot'],data['final']
    assert before['clock']['elapsed']==before['clock']['regular']
    assert before['score']==[0,0] and before['tracking']['prior21'] is not None
    assert before['tracking']['prior21']==final['actions20'][0]['prior']
    assert before['expected'][0][1]==0 and final['expected'][0][1]==before['tracking']['xg10']
    print('Vooraf',before['tracking']['prior21'],final['expected'],final['goals'],flush=True)
    restore(p,before)
    expect(p.locator('#goalscorer23')).to_have_text(final['goals'][0]['player'])
    expect(p.locator('#goalminute')).to_contain_text('1–0')
    expect(p.locator('#goalbanner')).to_be_hidden(timeout=12000)
    state=match_record(p)
    p.wait_for_function("samples.played.includes('finish') && samples.played.some(k=>['goal','thuis','roar','uitbarsting','stadiongoal','lateGoal'].includes(k))",timeout=5000)
    played=p.evaluate('samples.played')
    assert played.count('finish')==1
    assert sum(played.count(k) for k in ('goal','thuis','roar','uitbarsting','stadiongoal','lateGoal'))==1
    print('Na hervatting',state['phase'],state.get('winner'),played,flush=True)
    print(p.locator('body').inner_text()[:450],p.locator('[data-act]:visible').evaluate_all("bs=>bs.map(b=>b.dataset.act)"),flush=True)
    for k in ['winner','score','goals','expected','stats','actions20','periods','count','lastShot','shots20']:
        assert state[k]==final[k],k
    act(p,'review')
    expect(p.locator('.reviewline')).to_contain_text('Doelpunt van '+final['goals'][0]['player'])
    expect(p.locator('#replaystep')).to_be_visible()
    print('Herhaling',p.locator('#sheet').inner_text()[:360],flush=True)
    act(p,'close')
    assert match_record(p)['score']==[1,0]
    assert p.evaluate("samples.played.filter(k=>k==='finish').length")==1
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        with install(browser,ZIP,touch=True) as page:trial(page)
        browser.close()
