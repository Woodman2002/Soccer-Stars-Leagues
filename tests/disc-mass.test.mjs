import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {core_physics:P,core_players:U,core_match:M,core_replay:R,world_career:C}=await engine();
const {core_players:round}=await engine('world/game-round.js');
const {core_players:ui}=await engine('ui/game.js','world/finance.js');
const oldMass=mass=>.79+1.24*(mass/78)**1.65;

test('iedere schijf krijgt in alle drie de bundels precies vijf procent meer massa',()=>{
  for(let mass=1;mass<=100;mass++){
    const m=U.bodyMass({mass});
    assert.ok(m>U.bodyMass({mass:mass-1}));
    assert.equal(ui.bodyMass({mass}),m);
    assert.equal(round.bodyMass({mass}),m);
    assert.equal(m,1.05*oldMass(mass));
  }
});

test('bij schijf tegen schijf blijven de snelheden na contact gelijk op rekenafronding na',()=>{
  function collide(a,b,offset){
    const disc=P.body(100,140,P.R,a,0,0);
    const target=P.body(101+Math.sqrt((2*P.R)**2-offset**2),140+offset,P.R,b,1,0);
    disc.vx=350;
    P.step([disc,target]);
    assert.ok(target.vx>0);
    return [disc.vx,disc.vy,target.vx,target.vy];
  }
  for(const offset of [0,30])for(let a=1;a<=100;a++)for(let b=1;b<=100;b++){
    const old=collide(oldMass(a),oldMass(b),offset);
    const now=collide(U.bodyMass({mass:a}),U.bodyMass({mass:b}),offset);
    for(let i=0;i<4;i++)assert.ok(Math.abs(old[i]-now[i])<1e-10);
  }
});

function impact(mass,offset){
  const disc=P.body(200,140,P.R,mass,1,0),ball=P.body(110,140+offset,P.BALL,.68,-1,10);
  ball.vx=500;
  const board=[disc,ball],preview=P.cloneBoard(board),approach=[];
  let contacts=0,outgoing;
  for(let i=0;i<1200;i++){
    if(!contacts)approach.push([ball.x,ball.y,ball.vx,ball.vy]);
    if(P.step(board,kind=>{if(kind==='disc')contacts++})!==-2)break;
    if(contacts&&!outgoing)outgoing={vx:ball.vx,vy:ball.vy};
  }
  assert.equal(contacts,1);
  P.settle(preview);
  assert.deepEqual(board,preview);
  return {approach,outgoing,distance:Math.hypot(disc.x-200,disc.y-140)};
}

test('de bal volgt dezelfde aanloop en duwt schijven frontaal en schampend minder ver weg',()=>{
  for(const offset of [0,35]){
    let previous=Infinity;
    for(const mass of [20,35,60,78,95]){
      const old=impact(oldMass(mass),offset),now=impact(U.bodyMass({mass}),offset);
      assert.deepEqual(now.approach,old.approach);
      assert.ok(now.distance<previous&&now.distance<old.distance);
      previous=now.distance;
      const {vx,vy}=now.outgoing;
      assert.ok(offset ? vx>0&&vy>0 : vx<old.outgoing.vx&&vy===0);
    }
  }
});

test('een geladen schot houdt zijn massa en een volgende wissel herweegt beide ploegen tegelijk',()=>{
  const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
  const m=M.createMatch(teams.c0,teams.c1,{seed:123,first:0});
  m.recordReplays=true;m.kick=false;
  m.board.forEach((b,i)=>{
    if(i<10){
      const p=M.active(m,i);
      p.mass=i===0?78:35;
      b.m=oldMass(p.mass);
    }
    Object.assign(b,{x:65+72*i,y:60});
  });
  Object.assign(M.active(m,0),{fit:100,power:60,aim:60});
  Object.assign(m.board[0],{x:120,y:240});
  Object.assign(m.board[10],{x:176,y:240});
  Object.assign(m.board[5],{x:342,y:240});
  assert.ok(M.shoot(m,{slot:0,angle:0,power:.54}));
  for(let i=0;i<20;i++)M.tick(m);
  const saved=structuredClone(m);
  while(saved.phase==='rolling')M.tick(saved);
  // Recorded on 2.33.4, with the save taken between the two contacts.
  assert.equal(saved.lastShot.digest23,2951001196);
  const end=P.cloneBoard(saved.board);
  assert.ok(M.substitute(saved,1,2,5));
  for(let i=0;i<10;i++)assert.equal(saved.board[i].m,U.bodyMass(M.active(saved,i)));
  const film=R.load21({film21:R.pack21(saved)}).shots20[0];
  assert.equal(film.board[5].m,oldMass(35));
  assert.deepEqual(R.replayFrames(film).frames.at(-1).board,end);
});
