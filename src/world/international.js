// world/international.js
const modWorldInternational=(()=>{
const {nations,byCode,flagUrl}=modDataNations;
const {teamFrom,overall}=modCorePlayers;
const {hash,shuffle,random,clamp}=modCoreRandom;
const {fixture,rounds,table,pairs}=modWorldCompetitions;
const nationalSpec=n=>({id:'n'+n.c,nat:n.c,name:n.n,country:n.n,division:0,logo:flagUrl(n.c),rating:clamp(Math.round(n.a5),32,96)});
// A place of training is not a passport. Recruit abroad through contacts
// in the local squad, nearby associations or independent family moves.
// This stream cannot alter the player's aptitude, skill seed or intake.
function originSpec42(w,spec,seed,young){
 const r=random(hash(seed+'/familie'));
 const home=byCode[spec.nat],t=w.globe20?.nations['n'+home.c]?.employer42;
 const staff=t?.facilities?.scouting??9*random(hash(w.seed+home.c+'/netwerk'))();
 const mobility=1+staff*(young?r():1);
 // The local pool is typically a football generation. A school has
 // fewer contacts abroad than a professional scouting network. Neither
 // the size nor the quality of this intake depends on available players.
 const roots=(t?.reach42??modWorldAbroad.foundation42(w,spec).reach)*(17+3*(r()-r()));
 if(r()*(roots+mobility)<roots)return spec;
 const links=t?.roster?.filter(p=>p.nat!==home.c&&!p.young42)||[];
 const other=links.length&&r()*(links.length+mobility)<links.length?links[Math.floor(r()*links.length)].nat:null;
 if(other)return {...spec,nat:other};
 // Larger source populations and nearby families are easier to encounter.
 // A long-distance move remains possible from every registered country.
 let nat=home.c,weight=0;
 for(const n of nations){
  const contact=n.size*(1+Number(n.k===home.k)*Math.sqrt(nations.length));
  weight+=contact;if(r()*weight<contact)nat=n.c;
 }
 // In this route a pupil arrives with the family. A passport alone
 // (including the separate club contact route) gives no such information.
 return young&&nat!==home.c?{...spec,nat,family49:home.c}:{...spec,nat};
}
// A second family origin is sampled only when a new person is generated.
// It never follows from the country of a later club, passport migration,
// training location, a shortage at a national team or a loan.
function family49(p,also){
 if(also!==p.nat&&byCode[also]&&!p.dual49)p.dual49={also,rep:p.nat};
}
const nation49=p=>p.dual49?.rep??p.nat;
// Before the first official cap the player considers a change at the season
// boundary. Compare a starting place, the bench and missing out. The same
// sporting shortlist is used for both countries, with no Elo preference.
// Resolve simultaneously, so no player depends on the order of the nations.
function associations49(w){
 if(!w.globe20)return;
 const candidates=new Map(),interested=[];
 function add(code,p){
  if(!candidates.has(code))candidates.set(code,[]);
  candidates.get(code).push(p);
 }
 for(const p of registered42(w).values()){
  add(nation49(p),p);
  if(p.dual49&&!p.caps15){
   const other=nation49(p)===p.nat?p.dual49.also:p.nat;
   add(other,p);interested.push([p,other]);
  }
 }
 if(!interested.length)return;
 const prospects=new Map();
 function role(code,p){
  if(!prospects.has(code))prospects.set(code,nationalPool(w,'n'+code,candidates.get(code)).roster.slice(0,9));
  const index=prospects.get(code).indexOf(p);
  return index<0?0:index<5?2:1;
 }
 for(const [p,other] of interested)if(role(other,p)>role(nation49(p),p))p.dual49.rep=other;
}
// The established migration routes for a playable league are prior
// information. A school's network and current contacts change the odds.
function pupil42(w,t,p,seed){
 const local=modDataNations.LEAGUE[t.country];
 if(!local)return;
 const reach=talent29.staff(t,w).reach;
 const contacts=new Map();
 for(const x of t.roster)if(x.nat!==local)contacts.set(x.nat,(contacts.get(x.nat)||0)+1);
 const r=random(seed);
 const nat=modDataNations.pickNat(t.country,t.division,{r,youth:true,
  need:code=>code===local?1:reach*(1+Math.log1p(contacts.get(code)||0))});
 if(p.nat!==nat){p.nat=nat;p.name=modDataNations.nameFor(nat,r)}
 if(nat!==local)family49(p,modDataNations.pickNat(t.country,t.division,{r:random(hash(seed+'/tweede ouder')),youth:true,
  need:code=>code===local?1:reach*(1+Math.log1p(contacts.get(code)||0))}));
}
// Sample previous intakes only when creating a brand-new career. Each
// earlier intake contributes surviving professionals, never a prescribed
// squad size. The survival tail vanishes at old ages without a cutoff.
function opening42(w,spec,seed){
 const {reach,education}=modWorldAbroad.foundation42(w,spec);
 const roster=[],id='ext'+spec.nat,cohorts=[];
 for(let past=0;;past++){
  const r=random(hash(seed+'/loopbanen/'+past));
  const alive=age=>Math.exp(-Math.exp((age-35)/2.3));
  if(!alive(17+past))break;
  const supply=reach*(r()+r());
  for(let wait=-Math.log(1-r());wait<supply;wait-=Math.log(1-r())){
   const age=17+Math.floor(3*r())+past;
   if(r()<alive(age))cohorts.push({age,past});
  }
 }
 // The indexing order cannot imply an age, quality or contract hierarchy.
 for(const {age,past} of shuffle(cohorts,random(hash(seed+'/inschrijving')))){
  const i=roster.length,key=hash(seed+':'+spec.id+':'+i);
  const career=random(hash(key+'/verleden'));
  const origin=originSpec42(w,spec,key,false);
  const entry=talent29.entry42(w,id,-past,education,career);
  // New players chiefly reflect the level of earlier instruction. For
  // established professionals a second source is the historical market.
  // This is starting quality only. No fabricated caps or club minutes.
  const observed=career()*(1-Math.exp(-past/5));
  const group=27+53*education**1.35;
  const level=entry+observed*(spec.rating-group);
  const p=modCorePlayers.player(origin,key,level,i,false,key);
  if(p.nat!==spec.nat)family49(p,originSpec42(w,spec,hash(key+'/tweede ouder'),false).nat);
  p.age=age;
  p.potential=modCorePlayers.estimate12(p,null);
  roster.push(p);
 }
 return roster;
}
// Estimate demand before creating any employment records. Old school
// intakes include people who would never have found a professional job.
// The last offer depends on the likelihood of competitive work during
// the proposed term. Use the same five places, rotation and tactical fit
// as the local employer. A development project can justify a bench job.
function priorJobs42(t,candidates){
 const interest=t.board20.youth;
 const forecast=candidates.map(p=>{
  const growth=interest*Math.max(0,p.potential-overall(p));
  const q={...p};
  for(const k of ['aim','power','mass','stamina'])q[k]=Math.min(99,p[k]+growth);
  return q;
 });
 const rows=modWorldRecruitment.allocation42(t,forecast,0,interest);
 const shares=new Map(rows.map(x=>[x.p.id,x.share]));
 return candidates.filter(p=>{
  // The promise of a vacant job is not a record of playing time.
  const share=candidates.length<5?1:shares.get(p.id);
  const dates=modWorldCompetitions.leagueDays.length*p.contract;
  const demand=1-(1-share)**dates;
  const u=modWorldDeals.persona20(p);
  const pay=modCorePlayers.wage(p)/modCorePlayers.scale11(overall(p));
  // A low offer is less attractive to a player who values pay, a
  // premium makes a speculative bench contract less attractive to a
  // cost-conscious employer. Both weigh the role and security.
  const cost=Math.max(0,Math.log(pay))*(t.board20.finance??0)*(1-share);
  const gap=Math.max(0,-Math.log(pay))*u.money/(1+share*u.minutes+p.contract*u.security);
  return random(hash(p.id+'/historisch contract'))()<demand*Math.exp(-cost-gap);
 });
}
function depth21(w,initial=false){
 const g=w.globe20;if(!g)return;
 const register=modWorldBirthdays.playerRegistry(w);
 for(const n of nations){
  const id='n'+n.c,spec=nationalSpec(n),seed=hash([w.seed,n.c,w.year].join('/'));
  const state=g.nations[id]??={games:0,wins:0,goals:0};
  if(state.year21===w.year)continue;
  const r=random(hash(seed+'extern'));
  if(!state.coach)state.coach={id:'N'+id+w.year,rating:clamp(Math.round(52+(w.elo[id]-1300)/20+r()*12),34,96),name:modDataNations.nameFor(n.c,r,true),origin22:n.n,year:w.year,age:40+Math.floor(20*r()),jobs:[],style:r()};
  state.until??=w.year+3+Math.floor(r()*3);
  const opening=initial&&!state.depth21&&!state.employer42;
  state.depth21??=opening?opening42(w,spec,seed):[];
  modWorldAbroad.class42(w,state,spec,register,opening);
  state.year21=w.year;state.last21=0;
 }
}
// These players train outside the club leagues, but share the same seasonal
// model. Resolve the old season before its calendar origin changes.
function finishDepth12(w){
 return21(w);
 for(const [id,n] of Object.entries(w.globe20?.nations||{})){
  if(!n.depth21)continue;
  // Keep the actual training employer in the annual player record,
  // including when the player was borrowed from a playable league.
  const team=modWorldAbroad.employer42(w,n.employer42?.id);
  for(const p of n.depth21){
   // Older careers may retain last year's starts from another league.
   if(p.starts&&p.seasonStats?.year<w.year)p.starts=0;
   modWorldDeals.develop12(w,team,p);
  }
 }
}
function return21(w){
 for(const n of Object.values(w.globe20?.nations||{})){
  if(!n.depth21)continue;
  const delta=Math.max(0,w.day-(n.last21??w.day));
  if(delta)for(const p of n.depth21)if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(n.employer42,p,w.day-delta,w.day,w));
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
 const n=byCode[id.slice(1)],spec=nationalSpec(n);
 // Standalone games have their own generator. A career never borrows
 // a generated player for an empty position, even on a short bench.
 const career=!!w.globe20;
 const reserve=teamFrom({...spec,empty22:career||!!members},hash([w.seed,n.c,w.year].join('/')));
 if(!members&&!career)return reserve;
 members??=pool42(w)[n.c]||[];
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
 const chosen=[...new Set(ranking.map(k=>available.get(k)).filter(Boolean))];
 team.roster=w.nationalCamp?.squads?.[id]?chosen:[...chosen,...team.roster.filter(p=>!chosen.includes(p))].slice(0,9);
 if(w.nationalCamp?.squads?.[id]&&w.coach!==id)team.roster=nationalOrder21(team,team.roster);
 return team;
}
// Sporting eligibility follows the person, even while a transfer, a
// loan or a first contract changes the administration holding the player.
function registered42(w){
 const people=new Map();
 function add(p){
  if(p.coverSlot==null&&p.id&&!people.has(p.id))people.set(p.id,p);
 }
 for(const t of Object.values(w.teams)){
  t.roster.forEach(add);
  t.intake14?.players?.forEach(add);
 }
 w.free?.forEach(add);
 for(const n of Object.values(w.globe20?.nations||{}))n.depth21?.forEach(add);
 for(const list of Object.values(w.nationalCamp?.reserves16||{}))list.forEach(add);
 return people;
}
const available42=(w,p)=>p&&!(p.injuredUntil>w.day||p.suspended20>w.day);
function pool42(w,people=registered42(w)){
 const lists={};
 for(const p of people.values()){
  const code=nation49(p);
  if(available42(w,p)&&byCode[code])(lists[code]??=[]).push(p);
 }
 return lists;
}
function eligibleNationals(w,id,members){
 if(!id?.startsWith('n')||!byCode[id.slice(1)])return [];
 return nationalPool(w,id,members??pool42(w)[id.slice(1)]??[]).roster;
}
function chooseNationals(w,id,ids){
 if(!id||!byCode[id.slice(1)]||w.coach!==id||w.nationalCamp?.squads?.[id]||!Array.isArray(ids)||new Set(ids).size!==ids.length)return false;
 const pool=new Set(eligibleNationals(w,id).map(p=>p.id));
 if(ids.length!==Math.min(9,pool.size)||!ids.every(k=>pool.has(k)))return false;
 w.nationalChoices??={};w.nationalChoices[id]=ids.slice();return true;
}
// The public view of the current call-ups has no club's private
// scouting reports. Use the same first impression for both managers,
// independently of the person running or watching this career.
function publicSquad49(w,t){
 if(t.roster.length<5)return null;
 const publicView={seed:w.seed,club:'international'};
 const ratings=t.roster.map(p=>modWorldMarket.guess20(publicView,p,'rating',0)[2]);
 return ratings.sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)/5;
}
function callups(w){
 const lists=pool42(w),pool={};
 for(const n of nations)pool['n'+n.c]=generateNational(w,'n'+n.c,lists[n.c]||[]);
 return pool;
}
function setupInternational(w,initial=false){
 depth21(w,initial);
 associations49(w);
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
    for(const [h,a] of list)fixture(w,dates49[k][1],h,a,'intl',title,k,false,{group:start+i});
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
 const tours=w.tournaments??=(w.intTitle==='Interlandserie'?[]:[{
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
   if(w.globe20&&call.size)for(const p of registered42(w).values()){
    if(call.has(p.id))modWorldDeals.log20(w,p,'Prijs',id,0,tour.title);
   }
  }
  if(round.length>1)pairs(w,round.map(f=>f.winner),day+(w.long16?4:2),'intl',tour.title,round[0].stage+1);
 }
 if(day>=finals16(w)&&w.nationalCamp){
  const next=new Set(w.fixtures.filter(f=>f.type==='intl'&&f.day>day).flatMap(f=>[f.h,f.a]));
  for(const [id,ids] of Object.entries(w.nationalCamp.squads)){
   if(!next.has(id)){
    const c=w.nationalCamp;
    if(c.released42?.day!==day)c.released42={day,ids:[]};
    for(const key of ids){c.released42.ids.push(key);delete c.members[key]}
    delete c.squads[id];
   }
  }
 }
}
// Only use a regular international date with two clear days around it.
// A squad can be finalised once, before the window, and uses the same
// travel, medical and return rules as all other international matches.
const windows49=[[39,44],[68,73],[96,98]];
const dates49=windows49.flatMap(([start,end])=>[...new Set([start+1,end-1])].map(day=>[start,day]));
const practice49=f=>f.type==='intl'&&f.code==='Oefeninterland';
function validPractice49(w,f){
 return !w.custom&&!f.ko&&!f.tie21&&f.group==null&&dates49.some(([,day])=>day===f.day)&&
  [f.h,f.a].every(id=>id?.startsWith('n')&&Object.hasOwn(byCode,id.slice(1)))&&
  !w.fixtures.some(g=>g!==f&&g?.type==='intl'&&Math.abs(g.day-f.day)<3&&[g.h,g.a].some(id=>id===f.h||id===f.a));
}
function practiceOptions49(w){
 if(w.custom||!w.coach||!w.globe20?.nations?.[w.coach]||w.finished)return [];
 const options=[],people=registered42(w);
 for(const [start,day] of dates49){
  if(w.day>=start)continue;
  const occupied=new Set();
  for(const f of w.fixtures)if(f.type==='intl'&&Math.abs(f.day-day)<3){occupied.add(f.h);occupied.add(f.a)}
  if(occupied.has(w.coach))continue;
  const pool=pool42({day},people);
  const available=id=>!occupied.has(id)&&pool[id.slice(1)]?.length>=5;
  if(!available(w.coach))continue;
  const opponents=nations.map(n=>'n'+n.c).filter(id=>id!==w.coach&&available(id));
  if(opponents.length)options.push({day,opponents});
 }
 return options;
}
function bookPractice49(w,day,id,away=false){
 if(!practiceOptions49(w).some(s=>s.day===day&&s.opponents.includes(id)))return null;
 return fixture(w,day,away?id:w.coach,away?w.coach:id,'intl','Oefeninterland');
}
function cancelPractice49(w,id){
 const f=w.fixtures.find(g=>g.id===id);
 if(!f||!practice49(f)||f.sc||![f.h,f.a].includes(w.coach)||!dates49.some(([start,day])=>day===f.day&&w.day<start))return false;
 w.fixtures.splice(w.fixtures.indexOf(f),1);
 return true;
}
function updateElo(w,f){
 if(practice49(f))return;
 const expected=1/(1+10**((w.elo[f.a]-w.elo[f.h])/400));
 const actual=f.sc[0]===f.sc[1]?.5:f.sc[0]>f.sc[1]?1:0;
 const delta=Math.round((f.ko?30:18)*(actual-expected));w.elo[f.h]+=delta;w.elo[f.a]-=delta;
}

return {publicSquad49,windows49,validPractice49,family49,nation49,associations49,practice49,practiceOptions49,bookPractice49,cancelPractice49,priorJobs42,registered42,pool42,available42,originSpec42,pupil42,depth21,finishDepth12,return21,afterInternational,callups,chooseNationals,eligibleNationals,generateNational,initNations,nationalSpec,setupInternational,updateElo};
})();
