// The last report uses the historical worker wording for saves. Preserve it in career correspondence.
// world/coach-market.js
const modWorldCoachMarket=(()=>{
// include coach-market/aanstellingen.js
// include coach-market/beoordeling.js
function coachForecast22(w,t){
 const latest=w.fixtures.filter(f=>f.type!=='intl'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 const next=latest.find(f=>!f.sc),prev=latest.filter(f=>f.sc).at(-1);
// include coach-market/voorbeschouwing.js
 function report(){
  if(!prev)return 'Nog geen wedstrijd gespeeld.';
  if(prev.forfeit14)return 'Reglementaire uitslag · '+prev.sc.join('–')+'. '+prev.forfeit14.reason;
  const i=Number(prev.a===t.id),own=prev.sc[i],opp=prev.sc[1-i],a=prev.stats?.[i],b=prev.stats?.[1-i],x=prev.expected;
  const facts=['Tegen '+(w.teams[i?prev.h:prev.a]?.name||'de tegenstander')+' werd het '+own+'–'+opp+'.'];
  if(prev.human22===t.id)facts.push('Je bestuurde de schijven zelf. Dit duel telt apart.');
  else if(modWorldBoard.trainer45(prev,t.id)!==t.boss20.id)facts.push('Ik kan de keuzes van de trainer van toen niet beoordelen.');
  if(a&&b){
   facts.push('Pogingen op doel · '+a[3]+' van '+a[2]+' voor, '+b[3]+' van '+b[2]+' tegen.');
   if(x)facts.push('Geschatte xG '+(x[i][1]/1000).toFixed(2).replace('.',',')+' tegen '+(x[1-i][1]/1000).toFixed(2).replace('.',',')+'.');
   facts.push(b[3]>a[3]?'Ik zou onze dekking bij balverlies eerst bekijken.':a[2]>2*a[3]?'We krijgen de bal te weinig op doel. Ik wil meer tijd voor een vrije schotlijn.':a[2]===0?'Ik wil een extra aanspeelpunt voorin.':'Ik wil onze beste schotposities terugkijken.');
   const v=prev.performance?.[i]?.slice().sort((x,y)=>(y.goals||0)-(x.goals||0)||(y.saves21||0)-(x.saves21||0)).find(p=>p.goals||p.saves21);
   if(v)facts.push(v.name+' · '+(v.goals||0)+(v.goals===1?' goal':' goals')+' en '+(v.saves21||0)+(v.saves21===1?' doelreddend blok.':' doelreddende blokken.'));
  }else facts.push('Er zijn geen schotgegevens voor dit duel.');
  return facts.join(' ');
 }
 return {next,prev,preview:preview(),report:report()};
}

return {canApproach,recentlyLeft,interimBudget,acceptsMove,takeCoach,interimSearch,entrant25,local25,practice25,learn25,retiring25,traits22,summary22,match22,year22,coachForecast22,coachReview,reviewCoaches,styleName};
})();
