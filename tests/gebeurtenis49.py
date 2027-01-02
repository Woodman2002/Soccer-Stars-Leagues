"""Vergelijk drie echte balbanen met het scherm, de audio en de uitslag in de ZIP."""
import json,subprocess
from argparse import ArgumentParser
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record,begin_match
from slotbal49 import restore
from browser import ROOT

SCENES="""
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
const {core_clock:K,core_match:M,core_players:U,data_clubs:{clubs}}=await engine();
const rows=[];
for(const [label,side,dy,block,stat] of [
 ['Naast',0,94,false,4],['Paal!',1,78,false,5],['Gered!',0,68,true,7],['Gered!',1,68,true,7]]){
 const m=M.createMatch(...[1,3].map(i=>U.teamFrom(clubs[i],5)),{seed:23901,perHalf:20,first:side});
 m.recordReplays=true;m.kick=false;m.turn=side;
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
 const at=(i,x,y)=>Object.assign(m.board[i],{x:side?840-x:x,y});
 at(5*side,480,240+dy);at(10,600,240+dy);
 if(block)at(5*(1-side),735,240+dy);
 assert.ok(M.shoot(m,{slot:5*side,angle:side?Math.PI:0,power:1}));
 M.tick(m);
 const before=structuredClone(m);
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.stats[stat===7?1-side:side][stat],1);
 assert.deepEqual(m.score,[0,0]);
 rows.push({before,label,final:m});
}
console.log(JSON.stringify(rows));
"""

def ready(p):
    # The cold start with only the final tick is separately covered by slotbal49.py.
    begin_match(p,'training')
    p.wait_for_function("['miss','post','save','applause'].every(k=>samples.decoded[k])",timeout=30000)
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    p.evaluate('samples.played=[];status49=[]')

def trial(browser,cold=False):
    data=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCENES],cwd=ROOT))
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(30000)
        p.add_init_script("""{
          window.status49=[];
          const watch=new MutationObserver(()=>{
            const node=document.querySelector('#turn');
            if(!node||status49.at(-1)?.[0]===node.innerText)return;
            status49.push([node.innerText,node.scrollWidth-node.clientWidth]);
          });
          watch.observe(document,{subtree:true,characterData:true,childList:true});
        }""")
        for i,row in enumerate(data):
            w,h=[(390,844),(568,320),(320,568),(844,390)][i]
            p.set_viewport_size(dict(width=w,height=h))
            p.emulate_media(reduced_motion='reduce' if i%2 else 'no-preference')
            before,final=row['before'],row['final']
            restore(p,before,None if cold else ready)
            expect(p.locator('#turn')).to_have_text('Thuis aan zet' if before['turn'] else 'Uit aan zet',timeout=20000)
            act(p,'pause')
            m=match_record(p)
            played,status=p.evaluate('[samples.played,status49]')
            print(w,row['label'],status,played,flush=True)
            assert [row['label'],0] in status
            assert set(played)&[{'miss','misEen','misTwee'},{'post'},{'save'},{'applause','save'}][i]
            for key in ['stats','count','turn','board','score','goals','lastShot','expected']:
                assert m[key]==final[key],key
            act(p,'exitlive')
            expect(p.locator('.landing31')).to_be_visible()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--koud',action='store_true',help='Een al gelanceerde bal direct na herladen, zonder voorafgaand oefenveld.')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,args.koud)
        finally:browser.close()
