// world/stakes.js
const modWorldStakes=(()=>{
const {table,slots,ranking}=modWorldCompetitions;

// Only earlier matchdays are public. In particular, a game already simulated
// today must not give the second coach in a batch an information advantage.
const played=(x,f)=>x.day<f.day&&x.sc;
const groupGame=f=>!f.ko&&!f.leg&&!f.tie21&&(
 ['league','custom','intl'].includes(f.type)||f.type==='wait'&&f.pool21||
 f.type==='euro'&&f.group!=null&&!(f.stage>=3));
function remaining(ids,games){
 const left=Object.fromEntries(ids.map(id=>[id,0]));
 for(const x of games){left[x.h]++;left[x.a]++}
 return left;
}
// Rivals who finish against one another cannot both win or both lose.
// Only use the published pairing, even when today's score is in memory.
function finalPairs(rows,games,left){
 const pairs=new Map();
 for(const {h,a} of games)if(left[h]===1&&left[a]===1){
  pairs.set(h,rows.find(r=>r.id===a));pairs.set(a,null);
 }
 return pairs;
}
function pairAhead(a,b,c,best,across=false){
 const u=across?a.gp:1,games=team=>across?team.gp+1:1,limit=best?Math.min:Math.max;
 function ahead(team,points,margin){
  const v=games(team);
  const diff=(team.pts+points)*u-a.pts*v;
  if(diff)return +(diff>0);
  const gd=(team.gf-team.ga+margin)*u-(a.gf-a.ga)*v;
  if(gd)return +(gd>0);
  return +(!best||(team.gf+Math.max(0,margin))*u>a.gf*v);
 }
 function victory(winner,loser){
  const count=margin=>ahead(winner,3,margin)+ahead(loser,0,-margin);
  let bound=limit(count(1),count(Infinity));
  // When both rivals tie us on points the same margin must apply
  // to both. Check either side of the winner's goal-difference tie.
  if((winner.pts+3)*u===a.pts*games(winner)&&loser.pts*u===a.pts*games(loser)){
   const tie=Math.floor((a.gf-a.ga)*games(winner)/u)-winner.gf+winner.ga;
   for(let d=Math.max(2,tie-1);d<=tie+1;d++)bound=limit(bound,count(d));
  }
  return bound;
 }
 return limit(victory(b,c),ahead(b,1,0)+ahead(c,1,0),victory(c,b));
}

// Lower and upper bounds, not a forecast of the unplayed scores. Count a
// tied team as a possible rival until the actual sporting tiebreakers decide.
// table() includes point deductions, double forfeits and the head-to-head
// mini-table. Never break a shared rank by the order of the team ids.
function band(rows,left,id,pairs){
 const i=rows.findIndex(x=>x.id===id),a=rows[i];
 let best=1,worst=1;
 for(let j=0;j<rows.length;j++){
  const b=rows[j];if(j===i)continue;
  if(!left[id]&&left[b.id]&&pairs?.has(b.id)){
   const other=pairs.get(b.id);
   if(other){best+=pairAhead(a,b,other,true);worst+=pairAhead(a,b,other,false)}
   continue;
  }
  const fixed=!left[id]&&!left[b.id];
  // A third club could still join an exact tie and change its mini-table.
  const shared=a.shared21!=null&&a.shared21===b.shared21||fixed&&a.pts===b.pts&&a.gf===b.gf&&a.ga===b.ga&&
   rows.some(r=>left[r.id]&&r.pts<=a.pts&&r.pts+3*left[r.id]>=a.pts);
  const ahead=fixed&&!shared&&j<i;
  if(ahead||b.pts>a.pts+3*left[id])best++;
  if(ahead||b.pts+3*left[b.id]>a.pts||
     b.pts+3*left[b.id]===a.pts&&(!fixed||shared))worst++;
 }
 return {best,worst};
}

// Match international.qualification: first compare the group placing, then
// points, goal difference and goals scored PER GAME between equal placings.
// With games pending, bound each competing group's kth row by the number of
// teams definitely/possibly ahead. No invented scores for the parallel games.
function crossRank(groups,a,left,pos,best){
 const gp=a.gp+left,pts=a.pts+(best?3*left:0);
 let rank=pos;
 for(const g of groups){
  rank+=Math.min(pos-1,g.rows.length);
  if(g.rows.length<pos)continue;
  let ahead=0;
  for(const b of g.rows){
   if(!left&&g.pairs.has(b.id)){
    const other=g.pairs.get(b.id);
    if(other)ahead+=pairAhead(a,b,other,best,true);
    continue;
   }
   const rest=g.left[b.id],games=b.gp+rest;
   let d=(b.pts+(best?0:3*rest))*gp-pts*games;
   if(!d&&!rest&&!left)d=(b.gf-b.ga)*gp-(a.gf-a.ga)*games||b.gf*gp-a.gf*games;
   if(d>0||!d&&!best)ahead++;
  }
  if(ahead>=pos)rank++;
 }
 return rank;
}
// For tactical pressure before the finish, compare the current runner-up
// to the actual runners-up in the other groups, including uneven schedules.
function currentRank(groups,a,pos){
 let rank=pos;
 for(const g of groups||[]){
  rank+=Math.min(pos-1,g.rows.length);
  const b=g.rows[pos-1];
  if(!b?.gp||!a.gp)continue;
  const d=b.pts*a.gp-a.pts*b.gp||(b.gf-b.ga)*a.gp-(a.gf-a.ga)*b.gp||b.gf*a.gp-a.gf*b.gp;
  if(d>=0)rank++;
 }
 return rank;
}
function tournament(w,f,games){
 if(f.type!=='intl')return null;
 const t=w.tournaments?.find(x=>x.title===f.code);
 if(!t||t.count<=1||!w.natGroups?.length)return null;
 const groups=[];
 for(let i=t.start;i<t.start+t.count;i++){
  if(i===f.group)continue;
  const ids=w.natGroups[i],ff=games.filter(x=>x.group===i);
  const rows=table(ids,ff.filter(x=>played(x,f)),{}),pending=ff.filter(x=>!played(x,f)),left=remaining(ids,pending);
  groups.push({rows,left,pairs:finalPairs(rows,pending,left)});
 }
 return groups;
}
function objectives(w,f,n){
 const club=w.teams[f.h],tier=club?.division;
 const zones=[];
 function add(k,name,conditional=false){
  if(k>0&&k<n)zones.push({k,name,conditional});
 }
 if(f.type==='intl'){
  const t=w.tournaments?.find(x=>x.title===f.code);
  if(f.code?.startsWith('Nations League')&&!f.code.endsWith(' A'))add(3,'promotie');
  add(t?.places??2,'plaatsing voor de knock-outfase');
  if(f.code?.startsWith('Nations League')&&!f.code.endsWith(' C'))add(9,'handhaving');
 }else if(f.type==='euro'){
  add(w.euroGroups?.[+f.code]?.length===4?1:2,'plaatsing voor de halve finale');
 }else if(f.type==='wait'||f.type==='league'&&tier>0){
  add(1,'directe promotie');add(2,'de promotieplay-off');
 }else{
  add(1,'de titel');
  if(f.type==='league'&&w.co?.length){
   const ix=ranking(w).findIndex(x=>x.country===club.country),ticket=slots[ix];
   if(ticket){
    const total=ticket.reduce((a,b)=>a+b,0);
    if(ticket[0]>1)add(ticket[0],'de Champions League');
    // The cup final follows the last league day. A cup winner outside
    // the league places can still claim the Europa League berth.
    if(total-1>ticket[0])add(total-1,'een zeker Europees ticket via de ranglijst');
    add(total,'de laatste Europese kans via de ranglijst',true);
   }
  }
 }
 if(f.type==='league'){
  // Places 7 and 8 only come into play if there is a challenger below.
  const wait=tier===3?Object.values(w.teams).filter(t=>t.country===club.country&&t.division===4&&!t.pending22).length:2;
  if(wait>=2){add(6,'rechtstreekse handhaving');add(7,'het ontlopen van rechtstreekse degradatie')}
 }
 return zones;
}
// One public schedule for the coach and the pause menu. Retain the actual
// group fixtures so a tied mini-table can be recomputed after each goal.
function groupData(w,f){
 if(!groupGame(f)||f.withdrawn22)return null;
 const grouped=f.type==='intl'||f.type==='euro';
 const games=w.fixtures.filter(x=>x.type===f.type&&x.code===f.code&&!x.withdrawn22&&groupGame(x));
 const own=grouped?games.filter(x=>x.group===f.group):games;
 const ids=[...new Set(own.flatMap(x=>[x.h,x.a]))];
 if(!ids.includes(f.h)||!ids.includes(f.a))return null;
 const prior=own.filter(x=>played(x,f));
 const standings=ff=>table(ids,ff,w.teams,f.type==='league',w.year);
 return {grouped,games,own,ids,prior,standings};
}
function virtualTable(w,f,score){
 const group=groupData(w,f);
 return group?group.standings([...group.prior,{h:f.h,a:f.a,sc:score}]):null;
}
function programme(w,f){
 const group=groupData(w,f);
 return group?group.own.filter(x=>x.day>=f.day).map(({day,stage,h,a})=>({day,stage,h,a})).sort((a,b)=>a.day-b.day):[];
}
function situation(w,f,onlyStakes){
 const group=groupData(w,f);
 if(!group)return null;
 const {grouped,games,own,ids,prior,standings}=group;
 const pending=own.filter(x=>!played(x,f)),left=remaining(ids,pending);
 const after={...left,[f.h]:left[f.h]-1,[f.a]:left[f.a]-1};
 const cross=tournament(w,f,games);
 const n=ids.length+(cross?.reduce((s,g)=>s+g.rows.length,0)||0);
 const zones=objectives(w,f,n);
 const rows=standings(prior);
 const pairs=finalPairs(rows,pending,left);
 const ticket=zones.find(z=>z.conditional);
 if(ticket){
  // If both finalists have already secured a place via their league
  // finish, the cup cannot take the last ticket away. Conversely, two
  // finalists outside the places mean there is no extra place to chase.
  const finalists=w.fixtures.filter(x=>x.type==='cup'&&x.stage===4&&x.code===w.teams[f.h].country&&
   !x.withdrawn22&&played(x,f)&&x.winner).map(x=>x.winner);
  if(finalists.length===2){
   const limits=finalists.map(id=>ids.includes(id)?band(rows,left,id):{best:n+1,worst:n+1});
   if(limits.every(x=>x.best>ticket.k))zones.splice(zones.indexOf(ticket),1);
   else if(limits.every(x=>x.worst<=ticket.k)){ticket.conditional=false;ticket.name='Europees voetbal'}
  }
 }
 function range(order,rest,id){
  const r=band(order,rest,id,rest===after?pairs:null);
  if(cross){
   const a=order.find(x=>x.id===id);
   r.best=crossRank(cross,a,rest[id],r.best,true);
   r.worst=crossRank(cross,a,rest[id],r.worst,false);
  }
  return r;
 }
 // Probe both ends of a draw and of a win. A high-scoring draw can beat
 // another team's goals-for tally even when a 0-0 would eliminate us.
 const ceiling=1+2*games.reduce((s,x)=>s+(played(x,f)?x.sc[0]+x.sc[1]:0),0);
 const projections=new Map();
 function result(id,margin,against=0){
  // Before the last game all tiebreakers involving us are still open.
  // Compute the same bounds directly from points instead of rebuilding
  // this entire table for four projections on every early matchday.
  if(after[id]&&!cross){
   const points=rows.find(x=>x.id===id).pts+(margin>0?3:margin===0?1:0);
   let best=1,worst=1;
   for(const b of rows){
    if(b.id===id)continue;
    const pts=b.pts+([f.h,f.a].includes(b.id)?(margin<0?3:margin===0?1:0):0);
    if(pts>points+3*after[id])best++;
    if(pts+3*after[b.id]>=points)worst++;
   }
   return {best,worst};
  }
  const sc=id===f.h?[margin+against,against]:[against,margin+against];
  const key=sc.join('/');
  if(!projections.has(key))projections.set(key,{rows:standings([...prior,{h:f.h,a:f.a,sc}])});
  const projection=projections.get(key);
  return projection[id===f.h?'home':'away']??=range(projection.rows,after,id);
 }
 function stakes(id,possible){
  if(!possible.length)return null;
  // At exactly one score a third team may join the head-to-head table.
  // A 1-1 can therefore keep a deciding match open when 0-0 AND 2-2
  // both eliminate us. Only inspect actual ties, not every possible score.
  function exactScores(margin){
   if(after[f.h]||after[f.a])return [];
   const a=rows.find(x=>x.id===id),b=rows.find(x=>x.id===(id===f.h?f.a:f.h));
   const pts=a.pts+(margin>0?3:margin===0?1:0);
   if(pts!==b.pts+(margin<0?3:margin===0?1:0)||a.gf+margin!==b.gf||a.ga!==b.ga+margin)return [];
   const scores=rows.filter(x=>x!==a&&x!==b&&!after[x.id]&&x.pts===pts&&x.gf-x.ga===b.gf-a.ga)
    .map(x=>x.gf-b.gf).filter(x=>x>=Math.max(0,-margin));
   return [...new Set(scores)].sort((a,b)=>a-b);
  }
  function exactLabel(list,margin){return list.map(n=>(n+margin)+'–'+n).join(' of ')}
  const draw=result(id,0),loss=result(id,-1,1),win=result(id,ceiling);
  const scoringDraw=result(id,0,ceiling),last=!after[f.h]&&!after[f.a];
  // Preserve survival before chasing an improvement on the same boundary.
  for(const {k,name,conditional} of possible.slice().reverse()){
   const higher=possible.some(x=>x.k<k&&win.best<=x.k&&draw.best>x.k);
   if(conditional&&higher)continue;
   function assured(margin){
    const min=Math.max(0,-margin);
    return result(id,margin,min).worst<=k&&result(id,margin,min+ceiling).worst<=k&&
     exactScores(margin).every(n=>result(id,margin,n).worst<=k);
   }
   if(!conditional&&!higher&&(last||loss.worst>k)&&assured(0)){
    if(last&&loss.worst<=k){
     let low=0,high=ceiling;
     while(low<high){
      const d=Math.ceil((low+high)/2);
      if(assured(-d))low=d;
      else high=d-1;
     }
     if(low===ceiling)continue;
     if(low)return {draw:'enough',rank:k,floor19:-low,objective19:name,
      label:'Verlies met maximaal '+low+(low===1?' goal':' goals')+' verschil volstaat voor '+name};
    }
    return {draw:'enough',rank:k,label:'Een punt volstaat voor '+name};
   }
   function goalsFor(margin,limit='best'){
    let a=1,b=ceiling;
    while(a<b){
     const mid=Math.floor((a+b)/2);
     if(result(id,margin,mid)[limit]<=k)b=mid;else a=mid+1;
    }
    return a;
   }
   // A narrow win can keep a place in reach without securing it.
   // Keep the compulsory margin separate from the optional insurance.
   function withAssurance(stake){
    if(!last||conditional||win.worst>k)return stake;
    let low=1,high=assured(1)?1:ceiling;
    while(low<high){
     const mid=Math.floor((low+high)/2);
     if(assured(mid))high=mid;else low=mid+1;
    }
    const tied=low-1,exceptions=exactScores(tied);
    let credit,credits;
    if(result(id,tied,ceiling).worst<=k){
     credit=goalsFor(tied,'worst');
     for(const n of exceptions)if(result(id,tied,n).worst>k)credit=Math.max(credit,n+1);
    }else{
     const exact=exceptions.filter(n=>result(id,tied,n).worst<=k);
     if(exact.length)credits=exact;
    }
    if(low===stake.target19&&credit===stake.credit19&&String(credits)===String(stake.credits19))return stake;
    stake.secure19=low;
    if(credit)stake.secureCredit19=credit;
    if(credits)stake.secureCredits19=credits;
    const extra=credit?' of minstens '+(tied+credit)+'–'+credit:credits?' of precies '+exactLabel(credits,tied):'';
    stake.label+=' · Zeker bij '+(low===1?'winst':low+' goals verschil')+extra;
    return stake;
   }
   if(win.best>k)continue;
   if(draw.best<=k&&scoringDraw.best<=k){
    if(last&&!conditional&&!higher&&win.worst<=k)
     return withAssurance({draw:'possible',rank:k,label:'Een punt kan volstaan voor '+name});
    continue;
   }
   if(scoringDraw.best<=k){
    const credit19=goalsFor(0);
    return withAssurance({draw:'needGoal',rank:k,target19:1,credit19,
     label:'Winst of minstens '+credit19+'–'+credit19+' nodig voor '+name});
   }
   const credits19=exactScores(0).filter(n=>result(id,0,n).best<=k);
   if(credits19.length)return withAssurance({draw:'needGoal',rank:k,target19:1,credits19,
    label:'Winst of precies '+exactLabel(credits19,0)+' nodig voor '+name});
   // Find the goal margin for the real table instead of assuming 1-0 is
   // sufficient. At equal goal difference a scoring win can save a goal.
   let lo=1,hi=ceiling;
   if(result(id,1).best<=k)hi=1;
   while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    if(result(id,mid).best<=k)hi=mid;else lo=mid+1;
   }
   // A winning 1-0 can produce a three-way tie while 2-1 removes
   // the third team from the mini-table and loses the direct comparison.
   if(result(id,lo,ceiling).best>k)lo++;
   const stake={draw:'needWin',rank:k,target19:lo,label:'Winst nodig voor '+name};
   if(lo>1){
    const tied=lo-1;
    if(result(id,tied,ceiling).best<=k){
     const a=stake.credit19=goalsFor(tied);
     stake.label='Winst nodig voor '+name+' · '+lo+' goals verschil of minstens '+(tied+a)+'–'+a;
    }else{
     const credits=exactScores(tied).filter(n=>result(id,tied,n).best<=k);
     if(credits.length){
      stake.credits19=credits;
      stake.label=lo+' goals verschil of precies '+exactLabel(credits,tied)+' nodig voor '+name;
     }else stake.label='Minstens '+lo+' goals verschil nodig voor '+name;
    }
   }
   return withAssurance(stake);
  }
  return null;
 }
 return [f.h,f.a].map((id,side)=>{
  const opp=side?f.h:f.a,i=rows.findIndex(r=>r.id===id),j=rows.findIndex(r=>r.id===opp);
  const a=rows[i],b=rows[j],rank=a.shared21??i+1,oppRank=b.shared21??j+1;
  const bounds=range(rows,left,id);
  const possible=zones.filter(z=>bounds.best<=z.k&&bounds.worst>z.k);
  const stake19=stakes(id,possible);
  if(onlyStakes)return stake19;
  const ctx={rank,oppRank,left:left[id],caution:grouped?.13:.04,push:0,label:a.gp?'Nr. '+rank+' tegen nr. '+oppRank:grouped?'Openingsduel in de groep':''};
  if(stake19)ctx.stake19=stake19;
  if(!possible.length){
   const safe=zones.find(x=>!x.conditional&&bounds.worst<=x.k);
   if(safe){ctx.safe19=true;ctx.label='Zeker van '+safe.name}
   return ctx;
  }
  if(!a.gp)return ctx;
  const run=a.gp/(a.gp+ctx.left),close=Math.abs(a.pts-b.pts)<=3,urgent=ctx.left<=3;
  const position=currentRank(cross,a,rank),otherPosition=currentRank(cross,b,oppRank);
  const goals=possible.map(({k,name})=>{
   const local=cross?Math.ceil(k/(cross.length+1)):k;
   const crossEdge=cross&&k%(cross.length+1)&&rank===local;
   const over=position<=k,edge=rows[rank<=local?local:local-1]||rows.at(-1);
   const gap=crossEdge?0:Math.abs(a.pts-edge.pts);
   const shared=a.shared21!=null&&a.shared21===edge.shared21;
   if(shared)return {over:false,name,gap,rival:a.shared21===b.shared21,weight:0};
   const rival=close&&(otherPosition<=k)!==over;
   return {over,name,gap,rival,weight:Math.abs(rank-.5-local)+gap*.32-(rival?.9:0)};
  }).filter(x=>x.gap<=6).sort((a,b)=>a.weight-b.weight);
  const g=goals[0];
  if(!g)return ctx;
  const swing=(g.rival?.17:0)+run*.34+(urgent?.19:0);
  let push=g.over?-(g.gap>0?.56:.19)*swing:swing;
  if(!g.over&&g.gap>=3*(ctx.left-1)+1)push+=.32;
  if(!g.over&&b.pts>a.pts+4&&!urgent)push*=.56;
  return {...ctx,caution:g.rival?.10:.04,push,importance:Math.min(1,swing),
   label:ctx.label+' · '+(g.rival?'duel om ':'strijd om ')+g.name};
 });
}
function fixtureStakes(w,f){return situation(w,f,true)}
function matchContext(w,f){
 const both=(caution,label)=>[0,1].map(()=>({caution,label}));
 if(f.type==='playoff')return ['handhaving','promotie'].map(goal=>({caution:.38,label:'Play-off om '+goal}));
 if(f.tie21||f.type==='decider')return both(.31,'Beslissingsduel · '+(f.label21||f.code));
 if(f.type==='euro'&&f.stage===3||f.type==='wait'&&!f.pool21&&!f.leg)return both(.22,'Heenduel · return volgt');
 if(f.ko||f.leg||f.type==='cup'){
  const final=f.stage===5&&['cup','euro'].includes(f.type);
  return both(final?.42:f.leg?.26:.31,final?'Finale · dekking houden':f.leg?'Tweeluik · totaalscore bewaken':'Knock-out · risico beperken');
 }
 if(f.type==='friendly')return both(-.12,'Oefenduel · ruimte zoeken');
 return situation(w,f,false)||both(.14,'Toernooi · compact beginnen');
}
return {fixtureStakes,matchContext,virtualTable,programme};
})();
