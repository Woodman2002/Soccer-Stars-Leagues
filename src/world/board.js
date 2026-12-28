// world/board.js
const modWorldBoard=(()=>{
const {buildingProposal,buildFacility}=modWorldFacilities;
const {standings}=modWorldCompetitions;
const {quality,valueFrom,overall}=modCorePlayers;
const {hash,clamp}=modCoreRandom;
const {note}=modWorldMarket;

const {budgetForecast}=modWorldFinance;
const {ranking,tickets}=modWorldCompetitions;
const {disqualified}=modWorldLicence;
const {random}=modCoreRandom;
function projected(w,t){
 const ids=w.pyramid[t.country]?.[t.division],place=ids?.indexOf(t.id)+1;
 const match=w.fixtures.find(f=>f.type==='playoff'&&[f.h,f.a].includes(t.id));
 const contested=t.division<3||w.pyramid[t.country]?.[4]?.length>=2;
 const up=t.division>0&&(t.division<4||contested)&&(place===1||match?.a===t.id&&match.winner===t.id);
 const down=t.division<4&&contested&&(place===8||match?.h===t.id&&match.winner===match.a);
 const eligible=id=>w.teams[id]&&!disqualified(w.teams[id]),cup=w.winners[t.country];
 const europe=!!ids&&tickets(w.pyramid[t.country].flat().filter(eligible),ranking(w).findIndex(x=>x.country===t.country),eligible(cup)?cup:null).flat().includes(t.id);
 return {up,down,europe};
}
// This draw is local to the club and year. The full career still consumes
// exactly the same random choices for the manager's secondary goals.
function openingGoal45(w,t){
 const r=random(hash([w.seed,t.id,w.year,'plan15'].join('/'))),teams=Object.values(w.teams).filter(x=>x.country===t.country&&x.division===t.division);
 const power=x=>x.roster.map(overall).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)/5;
 const recent=x=>w.history.slice(0,2).reduce((sum,h)=>{const a=h.clubs?.[x.id];return sum+(a?.division===t.division?(4.5-a.place)*.22:0)},0);
 const score=x=>power(x)*.8+x.prestige*.2+recent(x)+clamp(x.cash/valueFrom(power(x))-1.6,-2,2)*.7;
 teams.sort((a,b)=>score(b)-score(a));
 const place=teams.indexOf(t)+1,wait=t.division===4,q=power(t);
 const pick=arr=>arr[Math.floor(r()*arr.length)],goal=(type,label,target=1)=>({type,label,target});
 const top=wait?1:clamp(place-(place>=3&&place<=5&&t.board20?.ambition>.78&&score(teams[place-2])-score(t)<3?1:0)+(place===1&&teams[1]&&score(t)-score(teams[1])<3?1:place<5&&r()<.4?1:0),1,6);
 const pts=clamp(Math.round(19+(score(t)-teams.reduce((s,x)=>s+score(x),0)/teams.length)*.76),9,31);
 let primary=goal('rank',top===1?'Word kampioen':'Eindig in de top '+top,top);
 if(wait||t.division&&place<=2&&r()<.55)primary=goal('up',wait?'Stroom door naar divisie 4':'Promoveer rechtstreeks of via de play-offs');
 else if(place>=6&&r()<.62)primary=goal('stay','Handhaaf je in deze divisie');
 else if(place>=3&&r()<.38)primary=goal('points','Haal '+pts+' competitiepunten',pts);
 else if(!t.division&&place>=2&&place<=3&&!disqualified(t)&&r()<.42)primary=goal('europe','Plaats je voor Europees voetbal');
 // A continuing promotion or Europe plan already counts once in the
 // review. Set the annual mandate before either role can view the club.
 const carry=t.assignment?.year===w.year-1&&t.assignment.goals?.find(g=>g.until>=w.year&&!g.completed);
 if(carry&&carry.base===t.division&&carry.type===primary.type)
  primary=goal('rank',top===1?'Word kampioen':'Eindig in de top '+top,top);
 return {r,place,wait,q,pick,goal,top,pts,primary};
}
function openGoals45(w){
 if(w.custom)return;
 for(const t of Object.values(w.teams)){
  if(t.objective45?.year===w.year)continue;
  const known=t.assignment?.year===w.year&&t.assignment?.goals?.[0];
  const {type,target}=known||openingGoal45(w,t).primary;
  t.objective45={year:w.year,type,target};
 }
}
function fixedGoal45(w,t,division=t?.division){
 const g=t?.objective45;
 if(g?.year!==w.year)return null;
 const n=g.target;
 const label={up:division===4?'Stroom door naar divisie 4':'Promoveer rechtstreeks of via de play-offs',
  stay:'Handhaaf je in deze divisie',points:'Haal '+n+' competitiepunten',europe:'Plaats je voor Europees voetbal',
  rank:n===1?'Word kampioen':'Eindig in de top '+n};
 return {type:g.type,target:n,label:label[g.type]};
}
function currentGoal45(w,t,division){
 return fixedGoal45(w,t,division)??(t?.assignment?.year===w.year?t.assignment.goals?.[0]:null);
}
// A separate contract promise needs room to outperform the club plan.
// An existing rank mandate takes priority over an expected squad position.
function higherRank45(w,t){
 if(!t||t.division>=4)return 0;
 const g=currentGoal45(w,t);
 const place=g?.type==='rank'?g.target:t.assignment?.year===w.year?t.assignment.place:openingGoal45(w,t).place;
 return place>1?place-1:0;
}
// Points and rank can be known before licensing. Promotion, survival and
// European qualification always use the subsequent licence ruling.
function earnedGoal45(w,t,place){
 const g=fixedGoal45(w,t);
 if(!g)return null;
 let met=false;
 if(place&&g.type==='rank')met=place<=g.target;
 if(place&&g.type==='points'){
  const row=standings(w,t.country,t.division).find(r=>r.id===t.id);
  met=!!row&&row.pts>=g.target;
 }
 return {...g,met};
}
function clubObjective(w){
 const t=w.teams[w.club],old=t.assignment;
 if(old?.year===w.year&&old.goals)return old;
 const opening=openingGoal45(w,t),{r,place,wait,q,pick,goal,top,pts}=opening;
 const fixed=fixedGoal45(w,t),primary=fixed||opening.primary;
 const priorTarget=w.target;w.target=top;
 const b=budgetForecast(w,t);
 const pool=[];
 const veteran=t.roster.filter(p=>p.age>=29&&!p.loan).sort((a,b)=>overall(b)-overall(a))[0];
 if(veteran&&t.roster.length>=9&&b.weekly>0&&b.closing<t.cash&&modCorePlayers.wage(veteran)>.08*b.weekly)pool.push({...goal('paycut','Verlaag het totale weekloon met 4%',4),initial:b.weekly});
 if(!wait&&t.roster.length>0&&modWorldLoans.availablePlaces(w,t)>0&&!t.loan&&t.cash>valueFrom(q)*1.6&&!modWorldLicence.banned(t,w.year)){
  const weak=t.roster.slice().sort((x,y)=>overall(x)-overall(y))[0];
  const required=overall(weak)+3;
  if(required<q&&Object.values(w.teams).some(x=>x!==t&&x.roster.length>5&&x.roster.some(p=>p.profile===weak.profile&&modWorldDeals.sellerOpen11(w,x,p)&&overall(p)>=required&&modCorePlayers.value(p)<t.cash*.45)))pool.push({...goal('role','Haal een nieuwe '+weak.profile.toLowerCase()+' met rating '+required+' of hoger'),profile:weak.profile,level:required,start:t.roster.map(p=>p.id)});
 }
 if(!wait){ 
  pool.push(goal('clean','Houd de nul in de competitie',place<=3?4:2),goal('home','Verzamel thuispunten',clamp(Math.round(pts*.48),5,14)));
  if(primary.type!=='points')pool.push(goal('wins','Win competitiewedstrijden',clamp(Math.round(pts/3.6),2,8)));
  if(t.division<=2)pool.push(goal('cup','Win nationale bekerduels',!t.division&&place<5?2:1));
  if(w.euroGroups.some(gs=>gs.flat().includes(t.id)))pool.push(goal('continental','Haal punten in de Europese groep',place<=2?4:2));
 }
 if(t.roster.some(p=>p.age<=21&&modWorldDeals.potential12(w,t,p).estimate>overall(p)))pool.push(goal('youth','Geef spelers t/m 22 officiële speelbeurten',wait?1:5));
 const key=t.roster.filter(p=>!p.loan&&p.age<34&&p.contract===1&&overall(p)>=q-2).sort((a,b)=>overall(b)-overall(a))[0];
 if(key&&t.cash>valueFrom(q)*.35)pool.push({...goal('retain','Verleng met '+key.name+' en behoud hem'),id:key.id});
 if(b.closing>t.cash&&t.cash>=0)pool.push(goal('gain','Vergroot de kas volgens de jaarprognose',Math.max(1,Math.round((b.closing-t.cash)*.35))));
 if(b.closing<0&&t.roster.length>=9)pool.push(goal('sales','Genereer transferinkomsten',Math.round(valueFrom(q)*.25)));
 if(t.policy21&&b.closing>0&&['academy','scouting','commerce','medical','stand','training'].some(k=>{const p=buildingProposal(w,t,k);return !p.reason&&w.day+p.days<=end16(w)&&b.closing>p.cost*2}))pool.push(goal('build','Voltooi een bouwproject'));
 const goals=[{...primary,weight:3}],last=old?.goals?.map(g=>g.type)||[];
 const amount=1+Math.floor(r()*3);
 while(pool.length&&goals.length<=amount){
  const fresh=pool.filter(x=>!last.includes(x.type)),priority=t.board20?.youth>.65?'youth':t.board20?.finance>.72?'gain':t.board20?.investment>.65?'build':'wins',g=fresh.find(x=>x.type===priority)||pick(fresh.length?fresh:pool);
  goals.push({...g,weight:1});pool.splice(pool.indexOf(g),1);
  if(['gain','build','sales','retain','role','paycut'].includes(g.type))for(let i=pool.length-1;i>=0;i--)if(['gain','build','sales','retain','role','paycut'].includes(pool[i].type))pool.splice(i,1);
 }
 let plan=old?.year===w.year-1?old.goals?.find(g=>g.until>w.year-1&&!g.completed):null;
 if(!plan&&!wait&&place>=3&&place<=6&&r()<.55&&!['up','europe'].includes(primary.type))plan={...goal(t.division?'up':'europe',t.division?'Promoveer naar divisie '+t.division:'Plaats je voor Europa'),until:w.year+2,base:t.division,weight:2};
 if(plan&&plan.base===t.division&&(!fixed||fixed.type!==plan.type)){
  if(goals[0].type===plan.type)goals[0]=goal('rank',top===1?'Word kampioen':'Eindig in de top '+top,top),goals[0].weight=3;
  goals.push(plan);
 }
 // Carry the current season's mandate forward when opening a legacy save mid-competition.
 if(old?.year===w.year&&!old.goals&&w.day>0){
  const pos=wait?1:Math.min(6,priorTarget||top);
  goals.splice(0,goals.length,{...(wait?goal('up','Promoveer naar divisie 4'):place>=7?goal('stay','Handhaaf je in deze divisie'):goal('rank',pos===1?'Word kampioen':'Eindig in de top '+pos,pos)),weight:3});
  if(old.type==='youth'||old.type==='cup')goals.push({...goal(old.type,old.type==='cup'?'Win nationale bekerduels':'Geef spelers t/m 22 officiële speelbeurten',Math.max(1,old.target)),weight:1});
  else if(old.type==='balance'&&old.target>0)goals.push({...goal('reserve','Behoud je kasreserve',old.target),weight:1});
 }
 if(fixed)goals[0]={...fixed,weight:3};
 return t.assignment={year:w.year,goals,place,q,opening:t.opening??t.cash,count:old?.year===w.year&&old.type==='youth'?old.count:0};
}
function boardReport(w){
 const t=w.teams[w.club],plan=clubObjective(w),rows=standings(w,t.country,t.division),rank=rows.findIndex(x=>x.id===t.id)+1;
 const games=w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day),league=games.filter(f=>f.type==='league'||f.type==='wait'&&f.pool21);
 const played=league.length,pts=f=>modWorldCompetitions.points44(f,Number(f.a===t.id));
 const points=league.slice(-4).map(pts),forecast=budgetForecast(w,t),move=projected(w,t);
 const values={rank:played?rank:0,up:+move.up,stay:+(w.day>=161&&!move.down&&!!w.pyramid[t.country]&&(rank!==7||games.some(f=>f.type==='playoff')||t.division===3&&w.pyramid[t.country][4].length<2)),europe:+move.europe,
 points:rows[rank-1]?.pts||0,wins:league.filter(f=>pts(f)===3).length,home:league.filter(f=>f.h===t.id).reduce((s,f)=>s+pts(f),0),
 clean:league.filter(f=>!f.forfeit14&&!f.sc[Number(f.h===t.id)]).length,cup:games.filter(f=>f.type==='cup'&&f.winner===t.id).length,
 continental:games.filter(f=>f.type==='euro'&&f.stage<3).reduce((s,f)=>s+pts(f),0),build:+(t.buildYear===w.year),youth:plan.count,
 gain:Math.round(forecast.closing-plan.opening),sales:t.flows?.sales||0};
 const goals=plan.goals.map(g=>{
  const value=g.type==='paycut'?Math.floor(100*(1-forecast.weekly/g.initial)+1e-6):g.type==='role'?+t.roster.some(p=>!g.start.includes(p.id)&&p.profile===g.profile&&overall(p)>=g.level):g.type==='reserve'?Math.round(t.cash):g.type==='retain'?+t.roster.some(p=>p.id===g.id&&p.contract>1&&!p.loan):values[g.type];
  const met=g.type==='rank'?value>0&&value<=g.target:value>=g.target;
  const final=w.finished&&(!g.until||g.until<=w.year||met);
  return {...g,value,met,final};
 });
 const patience=t.board20?.patience??.5,progress=Math.min(1,played/6);
 const results=t.division===4?0:Math.round(clamp((plan.place-rank)*4.5,-25,23)*progress);
 const form=points.length?Math.round((points.reduce((s,n)=>s+n,0)/points.length-(1.4+(4.5-plan.place)*.17))*Math.min(5,played)):0;
 const objectives=goals.reduce((sum,g)=>sum+g.weight*(g.final?g.met?5:-4:g.met&&(!g.until||w.day>=162)&&played>=4?1:0),0);
 // Treat an uncovered payment as pressure on confidence. A temporary
 // overdraft that is already covered is not a breach of trust.
 const pressure=played&&!w.custom?Math.round(-6*modWorldFinance.strain44(w,t))||0:0;
 const relations=played?Math.round(clamp(((t.support20??50)-50)*.14-t.roster.filter(p=>p.mood17?.state>=2).length*.9+(patience-.5)*Math.max(0,-results)*.38+(!w.history[0]?.unemployed20&&w.history[0]?.club===w.club?((w.history[0].board?.trust||50)-50)*.08:0),-12,9)):0;
 const agreements=played?Math.round((w.private21?.trust[t.id]||0)*progress):0;
 const trust=clamp(50+results+form+objectives+pressure+relations+agreements,5,99);
 const {cost,reason}=buildingProposal(w,t,'academy');
 return {trust,agreements,relations,rank,played,points,patience,cost,reason,goals,results,form,objectives,pressure,move,plan};
}
function objectiveProgress(w){return boardReport(w).goals[0]}
function investAcademy(w){
 if(w.custom||w.finished)return false;
 const t=w.teams[w.club],b=boardReport(w);if(b.reason)return false;
 if(!modWorldFinance.human9(w,t)||!buildFacility(w,t,'academy'))return false;
 note(w,'Uitbouw jeugdopleiding gestart');return true;
}
function boardMeeting(w){
 const b=boardReport(w),t=w.teams[w.club];if(![4,8,12,14].includes(b.played))return;
 const key=w.year+'/'+b.played;if(t.boardMeeting===key)return;
 t.boardMeeting=key;modWorldDeals.checkChair21(w,b);const msg=b.trust<50?'Het bestuur vraagt sportief herstel':b.trust>=75?'Het bestuur spreekt steun uit':'Het bestuur handhaaft de seizoensdoelstelling';
 t.review={year:w.year,day:w.day,trust:b.trust,rank:b.rank,msg};note(w,msg+' · plaats '+b.rank+' · '+b.goals[0].label);
}

return {openGoals45,fixedGoal45,currentGoal45,higherRank45,earnedGoal45,projected,boardMeeting,boardReport,clubObjective,investAcademy,objectiveProgress};
})();
