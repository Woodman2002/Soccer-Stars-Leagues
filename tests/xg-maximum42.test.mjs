import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {core_physics:P,core_players:U,core_chance:C,core_execution:E}=await engine();

// Observed before the seventh measured action of game 27, seed 73186.
// The bank shot goes in for both of the wider, lower power probes.
test('Ook twee treffers bij minder kracht kunnen een onzekere kans op volle kracht zijn',()=>{
 const player={aim:71,power:73,mass:76,fit:95.55831427498067,stamina:72};
 const shot={slot:1,angle:1.5595763530320759,power:1};
 const board=[
  [275.8973680685817,361.17800483621875,27,1.9704155751082018,0,0],
  [82.90277396849403,240.10452241597713,27,2.0768758082975878,0,1],
  [146.57645454363694,191.09399322368796,27,1.9185972359009142,0,2],
  [316.93974559619863,119.41926611222198,27,1.8178309221098923,0,3],
  [167.0976433074454,289.5032777247528,27,1.8930450472788123,0,4],
  [510.532824918851,311.36581201720026,27,1.262067488952288,1,0],
  [299.2526752553038,187.8377867396008,27,1.098594585961701,1,1],
  [688.6128249188511,394.62592603726716,27,1.2269640231816614,1,2],
  [746.5330836655072,240,27,1.3548582268967053,1,3],
  [649.132824918851,85.37407396273281,27,1.2098537780924994,1,4],
  [68.6030698662778,294.12435269131555,10,0.68,-1,10]
 ].map(x=>P.body(...x));
 const before=structuredClone(board),launch=P.launch,variants=[];
 P.launch=(copy,a,speed)=>{
  assert.notEqual(copy,board);
  assert.ok(a.power>=.035&&a.power<=1);
  variants.push([a.angle,a.power]);
  return launch(copy,a,speed);
 };
 let estimate;
 try{estimate=C.estimate10(board,0,shot,player)}finally{P.launch=launch}
 assert.deepEqual(board,before);
 assert.equal(variants.length,16);
 assert.equal(new Set(variants.map(String)).size,16);
 const angle=U.releaseAngle(player,shot.angle);
 assert.ok(variants.every(([theta,power])=>theta!==angle||power!==shot.power));
 assert.deepEqual(estimate.test23.slice(13),[2,0]);
 assert.ok(estimate.xg>0&&estimate.xg<500);
 // Compare the historical method above with the actual distribution of
 // legal releases at the upper limit. Outward variations clip to full power.
 const forecast=C.estimateChance(board,0,shot,player);
 let goals=0;
 for(let seed=24801001;seed<24801001+1024;seed++){
  const copy=P.cloneBoard(board);
  launch(copy,E.release({seed,half:1,count:7},shot,player),U.powerLimit(player));
  goals+=+(P.settle(copy).goal===0);
 }
 assert.deepEqual(board,before);
 assert.ok(forecast.xg>50&&forecast.xg<950);
 assert.ok(Math.abs(forecast.xg/1000-goals/1024)<.08);
 console.log({volleKracht:forecast.xg/1000,goals,draws:1024});
 // Only measure the real action separately, after computing its estimate.
 const trial=P.cloneBoard(board);
 launch(trial,{...shot,angle},U.powerLimit(player));
 assert.notEqual(P.settle(trial).goal,0);
});
