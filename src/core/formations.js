// core/formations.js
const modCoreFormations=(()=>{
const {random,clamp}=modCoreRandom;
const forms={
 'Ruit':[[.12,.5],[.29,.21],[.29,.79],[.36,.5],[.465,.40]],
 'Breed':[[.14,.47],[.27,.14],[.25,.84],[.45,.29],[.43,.68]],
 'Dubbel anker':[[.12,.32],[.12,.68],[.31,.45],[.42,.19],[.465,.72]],
 'Pressie':[[.18,.52],[.32,.32],[.42,.14],[.46,.52],[.42,.84]],
 'Schuine as':[[.12,.49],[.23,.72],[.34,.40],[.43,.20],[.46,.63]]
};
// Formation coordinates describe the physical 420 × 480 half-pitch. Leave
// room for the posts and the ball during mirrored starts and rail drills.
function clampPoint(x,y){
 x=clamp(x,32/840,.465);
 const minY=Math.max(32,480*.023+Math.sqrt(Math.max(0,38**2-((.5-x)*840)**2)))/480;
 return [x,clamp(y,minY,1-minY)];
}
function legal(points){
 if(!Array.isArray(points)||points.length!==5)return false;
 for(let i=0;i<5;i++){
  const p=points[i];
  if(!Array.isArray(p)||p.length!==2||!Number.isFinite(p[0])||!Number.isFinite(p[1]))return false;
  const [x,y]=clampPoint(...p);
  if(p[0]!==x||p[1]!==y)return false;
  for(let j=0;j<i;j++)if(Math.hypot((x-points[j][0])*840,(y-points[j][1])*480)<55)return false;
 }
 return true;
}
function teamForm(team){
 if(legal(team.formation))return team.formation;
 const r=random(team.formSeed),base=Object.values(forms)[Math.floor(r()*5)];
 for(let t=0;t<10;t++){const points=base.map(([x,y])=>[clamp(x+(r()-.5)*.084,.08,.465),clamp(y+(r()-.5)*.14,.09,.91)]);if(legal(points))return points}
 return base;
}

Object.assign(forms,{
 'Laag blok':[[.085,.50],[.125,.34],[.125,.66],[.22,.47],[.37,.64]],
 'Verdedigend':[[.09,.49],[.18,.25],[.18,.74],[.26,.50],[.41,.57]],
 'Licht verdedigend':[[.105,.48],[.205,.32],[.225,.70],[.34,.40],[.43,.68]],
 'Balans':[[.12,.5],[.245,.24],[.245,.76],[.41,.38],[.41,.62]],
 'Licht aanvallend':[[.14,.47],[.27,.68],[.34,.29],[.455,.46],[.43,.78]],
 'Aanvallend':[[.15,.45],[.33,.58],[.45,.19],[.45,.48],[.45,.8]],
 'Alles vooruit':[[.22,.54],[.43,.19],[.46,.40],[.46,.61],[.43,.82]],
 'Compact':[[.14,.5],[.245,.37],[.245,.63],[.34,.5],[.436,.47]],
 'Counter':[[.095,.56],[.18,.32],[.20,.69],[.41,.17],[.46,.60]]
});
function label21(p){
 return Object.keys(forms).find(k=>forms[k].every(([x,y],i)=>p[i][0]===x&&p[i][1]===y))||'Eigen vorm';
}
function mirror17(points){
 // Reflect across the attack axis. Keep the same five slot identities.
 const flipped=points.map(([x,y])=>clampPoint(x,1-y));
 return legal(flipped)?flipped:null;
}
function plan21(m,s,points,name,automatic=false){
 if(![0,1].includes(s)||m.series||m.decider||!['aim','rolling','break'].includes(m.phase))return false;
 if(points!==null&&!legal(points))return false;
 m.pending21??=[null,null];
 m.pending21[s]=points===null?null:{points:structuredClone(points),name:String(name||label21(points)).slice(0,36),turn:m.count,automatic};
 return true;
}
function restart21(m){
 m.active21??=[null,null];
 for(let s=0;s<2;s++){
  const t=m.teams[s],plan=m.pending21?.[s];
  if(plan&&legal(plan.points)){
   t.formation=structuredClone(plan.points);
   (m.shapeEvents21??=[]).push({s,turn:m.count,half:m.half,score:m.score.slice(),on:m.stats?.map(row=>row[3]),name:plan.name,points:plan.points});
   m.pending21[s]=null;
  }
  const points=teamForm(t);
  const old=m.active21[s];
  m.active21[s]={name:plan?.name||(!old&&t.shapeName22)||(old&&JSON.stringify(old.points)===JSON.stringify(points)?old.name:label21(points)),points:structuredClone(points)};
 }
}
// A coach remembers spaces, never roster indices. Two permutations of the
// same geometry refer to the same entry, even after a transfer.
const maxBook18=12;
function same18(a,b){
 return a.every(([x,y])=>b.some(p=>p[0]===x&&p[1]===y));
}
function validBook18(b){
 const book=b?.book18;
 if(book==null)return true;
 return !!b.id&&b.id!=='me'&&book.coach===b.id&&Array.isArray(book.items)&&book.items.length<=maxBook18&&
  book.items.every((v,i)=>v&&legal(v.points)&&typeof v.name==='string'&&v.name.length>0&&v.name.length<=36&&
   ['uses','turns','gf','ga','on','against'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)&&
   v.turns>=v.uses&&typeof v.trained==='boolean'&&
   !book.items.slice(0,i).some(other=>other.name===v.name||same18(other.points,v.points)));
}
function layouts18(b){
 return b?.book18&&validBook18(b)?b.book18.items:[];
}
// A small, sample-dependent preference in the coach's decision only.
// Sparse or untested plans cannot acquire a large reputation from one goal.
function evidence18(v){
 return clamp(((v.gf-v.ga)*4+v.on-v.against)/(36+v.turns),-.32,.32);
}
function name18(points,items){
 const preset=Object.keys(forms).find(k=>same18(points,forms[k]));
 const depth=points.reduce((a,p)=>a+p[0],0)/5;
 const left=Math.min(...points.map(p=>p[1])),right=Math.max(...points.map(p=>p[1]));
 const title=preset||((depth<.245?'Laag blok':depth>.33?'Hoge druk':'Middenblok')+' · '+
  (right-left<.47?'compact':right-left>.7?'breed':left+right<.9?'links':left+right>1.1?'rechts':'centraal'));
 let name=title,n=2;
 while(items.some(v=>v.name===name))name=title+' '+n++;
 return name;
}
function adapt21(m,s,opening=false){
 if(m.decider||m.series||(!opening&&!m.count&&m.phase!=='break'))return;
 // A manual order survives resuming a game in simulation mode.
 if(m.pending21?.[s]&&!m.pending21[s].automatic)return;
 const t=m.teams[s],plan=modCoreStrategy.gamePlan(m,s,opening);
 const coach=t.boss20,personal=coach?.id&&coach.id!=='me',book=layouts18(coach);
 const q=clamp(plan.skills.adapt/100,.18,.99)*(.7+.3*plan.flex);
 // Use only the opponent's last visible restart, never a pending change.
 const current=teamForm(t),observed=opening?[]:m.active21?.[1-s]?.points||teamForm(m.teams[1-s]);
 const rival=observed.filter((_,k)=>!m.teams[1-s].roster[m.on[1-s][k]].out21);
 const players=m.on[s].map(i=>t.roster[i]);
 const playing=players.filter(p=>!p.out21).length;if(!playing)return;
 const forward=players.map(p=>{
  if(p.out21)return 0;
  const v=modCorePlayers.effective12(p);
  return (v.aim+v.power)*.5-v.mass;
 });
 const theirWidth=!rival.length ? .18 : rival.reduce((sum,p)=>sum+Math.abs(.5-p[1]),0)/Math.max(1,rival.length);
 // Value an outlet on the open side, but cover the opponent's high
 // players when defending. Use the last restart, never the queued shape.
 const threat=rival.reduce((n,[x])=>n+x*x,0)||1;
 const lean=rival.reduce((n,[x,y])=>n+x*x*(.5-y),0)/threat;
 const shift=q*lean*(plan.protect*.4-plan.chase*.28);
 // Risk-tolerant managers leave outlets while protecting a lead.
 const desired=.29+.089*plan.pressure+.018*plan.stalled-.025*plan.stress+.02*plan.buildup
  +.044*(plan.riskAppetite-.5)+.018*(plan.direct-.5)*plan.protect;
 const width=.19+.07*plan.banks+.035*plan.chase-.035*plan.protect+(.18-theirWidth)*q*.4
  +.074*(plan.direct-.5)+.03*(plan.riskAppetite-.5);
 // A manager's characteristic risk and directness affect spacing. Keep
 // an outlet for a counter and a route back to goal when attacking.
 const span=.20+.105*plan.direct+.035*plan.protect;
 const cost=points=>{
  let d=0,w=0,align=0,lanes=0,keeper=Infinity,cover=0,high=0,low=1;
  for(let k=0;k<5;k++){
   if(players[k].out21)continue;
   const [x,y]=points[k];
   high=Math.max(high,x);low=Math.min(low,x);
   d+=x/playing;w+=Math.abs(y-.5)/playing;
   align+=forward[k]*(x-.265)/360;
   let free=1;
   for(const p of rival)free=Math.min(free,Math.abs(1-p[1]-y));
   lanes+=free*x/playing;
   keeper=Math.min(keeper,Math.hypot(x,.5-y));
  }
  for(const [rx,ry] of rival){
   let gap=1;
   for(let k=0;k<5;k++)if(!players[k].out21){
    const [x,y]=points[k];
    // Distance from the line joining this attacker to the goal centre.
    const lane=.5+(.5-ry)*x/(1-rx);
    gap=Math.min(gap,Math.abs(y-lane));
   }
   cover+=rx*rx*gap/threat;
  }
  return Math.abs(d-desired)*2+Math.abs(w-width)+q*((.12+.05*plan.protect)*keeper-align-lanes*.7+cover*plan.protect+(playing>=4?.25*Math.abs(high-low-span):0));
 };
 // Compare remembered shapes, stock options and new designs under the
 // same spatial criteria. Slot assignment is recalculated from today's five.
 const prior=v=>{
  if(!v)return 0;
  const style=!rival.length?null:theirWidth<.16?'tight':'spread';
  const against=style&&v.split23?.[style];
  const specific=against?evidence18(against)*q:0;
  return q*(.16*evidence18(v)+.08*specific);
 };
 const known=book.find(v=>same18(v.points,current));
 const base=cost(current)-prior(known);
 let best=base,other=current,source=known;
 function consider(points,entry=null){
  if(!legal(points))return;
  const score=cost(points)-prior(entry);
  if(score<best-1e-10){best=score;other=points;source=entry}
 }
 const order=forward.map((_,i)=>i).filter(i=>!players[i].out21).sort((a,b)=>forward[a]-forward[b]);
 function assign(points){
  const sorted=order.map(i=>points[i]).sort((a,b)=>a[0]-b[0]);
  const assigned=points.slice();order.forEach((slot,i)=>assigned[slot]=sorted[i]);
  return assigned;
 }
 for(const v of book){
  consider(v.points,v);consider(assign(v.points),v);
 }
 // Developing a new variant needs a meaningful tactical reason. A coach
 // who already knows a similar setup can simply reuse it with today's five.
 const familiar={points:other,entry:source,value:best};
 for(const preset of Object.values(forms)){
  const entry=book.find(v=>same18(v.points,preset));
  consider(preset,entry);
 }
 const seed=other;
 for(const points of [current,seed]){
  const depth=points.reduce((sum,p)=>sum+p[0]/5,0);
  const spread=points.reduce((sum,p)=>sum+Math.abs(p[1]-.5)/5,0);
  const factor=clamp(width/Math.max(.05,spread),.70,1.35);
  const developed=points.map(([x,y],k)=>clampPoint(x+(desired-depth)*(.5+.5*q)+q*forward[k]*.0015,.5+(y-.5)*factor));
  consider(developed);
  if(Math.abs(shift)>.004)consider(developed.map(([x,y])=>clampPoint(x,y+shift)));
  if(q>.35){
   consider(points.map(([x,y])=>clampPoint(x,1-y)));
   consider(assign(legal(developed)?developed:points));
  }
 }
 if(personal&&playing>=4){
  // Free coordinate search, independent of formation names and match RNG.
  // Different coaches explore different lanes. Never displace live pieces.
  const rng=random(modCoreRandom.hash(coach.id+'/ruimte/'+plan.mode));
  const lane=rng()<.5?1:-1;
  for(let n=0;n<3+Math.floor(q*5);n++){
   const space=clamp(width*(1.15+.55*rng()),.16,.41),tilt=(rng()-.5)*.11+shift;
   const candidate=order.map((_,i)=>{
    const u=i/(playing-1)-.5;
    const flank=i===0?0:(i%2?lane:-lane);
    return clampPoint(desired+u*span+(rng()-.5)*.105,
     .5+tilt+flank*space*(.4+.62*rng())+(rng()-.5)*.12);
   });
   const layout=current.slice();
   order.forEach((slot,i)=>layout[slot]=candidate[i]);consider(layout);
  }
  // Improve a promising layout one disc at a time. The original remains in
  // the book until the derivative is actually used or wins a training trial.
  for(let n=0;n<1+Math.floor(3*q);n++){
   const k=order[Math.floor(rng()*order.length)],[x,y]=other[k];
   for(const [dx,dy] of [[-.047,0],[.047,0],[0,-.085],[0,.085]]){
    const trial=other.slice();trial[k]=clampPoint(x+dx,y+dy);consider(trial);
   }
  }
 }
 if(familiar.entry&&familiar.value-best<.006+.026*(1-plan.flex)+.014*(1-q)){
  best=familiar.value;other=familiar.points;source=familiar.entry;
 }
 const threshold=opening ? .008+.028*(1-q) : .024+.064*(1-q);
 // Even an unchanged geometry can suit a different assignment after a
 // transfer. Retaining the layout must not also lock in the old slot order.
 if(opening){
  const choice=base-best>threshold?other:current;
  const entry=book.find(v=>same18(v.points,choice));
  const sorted=assign(choice);
  const placed=cost(sorted)<cost(choice)-1e-8?sorted:choice;
  return {name:entry?.name||name18(placed,book),points:placed};
 }
 if(base-best>threshold){
  const entry=source||book.find(v=>same18(v.points,other));
  const title=entry?.name||name18(other,book);
  if(!m.pending21?.[s]||cost(m.pending21[s].points)-best>.008)plan21(m,s,other,title,true);
 }else if(m.pending21?.[s]&&cost(m.pending21[s].points)>base)plan21(m,s,null);
}

return {validBook18,layouts18,maxBook18,same18,name18,evidence18,mirror17,clampPoint,forms,legal,teamForm,label21,plan21,restart21,adapt21};
})();
