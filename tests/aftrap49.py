"""Twee afgekeurde aftrappen in één duel, plus de spelregels vóór de start."""
import json,subprocess
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record
from slotbal49 import restore
from browser import ROOT
from pathlib import Path
from argparse import ArgumentParser

SCENES="""
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
const {core_match:M,core_players:U,data_clubs:{clubs}}=await engine();
const rows=[];
for(const own of [false,true]){
 const m=M.createMatch(...['c103','c33'].map((id,i)=>U.teamFrom(clubs.find(t=>t.id===id),23901+7*i)),{seed:23901,perHalf:20,first:0});
 m.recordReplays=true;m.coaches17=[false,false];
 for(let side=0;side<2;side++){
  assert.equal(m.turn,side);assert.ok(m.kick);
  const reverse=own?!side:!!side;
  m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
  Object.assign(m.board[side*5],{x:reverse?505:335,y:240});
  Object.assign(m.board[10],{x:420,y:240});
  assert.ok(M.shoot(m,{slot:side*5,angle:reverse?Math.PI:0,power:1}));
  M.tick(m);
  const before=structuredClone(m);
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.lastShot.goal,+reverse);assert.equal(m.lastShot.valid,false);
  assert.equal(m.turn,1-side);assert.ok(m.kick);
  assert.deepEqual(m.score,[0,0]);assert.deepEqual(m.goals,[]);
  rows.push({before,label:m.teams[m.turn].name,final:structuredClone(m)});
 }
}
console.log(JSON.stringify(rows));
"""

def trial(p,folder):
    rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCENES],cwd=ROOT))
    for mode in ('quick','local','training'):
        act(p,'setup:'+mode)
        rule=p.locator('#kickRule49')
        if mode=='training':expect(rule).to_have_count(0)
        else:
            expect(rule).to_contain_text('Een goal uit de aftrap telt niet')
            expect(rule).to_be_visible()
            p.select_option('#dueltype','pen')
            expect(rule).to_be_hidden()
            p.select_option('#dueltype','ko')
            expect(rule).to_be_visible()
        act(p,'close')
    for i,(w,h) in enumerate([(320,568),(568,320),(390,844),(844,390)]):
        p.set_viewport_size(dict(width=w,height=h))
        row=rows[i]
        restore(p,row['before'])
        msg=p.locator('#fieldnotice')
        expect(msg).to_contain_text('Een goal uit de aftrap telt niet.',timeout=12000)
        expect(p.locator('#turn')).to_have_text('Aftrap · '+('Uit' if row['final']['turn'] else 'Thuis'))
        assert msg.inner_text() in ('Een goal uit de aftrap telt niet.','Een goal uit de aftrap telt niet. '+row['label']+' trapt af.')
        expect(p.locator('#goalbanner')).to_be_hidden()
        info=msg.evaluate("""n=>{const b=n.getBoundingClientRect(),c=document.querySelector('#board').getBoundingClientRect();
          return [n.scrollWidth-n.clientWidth,b.x,b.y,innerWidth-b.right,innerHeight-b.bottom,b.top-c.top,b.bottom-c.top,c.height]}""")
        assert info[0]<=1 and min(info[1:5])>=0,info
        visible=msg.evaluate("""n=>new Promise(resolve=>{
          const watcher=new IntersectionObserver(([entry])=>{watcher.disconnect();resolve(entry.intersectionRatio)});
          watcher.observe(n);
        })""")
        assert visible>.99,(w,info,visible)
        top,bottom,height=info[5:]
        for disc in row['final']['board']:
            scale=height/(984 if h>=w else 516)
            center=height/2+scale*(420-disc['x'] if h>=w else disc['y']-240)
            assert center+scale*disc['r']<=top+1 or center-scale*disc['r']>=bottom-1,(w,top,bottom,disc)
        if folder:p.screenshot(path=folder/('aftrap-'+str(w)+'.png'))
        act(p,'pause')
        m=match_record(p)
        for key in ['stats','count','turn','board','score','goals','lastShot','expected','kick']:
            assert m[key]==row['final'][key],key
        print(w,row['label'],m['count'],m['score'],flush=True)
        act(p,'exitlive')
        expect(p.locator('.landing31')).to_be_visible()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--beelden',type=Path)
    opt=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:trial(page,opt.beelden)
        finally:browser.close()
