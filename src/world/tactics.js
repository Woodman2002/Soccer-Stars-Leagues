// world/tactics.js
const modWorldTactics=(()=>{
const {teamForm,legal}=modCoreFormations;
const {random,hash,clamp}=modCoreRandom;
const {createMatch,shoot,tick,advanceAim}=modCoreMatch;
const {computerShot}=modCoreAi;
const {preparation}=modCoreClock;
const {W,H}=modCorePhysics;

const {layouts18,same18,name18,evidence18,maxBook18}=modCoreFormations;
// Snapshots are attached to a match copy. Looking at a fixture or cancelling
// a preview cannot give a manager experience or change a club's default.
function opening18(w,f,m){
 if(m.count||m.phase!=='aim'||!m.kick||m.open18)return m;
 const plans=m.teams.map((team,s)=>{
  const coach=team.boss20;
  if(!coach?.id||coach.id==='me'||team.id===w.club&&!w.unemployed20||team.id===w.coach)return null;
  // Respect an explicitly agreed owner instruction for the opening.
  const agreement=team.policy21?.start18;
  const fixed=agreement?.coach===coach.id&&legal(agreement.points);
  const choice=fixed?{points:agreement.points,name:modCoreFormations.label21(agreement.points)}:modCoreFormations.adapt21(m,s,true);
  return choice?{coach:coach.id,points:structuredClone(choice.points),name:choice.name}:null;
 });
 if(!plans.some(Boolean))return m;
 m.open18=plans;
 return modCoreMatch.applyOpening(m,plans);
}
function save18(b,points,span=null){
 if(!b?.id||b.id==='me'||!legal(points))return;
 let list=layouts18(b).slice();
 let item=list.find(v=>same18(v.points,points));
 if(item){list.splice(list.indexOf(item),1);item={...item}}
 else item={points:structuredClone(points),name:name18(points,list),trained:false,uses:0,turns:0,gf:0,ga:0,on:0,against:0};
 if(span?.split23){
  item.split23??={};
  for(const [style,run] of Object.entries(span.split23)){
   const v=item.split23[style]??={turns:0,gf:0,ga:0,on:0,against:0};
   for(const k of Object.keys(v))v[k]+=run[k];
  }
 }
 if(!span)item.trained=true;
 else{
  item.uses++;
  for(const key of ['turns','gf','ga','on','against'])item[key]+=span[key];
 }
 list.unshift(item);
 // Keep a finite and varied repertoire. Phase out redundant, little-used
 // or unsuccessful designs first. A distinct specialist option can survive.
 if(list.length>maxBook18){
  const value=(entry,i)=>{
   const similar=list.some((v,j)=>j!==i&&entry.points.every(([x,y])=>
    v.points.some(([a,b])=>Math.hypot((a-x)*840,(b-y)*480)<30)));
   return evidence18(entry)+(entry.trained?.07:0)+.03*Math.log1p(entry.uses)-.012*i-(similar?.16:0);
  };
  let discard=1,worst=value(list[1],1);
  for(let i=2;i<list.length;i++){
   const v=value(list[i],i);
   if(v<worst){worst=v;discard=i}
  }
  list.splice(discard,1);
 }
 b.book18={coach:b.id,items:list};
}
function learn18(w,f,m){
 // Only the canonical result path calls this. No lessons from forfeits,
 // historical projections, an owner's hands-on match or a human's plans.
 if(!m?.open18||m.phase!=='done'||m.forfeit14||!m.stats)return;
 for(let s=0;s<2;s++){
  const id=s?f.a:f.h,first=m.open18[s];
  if(!first||!m.coaches17?.[s]||f.human22===id||m.teams[s].id!==id)continue;
  const club=w.teams[id];
  const local=w.custom&&club&&id!==w.club&&!club.boss20;
  const b=local?{id:String(club.formSeed),book18:club.customBook18}:
   f.type==='intl'?w.globe20?.nations?.[id]?.coach:club?.boss20;
  if(!b?.id||b.id==='me'||b.id!==first.coach||b.id!==m.teams[s].boss20?.id)continue;
  if(club?.policy21?.start18?.coach===b.id)delete club.policy21.start18;
  if(!legal(first.points))continue;
  const spans=[{points:first.points,turn:0,score:[0,0],on:[0,0]}];
  for(const change of m.shapeEvents21||[]){
   if(change.s!==s||!legal(change.points)||!change.on||!change.score)continue;
   if(!same18(spans.at(-1).points,change.points))spans.push(change);
  }
  spans.push({turn:m.count,score:m.score,on:m.stats.map(row=>row[3])});
  for(let i=1;i<spans.length;i++){
   const prev=spans[i-1],next=spans[i];
   // The goal prompting a new shape belongs to the preceding period.
   const run={turns:next.turn-prev.turn,gf:next.score[s]-prev.score[s],ga:next.score[1-s]-prev.score[1-s],
    on:next.on[s]-prev.on[s],against:next.on[1-s]-prev.on[1-s]};
   if(run.turns>0&&Object.values(run).every(x=>Number.isSafeInteger(x)&&x>=0)){
    const split23={};
    for(const a of m.actions20||[]){
     if(a.n<=prev.turn||a.n>next.turn||!a.detail23)continue;
     const rival=a.detail23[7].filter(v=>Math.floor(v/1e11)!==s);
     if(!rival.length)continue;
     const width=rival.reduce((n,v)=>n+Math.abs(Math.floor(v/1000)%1000-240),0)/480/rival.length;
     const line=split23[width<.16?'tight':'spread']??={turns:0,gf:0,ga:0,on:0,against:0};
     line.turns++;if(a.goal>=0)line[a.goal===s?'gf':'ga']++;if(a.on)line[a.s===s?'on':'against']++;
    }
    save18(b,prev.points,{...run,split23});
   }
  }
  if(local&&b.book18)club.customBook18=b.book18;
 }
}
function variant(team,r,items=layouts18(team.boss20)){
 const base=items.length&&r()<.55?items[Math.floor(r()*items.length)].points:teamForm(team);
 const points=base.map(p=>p.slice()),i=Math.floor(r()*5);
 if(r()<.32){
  // Compare a role swap before committing to a full trial.
  const forward=k=>{
   const p=team.roster[k];
   const a=modCorePlayers.effective12(p);return (a.aim+a.power)*.5-p.mass;
  };
  const gain=j=>(forward(i)-forward(j))*(points[j][0]-points[i][0]);
  const options=points.map((_,j)=>j).filter(j=>j!==i).sort((a,b)=>gain(b)-gain(a));
  const j=r()<(team.staff20||modCoreStrategy.staff20(team)).adapt/100?options[0]:options[Math.floor(r()*options.length)];
  [points[i],points[j]]=[points[j],points[i]];
 }else{
  points[i][0]=clamp(points[i][0]+(r()-.5)*.11,.08,.465);
  points[i][1]=clamp(points[i][1]+(r()-.5)*.25,.09,.91);
 }
 return legal(points)?points:null;
}
// Opening shape and two restarts in open play. Both shapes face the same
// opponents, score, first mover and flank. Score only the change in margin.
function trial(team,form,{rival,seed,side,margin}){
 const ours={...team,formation:form};
 const m=createMatch(...(side?[rival,ours]:[ours,rival]),{seed,first:seed%2});
 // The four-shot drill returns only score and spatial position. No action
 // can see four previous possessions (the threshold for using xG in a
 // decision). Do not compute a twelve-shot xG sample for a discarded report.
 m.expected=null;
 if(margin){
  m.score[margin>0?side:1-side]=1;
  m.half=2;m.clock.elapsed=Math.round(m.clock.regular*.75);
  const ball=m.board[10];
  // At midfield, just inside the long rail, this spot clears every legal
  // starting formation, even after a candidate moves its outermost player.
  const top=(seed%3===0)!==Boolean(side);
  ball.y=H*(top?.023:.977);
  m.kick=false;
 }
 for(let i=0;i<4&&m.phase==='aim';i++){
  advanceAim(m,preparation(m));
  if(m.phase!=='aim')break;
  if(!shoot(m,computerShot(m)))break;
  while(m.phase==='rolling')tick(m);
 }
 const b=m.board[10],progress=(side?W-b.x:b.x)/W;
 const own=m.board.slice(side*5,side*5+5),other=m.board.slice((1-side)*5,(1-side)*5+5);
 const nearest=pieces=>Math.min(...pieces.map(p=>Math.hypot(p.x-b.x,p.y-b.y)));
 return (m.score[side]-m.score[1-side]-margin)*3+progress+(nearest(other)-nearest(own))/(2*W)
  +.04*(1-Math.abs(b.y-H/2)/(H/2))*progress;
}
function reviewFormation(team,rivals,seed,designs){
 rivals=rivals.filter(t=>!t.pending22&&t.roster.length>=5);
 if(team.pending22||team.roster.length<5||rivals.length<2)return null;
 const rng=random(seed),original=teamForm(team);
 function cases(offset){
  return [0,1,-1].map((margin,i)=>({rival:rivals[(offset+i%2)%rivals.length],seed:Math.floor(rng()*1e8),side:(i+offset/2)%2,margin}));
 }
 // With only two rivals in a waiting league, validation uses the
 // reverse fixture and new seeds. Larger leagues use unseen rivals too.
 const train=cases(0),holdout=cases(2);
 // A variant can fail the spacing test or repeat a role swap. It cannot
 // improve on an identical earlier layout. Keep the RNG sequence and
 // order of candidates, and run the reference only when needed.
 const seen=new Set([JSON.stringify(original)]);
 let baseline;
 const mean=xs=>xs.reduce((sum,x)=>sum+x,0)/xs.length;
 let best=null,training=.03;
 for(let n=0;n<(team.manager>=82?4:team.manager>=60?3:2);n++){
  const form=variant(team,rng,designs);if(!form)continue;
  const key=JSON.stringify(form);
  if(seen.has(key))continue;
  seen.add(key);
  baseline??=train.map(c=>trial(team,original,c));
  const gain=mean(train.map((c,i)=>trial(team,form,c)-baseline[i]));
  if(gain>training){best=form;training=gain}
 }
 if(!best)return null;
 // A single excessive loss disqualifies this variant regardless of later
 // results. Trial matches have private state, so no outcomes or RNG draws
 // outside this review depend on running the remaining holdout cases.
 const gains=[];
 for(const c of holdout){
  const gain=trial(team,best,c)-trial(team,original,c);
  if(gain<-.10)return null;
  gains.push(gain);
 }
 const validation=mean(gains);
 if(validation<=.025)return null;
 return {form:best,training,validation};
}
function trainingDay(w){
 if(w.custom||w.day<8||w.day>151||w.day%4!==0)return;
 const teams=Object.values(w.teams),index=(hash(w.year+'/'+w.seed)+Math.trunc(w.day/4)*79)%teams.length;
 const team=teams[index];if(team.pending22||team.roster.length<5||team.id===w.club&&!w.unemployed20)return;
 const {rivals,seed}=exercise44(w,team);
 const result=reviewFormation(team,rivals,seed);
 if(result){save18(team.boss20,result.form);team.formation=result.form;delete team.shapeName22;team.lastFormationReview={year:w.year,day:w.day,gain:result.validation}}
}
function exercise44(w,team){
 // Rehearse with the trainer's own players acting out a public formation.
 // The other club's current team sheet and stored designs are private.
 const rivals=Object.values(w.teams).filter(t=>t.id!==team.id&&!t.pending22&&t.country===team.country&&t.division===team.division)
  .sort((a,b)=>hash(w.seed+'/'+w.year+'/'+team.id+'/'+a.id)-hash(w.seed+'/'+w.year+'/'+team.id+'/'+b.id))
  .slice(0,4).map((t,i)=>{
   const seen=modWorldOpposition.report(w,t.id).summary?.starts.find(legal);
   const {Balans,Breed,Compact,Pressie}=modCoreFormations.forms;
   return {...team,formation:seen||[Balans,Breed,Compact,Pressie][i]};
  });
 return {team,rivals,seed:hash(w.seed+'/'+w.year+'/'+team.id+'/vorm')};
}
// Preview only. Running the same drill on edited positions must not
// train the players, commit an opening or reveal other clubs' lineups.
function preview44(w,t,five,points,designs){
 if(w.custom||w.unemployed20||t?.id!==w.club||t!==w.teams[w.club]||t.pending22||
    !legal(points)||!Array.isArray(five)||five.length!==5||new Set(five).size!==5||
    five.some(p=>!t.roster.includes(p)||!modWorldEmergency.playable(w,t,p)))return null;
 const roster=five.concat(t.roster.filter(p=>!five.includes(p)));
 const task=exercise44(w,{...t,roster,formation:points});
 if(task.rivals.length<2)return null;
 if(designs?.length)task.designs=designs.filter(legal).map(points=>({points}));
 return task;
}

return {preview44,reviewFormation,trainingDay,opening18,learn18,save18};
})();
