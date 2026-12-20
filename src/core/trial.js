// core/trial.js
const modCoreTrial=(()=>{
const {createMatch,shoot}=modCoreMatch;
const {preset}=modCorePractice;
const {bodyMass}=modCorePlayers;
const {HZ,step}=modCorePhysics;

// Use identical geometry and the same raw drag. Each player gets their own
// release grid and speed via shoot(). Only the isolated match copies change.
function trialMatch(club,opponent,player,scene='direct'){
 const pos=preset(scene);
 if(!pos)throw Error('Onbekende proefopstelling');
 const m=createMatch(club,opponent,{seed:67,first:0});
 const roster=m.teams[0].roster,i=roster.findIndex(p=>p.id===player.id);
 if(i>=0)roster[i]=roster[4];
 roster[4]=structuredClone(player);
 m.board.forEach((b,j)=>{
  [b.x,b.y]=pos.positions[j];
  if(j<5)b.m=bodyMass(roster[j]);
 });
 m.kick=false;m.practice=true;
 return m;
}
function trialShot(initial,drag){
 const m=structuredClone(initial),action={...drag,slot:4};
 if(!shoot(m,action))return null;
 const frames=[structuredClone(m.board)];
 let travel=0,goal=-2,ticks=0;
 const ball=m.board[10];
 while(goal===-2&&ticks<10*HZ){
  const {x,y}=ball;goal=step(m.board);ticks++;
  travel+=Math.hypot(ball.x-x,ball.y-y);
  if(ticks%2===0||goal!==-2)frames.push(structuredClone(m.board));
 }
 return {frames,travel,goal,ticks};
}

return {trialMatch,trialShot};
})();
