// world/international.js
const modWorldInternational=(()=>{
const {nations,byCode,flagUrl}=modDataNations;
const {teamFrom,overall}=modCorePlayers;
const {hash,shuffle,random,clamp}=modCoreRandom;
const {fixture,rounds,table,pairs}=modWorldCompetitions;
const nationalSpec=n=>({id:'n'+n.c,nat:n.c,name:n.n,country:n.n,division:0,logo:flagUrl(n.c),rating:clamp(Math.round(n.a5),32,96)});
// The players employed beyond the eight club competitions live across
// windows and seasons. A camp stores ids, never an extra writable roster.
function depth21(w){
 const g=w.globe20;if(!g)return;
 const register=modWorldBirthdays.playerRegistry(w);
 for(const n of nations){
  const id='n'+n.c,spec=nationalSpec(n),seed=hash([w.seed,n.c,w.year].join('/'));
  const state=g.nations[id]??={games:0,wins:0,goals:0};
  if(state.year21===w.year)continue;
  const r=random(hash(seed+'extern'));
  if(!state.coach)state.coach={id:'N'+id+w.year,rating:clamp(Math.round(52+(w.elo[id]-1300)/20+r()*12),34,96),name:modDataNations.nameFor(n.c,r,true),origin22:n.n,year:w.year,age:40+Math.floor(20*r()),jobs:[],style:r()};
  state.until??=w.year+3+Math.floor(r()*3);
  const opening=!state.depth21;
  if(opening){
   state.depth21=teamFrom(spec,seed).roster;
   for(const p of state.depth21)register(p,null);
   state.depth21.forEach((p,i)=>{for(const a of ['power','aim','mass','stamina'])p[a]=Math.max(24,p[a]-5-i);p.potential=modCorePlayers.estimate12(p,null)});
  }
  // The initial foreign pool includes a junior class. Later cohorts
  // are independent of injuries, call-ups and departures. A country
  // may have no external debutants or several in the same year.
  const youth=random(hash([w.seed,id,w.year,'opleiding buitenland'].join('/')));
  if(!opening){
   const pool=state.depth21,observed=pool.length?pool.reduce((a,p)=>a+overall(p),0)/pool.length+10:null;
   const ranking=clamp(64+((w.elo[id]??1500)-1500)/16,1,99);
   const market=state.market25??spec.rating;
   state.market25=.9*market+.1*(observed==null?ranking:.65*ranking+.35*observed);
   spec.rating=state.market25;
  }
  const exposure=spec.rating/100;
  for(let i=0,time=0;opening?i<3:(time-=Math.log(1-youth()))<exposure;i++){
   const u=Math.max(1e-10,Math.min(1-1e-10,r()));
   const strength=spec.rating-13+Math.round(opening?(u+r()+r()-1.5)*11:3.25*Math.log(u/(1-u))+6*(r()+r()-1));
   const p=modCorePlayers.player(spec,hash([seed,'talent',i].join('/')),strength,Math.floor(r()*5),true);
   register(p,null);
   p.age+=Math.floor(4*r());p.potential=modCorePlayers.estimate12(p,null);state.depth21.push(p);
  }
  for(const p of state.depth21)p.birth??=modWorldBirthdays.birthday(w,p);
  state.year21=w.year;state.last21=0;
 }
}
// These players train outside the club leagues, but share the same seasonal
// model. Resolve the old season before its calendar origin changes.
function finishDepth12(w){
 return21(w);
 for(const [id,n] of Object.entries(w.globe20?.nations||{})){
  if(!n.depth21)continue;
  n.depth21=n.depth21.filter(p=>{
   modWorldDeals.develop12(w,null,p);
   if(modWorldDeals.stop12(w,null,p)){
    if(p.life20?.caps||p.life20?.events?.some(e=>e[2]==='Prijs'&&e[3]===id))modWorldDeals.retire20(w,p,null);
    return false;
   }
   modWorldTraining.health21.summer(w,p,null);
   return true;
  });
 }
}
function return21(w){
 for(const n of Object.values(w.globe20?.nations||{})){
  if(!n.depth21)continue;
  const delta=Math.max(0,w.day-(n.last21??w.day));
  if(delta)for(const p of n.depth21)if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(null,p,w.day-delta,w.day,w));
  n.last21=w.day;
 }
}
function nationalOrder21(team,pool){
 const attack=team.style-.5,skill=(team.boss20?.craft32?.management??team.manager??60)/100;
 const scores=new Map(pool.map(p=>[p,overall(p)+(overall(modCorePlayers.effective12(p))-overall(p))*(.6+.4*skill)+
  (p.life20?.form||0)*(.55+.55*skill)+.026*Math.min(35,p.caps15||0)+
  attack*((p.power+p.aim)*.5-p.mass)*.22 + (.5-Math.abs(attack))*(p.stamina-overall(p))*.12]));
 const score=p=>scores.get(p);
 const sorted=pool.slice().sort((a,b)=>score(b)-score(a)),out=[];
 // A complementary anchor or shooter can edge out a similar fifth option.
 const seen=new Set();
 while(sorted.length&&out.length<9){
  const need=p=>score(p)+(seen.has(p.profile)?0:skill*(out.length<5?2.4:1.1));
  let pos=0;for(let i=1;i<sorted.length;i++)if(need(sorted[i])>need(sorted[pos]))pos=i;
  const p=sorted.splice(pos,1)[0];out.push(p);seen.add(p.profile);
 }
 return out.concat(sorted);
}

function initNations(w){
 w.elo=Object.fromEntries(nations.map(n=>['n'+n.c,n.elo]));
}
function nationalPool(w,id,members){
 const n=byCode[id.slice(1)],reserve=teamFrom(nationalSpec(n),hash([w.seed,n.c,w.year].join('/')));
 if(!members)return reserve;
 const trend=clamp(Math.round(((w.elo[id]??n.elo)-n.elo)/60),-4,4);
 for(const p of reserve.roster)for(const k of ['power','aim','mass','stamina'])p[k]=clamp(p[k]+trend,24,99);
 reserve.roster.forEach((p,i)=>{for(const a of ['power','aim','mass','stamina'])p[a]=Math.max(24,p[a]-5-i)});
 const saved=w.nationalCamp?.reserves16?.[id]||w.globe20?.nations[id]?.depth21;
 if(saved)reserve.roster=saved.filter(p=>!(p.injuredUntil>w.day));
 const coach=w.globe20?.nations[id]?.coach;
 if(w.coach===id){reserve.manager=w.unemployed20?.rating||w.teams[w.club].manager;reserve.style=hall32.me(w)?.style??w.teams[w.club].style;reserve.boss20={...hall32.me(w),id:'me',name:hall32.me(w)?.name||'Jij'}}
 else if(coach){reserve.manager=coach.rating;reserve.style=coach.style;reserve.boss20=coach}
 reserve.roster=nationalOrder21(reserve,[...members,...reserve.roster]);
 if(coach)reserve.formation=modCoreFormations.forms[reserve.style>.7?'Pressie':reserve.style<.3?'Counter':reserve.style<.44?'Compact':'Balans'];
 return reserve;
}
function generateNational(w,id,members=null){
 const team=nationalPool(w,id,members);
 const ranking=w.nationalCamp?.squads?.[id]??(w.coach===id?w.nationalChoices?.[id]:null)??[];
 const available=new Map(team.roster.map(p=>[p.id,p]));
 const chosen=ranking.map(k=>available.get(k)).filter(Boolean);
 team.roster=[...chosen,...team.roster.filter(p=>!chosen.includes(p))].slice(0,9);
 if(w.nationalCamp?.squads?.[id]&&w.coach!==id)team.roster=nationalOrder21(team,team.roster);
 return team;
}
function eligibleNationals(w,id){
 if(!byCode[id.slice(1)])return [];
 const members=Object.values(w.teams).flatMap(t=>t.roster.filter(p=>p.nat===id.slice(1)&&!(p.injuredUntil>w.day)));
 return nationalPool(w,id,members).roster;
}
function chooseNationals(w,id,ids){
 if(!id||w.coach!==id||w.nationalCamp?.squads?.[id]||!Array.isArray(ids)||ids.length!==9||new Set(ids).size!==9)return false;
 const pool=new Set(eligibleNationals(w,id).map(p=>p.id));
 if(!ids.every(k=>pool.has(k)))return false;
 w.nationalChoices??={};w.nationalChoices[id]=ids.slice();return true;
}
function callups(w){
 const lists={};
 for(const t of Object.values(w.teams))for(const p of t.roster){if((p.injuredUntil||0)<=w.day)(lists[p.nat]??=[]).push(p)}
 const pool={};for(const n of nations)pool['n'+n.c]=generateNational(w,'n'+n.c,lists[n.c]||[]);
 return pool;
}
function setupInternational(w){
 depth21(w);
 const year=2026+w.year;
 w.natGroups=[];
 w.tournaments=[];
 const randomDraw=random(hash(w.seed+':intl:'+w.year));
 const region=conf=>nations.filter(n=>!conf||n.k===conf).map(n=>'n'+n.c);
 function add(title,ids,places){
  const count=Math.ceil(ids.length/5);
  const groups=Array.from({length:count},()=>[]);
  ids.sort((a,b)=>w.elo[b]-w.elo[a]);
  for(let j=0;j<ids.length;j+=count){
   const pots=shuffle(groups.map((_,k)=>k),randomDraw);
   ids.slice(j,j+count).forEach((id,i)=>groups[pots[i]].push(id));
  }
  const start=w.natGroups.length;
  w.tournaments.push({title,places,start,count});
  groups.forEach((g,i)=>{
   w.natGroups.push(g);
   rounds(g,false).forEach((list,k)=>{
    for(const [h,a] of list)fixture(w,[40,43,69,72,97][k],h,a,'intl',title,k,false,{group:start+i});
   });
  });
 }
 if(year%4===2)add('Wereldkampioenschap',region(),32);
 else if(year%4===0){
  add('Europees kampioenschap',region('UEFA'),16);
  add('Copa América',region('CONMEBOL'),4);
 }else{
  const europe=region('UEFA').sort((a,b)=>w.elo[b]-w.elo[a]);
  const tiers=w.nationsTiers;
  if(tiers)europe.sort((a,b)=>tiers[a]-tiers[b]);
  for(const [i,tier] of ['A','B','C'].entries())add('Nations League '+tier,europe.slice(i*12,i*12+12),4);
  add('Afrika Cup',region('CAF'),8);
  add('Azië Cup',region('AFC'),8);
  add('Gold Cup',region('CONCACAF'),4);
 }
 w.intTitle=w.tournaments[0].title;
}
// Resolve a place within each qualifying group first, then compare the same
// finishing position across groups. Equal games are not required.
function qualification(w,tour){
 const fixtures=w.fixtures.filter(f=>f.type==='intl'&&f.code===tour.title&&!f.ko);
 const groups=w.natGroups.slice(tour.start,tour.start+tour.count);
 const cuts=[tour.places],title=tour.title;
 if(title.startsWith('Nations League')){
  if(!title.endsWith(' A'))cuts.push(3);
  if(!title.endsWith(' C'))cuts.push(9);
 }
 const limits=[];
 for(const n of cuts){
  const pos=Math.floor(n/groups.length);limits.push(pos);
  if(n%groups.length)limits.push(pos+1);
 }
 let pending=false;
 const meta={type:'intl',source:title,code:'Beslissing · '+title,label:title};
 const lists=groups.map((g,i)=>{
  const games=fixtures.filter(f=>f.group===tour.start+i),rows=table(g,games,{}),key='intl:'+(tour.start+i);
  if(!modWorldCompetitions.resolve21(w,key,rows,limits,[106,109,113],meta,games))pending=true;
  return modWorldCompetitions.decided21(w,key,rows);
 });
 if(pending)return null;
 const ordered=[];
 const compare=(a,b)=>b.pts*a.gp-a.pts*b.gp||(b.gf-b.ga)*a.gp-(a.gf-a.ga)*b.gp||b.gf*a.gp-a.gf*b.gp;
 for(let pos=0;pos<5;pos++){
  const rows=lists.map(l=>l[pos]).filter(Boolean).sort(compare);
  const local=cuts.map(n=>n-ordered.length),key='cross:'+title+':'+pos;
  if(!modWorldCompetitions.resolve21(w,key,rows,local,[116,119,123,126,130],meta,fixtures,compare))pending=true;
  ordered.push(...modWorldCompetitions.decided21(w,key,rows).map(r=>r.id));
 }
 return pending?null:ordered;
}

function afterInternational(w,day){
 // Preserve the single tournament already in progress in older careers.
 const tours=w.tournaments??(w.intTitle==='Interlandserie'?[]:[{
  title:w.intTitle,places:w.intTitle==='Wereldkampioenschap'?32:16,start:0,count:w.natGroups.length
 }]);
 for(const tour of tours){
  if(day===97||tour.pending21){
   const order=qualification(w,tour);
   tour.pending21=!order;
   if(!order)continue;
   if(tour.title.startsWith('Nations League')){
    w.nationsTiers??={};
    const tier=['A','B','C'].indexOf(tour.title.at(-1));
    order.forEach((id,i)=>{
     w.nationsTiers[id]=clamp(tier+(i<3?-1:i>=9?1:0),0,2);
    });
   }
   pairs(w,order.slice(0,tour.places),finals16(w),'intl',tour.title,6);
  }
  if(day<finals16(w)||(day-finals16(w))%(w.long16?4:2))continue;
  const round=w.fixtures.filter(f=>f.type==='intl'&&f.day===day&&f.code===tour.title);
  if(round.length===1){
   const id=round[0].winner;w.winners[tour.title]=id;
   const call=new Set(w.nationalCamp?.squads?.[id]);
   if(w.globe20&&call.size)for(const t of [...Object.values(w.teams),{roster:w.globe20.nations[id]?.depth21||[]}])for(const p of t.roster){
    if(call.has(p.id))modWorldDeals.log20(w,p,'Prijs',id,0,tour.title);
   }
  }
  if(round.length>1)pairs(w,round.map(f=>f.winner),day+(w.long16?4:2),'intl',tour.title,round[0].stage+1);
 }
 if(day>=finals16(w)&&w.nationalCamp){
  const next=new Set(w.fixtures.filter(f=>f.type==='intl'&&f.day>day).flatMap(f=>[f.h,f.a]));
  for(const [id,ids] of Object.entries(w.nationalCamp.squads)){
   if(!next.has(id)){for(const key of ids)delete w.nationalCamp.members[key];delete w.nationalCamp.squads[id]}
  }
 }
}
function updateElo(w,f){
 const expected=1/(1+10**((w.elo[f.a]-w.elo[f.h])/400));
 const actual=f.sc[0]===f.sc[1]?.5:f.sc[0]>f.sc[1]?1:0;
 const delta=Math.round((f.ko?30:18)*(actual-expected));w.elo[f.h]+=delta;w.elo[f.a]-=delta;
}

return {depth21,finishDepth12,return21,afterInternational,callups,chooseNationals,eligibleNationals,generateNational,initNations,nationalSpec,setupInternational,updateElo};
})();
