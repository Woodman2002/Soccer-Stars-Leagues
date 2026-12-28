// ui/landing.js
const modUiLanding=(()=>{
const {icon}=modUiNavigation;
const {btn,esc}=modUiShared;
function summary31(w){
 const t=w.teams[modWorldDeals.ownerOnly21(w)?w.owner21.active:w.club];
 if(!t||w.unemployed20&&!modWorldDeals.ownerOnly21(w))return {division31:'Vrije trainer'};
 const f=w.fixtures.filter(f=>!f.sc&&(f.h===t.id||f.a===t.id)).sort((a,b)=>a.day-b.day)[0];
 const other=f&&w.teams[f.h===t.id?f.a:f.h];
 return {team31:{id:t.id,logo:t.logo,name:t.name},division31:w.custom?'Eigen competitie':t.country+' · '+(t.division===4?'Wachtkamer':'Divisie '+(1+t.division)),next31:other?modWorldCareer.dateLabel(w,f.day)+'  ·  '+(f.h===t.id?'Thuis tegen ':'Uit bij ')+other.name:w.finished?'Seizoen afgerond':''};
}
function colour31(node,t){
 if(!node||!t)return;
 const logo=node.querySelector('img');
 const apply=()=>{if(node.isConnected)node.style.setProperty('--team',modUiDiscs.supporterColor(t,0))};
 if(logo&&!logo.complete)logo.addEventListener('load',apply,{once:true});else apply();
}
function landing(hasSaves,career=null){
 const {crest,byId}=modUiShared;
 const team=career?.team31;
 const marks=['M4 13h7l-4 8L21 9h-8l4-7Z','M3 21v-2a6 6 0 0 1 12 0v2 M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M16 6a4 4 0 0 1 0 7 M17 15a5 5 0 0 1 4 5','M21 12a9 9 0 1 1-9-9 M16 12a4 4 0 1 1-4-4 M12 12 21 3m-5 1h4v4','M4 4h16v16H4z M4 10h16M4 15h16M10 4v16','M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v3a4 4 0 0 0 5 4 M17 5h4v3a4 4 0 0 1-5 4 M12 14v5 M7 21h10'];
 marks.push('M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',
  'M4 3h16v18H4z M4 12h16 M9 21v-4h6v4 M7 9h.1 M16 6h.1 M13 14h.1',
  'M3 3v6h6V3H3z M15 3h6v6h-6z M6 9v4h12V9M12 13v4M9 17h6v4H9z');
 const modes=[
  ['firstSteps','Zo speel je','Zelf proberen · 3 min',5],['setup:quick','Los duel','Tegen de computer',0],
  ['setup:training','Oefenveld','Oefen of meet je schot',2],['tacticsLab','Tactieklab','Teken en vergelijk',6],
  ['setup:local','Pass & play','Met z’n tweeën',1],['friendsCup','Vriendenbeker','Met 2 tot 6 spelers',7],
  ['setup:custom','Eigen competitie','4, 6 of 8 clubs',3],['setup:cup16','Landentoernooi','Speel voor je land',4]
 ];
 const art='<div class="art31" aria-hidden="true"><div class="turf31"><i></i></div><div class="disc31 rival31">★</div><div class="disc31 main31">'+(team?crest(team):'★')+'</div><div class="ball31"><svg viewBox="0 0 40 40"><path fill="#142135" d="M17 7 28 13 25 25 13 26 9 15ZM0 21 6 21 10 32 5 36ZM32 9 34 3 40 11 40 19 36 18ZM12 0 21 0 17 4ZM22 40 26 32 35 31 33 37Z"/><path stroke="#26364a" fill="none" d="M17 7V2M28 13 36 7M25 25 28 34M13 26 5 29M9 15 0 13"/></svg></div></div>';
 const season=career?'Seizoen '+career.year:'Clubcarrière';
 const feature='<section class="hero31">'+art+'<div class="copy31"><small>'+season+'</small><h1>'+esc(career?.club||'Kies je club')+'</h1><p>'+esc(career?.division31||'Bouw aan je eigen voetbalverhaal')+'</p></div>'+
 (career?.next31?'<div class="next31">'+esc(career.next31)+'</div>':'')+btn(career?'load:'+esc(career.id):'setup:career',(career?'Carrière hervatten':'Nieuwe carrière')+' <span>→</span>','primary')+'</section>';
 return '<div class="landing31">'+feature+'<div class="headline31"><h2>Speelmodi</h2>'+(career?btn('setup:career','＋ Nieuwe carrière','tiny'):'')+'</div><div class="modes31">'+modes.map(([id,text,hint,i])=>btn(id,'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+marks[i]+'"/></svg><span>'+text+'<small>'+hint+'</small></span>')).join('')+'</div><section id="saves"></section><p class="bottomnote">2.48 · <span id="offline">Offlinebestanden controleren…</span></p></div>';
}
return {landing,summary31,colour31};
})();
