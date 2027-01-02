// world/emergency.js
const modWorldEmergency=(()=>{
const {wage}=modCorePlayers;

// Registration is established before absences are considered. No emergency
// registration can complete a roster which did not qualify in its own right.
const registered=(t,p)=>p.coverSlot==null&&p.contract>0&&p.loan?.owner!==t.id;
function playable(w,t,p){
 return registered(t,p)&&!(p.injuredUntil>w.day||p.suspended20>w.day)&&!modWorldInternationalDuty.awayOnDuty(w,p);
}
// No artificial replacement is added to a matchday squad. Registration
// and actual availability remain independent. Old suspended matches can
// still contain cover players; their original obligations are settled below.
function shortage14(w,f,pool){
 if(!f||f.sc)return null;
 const intl=f.type==='intl',teams=intl?(pool||modWorldInternational.callups(w)):w.teams;
 const sides=[teams[f.h],teams[f.a]],available=sides.map(t=>intl?t.roster.length:t.roster.filter(p=>playable(w,t,p)).length);
 const absent=available.map(n=>n<5);
 if(!absent.some(Boolean))return null;
 const both=absent.every(Boolean);
 let winner=both?null:+absent[0],rule='';
 if(both&&f.ko){
  // If neither club can play, prefer the existing first-leg advantage,
  // then the smaller shortfall and prior sporting results. No re-draw.
  const numbers=sides.map(t=>{
   const games=w.fixtures.filter(x=>x.sc&&!x.withdrawn22&&x.day<f.day&&x.type!=='friendly'&&!modWorldInternational.practice49(x)&&(x.h===t.id||x.a===t.id));
   let pts=0,diff=0,gf=0;
   for(const g of games){
    const s=+(g.a===t.id),d=g.sc[s]-g.sc[1-s];
    pts+=g.forfeit14?.double?0:d>0?3:d===0?1:0;diff+=d;gf+=g.sc[s];
   }
   const old=w.history[0]?.clubs?.[t.id],cnt=games.length||1;
   const fit=t.roster.filter(p=>intl||playable(w,t,p)).reduce((n,p)=>n+p.fit,0);
   const suspended=t.roster.filter(p=>p.suspended20>w.day).length;
   const registeredCount=intl?t.roster.length:t.roster.filter(p=>registered(t,p)).length;
   return [pts/cnt,diff/cnt,gf/cnt,-suspended,registeredCount,fit,old?-old.division*1000-old.place:-Infinity];
  });
  const criteria=[];
  if(f.leg){
   const g=w.fixtures.find(x=>x.id===f.leg);
   if(g?.sc)criteria.push(['uitslag van de heenwedstrijd',g.sc[1]-g.sc[0]]);
  }
  criteria.push(['meer inzetbare spelers',available[0]-available[1]]);
  ['punten per duel','doelsaldo per duel','doelpunten per duel','minder schorsingen','meer ingeschreven spelers','fitheid van de beschikbare spelers','eindstand van vorig seizoen'].forEach((label,i)=>criteria.push([label,numbers[0][i]-numbers[1][i]]));
  const found=criteria.find(([,d])=>!!d);
  // Only for a double default after exhausting sporting criteria. Persist
  // the same draw across retries and reversals of the venue.
  const ids=[f.h,f.a].sort();
  const draw=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,f.id,...ids].join('/')))();
  const incumbent=f.type==='playoff'&&sides[0].division!==sides[1].division&&sides.every(t=>Number.isInteger(t.division));
  winner=found?+(found[1]<0):incumbent?+(sides[1].division<sides[0].division):+(ids[+(draw>=.5)]===f.a);
  rule=found?.[0]||(incumbent?'behoud van de bestaande divisieplaats':'loting bij volledige gelijkheid');
 }
 const score=both?[0,0]:winner?[0,3]:[3,0];
 let reason=sides.map((t,s)=>absent[s]?t.name+' heeft '+available[s]+' van de 5 vereiste spelers beschikbaar':null).filter(Boolean).join('. ')+'. ';
 if(f.type==='friendly')reason+='Oefenduel vervalt.';
 else if(both)reason+=f.ko?sides[winner].name+' gaat reglementair voor op grond van '+rule+'.':'Beide teams verliezen en krijgen geen punten.';
 else reason+=sides[winner].name+' wint reglementair met 3–0'+(f.leg?' en gaat door ongeacht het resultaat van de heenwedstrijd':'')+'.';
 return {absent,available,double:both,reason,score,winner};
}
function outcome14(w,f,teams){
 const result=shortage14(w,f,Object.fromEntries(teams.map(t=>[t.id,t])));
 return {phase:'done',count:0,clock:modCoreClock.makeClock(modCoreClock.durationFor(w.perHalf)),forfeit14:result,score:result.score,winner:result.winner,teams};
}
function settle14(w,f,info,teams){
 if(f.sc||f.type==='friendly')return false;
 f.forfeit14=info;f.resolution='Reglementaire uitslag';f.outcome=info.reason;
 f.sc=info.score.slice();f.winner=info.winner==null?null:[f.h,f.a][info.winner];
 if(f.leg){
  const first=w.fixtures.find(g=>g.id===f.leg);
  if(first?.sc)f.aggregate=f.sc.map((n,s)=>n+first.sc[1-s]);
 }
 // No attendance, player goals, bonuses for appearances, or phantom
 // minutes. Unsatisfied season-ticket obligations stay in deferred revenue
 // and are refunded by endSales9. Competition prizes follow qualification.
 teams.forEach((t,s)=>{if(w.teams[t.id])modWorldFinance.creditPrize(w.teams[t.id],f,s,w.fixtures)});
 if(!w.custom){
  modWorldDeals.match20(w,f,teams,{teams,forfeit14:info});hall32.match(w,f,teams,null);
  if(!w.unemployed20&&f.type==='league'&&[f.h,f.a].includes(w.club))modWorldBoard.boardMeeting(w);
 }
 if([f.h,f.a].some(id=>id===w.coach||modWorldDeals.controls42(w,id)))modWorldMarket.note(w,info.reason);
 return true;
}
function registerCover(w,t,p){
 if(!t||!Number.isInteger(p.coverSlot))return;
 if(t.academyCover?.year!==w.year)t.academyCover={year:w.year,players:[]};
 const players=t.academyCover.players,i=players.findIndex(q=>q.id===p.id);
 if(i>=0)players[i]=p;else players.push(p);
}
// Only a committed appearance is chargeable. A match preview and a saved
// game never create a transaction. The match retains the supporting detail.
function settleCover22(w,t,f,playing,appeared){
 if(w.custom||!t||f.type==='friendly'||f.type==='intl')return;
 let amount=0;
 for(const p of playing){
  if(!Number.isInteger(p.coverSlot)||!appeared.has(p.id))continue;
  if(!p.reserve22&&!t.absent9?.includes('academy'))continue;
  const entries=f.reserves22??=[];
  if(entries.some(a=>a.club===t.id&&a.id===p.id))continue;
  const fee=modWorldFinance.round9(wage(p));
  entries.push({club:t.id,id:p.id,name:p.name,fee});
  amount+=fee;
 }
 if(!amount)return;
 amount=modWorldFinance.round9(amount);
 modWorldDeals.post20(t,'staff20',-amount);
 if(modWorldDeals.controls42(w,t))modWorldMarket.note(w,t.name+' · bondspool voor dit duel · '+modWorldMarket.cash(amount)+' aan personeelskosten.');
}

return {registered,shortage14,outcome14,settle14,playable,registerCover,settleCover22};
})();
