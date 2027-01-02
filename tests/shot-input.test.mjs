import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync('src/ui/shot-input.js','utf8');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,`${x} ≠ ${y}`);

// Coordinates in pitch units, after the same projection as a normal drag.
function gesture(angle=0,length=120,pixels=1,rotated=false){
  const {bindShotInput}=runInNewContext(source+'\nmodUiShotInput',{navigator:{}});
  const area={left:0,top:0,width:390,height:844},disc={x:420,y:240,r:27};
  const canvas={getBoundingClientRect:()=>({...area}),setPointerCapture(){}};
  const state={area,legal:true,shots:[]};
  bindShotInput(canvas,{
    project:p=>rotated?{x:-p.clientY/pixels,y:p.clientX/pixels}:{x:p.clientX/pixels,y:p.clientY/pixels},
    legal:()=>state.legal,center:()=>disc,select:()=>({slot:2}),
    preview:a=>state.preview=a,submit:a=>state.shots.push(a),deselect:()=>state.cancelled=true
  });
  const send=(kind,id,along,across=0)=>{
    const x=disc.x+along*Math.cos(angle)-across*Math.sin(angle);
    const y=disc.y+along*Math.sin(angle)+across*Math.cos(angle);
    canvas[kind==='lostpointercapture'?'onlostpointercapture':'onpointer'+kind]({
      pointerType:'touch',pointerId:id,button:0,preventDefault(){},
      clientX:pixels*(rotated?y:x),clientY:pixels*(rotated?-x:y)
    });
  };
  send('down',1,0);
  if(length)send('move',1,-length);
  return Object.assign(state,{send});
}

test('03-08 · na de tweede aanraking blijft de ingestelde hoek én inzet staan bij lichte schermbeweging',()=>{
 for(const [scale,portrait] of [[.426,false],[.505,true],[.7,false],[.756,true],[1.2,false]]){
  for(const kind of ['fijn','buiten','rand'])for(const axis of ['hoek','kracht']){
   const g=gesture(.7,kind==='rand'?0:120,scale,portrait),{send}=g;
   if(kind==='rand'){
    send('down',2,140);send('move',2,20);
   }else if(kind==='fijn'){
    send('down',2,0);send('move',2,0,4/scale);
   }else{
    send('down',2,90);send('move',2,0,114);
   }
   const chosen=g.preview;
   send('up',2,0);
   const move=px=>send('move',1,(kind==='rand'?0:-120)+(axis==='kracht'?px/scale:0),axis==='hoek'?px/scale:0);
   for(const px of [1,-2,2.95]){
    move(px);near(g.preview.angle,chosen.angle);near(g.preview.power,chosen.power);
   }
   for(let i=3;i<=10;i+=.25)move(i);
   if(axis==='hoek')near(g.preview.angle,chosen.angle-Math.atan2(10/scale,120));
   else assert.ok(g.preview.power<chosen.power);
   const final=g.preview;
   send('up',1,kind==='rand'?0:-120);
   assert.equal(g.shots.length,1);assert.equal(g.shots[0],final);
  }
 }
});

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

