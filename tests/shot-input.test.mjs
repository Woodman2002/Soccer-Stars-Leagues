import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync('src/ui/shot-input.js','utf8');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,`${x} ≠ ${y}`);

// Coordinates in pitch units, after the same projection as a normal drag.
function gesture(angle=0,length=120){
  const {bindShotInput}=runInNewContext(source+'\nmodUiShotInput',{navigator:{}});
  const area={left:0,top:0,width:390,height:844},disc={x:420,y:240,r:27};
  const canvas={getBoundingClientRect:()=>({...area}),setPointerCapture(){}};
  const state={area,legal:true,shots:[]};
  bindShotInput(canvas,{
    project:p=>p,legal:()=>state.legal,center:()=>disc,select:()=>({slot:2}),
    preview:a=>state.preview=a,submit:a=>state.shots.push(a),deselect:()=>state.cancelled=true
  });
  const send=(kind,id,along,across=0)=>canvas[kind==='lostpointercapture'?'onlostpointercapture':'onpointer'+kind]({
    pointerType:'touch',pointerId:id,button:0,preventDefault(){},
    x:disc.x+along*Math.cos(angle)-across*Math.sin(angle),
    y:disc.y+along*Math.sin(angle)+across*Math.cos(angle)
  });
  send('down',1,0);
  if(length)send('move',1,-length);
  return Object.assign(state,{send});
}

test('fijn richten volgt de dwarsbeweging, ook bij draaien door π, zonder de kracht te wijzigen',()=>{
  for(const angle of [0,Math.PI/2,Math.PI-.003,-Math.PI*.75])for(const count of [1,120]){
    const g=gesture(angle),{send}=g,original=g.preview;
    send('down',2,5,-3);
    for(let i=1;i<=count;i++)send('move',2,5+50*i/count,-3+12*i/count);
    near(g.preview.angle,Math.atan2(Math.sin(angle+.012),Math.cos(angle+.012)));
    assert.equal(g.preview.power,original.power);
    send('move',2,5,-3);
    near(g.preview.angle,angle);
    send('move',2,5,-9);
    near(g.preview.angle,angle-.006);
    const chosen=g.preview;
    send('up',2,15,-20);
    assert.equal(g.shots.length,0);
    send('up',1,-120,4);
    assert.equal(g.shots.length,1);
    assert.equal(g.shots[0],chosen);
  }
});

test('de eerste vinger kan na fijn richten verder sturen of meteen het zichtbare schot lossen',()=>{
  for(const lift of [true,false]){
    const g=gesture(0,170),{send}=g;
    send('down',2,0);
    send('move',2,0,9);
    send('move',1,-165,6);
    near(g.preview.angle,.009);
    assert.equal(g.preview.power,1);
    if(lift){
      send('up',2,0,9);
      send('move',1,-165,6);
      near(g.preview.angle,.009);
      send('move',1,-120);
      near(g.preview.angle,.009+Math.atan2(6,165));
      assert.ok(g.preview.power<1);
    }
    const chosen=g.preview;
    send('up',1,-120);
    send('up',2,0,9);
    assert.equal(g.shots.length,1);
    assert.equal(g.shots[0],chosen);
  }
});

test('ook tijdens fijn richten blijft annuleren mogelijk en beëindigt een onderbreking het gebaar',()=>{
  for(const reason of ['terug','cancel','lostpointercapture','resize','tijd']){
    const g=gesture(),{send}=g;
    send('down',2,0);send('move',2,0,11);
    if(reason==='terug')send('move',1,-10);
    else if(reason==='resize')g.area.width++;
    else if(reason==='tijd')g.legal=false;
    else send(reason,2,0,11);
    send('up',2,0,11);send('up',1,-120);
    assert.equal(g.cancelled,true);
    assert.equal(g.preview,null);
    assert.equal(g.shots.length,0);
  }
});

test('buiten de schijf blijven draaien en kracht regelen behouden, ook bij trekken vanaf de rand',()=>{
  const g=gesture(),initial=g.preview.power;
  g.send('down',2,90);g.send('move',2,0,90);
  near(g.preview.angle,Math.PI/2);
  assert.equal(g.preview.power,initial);
  g.send('move',2,0,122);
  near(g.preview.power,initial+24/255);
  const edge=gesture(0,0);
  edge.send('down',2,140);edge.send('move',2,20);
  near(edge.preview.angle,0);
  near(edge.preview.power,initial);
  edge.send('up',2,20);
  assert.equal(edge.shots.length,0);
  edge.send('up',1,0);
  assert.equal(edge.shots.length,1);
  near(edge.shots[0].power,initial);
});

test('een kleine beweging bij het optillen houdt de fijngestelde hoek en kracht vast',()=>{
  for(const angle of [0,Math.PI-.004,-Math.PI/2])for(const length of [35,120,165]){
    const g=gesture(angle,length),{send}=g;
    send('down',2,0);
    send('move',2,0,12);
    const chosen=g.preview;
    send('up',2,0,12);
    for(const dy of [-1.6,.8,2,-2.5]){
      send('move',1,-length,dy);
      near(g.preview.angle,chosen.angle);
      near(g.preview.power,chosen.power);
    }
    send('up',1,-length,-2.5);
    assert.equal(g.shots.length,1);
    near(g.shots[0].angle,chosen.angle);
    near(g.shots[0].power,chosen.power);
  }
});

test('na de correctie blijft bewust verder sturen mogelijk, ook met heel kleine stapjes',()=>{
  for(const steps of [1,40]){
    const g=gesture(0,120),{send}=g;
    send('down',2,0);send('move',2,0,12);send('up',2,0,12);
    for(let i=1;i<=steps;i++)send('move',1,-120,12*i/steps);
    near(g.preview.angle,.012-Math.atan2(12,120));
    send('move',1,-7);send('up',1,-7);
    assert.equal(g.cancelled,true);
    assert.equal(g.shots.length,0);
    // A regular drag still accepts the smallest adjustment.
    const direct=gesture(0,120);
    direct.send('move',1,-120,1);
    near(direct.preview.angle,-Math.atan2(1,120));
  }
});
