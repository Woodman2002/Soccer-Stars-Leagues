function searchYears41(w,p){
 // A proposal conditional on expiry has no transfer fee, but the
 // applicant is still employed. Older saves can have an incomplete
 // release record. Respect a real registration on the free list.
 if(p.contract>0&&p.free20==null&&!w.free?.includes(p))return 0;
 const departure=p.prior20&&p.life20?.events?.findLast(e=>e[0]===p.prior20.year&&e[3]===p.prior20.club&&
  (e[2]==='Contract afgelopen'||e[2]==='Faillissement'));
 // A release at the season boundary has zero search time on opening day.
 const elapsed=p.prior20?.exit42==='mutual'?Math.min(1,p.prior20.day/end16(w)):
  departure?.[2]==='Faillissement'?Math.min(1,departure[1]/end16(w)):Number(!!p.prior20);
 const duration=Math.max(0,w.year-(p.free20??p.prior20?.year??w.year)+w.day/end16(w)-elapsed);
 if(!duration)return 0;
 // Search time can increase the need for work, but the opportunity to
 // wait for a better fit can outweigh the need for an immediate income.
 const u=persona20(p);
 return duration*bound20(1-u.patience+u.security+u.money+u.minutes-u.ambition);
}
function marketLevel42(w,t){
 // An outside employer represents a separate local market. Sharing a
 // country with a playable league does not grant that league's status.
 return t.outside42?t.market42:w.strength[t.country]?.[t.division];
}
// Capture the outstanding request before exit() closes the old dossier.
// A job at a lower level remains a sporting compromise at another club,
// too. An unfulfilled salary claim or a lack of minutes is not a request
// for a stronger league. European qualification has its own check.
function previous42(w,t,p,division=t.division){
 const previous={club:t.id,wage:wage(p),year:w.year};
 const m=p.mood17,d=m?.departure42;
 const external=t.outside42&&!d&&levelChoice41(w,t,p,persona20(p),true);
 const wanted=m?.sport41&&(!d||d.status==='open')||external?.leave;
 const cause=d?.cause??external?.cause;
 const current=marketLevel42(w,t);
 const played=t.outside42?current:w.strength[t.country]?.[division];
 // Past employment is evidence, not a demand to go up a division.
 // Store the level at release, before the old club can move again.
 if(!t.outside42&&m?.recent?.length)previous.share42=rate17(p);
 if(!wanted||cause==='Champions League'||cause==='Achterstallig spelersloon'){
  if(Number.isFinite(played))previous.played42=played;
  return previous;
 }
 previous.higher41=true;
 if(Number.isFinite(current))previous.level42=Math.max(played??current,current+step41(w,t,p));
 return previous;
}
function opportunity42(w,path){
 const calendar=modWorldCompetitions.leagueDays;
 const dates=path.next?calendar.length:calendar.reduce((n,day)=>n+Number(day>=w.day),0);
 return path.minutes/(90*Math.max(1,dates,path.games));
}
function payRisk42(t,u){
 if(!(t.playerDue11>0))return 0;
 const payroll=t.roster.reduce((s,x)=>s+wage(x)*(x.loan?.share??1),0);
 return Math.log1p(t.playerDue11/Math.max(.001,payroll))*(1.2+1.6*u.money+2*u.security);
}
// Only the fixture index is cached. Read scores live, without projecting
// a promotion or relegation into the actual competition or its entry list.
const campaignIndex42=new WeakMap();
function campaign42(w,t,u){
 const levels=w.strength[t.country],games=w.fixtures;
 if(!games?.length||w.finished||w.custom||t.outside42||t.division>=4||!levels)return 0;
 let index=campaignIndex42.get(games);
 if(!index||index.n!==games.length){
  index={n:games.length,byTeam:new Map()};
  for(const g of games)if(g.type==='league')for(const id of [g.h,g.a]){
   if(!index.byTeam.has(id))index.byTeam.set(id,[]);
   index.byTeam.get(id).push(g);
  }
  campaignIndex42.set(games,index);
 }
 const schedule=index.byTeam.get(t.id);
 if(!schedule?.length)return 0;
 let edge=0;
 for(const f of schedule)if(f.sc&&f.day<=w.day&&!f.withdrawn22)
  edge+=modWorldCompetitions.result44(f,Number(f.a===t.id));
 const possible=levels[t.division-Math.sign(edge)];
 if(!edge||!Number.isFinite(possible))return 0;
 // Stronger evidence as results accumulate. One player's faith in a
 // promotion bid need not mirror another's aversion to relegation.
 return (possible-levels[t.division])*(edge/schedule.length)**2*(edge>0?u.risk:u.security);
}
// The signed forecast is not a promise that every undecided rival
// leaves. Compare with the same competition including those who can
// stay. Never add matches, count a signed departure, or consult a
// manager's unannounced decision. The player's assessment is private.
function prospect42(w,t,p,path,u,pending41){
 const access=opportunity42(w,path);
 if(!path.next||!access)return access;
 const open=t.roster.filter(x=>x.id!==p.id&&!x.loan&&!x.young42&&x.contract===1&&
  (!w.finished||!pending41||pending41.has(x))&&!modWorldMarket.agreement14(w,x));
 if(!open.length)return access;
 const R=modWorldRecruitment;
 const firm=t.outside42?R.externalFuture42(w,t):R.squad42(w,t,1,pending41).players;
 const field=firm.filter(x=>x.id!==p.id).concat(open,p);
 const crowded=R.allocation42(t,field,0,t.outside42?t.board20.youth:R.plans14(w,t).rotation).find(x=>x.p===p).share;
 const evidence=mean17(open.map(x=>x.mood17?.recent?.length?rate17(x):target17[x.mood17?.role]??0));
 const caution=(1-u.risk+u.security+evidence)/3;
 return access*(1-caution*Math.max(0,1-crowded/path.share));
}
// Keep family residence, familiarity and a player's own sporting reference
// separate. A cap, a surname or training abroad cannot establish kinship.
// Only completed senior spells with minutes count. A past starting job
// gradually carries less weight as the player builds a new career.
function personalFit49(w,t,p,u,r){
 const {LEAGUE,byCode}=modDataNations;
 const country=t.code||LEAGUE[t.country];
 const address=p.origin42?.family49;
 const family49=typeof address==='string'&&Object.hasOwn(byCode,address)?address:undefined;
 let preference49,experience=0,self49=0;
 for(const [year,id,level,,minutes] of p.life20?.years||[]){
  if(!(year<w.year&&minutes>0))continue;
  const weight=minutes/(minutes+900*(w.year-year));
  if(weight>experience){
   const old=w.teams[id]||w.defunct22?.[id];
   const outside=typeof id==='string'&&id.startsWith('ext')&&w.globe20?.nations?.['n'+id.slice(3)]?.employer42;
   const place=old?.code||LEAGUE[old?.country]||outside?.code;
   if(place&&Object.hasOwn(byCode,place)){
    experience=weight;
    preference49=place;
   }
  }
  if(level>r&&level<=100)self49=Math.max(self49,weight*Math.log1p(level-r)*u.ambition);
 }
 const family=family49&&country===family49?u.home*(1+u.loyal):0;
 const familiar=preference49&&country===preference49?experience*(u.home+1-u.adapt):0;
 // Family and familiarity may refer to exactly the same place.
 return {family49,preference49,self49,appeal:Math.max(family,familiar)};
}
function outlook(w,t,p,source,search=source?0:searchYears41(w,p),
 league=league41(w,t,p,source,persona20(p),search),europe=europe41(w,t,p,source,nextSeason41(w,t,source)),purpose,u=persona20(p),access){
 const r=overall(p),m=p.mood17,role=fitRole(t,p);
 const available=t.outside42?t.roster.filter(x=>!x.young42):t.roster;
 const rating=available.length?mean17(available.map(overall).sort((a,b)=>b-a).slice(0,5)):t.market42??null;
 const future=nextSeason41(w,t,source,purpose)||purpose!=='loan'&&(w.finished||w.day>=164);
 const strength=(marketLevel42(w,t)??rating)+(future?campaign42(w,t,u):0);
 const rep=t.rep20;
 const home=p.nat===(t.code||modDataNations.LEAGUE[t.country]),returning=p.life20?.first===t.id||p.icon20===t.id;
 // The applicant sees enforcement and actual wage arrears, not a private bank balance.
 const overdraft=modWorldLicence.restricted49(t,w.year)?u.security*2:0;
 const risk=Math.max(overdraft,source===t?0:payRisk42(t,u));
 const status=(rating??strength)*.47+strength*.20+t.prestige*.25+(rep?.world||strength)*.08+(home?u.home*.9:-(1-u.adapt)*.95)+(returning&&p.age>=29?u.loyal*4:0)+bound20((t.manager-(rating??strength))*.035,-1,1)-risk;
 const owner=source&&source!==t&&purpose!=='academy'?source:null,renew=source===t&&purpose!=='academy';
 const listed=!!owner&&(owner.outside42?p.available20===w.year||m?.request==='Transfer':modWorldPrices.position(w,owner,p).listed);
 const settled=!!owner&&m?.state===0&&!listed&&(m.recent.length>=4?rate17(p)>=.65:m.role>=5&&trait17(p,'thuis')<.67);
 const blocked=m?.recent?.length>=5&&rate17(p)<.29;
 const need=!!(blocked||listed||m?.state>=2);
 const elite=(future?w.nextEntries41:w.entries)?.some(g=>g.includes(t.id));
 const training=modWorldFacilities.effective(t,'training');
 const draw=status+hall32.value(w,t.boss20?.id,'p',p.id,true)*.015+(relations21.bond(t,p)-50)*.045+(elite?2:0)+Math.min(1.6,Math.max(0,training-1)*.20);
 const ambition=u.ambition,loyal=u.loyal;
 const change=league.step,higher=owner?Math.max(0,step41(w,owner,p)-change):0;
 const move=renew?levelChoice41(w,t,p,u,false,league,europe):null;
 // Compare the new opportunity with the level the player was seeking.
 // Count the stronger signal once. Old saves only knew the former club.
 let pressure=league.pressure*.8;
 // Someone signing before expiry has a current job to compare with
 // the new role. Use present appearances and the present league, not
 // a guessed relegation or a fabricated spell as a free agent.
 const employer=purpose==='expiry'&&!source&&employer42(w,m?.club);
 const employed=employer&&employer.roster.includes(p);
 const prior=employed?{
  club:employer.id,played42:marketLevel42(w,employer),share42:m.recent?.length?rate17(p):undefined,
  openingRole42:target17[m.role],
  higher41:!!m.sport41&&(!m.departure42||m.departure42.status==='open'),
  level42:marketLevel42(w,employer)+step41(w,employer,p)
 }:!source&&p.prior20;
 // At career start there are no individual match records. A player's
 // outlook then uses the role available at the old club. A later exit
 // always replaces this estimate with the observed employment record.
 const previousShare=prior?.share42??prior?.openingRole42;
 if(prior?.higher41&&!league.reason&&!europe.reason){
  const gap=Number.isFinite(prior.level42)?Math.max(0,prior.level42-strength):prior.club===t.id?change:0;
  pressure=Math.max(pressure,gap*ambition/(1+search*6));
 }else if(previousShare>0&&Number.isFinite(prior.played42)&&!league.reason&&!europe.reason){
  // A reserve can trade a strong league for a route into the side.
  // A proven regular has more to lose, even without a formal request.
  const gap=Math.max(0,Math.min(r,prior.played42)-strength);
  pressure=Math.max(pressure,gap*previousShare*ambition/(1+search));
 }
 const fit=personalFit49(w,t,p,u,r);
 const diff=r-draw+fit.self49-fit.appeal+(renew?Math.max(0,move.pressure):pressure+europe.pressure);
 const allowance=6.1+5*(1-ambition)+
  (need&&!m?.sport41?4:0)+(m?.state===3&&!m.sport41?2:0)+(p.age>=31?2:0)+
  (source?Math.min(higher,5)*ambition:employed?0:2+Math.log1p(search)*(5-3*u.patience));
 let reason='';
 if(!renew&&purpose!=='academy'&&purpose!=='loan'){
  // A preference for minutes is valuable only where real games and a
  // place on the team are in prospect. Judge the professional move
  // before haggling. The offered wage cannot buy out this judgement.
  access??=opportunity42(w,modWorldRecruitment.minutes42(w,t,p));
  const early=bound20((27-p.age)/9),late=bound20((p.age-28)/8);
  const staff=staff20(t);
  const coaching=(staff.youth+staff.management)/200;
  const development=early*(u.pro+u.ambition)*((training/10+coaching)*.5-.5);
  const route=(access-.5)*(4+6*early)*u.minutes+6*development;
  const distance=home?-u.home*.17:u.home*(1-u.adapt)*.44;
  const focus=Math.max(0,.3+.9*u.ambition+.32*u.fight+.16*u.patience+distance-.29*u.money-.2*u.risk-.12*late);
  // A promotion in status can still cost a regular his place. A
  // sustained playing record matters more than a speculative job title.
  const played=m?.recent?.length?rate17(p)*m.recent.length/(m.recent.length+1):prior?.share42??0;
  const sacrifice=Math.max(0,played-access)*u.minutes*(u.pro+u.fight);
  const venture=u.risk+u.money+Math.max(0,development)+Math.log1p(search)*u.security;
  if(sacrifice>venture)reason='Hij wil zijn speeltijd niet opgeven voor dit vooruitzicht.';
  else if(Math.max(0,diff)*focus>allowance+route)
   reason=risk>overdraft&&Math.max(0,diff-risk+overdraft)*focus<=allowance+route?'Hij twijfelt aan de betaalzekerheid door openstaande spelerslonen.':
    source||employed?'Het sportieve vooruitzicht weegt niet op tegen de stap terug.':'Hij wacht liever op een club die beter bij zijn sportieve ambities past.';
 }else if(!renew&&diff>allowance&&(u.ambition>u.minutes+u.money*.35||u.home>u.adapt+.4&&!home))reason='Het sportieve niveau ligt te ver onder zijn ambitie.';
 if(owner&&settled&&loyal>.74&&draw<owner.prestige-3)reason='Hij speelt veel en wil zijn huidige club niet verlaten voor deze stap.';
 else if(move?.leave&&move.cause==='Achterstallig spelersloon')reason='Hij wil eerst dat de achterstallige salarissen betaald worden.';
 else if(move?.leave||renew&&m?.departure42?.noRenew&&m.departure42.sporting)reason='Hij wil op een hoger niveau spelen en staat niet open voor verlenging.';
 else if(renew&&m?.departure42?.noRenew)reason='Hij houdt vast aan zijn vertrekverzoek en wil nu niet verlengen.';
 else if(renew&&m?.state===3&&loyal<.55)reason='Hij wil eerst meer spelen voordat hij opnieuw onderhandelt.';
 const sporting=[europe.reason,league.reason].filter(Boolean).join(' ');
 const request=m?.departure42;
 const stepReview42=renew&&request?.sporting&&request.status==='open'&&request.noRenew&&
  !sporting&&!t.playerDue11&&!p.loan&&!t.outside42&&!blocked&&!p.terms20?.stepBroken42&&
  !['leave','sale','bid'].includes(m.promise20?.kind)&&
  ['Doorbraak','Competitieniveau','Concreet aanbod','Degradatie','Europees ticket gemist','Promotiedoel gemist'].includes(request.cause)?
  {pressure:move.pressure,trust:relations21.bond(t,p)}:null;
 return {role,listed,settled,blocked,need,elite,diff,ambition,loyal,renew,reason:sporting||reason,
   family49:fit.family49,preference49:fit.preference49,self49:fit.self49,
   ...(stepReview42?{stepReview42}:{})};
}
