// world/competitions.js
const modWorldCompetitions=(()=>{
const {disqualified}=modWorldLicence;
const {shuffle,hash,random}=modCoreRandom;
const slots=[[3,1,1],[3,1,1],[2,1,1],[2,1,1],[2,1,1],[2,1,1],[1,1,1],[1,1,1]];
const initialCo={Engeland:5.7,Italië:4.9,Spanje:4.65,Duitsland:4.35,Frankrijk:3.5,Nederland:3.2,Portugal:2.95,België:2.75};
const euros=['Champions League','Europa League','Conference League'];
const leagueDays=[27,34,48,55,62,76,83,90,104,111,118,132,139,146];
const cupDays=[18,51,79,107,135,150],euDays=[37,65,93,121,128,143];
const divName=d=>d===4?'Wachtkamer':'Divisie '+(d+1);
function rounds(ids,twice=true){
 // The fixed spot alternates with the round. All others rotate one
 // position per match, so their home side alternates by position only.
 // For an odd group the fixed spot is the bye. A free day then never
 // changes the home allocation for the other pairs.
 const a=ids.slice(),out=[];
 if(a.length%2)a.unshift(null);
 for(let r=0;r<a.length-1;r++){
  const pairs=[];
  for(let i=0;i<a.length/2;i++){
   const x=a[i],y=a[a.length-1-i];
   if(x!=null&&y!=null)pairs.push((i||r)%2?[x,y]:[y,x]);
  }
  out.push(pairs);a.splice(1,0,a.pop());
 }
 if(!twice||out.length<=1)return twice?out.concat(out.map(p=>p.map(([x,y])=>[y,x]))):out;
 // Stagger the return cycle so a pair of home games before the break
 // does not acquire a third at the start of the second half.
 return out.concat(out.slice(1).concat([out[0]]).map(p=>p.map(([x,y])=>[y,x])));
}
// Both sides lose a double default, even though its recorded score is
// 0–0. Use the same result for form, objectives and financial forecasts.
function result44(f,side){
 return f.forfeit14?.double?-1:Math.sign(f.sc[side]-f.sc[1-side]);
}
function points44(f,side){
 const result=result44(f,side);
 return result>0?3:result===0?1:0;
}
function table(ids,fixtures,teams,domestic=false,year){
 const rows=Object.fromEntries(ids.map(id=>[id,{id,gp:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}]));
 if(domestic)for(const id of ids){
  const decision=teams[id]?.licence;
  const n=year==null||decision?.year==null||decision.year===year?decision?.points:0;
  if(n>0){rows[id].deduction=n;rows[id].pts=-n}
 }
 for(const f of fixtures){
  if(!f.sc||f.withdrawn22||!rows[f.h]||!rows[f.a])continue;
  for(const [i,id] of [f.h,f.a].entries()){
   const r=rows[id],a=f.sc[i],b=f.sc[1-i];r.gp++;r.gf+=a;r.ga+=b;
   if(f.forfeit14?.double){r.l++;continue}
   if(a>b){r.w++;r.pts+=3}else if(a===b){r.d++;r.pts++}else r.l++;
  }
 }
 if(domestic)for(const r of Object.values(rows))r.earned42=r.pts+(r.deduction||0);
 return classify21(Object.values(rows),fixtures);
}
// Final sporting order. Compare only completed results. Each tied cohort has
// its own mini-table. Purely provisional display order never breaks a tie.
const sporting21=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
function classify21(rows,fixtures){
 rows.sort(sporting21);
 for(let i=0,end;i<rows.length;i=end){
  end=i+1;while(end<rows.length&&!sporting21(rows[i],rows[end]))end++;
  if(end-i<2)continue;
  const band=rows.slice(i,end),recs=new Map(band.map(r=>[r.id,{pts:0,gf:0,ga:0}]));
  for(const f of fixtures){
   if(!f.sc||f.withdrawn22||!recs.has(f.h)||!recs.has(f.a))continue;
   for(const [s,id] of [f.h,f.a].entries()){
    const x=recs.get(id),a=f.sc[s],b=f.sc[1-s];
    x.gf+=a;x.ga+=b;x.pts+=f.forfeit14?.double?0:a>b?3:a===b?1:0;
   }
  }
  const compare=(a,b)=>sporting21(recs.get(a.id),recs.get(b.id));
  band.sort(compare);
  for(let j=0,k;j<band.length;j=k){
   k=j+1;while(k<band.length&&!compare(band[j],band[k]))k++;
   if(k-j>1)for(let l=j;l<k;l++)band[l].shared21=i+j+1;
  }
  rows.splice(i,band.length,...band);
 }
 return rows;
}
function decided21(w,key,rows){
 const job=w.tie21?.[key];if(!job?.done)return rows;
 const order=new Map(job.ids.map((id,i)=>[id,i]));
 for(const r of rows)if(job.contested.includes(r.id)){delete r.shared21;r.decided21=true}
 return rows.sort((a,b)=>order.get(a.id)-order.get(b.id));
}
// Partition winners and losers recursively at sporting boundaries. When there
// are byes, the unpaired team joins the side still requiring another match.
// Pairings follow the chronology of fixtures, never names, ratings or ids.
function resolve21(w,key,rows,cuts,days,meta,fixtures,cmp=null){
 w.tie21??={};
 let job=w.tie21[key];
 if(!job){
  const frontier=[],order=[...new Set(fixtures.flatMap(f=>[f.h,f.a]))];
  for(let i=0,end;i<rows.length;i=end){
   end=i+1;
   while(end<rows.length&&(cmp?!cmp(rows[i],rows[end]):rows[i].shared21!=null&&rows[i].shared21===rows[end].shared21))end++;
   if(end-i>1&&cuts.some(k=>k>i&&k<end)){
    const cohort=new Set(rows.slice(i,end).map(r=>r.id));
    const ids=order.filter(id=>cohort.has(id));
    if(ids.length!==cohort.size)throw Error('Onvolledig programma voor beslissingsduel');
    frontier.push({at:i,ids});
   }
  }
  if(!frontier.length)return true;
  job=w.tie21[key]={ids:rows.map(x=>x.id),contested:frontier.flatMap(x=>x.ids),frontier,cuts,days,meta,round:0};
  schedule21(w,key,job);
 }
 return !!job.done;
}
function schedule21(w,key,job){
 const {meta,round,days}=job;
 const day=days[round];if(day==null||day<=w.day)throw Error('Geen geldige speeldag voor '+key);
 for(const band of job.frontier){
  const ids=band.ids;
  band.games=[];
  for(let i=0;i+1<ids.length;i+=2){
   const f=fixture(w,day,ids[i],ids[i+1],meta.type,meta.code,round,true,{tie21:key,source21:meta.source,label21:meta.label});
   band.games.push(f.id);
  }
 }
 job.due=day;
}
function settle21(w){
 for(const [key,job] of Object.entries(w.tie21||{})){
  if(job.done||job.due!==w.day)continue;
  const next=[];
  const place=(at,ids)=>{
   job.ids.splice(at,ids.length,...ids);
   if(ids.length>1&&job.cuts.some(k=>k>at&&k<at+ids.length))next.push({at,ids});
  };
  for(const {games,ids,at} of job.frontier){
   const high=[],low=[];
   for(const id of games){
    const game=w.fixtures.find(f=>f.id===id);
    if(!game?.winner)throw Error('Beslissingsduel zonder winnaar');
    high.push(game.winner);low.push(game.winner===game.h?game.a:game.h);
   }
   if(ids.length%2)(job.cuts.some(k=>k>at&&k<=at+high.length)?high:low).push(ids.at(-1));
   place(at,high);place(at+high.length,low);
  }
  job.frontier=next;job.round++;
  if(next.length)schedule21(w,key,job);else job.done=true;
 }
}
function waitOrder21(w,c){
 const ids=division(w,c,4);
 const games=w.fixtures.filter(f=>f.type==='wait'&&f.code===c);
 if(ids.length===2){
  const final=games.find(f=>!f.pool21&&!f.withdrawn22&&f.stage===1);
  if(final?.winner)return [final.winner,final.winner===final.h?final.a:final.h];
 }
 return decided21(w,'wait:'+c,table(ids,games,w.teams)).map(r=>r.id);
}
function domesticTies21(w){
 for(const c in initialCo)for(let d=0;d<=4;d++){
  const wait=d===4;
  if(wait&&division(w,c,d).length<3&&!w.fixtures.some(f=>f.code===c&&f.pool21))continue;
  const code=wait?c:c+'/'+d,source=wait?'wait':'league';
  const ff=w.fixtures.filter(f=>f.type===source&&f.code===code),key=source+':'+code;
  const rows=table(division(w,c,d),ff,w.teams,!wait,w.year);
  // Final ranking affects the merit payment in addition to sporting places.
  const cuts=rows.slice(1).map((_,i)=>i+1);
  // A full tie needs ceil(log2(n)) rounds. Leave rest after the final
  // group game and around the cup final whenever the calendar permits.
  const days=!wait||rows.length<=8?[148,153,157]:rows.length<=16?[148,152,154,157]:
   rows.length<=32?[148,151,153,155,157]:rows.length<=64?[147,148,151,153,155,157]:[147,148,149,151,153,155,157];
  resolve21(w,key,rows,cuts,days,{type:'decider',source,code,label:c+' · '+divName(d)},ff);
 }
}
function europeTies21(w,k,groups,ff){
 let pending=false;
 groups.forEach((g,i)=>{
  const games=ff.filter(f=>f.group===i);
  if(!resolve21(w,'euro:'+k+':'+i,table(g.filter(id=>!w.teams[id].pending22),games,w.teams),[groups.length===4?1:2],[100,102],{type:'decider',source:'euro',code:String(k),label:euros[k]+' · groep '+String.fromCharCode(65+i)},games))pending=true;
 });
 return pending;
}
function customTies21(w){
 const games=w.fixtures.filter(f=>f.type==='custom');
 if(!games.every(f=>f.sc))return;
 resolve21(w,'custom',table(w.custom,games,w.teams),[1],[w.day+3,w.day+6,w.day+9],{type:'decider',source:'custom',code:'Eigen competitie',label:'Titel eigen competitie'},games);
}

function ranking(w){
 // Do not reconstruct closed years from partial archives. Preserve the
 // recorded thousandths, including those published by older versions.
 const recent=w.co.slice(-5).reverse(),units=(y,c)=>Math.round((y[c]||0)*1000);
 // A separate draw only breaks complete ties. Viewing a projection never
 // advances the calendar's random stream or gives priority to a start rank.
 const draw=shuffle(Object.keys(initialCo),random(hash([w.seed,w.year,'eu-tie'].join('/'))));
 return draw.map(country=>({country,points:recent.reduce((s,y)=>s+units(y,country),0)/1000,last:recent[0][country]}))
  .sort((a,b)=>{
   if(a.points!==b.points)return b.points-a.points;
   for(const y of recent){
    const d=units(y,b.country)-units(y,a.country);
    if(d)return d;
   }
   return 0;
  });
}
// Only a ruling for the awarded season bars European qualification.
// A fresh licence after a restart never revives a withdrawn finish or
// overturns the closing decision on the previous company's ticket.
function europeanEligible44(w,id,year=w.year+1,last=null){
 const t=w.teams[id];
 if(!t||t.pending22||t.insolvent22)return false;
 const ruled=current=>disqualified(current)&&(current.licence.year==null||current.licence.year===year);
 if(ruled(t))return false;
 if(!last)return true;
 const record=last[id];
 return t.licence?.restarted43!==year&&!record?.withdrawn11&&record?.place!==null&&
  record?.admitted42!==false&&!(record&&ruled(record));
}
function europeanCandidates44(w,country,ids,winner,year=w.year+1,last=null,blocked=null){
 const mayPlay=id=>w.teams[id]?.country===country&&europeanEligible44(w,id,year,last)&&!blocked?.has(id);
 return {order:ids.filter(mayPlay),cup:winner&&mayPlay(winner)?winner:null};
}
// A single waiting club has no league result. It can still win the cup.
// The historical table used at registration already excludes that place.
function europeanOrder44(tiers){
 return (tiers[4]?.length===1?tiers.slice(0,4):tiers).flat();
}
function tickets(order,rank,cup){
 const [nc,ne,nf]=slots[rank],cl=order.slice(0,nc),rest=order.filter(x=>!cl.includes(x));
 const el=cup&&!cl.includes(cup)?[cup,...rest.filter(x=>x!==cup).slice(0,ne-1)]:rest.slice(0,ne);
 return [cl,el,rest.filter(x=>!el.includes(x)).slice(0,nf)];
}
function drawGroups(ids,teams,seed,groups=Math.ceil(ids.length/4)){
 const r=random(seed),n=groups;let best=null,cost=Infinity;
 for(let trial=0;trial<100;trial++){
  const a=shuffle(ids,r),groups=Array.from({length:n},(_,i)=>a.length===n*4?a.slice(i*4,i*4+4):a.filter((_,j)=>j%n===i));
  const clashes=groups.reduce((s,g)=>s+g.length-new Set(g.map(id=>teams[id].country)).size,0);
  if(clashes<cost){best=groups;cost=clashes}if(!clashes)break;
 }
 if(cost>0&&n>1){
  // The draw may have concentrated even when separation is possible.
  // Assign a random ordering of country blocks around a ring of groups.
  // Each delegation then has at most one club more in any one group.
  const pools=new Map();
  for(const id of best.flat()){
   const country=teams[id].country;
   if(!pools.has(country))pools.set(country,[]);
   pools.get(country).push(id);
  }
  const unavoidable=[...pools.values()].reduce((s,g)=>s+Math.max(0,g.length-n),0);
  if(cost>unavoidable){
   const order=shuffle([...pools.values()],r).flat();
   best=Array.from({length:n},(_,i)=>shuffle(order.filter((_,k)=>k%n===i),r));
  }
 }
 return best;
}
function involved(a,b){return a.h===b.h||a.h===b.a||a.a===b.h||a.a===b.a}
// A fixture newly drawn or moved into a previously available slot takes
// precedence over a friendly. Apply the same two clear days at both clubs
// as at booking, including invitations not yet accepted.
const friendlyClash=(a,b)=>Math.abs(a-b)<3;
function checkFriendly(w,official){
 if((!w.friendlyCount&&!w.invitation&&!w.friendlyRequests?.length)||!w.teams||official.day<w.day)return;
 const clashes=f=>friendlyClash(f.day,official.day)&&involved(f,official);
 const invite=w.invitation;
 if(invite&&clashes({day:invite.day,h:w.club,a:invite.club})){
  delete w.invitation;
  if(!w.unemployed20)modWorldMarket.note(w,'De uitnodiging van '+w.teams[invite.club].name+' vervalt door een officiële wedstrijd.');
 }
 if(w.friendlyRequests?.length)w.friendlyRequests=w.friendlyRequests.filter(x=>{
  if(!clashes({day:x.day,h:w.club,a:x.club}))return true;
  if(!w.unemployed20)modWorldMarket.note(w,'Het voorstel voor een oefenduel met '+w.teams[x.club].name+' vervalt door een officiële wedstrijd.');
  return false;
 });
 if(!w.friendlyCount)return;
 for(const f of w.fixtures){
  if(f.type!=='friendly'||f.sc||f.day<w.day||!clashes(f))continue;
  w.fixtures=w.fixtures.filter(x=>x!==f);w.friendlyCount--;
  if([f.h,f.a].some(id=>modWorldDeals.controls42(w,id)))modWorldMarket.note(w,
   'Het oefenduel tussen '+w.teams[f.h].name+' en '+w.teams[f.a].name+' op '+modWorldCareer.dateLabel(w,f.day)+' vervalt door een officiële wedstrijd.',[f.h,f.a].find(id=>modWorldDeals.controls42(w,id)));
 }
}
function moveLeague(w,f,day){
 while(w.fixtures.some(other=>other!==f&&!other.withdrawn22&&other.type!=='friendly'&&Math.abs(other.day-day)<2&&involved(f,other)))day++;
 f.originalDay??=f.day;f.day=day;
 checkFriendly(w,f);
}
function fixture(w,day,h,a,type,code,stage=0,ko=false,extra={}){
 const f={id:'f'+w.seq++,day,h,a,type,code,stage,ko,...extra};
 w.fixtures.push(f);
 if(type==='friendly'||type==='intl'||type==='custom')return f;
 // The second European tiebreak is unknown when call-ups postpone a
 // lower-division league match. Only move it if the tie actually occurs.
 if(type==='decider'&&f.source21==='euro'){
  for(const game of w.fixtures){
   if(game.type!=='league'||game.sc||game.withdrawn22||!game.postponedFor||
    Math.abs(game.day-day)>=2||!involved(game,f))continue;
   const old=game.day;
   moveLeague(w,game,day+2);
   if([game.h,game.a].some(id=>modWorldDeals.controls42(w,id)))modWorldMarket.note(w,
    'Competitieduel '+w.teams[game.h].name+' – '+w.teams[game.a].name+' van '+modWorldCareer.dateLabel(w,old)+' verplaatst naar '+modWorldCareer.dateLabel(w,game.day)+' wegens een Europees beslissingsduel.',[game.h,game.a].find(id=>modWorldDeals.controls42(w,id)));
  }
 }
 checkFriendly(w,f);
 return f;
}
function pairs(w,ids,day,type,code,stage,ko=true){
 const a=shuffle(ids,random(hash([w.seed,w.year,day,type,code].join('/'))));
 for(let k=0;k<a.length-1;k+=2)fixture(w,day,a[k],a[k+1],type,code,stage,ko);
}
function division(w,c,d){return Object.values(w.teams).filter(t=>t.country===c&&t.division===d&&!t.pending22).map(t=>t.id)}
function standings(w,c,d){
 if(d===4){
  const pool=division(w,c,4),ff=w.fixtures.filter(f=>f.type==='wait'&&f.code===c);
  const rows=decided21(w,'wait:'+c,table(pool,ff,w.teams));
  if(pool.length===2&&ff.some(f=>!f.pool21&&!f.withdrawn22&&f.winner&&f.stage===1)){
   const winner=ff.find(f=>!f.pool21&&!f.withdrawn22&&f.winner&&f.stage===1).winner;
   for(const r of rows)delete r.shared21;
   rows.sort((a,b)=>Number(b.id===winner)-Number(a.id===winner));
  }
  return rows;
 }
 const code=c+'/'+d;return decided21(w,'league:'+code,table(division(w,c,d),w.fixtures.filter(f=>f.type==='league'&&f.code===code),w.teams,d<4,w.year))}
// Registration is exclusive: a club in preparation may trade, but has no
// cup bye or promotion rights. Only regenerate the unplayed national draw.
// A borrowed player is registered here. Outgoing loans live at the
// borrowing club. A player cannot count for both.
const venue42=t=>!!t&&!['stand','medical','training'].some(k=>t.absent9?.includes(k));
const openingDraw42=(f,t)=>f.code===t.country&&(f.type==='wait'||f.type==='cup'&&f.stage===0);
function registrationGap42(w,t){
 if(!venue42(t))return Infinity;
 return Math.max(0,5-t.roster.filter(p=>modWorldEmergency.registered(t,p)&&!(p.injuredUntil>w.day||p.suspended20>w.day)).length);
}
function eligible22(w,t){return registrationGap42(w,t)===0}
// A club may still assemble the five. Only enrol22 admits them.
function registrationPeriod30(w,country){
 return !w.finished&&!w.custom&&w.registered42!==w.year&&w.day<cupDays[0]&&
  !w.fixtures.some(f=>f.sc&&openingDraw42(f,{country}));
}
function registrationOpen42(w,t){
 return !!t?.pending22&&!t.insolvent22&&t.founded21?.wait42!==w.year&&t.division===4&&
  w.teams[t.id]===t&&venue42(t)&&registrationPeriod30(w,t.country);
}
function enrol22(w,t){
 if(!registrationOpen42(w,t)||!eligible22(w,t))return false;
 delete t.pending22;delete t.insolvent22;
 w.fixtures=w.fixtures.filter(f=>!openingDraw42(f,t));
 waitSetup21(w,t.country);
 modWorldDeals.news20(w,'Competitie',t.name+' is ingeschreven voor de wachtcompetitie en de beker van '+t.country+'.',t.id);
 return true;
}
// Plan every division against the same immutable finish. A financial exit
// already consumes a relegation place. A forced mover cannot move again.
function placement11(w,t,from,reason,source,year=w.year){
 const event={year,day:w.day,country:t.country,id:t.id,from,to:t.division,reason,source};
 (w.placements11??=[]).push(event);
 modWorldDeals.news20(w,'Competitie',t.name+' · '+reason,t.id);
}
function reseat11(w,positions){
 if(w.reseated42===w.year)return;
 for(const p of Object.values(positions))p.sport42??=p.next;
 const exits=new Map((w.withdrawals22||[]).filter(x=>x.year===w.year).map(x=>[x.club,x.division]));
 const original=t=>positions[t.id]?.division??exits.get(t.id)??t.division;
 const next=w.year+1;
 for(const [country,tiers] of Object.entries(w.pyramid)){
  const local=Object.values(w.teams).filter(t=>t.country===country).sort((a,b)=>a.id.localeCompare(b.id));
  const forced=local.filter(t=>disqualified(t)||exits.has(t.id));
  const provisional=new Map(local.map(t=>[t.id,positions[t.id]?.sport42??t.division]));
  for(const t of local){
   const from=original(t);
   t.division=t.pending22||exits.has(t.id)||t.licence?.action==='bankrupt'?4:
    t.licence?.action==='drop'?Math.min(4,from+1):from;
   if(forced.includes(t))placement11(w,t,from,t.licence?.action==='bankrupt'?
    'Faillissement. De competitieplaats vervalt.':t.licence?.action==='refuse'?'Licentie geweigerd voor promotie en Europees voetbal.':from===4?'Geen recht op promotie door de licentie-uitspraak.':
    'Licentiebesluit vanuit '+divName(from)+' naar '+divName(t.division)+'.',undefined,next);
  }
  for(let d=0;d<4;d++){
   const eligible=(id,level)=>{
    const t=w.teams[id];
    return t&&!t.pending22&&original(t)===level&&t.division===level&&!disqualified(t)&&!positions[id]?.uncontested22;
   };
   const incumbents=tiers[d].filter(id=>w.teams[id]?.division===d&&!w.teams[id].pending22);
   const candidates=tiers[d+1].filter(id=>eligible(id,d+1));
   const playoff=w.fixtures.find(f=>f.type==='playoff'&&f.code===country&&f.stage===d);
   const rights=[];
   if(tiers[d+1].length>=2&&eligible(tiers[d+1][0],d+1))rights.push(tiers[d+1][0]);
   if(playoff&&playoff.winner===playoff.a&&eligible(playoff.a,d+1))rights.push(playoff.a);
   // Financial relegations and withdrawals have priority over the bottom
   // sporting place. Keep the play-off result whenever a place is at stake.
   const occupied=local.filter(t=>t.division===d&&!t.pending22).length;
   const up=Math.min(candidates.length,Math.max(8-occupied,rights.length));
   const down=Math.max(0,occupied+up-8);
   const promoted=rights.concat(candidates.filter(id=>!rights.includes(id))).slice(0,up);
   const relegated=incumbents.slice().reverse();
   if(down&&playoff&&promoted.includes(playoff.a)&&relegated.includes(playoff.h)){
    // If the direct place has already gone to an exit, the losing host
    // remains liable for the separate play-off place.
    relegated.splice(relegated.indexOf(playoff.h),1);relegated.unshift(playoff.h);
   }
   for(const id of relegated.slice(0,down))w.teams[id].division=d+1;
   for(const id of promoted)w.teams[id].division=d;
  }
  // Attribute a change to the actual right that fell vacant in that
  // division. A reprieved relegation candidate leaves a new vacancy one
  // tier down. The first displaced bottom place precedes a play-off place.
  const source=new Map();
  for(let d=0;d<4;d++){
   const here=t=>!t.pending22&&t.division===d;
   const before=t=>provisional.get(t.id)===d;
   const place=t=>positions[t.id]?.place??Infinity;
   const vacated=local.filter(t=>before(t)&&!here(t))
    .sort((a,b)=>original(a)-original(b)||place(a)-place(b));
   const arrivals=local.filter(t=>here(t)&&!before(t)&&!forced.includes(t))
    .sort((a,b)=>original(a)-original(b)||(original(a)===d?place(b)-place(a):place(a)-place(b)));
   arrivals.forEach((t,i)=>{if(vacated[i])source.set(t,vacated[i])});
  }
  for(const t of local){
   const record=positions[t.id],from=original(t);
   if(!record||forced.includes(t)||provisional.get(t.id)===t.division)continue;
   const cause=source.get(t);
   if(cause)record.vacancy=cause.id;
   const reason=t.division<from?'Extra promotie naar '+divName(t.division)+' op basis van plaats '+record.place+'.':
    t.division===from?'Behoud van de plaats in '+divName(from)+' na de licentiecontrole.':
    'Degradatie naar '+divName(t.division)+' volgens de definitieve bezetting.';
   placement11(w,t,from,reason,cause?.id,next);
  }
  for(const t of local)if(positions[t.id])positions[t.id].next=t.division;
 }
 w.reseated42=w.year;
}

// Vacancies are not a source of players or capital. A short division
// uses the existing double round robin with byes on odd field sizes.
function completeField11(w,c,last={}){
 for(let d=0;d<4;d++){
  const places=8-division(w,c,d).length;
  if(places<=0)continue;
  const prior=id=>last[id].division*100+last[id].place;
  const successors=division(w,c,d+1).filter(id=>last[id]&&!last[id].uncontested22&&last[id].division<=d+1&&!disqualified(w.teams[id])&&
   !['drop','bankrupt','refuse'].includes(last[id].licence?.action)).sort((a,b)=>prior(a)-prior(b));
  for(let k=0;k<places;k++){
   const id=successors[k];
   if(!id)break;
   const t=w.teams[id],r=last[id];
   t.division=r.next=d;r.admitted42=true;
   if(w.history[0]?.club===id)w.history[0].nextDivision=d;
   placement11(w,t,r.division,(d===r.division?'Behoud van de plaats in ':'Extra promotie naar ')+divName(d)+' na de inschrijvingscontrole.');
  }
 }

}
// Rehearse registration on detached records. Hold the other applicants,
// current contracts and prices fixed. No draw, signature or cash posting.
function registrationBudget43(w,t){
 if(w.custom||!t||t.insolvent22||t.outside42||!w.strength?.[t.country])return null;
 const F=modWorldFinance,round=F.round9;
 const later=w.finished||w.day>17||w.registered42===w.year||t.founded21?.wait42===w.year;
 const year=w.year+Number(later);
 function scenario(active){
  const trial={...t,division:active?t.division:4,pending22:!active,site37:t.site37&&{...t.site37}};
  // A subsequent year has no confirmed schedule or new wage contribution.
  // Show the annual difference in recurring obligations at current rates.
  if(later){
   const b=F.settlement(w,trial,null,1,true);
   const staff=Math.round(F.marketIncome(w,trial,trial.division,true)*(.008+t.manager*.000067));
   return {...b,staff,licence:F.licenceCost42,net:round(b.income-b.operating-b.maintenance-staff-F.licenceCost42)};
  }
  const teams={};
  for(const a of Object.values(w.teams)){
   const record=a===t?trial:{...a,site37:null};
   // The opening quote assumes collection of licences still due on day 1.
   if(w.day<=1&&a.licenceYear9!==w.year&&!a.insolvent22)
    record.flows={...a.flows,licence9:-F.licenceCost42};
   teams[a.id]=record;
  }
  const view={...w,teams,day:17};
  if(trial.site37)delete trial.site37.desk42;
  F.groundYear42(view,true);
  const local={...w,teams},b=F.settlement(local,trial),quote=F.budgetForecast(local,trial);
  const staff=Math.round(F.marketIncome(local,trial)*(.008+t.manager*.000067));
  const sponsor=F.sponsor9(local,trial),gate=F.gatePlan41(local,trial,true);
  const closing=round(quote.closing+gate);
  return {...b,staff,licence:quote.licence,payroll:quote.remaining11,sponsor,gate,closing,prudent29:round(quote.prudent29+gate),
   net:round(b.income-b.operating-b.maintenance-staff-quote.licence)};
 }
 const entered=scenario(true),absent=scenario(false);
 return {year,later,entered,absent,difference:round(later?entered.net-absent.net:entered.closing-absent.closing)};
}
// The previous season supplies the actual finalists. A double passes the
// domestic place to the league runner-up. No reserve by club strength or ID.
function supercup49(w,country=null){
 const code=country?'Supercup '+country:'Europese Supercup',last=w.history?.[0];
 const fixture=w.fixtures.find(f=>f.type==='supercup'&&f.code===code);
 const missing='Er zijn nog geen twee titelhouders uit het vorige seizoen.';
 if(!last||last.year!==w.year-1)return {code,fixture,reason:missing};
 const champions=last.champions||{},cups=last.winners||{},clubs=last.clubs||{};
 const a=country?champions[country]:cups[euros[0]],b=cups[country||euros[1]];
 if(!a||!b)return {code,fixture,reason:missing};
 const runner=country&&a===b;
 const second=runner?Object.keys(clubs).find(id=>w.teams[id]?.country===country&&clubs[id].division===0&&clubs[id].place===2):b;
 const ids=[a,second];
 const admitted=id=>{
  const t=w.teams[id],r=clubs[id];
  if(!t||t.pending22||t.insolvent22||t.licence?.restarted43===w.year||r?.withdrawn11||r?.admitted42===false)return false;
  return country?t.country===country:europeanEligible44(w,id,w.year,clubs);
 };
 const reason=!second||second===a?'Er is geen tweede gerechtigde club.':
  !ids.every(admitted)?'Een van de deelnemers is niet toegelaten.':'';
 return {code,fixture,ids,runner,reason};
}
function scheduleSupercups49(w){
 if(w.day!==17||w.custom||w.year<2||w.registered42===w.year)return;
 for(const country of [...Object.keys(initialCo),null]){
  const {code,fixture,ids,reason}=supercup49(w,country);
  if(fixture||reason)continue;
  // Day 20 can still receive an extra cup preliminary, day 37 starts
  // Europe. Leave two clear days at both clubs, including friendlies.
  const preferred=country?23:31,match={h:ids[0],a:ids[1]};
  const days=Array.from({length:12},(_,k)=>23+k).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
  const others=w.fixtures.filter(f=>!f.withdrawn22&&involved(f,match));
  const available=days.find(day=>!others.some(f=>friendlyClash(f.day,day)));
  if(available)pairs(w,ids,available,'supercup',code,5);
 }
}
function registration22(w){
 const news=[],affected=new Set(),review=new Set(),last=w.history[0]?.clubs||{};
 for(const t of Object.values(w.teams)){
  const relevant=modWorldDeals.controls42(w,t);
  if(t.pending22){
   if(t.founded21?.wait42===w.year){if(relevant)news.push(t.name+' gebruikt dit seizoen voor de opbouw. Inschrijving is volgend seizoen mogelijk.');continue}
   if(enrol22(w,t)){
    if(relevant)news.push(t.name+' doet mee aan de wachtcompetitie.');
   }else if(relevant)news.push(t.name+' is bij de controle niet toegelaten. Bekijk in de kalender wat dit betekent voor de wachtcompetitie.');
  }else if(!eligible22(w,t)){
   affected.add(t.country);
   const from=t.division;
   t.pending22=true;t.division=4;
   if(last[t.id]){
    last[t.id].next=4;last[t.id].admitted42=false;
    if(w.history[0].club===t.id)w.history[0].nextDivision=4;
   }
   placement11(w,t,from,'Inschrijving geweigerd wegens ontbrekende spelers of basisvoorzieningen.');
   if(w.entries?.some(g=>g.includes(t.id)))review.add(t.country);
   const msg=t.name+' mist de licentie. Vereist zijn vijf inzetbare spelers, stadion, trainingsveld en medische zorg.';
   modWorldDeals.news20(w,'Competitie',msg,t.id);
   if(relevant)news.push(msg);
  }
 }
 for(const c of affected){
  // Withdrawals precede every official match. Use only a previous sporting
  // finish to succeed a withdrawing club. No first-year administrative seed.
  completeField11(w,c,last);
  w.fixtures=w.fixtures.filter(f=>f.sc||!(f.type==='league'&&f.code.startsWith(c+'/')||
    ['cup','wait'].includes(f.type)&&f.code===c||f.type==='friendly'&&(w.teams[f.h]?.pending22||w.teams[f.a]?.pending22)));
  leagueSetup22(w,c);waitSetup21(w,c);
 }
 if(review.size)replaceEurope11(w,last);
 scheduleSupercups49(w);
 modWorldFinance.groundYear42(w,true);
 return news;
}
function qualifyingField(w,wait,size){
 // If more than 64 clubs enter, reduce to 64 first and play the
 // second qualifier on day 20. Both dates precede the regular calendar.
 const excess=Math.max(0,size-(size>64?64:32));
 const priority=id=>{
  const r=w.history[0]?.clubs?.[id];
  return (r?.division??4)*1000+(r?.place||999);
 };
 const field=(size>64?wait.slice().sort((a,b)=>priority(b)-priority(a)):wait).slice(0,excess*2);
 return {field,priority,excess};
}
// A recruit can supply the fifth eligible player before registration closes.
// Forecast only dates which enrol22 would schedule on admission, keeping
// other applicants and qualification fixed. No opponents, byes, proceeds
// or later knockout results are invented. The actual decision stays live.
function entryDates(w,t,p){
 if(!t?.pending22||t.withdrawn22===w.year||t.roster.some(x=>x.id===p.id)||
    !registrationOpen42(w,t)||registrationGap42(w,t)!==1||!eligible22(w,{...t,roster:[...t.roster,p]}))return [];
 const clubs=Object.values(w.teams).filter(x=>x.country===t.country&&(!x.pending22||x===t));
 const wait=clubs.filter(x=>x.division===4).map(x=>x.id);
 const {field}=qualifyingField(w,wait,clubs.length);
 const {days,lists}=waitRounds42(wait,clubs.length,w.year);
 const dates=days.filter((_,k)=>wait.length===2||lists[k].some(pair=>pair.includes(t.id)));
 if(field.includes(t.id))dates.unshift(cupDays[0]);
 return dates;
}
function waitSetup21(w,c){
 const wait=division(w,c,4);
 const size=Object.values(w.teams).filter(t=>t.country===c&&!t.pending22).length;
 const {field,priority,excess}=qualifyingField(w,wait,size);
 for(let d=3;d>=0&&field.length<excess*2;d--){
  const ids=shuffle(division(w,c,d).sort(),random(hash([w.seed,w.year,c,d,'beker'].join('/')))).sort((a,b)=>priority(b)-priority(a));
  field.push(...ids.slice(0,excess*2-field.length));
 }
 pairs(w,field,cupDays[0],'cup',c,0);
 const {lists,days}=waitRounds42(wait,size,w.year);
 if(wait.length>=3){
  lists.forEach((list,k)=>{
   list.forEach(([h,a])=>fixture(w,days[k],h,a,'wait',c,k,false,{pool21:true}));
  });
 }else if(wait.length===2){
  const first=fixture(w,days[0],wait[0],wait[1],'wait',c,0);
  fixture(w,days[1],wait[1],wait[0],'wait',c,1,true,{leg:first.id});
 }
}
// The waiting competition has no draw. The same schedule can therefore
// supply projected playing dates without creating fixtures or a cup tie.
function waitRounds42(wait,size,year){
 if(wait.length<2)return {lists:[],days:[]};
 if(wait.length===2)return {lists:[],days:[153,157]};
 let lists=rounds(wait);
 const dates=leagueDays.slice();
 if(lists.length>dates.length)dates.push(22,31,45,58,86,99,114,124,137);
 if(lists.length>dates.length)for(let day=size>64?21:20;day<=146;day++){
  if(!dates.includes(day)&&!cupDays.includes(day)&&!euDays.includes(day))dates.push(day);
 }
 dates.sort((a,b)=>a-b);
 if(lists.length>dates.length){
  // A mass restart can exceed the number of dates for two legs. Play
  // every opponent once, with at most one home/away game difference.
  const n=wait.length;
  const index=new Map(wait.map((id,i)=>[id,i]));
  lists=rounds(wait,false).map(round=>round.map(([h,a])=>{
   const delta=(index.get(a)-index.get(h)+n)%n;
   const home=2*delta===n?index.get(h)<index.get(a):2*delta<n;
   return home===(year%2===1)?[h,a]:[a,h];
  }));
 }
 if(lists.length>dates.length||size>128)throw Error('Te weinig vrije speeldagen voor de wachtcompetitie.');
 return {lists,days:lists.map((_,k)=>dates[Math.round(k*(dates.length-1)/(lists.length-1))])};
}
function leagueSetup22(w,c){
  for(let d=0;d<4;d++){
   const ids=shuffle(division(w,c,d),random(hash([w.seed,w.year,c,d].join('/'))));
   rounds(ids).forEach((list,k)=>list.forEach(([h,a])=>fixture(w,d>0?({2:41,5:70,8:96}[k]??leagueDays[k]):leagueDays[k],h,a,'league',c+'/'+d,k)));
  }
}
function setupSeason(w){
 w.tie21={};w.euroByes22={};w.cupByes22={};
 w.seq=0;w.fixtures=[];w.day=0;w.finished=false;w.euroGroups=[];w.winners={};w.pyramid={};w.friendlyCount=0;w.natGroups={};
 for(const c of Object.keys(initialCo)){
  completeField11(w,c,w.history[0]?.clubs||{});
  leagueSetup22(w,c);waitSetup21(w,c);
 }
 (w.entries||[]).forEach((ids,k)=>drawCup49(w,ids,k));
 modWorldFinance.groundYear42(w);
}
function drawCup49(w,ids,k){
 const groups=drawGroups(ids,w.teams,hash(w.seed+'/'+w.year+'/'+k),k?2:4);
 w.euroGroups[k]=groups;
 groups.forEach((g,gi)=>rounds(g,false).forEach((list,j)=>list.forEach(([h,a])=>fixture(w,euDays[j],h,a,'euro',String(k),j,false,{group:gi}))));
}
function afterDomestic(w,day){
 const active=id=>w.teams[id]&&!w.teams[id].pending22;
 const walkovers=(w.withdrawals22||[]).filter(x=>x.year===w.year).flatMap(x=>x.voided);
 const advancers=(type,code,stage)=>walkovers.filter(f=>f.code===code&&f.type===type&&f.stage===stage&&active(f.winner)).map(f=>f.winner);
 for(const c of Object.keys(initialCo)){
  const extraGame=f=>f.day===20&&f.type==='cup'&&f.code===c;
  const extra=day===37&&(w.fixtures.some(extraGame)||walkovers.some(extraGame));
  const cix=extra?0:cupDays.indexOf(day);
  if(cix>=0){
   // The two possible preliminaries share stage zero. A walkover from
   // the first draw must not qualify a second time after the second draw.
   const current=f=>f.type==='cup'&&f.code===c&&f.stage===cix&&(!cix?(extra?f.day===20:f.day!==20):true);
   const f=w.fixtures.filter(current).concat(walkovers.filter(current));
   let winners=f.map(x=>x.winner).filter(active);
   if(cix===0&&!extra){
    const inPre=new Set([...winners,...f.flatMap(x=>[x.h,x.a])]);
    winners=winners.concat(Object.values(w.teams).filter(t=>t.country===c&&!t.pending22&&!inPre.has(t.id)).map(t=>t.id));

   }
   if(cix<5){
    // If fewer than 32 clubs remain, give the highest finishers byes.
    // Carry them forward explicitly, so no club falls out of the bracket.
    const byes=(w.cupByes22??={});
    if((cix||extra)&&byes[c])winners.push(...byes[c].filter(active));
    const another=cix===0&&!extra&&winners.length>32;
    const target=another?32:2**(4-cix);
    const n=Math.max(0,2*(winners.length-target));
    if(n<winners.length){
     const score=id=>{const r=w.history[0]?.clubs?.[id];return (r?.division??w.teams[id].division)*100+(r?.place||99)};
     winners.sort((a,b)=>score(b)-score(a));
    }
    byes[c]=winners.slice(n);
    pairs(w,winners.slice(0,n),another?20:cupDays[cix+1],'cup',c,another?0:cix+1);
   }
   else if(winners[0])w.winners[c]=winners[0];
   else if(w.cupByes22?.[c]?.length===1){
    const contested=f=>f.type==='cup'&&f.code===c;
    if(w.fixtures.some(contested)||walkovers.some(contested))w.winners[c]=w.cupByes22[c][0];
   }
  }
  if(day===157){
   const wait=waitOrder21(w,c);
   const tabs=Array.from({length:4},(_,d)=>standings(w,c,d).map(t=>t.id)).concat([wait]);
   w.pyramid[c]=tabs;
   for(let d=0;d<4;d++)if(tabs[d][6]&&tabs[d+1][1])fixture(w,161,tabs[d][6],tabs[d+1][1],'playoff',c,d,true);
  }
 }
 const j=day===102?2:euDays.indexOf(day);
 if(j>=0)w.euroGroups.forEach((groups,k)=>{
  const code=String(k),ff=w.fixtures.filter(f=>f.type==='euro'&&f.code===code);
  if(j===2){
   if(ff.some(f=>f.stage===3)||w.euroByes22?.[k]||europeTies21(w,k,groups,ff))return;
   (w.euroByes22??={})[k]=[];
   const ranks=groups.map((g,i)=>decided21(w,'euro:'+k+':'+i,table(g.filter(id=>!w.teams[id].pending22),ff.filter(f=>f.group===i),w.teams)).map(r=>r.id));
   const teams=ranks.length===4?ranks.map(r=>r[0]):[ranks[0][0],ranks[1][1],ranks[1][0],ranks[0][1]];
   for(let i=0;i<4;i+=2){
    if(!teams[i]||!teams[i+1]){
     const survivor=teams[i]||teams[i+1];
     if(survivor)w.euroByes22[k].push(survivor);
     continue;
    }
    const first=fixture(w,euDays[3],teams[i+1],teams[i],'euro',code,3);
    fixture(w,euDays[4],teams[i],teams[i+1],'euro',code,4,true,{leg:first.id});
   }
  }
  if(j===4){
   const wins=ff.filter(f=>f.stage===4).map(f=>f.winner).concat(advancers('euro',code,4),w.euroByes22?.[k]||[]).filter(active);
   if(wins.length===2)fixture(w,euDays[5],wins[0],wins[1],'euro',code,5,true);
   else if(wins.length===1)w.winners[euros[k]]=wins[0];
  }
  if(j===5){
   const winner=ff.find(f=>f.stage===5)?.winner||advancers('euro',code,5)[0];
   if(winner)w.winners[euros[k]]=winner;
  }
 });
}
// One unit of European attention is a top competition result.
// Draws dilute the season's signal. Administrative scores have no audience.
// Keep the cup weights in sync with the sporting coefficient, without
// its entry, qualification and round bonuses.
const europeanWeight44=[20,12,7];
function television44(w){
 const previous=w.tv44,markets={};
 for(const country in initialCo){
  const old=previous?.markets?.[country];
  const recent=(old?.recent||[]).filter(r=>r.year<w.year&&r.year>w.year-5);
  recent.push({year:w.year,games:0,wins:0,losses:0,units:0});
  markets[country]={recent,before:old?(previous.year===w.year+1?old.before:old.position):0};
 }
 for(const f of w.fixtures){
  // A later withdrawal marks previously played fixtures withdrawn22.
  // They were broadcast. Cancelled fixtures have no score or are removed.
  if(f.type!=='euro'||!f.sc||f.forfeit14)continue;
  const weight=europeanWeight44[f.code];
  const a=markets[w.teams[f.h]?.country]?.recent.at(-1),b=markets[w.teams[f.a]?.country]?.recent.at(-1);
  if(!weight||!a||!b||a===b)continue;
  a.games++;b.games++;
  const result=result44(f,0);
  if(!result)continue;
  (result>0?a:b).wins++;
  (result>0?b:a).losses++;
  a.units+=result*weight;b.units-=result*weight;
 }
 // Equal exposure per actual match, not per ticket. One season has one
 // fifth of a cycle's weight. Three clubs with three group games each
 // are the smallest regular field. Do not extrapolate a single result.
 for(const m of Object.values(markets))
  m.position=m.recent.reduce((s,r)=>s+r.units/(20*Math.max(9,r.games)),0)/5;
 return {year:w.year+1,markets};
}
// Optional club totals are accumulated in the same integer twentieths.
 // They are a view of the current competition, never written into a save.
function europeContribution(w,clubs=null){
 if(!w.euroGroups.length)return null;
 const points=Object.fromEntries(Object.keys(initialCo).map(c=>[c,0])),counts={...points};
 const gain=(id,p,kind='results')=>{
  points[w.teams[id].country]+=p;
  const row=clubs?.get(id);
  if(row){row[kind]+=p;row.units+=p}
 };
 w.euroGroups.forEach((groups,k)=>{
  // Integer twentieths through the last game, then a single half-up division.
  const mult=europeanWeight44[k],bonus=[40,20,10][k];
  const exits=(w.withdrawals22||[]).filter(x=>x.year===w.year&&x.cup===k).map(x=>x.club);
  for(const id of groups.flat().concat(exits)){
   const country=w.teams[id].country;
   counts[country]++;
   clubs?.set(id,{country,cup:k,exit:exits.includes(id),entry:0,results:0,rounds:0,title:0,units:0});
   if(!k)gain(id,40,'entry');
  }
  for(const f of w.fixtures.filter(f=>f.type==='euro'&&f.code===String(k)&&f.sc)){
   const [a,b]=f.sc;if(!f.forfeit14?.double){gain(f.h,mult*(a>b?2:a===b?1:0));gain(f.a,mult*(b>a?2:b===a?1:0))}
   if([3,5].includes(f.stage)){gain(f.h,bonus,'rounds');gain(f.a,bonus,'rounds')}
   if(f.stage===5&&f.winner)gain(f.winner,bonus,'title');
  }
 });
 for(const c in points)points[c]=counts[c]?Math.floor((100*points[c]+counts[c])/(2*counts[c]))/1000:0;
 return points;
}
// Domestic successors already own their predecessor's exact seat. Among
// the remaining cross-border replacements, keep every unaffected fixture
// and find as many distinct countries per group as those vacancies allow.
function fillVacancies49(w,groups,vacant,arrivals,ledger){
 const country=id=>w.teams[id].country;
 const open=groups.map(group=>({
  fixed:new Set(group.filter(id=>!vacant.includes(id)).map(country)),
  vacancies:group.filter(id=>vacant.includes(id)),
  guests:[]
 }));
 // Each incoming country can take one free seat per group. An alternating
 // path moves only new guests, never a club with a confirmed opponent.
 function place(id,seen){
  const options=open.filter(g=>g.vacancies.length&&!seen.has(g)&&!g.fixed.has(country(id))&&
   !g.guests.some(other=>country(other)===country(id)));
  const free=options.find(g=>g.guests.length<g.vacancies.length);
  if(free){free.guests.push(id);return true}
  for(const g of options){
   seen.add(g);
   const i=g.guests.findIndex(other=>place(other,seen));
   if(i>=0){g.guests[i]=id;return true}
  }
  return false;
 }
 for(const id of arrivals)if(!ledger.has(id))place(id,new Set());
 for(const g of open)g.guests.forEach((id,i)=>{
  const source=g.vacancies[i];
  ledger.set(id,source);vacant.splice(vacant.indexOf(source),1);
 });
}
// Allocate from the sporting finish, with the coefficient order frozen on
// qualification day. A later registration failure cascades through tickets,
// rather than assigning a Champions League berth straight to the first reserve.
function europeanField11(w,countries,tiers,winners,year,preview=false,previous=null,last=null,changes=null){
 const initialField=[[],[],[]],redistributed=new Set();
 const entries=[[],[],[]],spares=[],shortages=[0,0,0];
 countries.forEach((c,i)=>{
  const ids=europeanOrder44(tiers[c]),winner=w.teams[winners[c]]?.country===c?winners[c]:null;
  const initial=tickets(ids,i,winner);
  const {order:valid,cup}=europeanCandidates44(w,c,ids,winner,year,last);
  const groups=tickets(valid,i,cup);
  const assigned=new Set(groups.flat());
  spares.push(valid.filter(id=>!assigned.has(id)));
  groups.forEach((arr,k)=>{
   entries[k].push(...arr);
   shortages[k]+=slots[i][k]-arr.length;
   initialField[k].push(...initial[k]);
  });
 });
 // If an entire association lacks eligible successors, release the place
 // in coefficient order. Never duplicate a participant or invent a result.
 for(let k=0;k<3;k++){
  while(shortages[k]>0&&spares.some(a=>a.length)){
   for(const queue of spares){
    if(!queue.length||!shortages[k])continue;
    const id=queue.shift();
    redistributed.add(id);
    entries[k].push(id);shortages[k]--;
   }
  }
 }
 // Record an individual predecessor for each seat. A subsequent
 // registration review compares with the already awarded field. It
 // must not announce changes from the previous hearing a second time.
 if(!preview)entries.forEach((ids,k)=>{
  const prior=previous?.[k]||initialField[k];
  const vacant=prior.filter(id=>!ids.includes(id));
  const arrivals=ids.filter(id=>!prior.includes(id));
  const ledger=new Map();
  for(const id of arrivals){
   const index=vacant.findIndex(source=>w.teams[source]?.country===w.teams[id].country);
   if(index>=0)ledger.set(id,vacant.splice(index,1)[0]);
  }
  if(changes&&prior.length===ids.length&&vacant.length>1)fillVacancies49(w,w.euroGroups[k],vacant,arrivals,ledger);
  for(const id of arrivals){
   const t=w.teams[id],source=ledger.get(id)??vacant.shift();
   if(changes&&source)changes[k].set(source,id);
   const reason=redistributed.has(id)?'Vrijgekomen Europees ticket voor '+euros[k]+' volgens de landenranglijst.':
    'Opvolger voor '+euros[k]+' volgens de geschoonde eindstand en bekeruitslag.';
   placement11(w,t,t.division,reason,source,year);
  }
 });
 return entries;
}
function replaceEurope11(w,last){
 // Older saves did not persist the previous coefficient order. Their
 // Conference list has one entry per country in qualification order.
 const prior=(w.entries[2]||[]).map(id=>w.teams[id]?.country);
 const countries=w.euOrder11??=(prior.length===slots.length&&new Set(prior).size===slots.length&&prior.every(c=>initialCo[c])?
  prior:ranking(w).map(r=>r.country));
 const tiers=Object.fromEntries(countries.map(c=>[c,[Object.keys(last).filter(id=>w.teams[id]?.country===c&&!last[id].uncontested22)
  .sort((a,b)=>last[a].division-last[b].division||last[a].place-last[b].place)]]));
 const old=w.entries,seats=old.map(()=>new Map());
 const entries=w.entries=europeanField11(w,countries,tiers,w.history[0]?.winners||{},w.year,false,old,last,seats);
 entries.forEach((g,k)=>{
  // Only a changed field size requires a fresh draw, and only for that cup.
  if(g.length!==old[k].length){
   w.fixtures=w.fixtures.filter(f=>f.type!=='euro'||f.code!==String(k)||f.sc);
   drawCup49(w,g,k);return;
  }
  const changes=seats[k];
  if(!changes.size)return;
  w.euroGroups[k]=w.euroGroups[k].map(group=>group.map(id=>changes.get(id)||id));
  for(const f of w.fixtures)if(f.type==='euro'&&f.code===String(k)&&!f.sc){
   f.h=changes.get(f.h)||f.h;f.a=changes.get(f.a)||f.a;
  }
 });
}
function qualifying28(w){
 return europeanField11(w,ranking(w).map(r=>r.country),w.pyramid,w.winners,w.year+1,true);
}
function updateEurope(w){
 const countries=w.euOrder11=ranking(w).map(r=>r.country);
 const entries=europeanField11(w,countries,w.pyramid,w.winners,w.year+1);
 const points=europeContribution(w);
 if(!w.custom&&w.tv44?.year!==w.year+1)w.tv44=television44(w);
 if(points){w.co.push(points);w.co=w.co.slice(-5)}
 // Save the final list with the draw seed for the *qualification*
 // season. These ranks do not change the tickets just earned above.
 const record=w.history?.[0];
 if(record?.year===w.year&&!w.custom){
  record.countries44=ranking({year:w.year+1,seed:w.seed,co:w.co}).map(({country,points:total},i)=>
   [country,total,points?.[country]??null,...slots[i]]);
 }
 w.entries=entries;
}
return {supercup49,registrationPeriod30,entryDates,friendlyClash,moveLeague,television44,europeanEligible44,europeanCandidates44,europeanOrder44,result44,points44,registrationBudget43,waitRounds42,qualifying28,reseat11,completeField11,registrationGap42,eligible22,registrationOpen42,registration22,enrol22,waitSetup21,waitOrder21,resolve21,decided21,settle21,customTies21,domesticTies21,afterDomestic,cupDays,divName,division,drawGroups,euDays,europeContribution,euros,fixture,initialCo,leagueDays,pairs,ranking,rounds,setupSeason,slots,standings,table,tickets,updateEurope};
})();