test('03-08/09 · na sturen naast de schijf blijft de gekozen richting behouden bij een verschuivende duim',()=>{
 for(const a of [0,Math.PI/2,Math.PI-.04])for(const length of [35,120,165]){
  const g=gesture(a,length),{send}=g;
  const initial=g.preview.power;
  send('down',2,90);send('move',2,0,90);
  send('move',2,0,75);
  assert.ok(g.preview.power<initial);
  send('move',2,0,128);
  assert.ok(g.preview.power>=initial);
  const target=g.preview;
  send('down',3,104);send('move',3,3,200);send('up',3,30);
  assert.equal(g.preview,target);
  send('up',2,0,128);
  for(const d of [1,-.8,2,-2.5]){
   send('move',1,-length,d);
   near(g.preview.angle,target.angle);near(g.preview.power,target.power);
  }
  send('up',1,-length,-2.5);
  assert.equal(g.shots.length,1);near(g.shots[0].angle,target.angle);
 }
});
test('03-05/09 · na trekken vanuit vrije ruimte verplaatst de overdracht de lijn niet',()=>{
 for(const reverse of [true,false])for(const interrupted of [true,false]){
  const g=gesture(Math.PI/4,0),{send}=g;
  send('down',2,140);send('move',2,20);
  const target=g.preview;
  if(interrupted){
   send('lostpointercapture',2,20);send('up',1,0);send('up',2,20);
   assert.equal(g.shots.length,0);assert.equal(g.cancelled,true);continue;
  }
  if(reverse){send('up',1,0);send('up',2,20)}
  else{
   send('up',2,20);send('move',1,0,2.4);
   near(g.preview.angle,target.angle);near(g.preview.power,target.power);
   send('up',1,0,2.4);
  }
  assert.equal(g.shots.length,1);near(g.shots[0].angle,target.angle);
 }
});
test('03-01 · raakvlakken bij band, aangrenzende schijven en bal',()=>{
 const {pickDisc}=runInNewContext(source+'\nmodUiShotInput',{navigator:{}});
 const b=Array.from({length:10},(_,i)=>({x:27+i*54,y:27,r:27}));
 b.push({x:27,y:64,r:10});
 assert.equal(pickDisc(b,{x:53.99,y:27}),0);
 assert.equal(pickDisc(b,{x:54.01,y:27}),1);
 assert.equal(pickDisc(b,{x:27,y:54.01}),-1);
 assert.equal(pickDisc(b,{x:27,y:64}),-1);
 assert.equal(pickDisc(b,{x:1,y:27}),0);
 b[0].off21=true;
 assert.equal(pickDisc(b,{x:1,y:27}),-1);
 assert.equal(pickDisc(b,{x:298,y:27}),5);
});
test('03-10 · een tik op een pictogram activeert de knop één keer, verplaatsen en dubbel contact nooit',()=>{
 const icon={},other={};let target=icon,clicks=0,prevented=0;
 const {bindActionTap}=runInNewContext(source+'\nmodUiShotInput',{navigator:{},document:{elementFromPoint:()=>target}});
 const button={contains:t=>t===icon||t===button,click:()=>clicks++};
 bindActionTap(button);
 const spot={identifier:1,clientX:12,clientY:20};
 const start=()=>button.ontouchstart({touches:[spot]});
 const end=()=>button.ontouchend({touches:[],changedTouches:[spot],cancelable:true,preventDefault:()=>prevented++});
 start();end();end();assert.equal(clicks,1);assert.equal(prevented,1);
 target=other;start();end();
 target=button;start();button.ontouchmove({touches:[{...spot,clientY:65}]});end();
 start();button.ontouchstart({touches:[spot,{...spot,identifier:2}]});end();
 start();button.ontouchcancel();end();assert.equal(clicks,1);assert.equal(prevented,1);
 start();end();assert.equal(clicks,2);assert.equal(prevented,2);
});

test('precies de kleinste trek is in elke richting een legale zachte tik',()=>{
 for(const [scale,portrait] of [[.426,false],[.505,true],[1,false],[.756,true]])for(let k=-180;k<180;k+=5){
  const angle=k*Math.PI/180;
  const g=gesture(angle,22,scale,portrait);
  assert.ok(g.preview,{angle,scale,portrait});
  assert.equal(g.preview.power,.035);
  g.send('up',1,-22);
  assert.deepEqual(g.shots.map(a=>a.power),[.035]);
  for(const distance of [21.99999,22.00001]){
   const edge=gesture(angle,distance,scale,portrait);
   assert.equal(edge.preview.power,.035);
  }
  const short=gesture(angle,21.999,scale,portrait);
  short.send('up',1,-21.999);
  assert.equal(short.shots.length,0);
  const a=gesture(angle,22.001,scale,portrait);
  assert.ok(a.preview.power>.035);
  a.send('move',1,-21.999);
  a.send('up',1,-21.999);
  assert.equal(a.shots.length,0);
 }
});

test('ook de zachtste tik blijft bij een kleine beweging na fijnrichten staan en is te annuleren',()=>{
 for(const [scale,portrait] of [[.426,false],[.505,true],[1,false],[.756,true]])for(const drift of [false,true])for(const cancel of [false,true]){
  const g=gesture(.782,22,scale,portrait),{send}=g;
  send('down',2,0);
  send('move',2,0,9);
  const a=g.preview;
  send('up',2,0,9);
  const d=-22+2.9/scale;
  if(drift)send('move',1,d);
  if(cancel)send('move',1,-10);
  send('up',1,cancel?-10:d);
  assert.equal(g.shots.length,cancel?0:1);
  if(!cancel)assert.deepEqual(g.shots[0],a);
 }
});

test('de bovenste trekgrens blijft exact bereikbaar op elke schermschaal',()=>{
 for(const [scale,portrait] of [[.426,false],[.505,true],[1,false],[.756,true]])for(const angle of [0,.38,1.9,-3]){
  for(const distance of [152.999,152.99999,153,153.001]){
   const g=gesture(angle,distance,scale,portrait);
   assert.equal(g.preview.power===1,distance>152.999);
   const before=g.preview;g.send('up',1,-distance);
   assert.equal(g.shots[0],before);
   assert.equal(g.shots[0].power===1,distance>152.999);
  }
 }
});
