// ui/club-dossier.js
const modUiClubDossier=(()=>{
const {financesOf}=modUiAccounts;
const {styleName}=modWorldCoachMarket;
const {divName}=modWorldCompetitions;
const {cash}=modUiShared;
const {btn,esc,crest,modal,byId}=modUiShared;
const title=(w,id)=>w.teams[id]?.name||w.defunct22?.[id]?.name||modWorldAbroad.employer42(w,id)?.name||byId[id]?.name||'Onbekende club';
const fmt=n=>n.toFixed(1).replace('.',',');
// include club-dossier/header.js
// include club-dossier/results.js
// include club-dossier/club.js
function boardDecision11(w,id){
 const h=w.history.find(y=>y.clubs?.[id]?.policy11);
 if(!h)return '';
 const a=h.clubs[id].policy11;
 const gap=Math.max(0,a.after-a.capacity);
 const categories=[['Vóór selectieherziening',a.before],['Na selectieherziening',a.after],['Verwachte ruimte voor loon uit het seizoen',a.capacity],['Vrije kas',a.free],['Daarvan inzetbaar volgens bestuur',a.available]];
 const message=gap<=0?'De herziene loonsom paste binnen de raming.':gap>a.available?'Het verwachte tekort van '+cash(gap)+' was groter dan het bestuur uit de vrije kas wilde dekken. De club moet de lopende contracten blijven betalen.':'Voor de herziene loonsom was naar schatting '+cash(gap)+' extra nodig. Dat paste binnen de gekozen kasruimte.';
 return '<details class="risk11" open><summary>Na degradatie · seizoen '+h.year+'</summary><p>Risicobereidheid '+Math.round(100*a.risk)+'/100 · begroot op '+Math.round(100*a.room)+'% van de vrije kas voor extra loonlasten.</p>'+
 categories.map(([k,n])=>'<div class="row"><small class="grow">'+k+'</small><b>'+cash(n)+'</b></div>').join('')+
 '<p>'+message+'</p><small>Spelerslonen op jaarbasis, na contractclausules. De kasruimte is een beleidskeuze. Deze raming boekt geen geld af.</small></details>';
}
function kit49(team){
 const sheet=document.getElementById('sheet');
 const panels=sheet.querySelectorAll('.kit49 canvas');
 if(!panels.length)return;
 const paint=()=>panels.forEach((canvas,i)=>{
  const c=canvas.getContext('2d');if(!c)return;
  c.clearRect(0,0,112,112);
  modUiDiscs.drawDisc(c,{x:56,y:56,r:46},team,i);
 });
 modUiDiscs.watchCrests([team],paint);
 paint();
}
const tabs345={identity:'Club',squad:'Selectie',schedule:'Statistieken',honours:'Erelijst',prestige:'Prestige',money:'Financiën'};
function position345(sheet,body,button){
 return {opened:[...body.querySelectorAll('details')].flatMap((el,i)=>el.open?[i]:[]),
  focus:button?.dataset.act,top:sheet.scrollTop,scroll:sheet.querySelector('.sheetbody').scrollTop};
}
function clubDossier(w,team,tab,fixtureRow,previous){
 const id=team.id,sheet=document.getElementById('sheet');
 const archived=!w.teams[id],full=!w.custom&&w.globe20,profile=full&&!archived;
 const keys=Object.keys(tabs345).filter(k=>archived?k==='identity':profile||['identity','squad','schedule'].includes(k));
 const requested=tab==='history'?'schedule':tab;
 const active=keys.includes(requested)?requested:'identity';
 const root=sheet.open&&sheet.querySelector('.prClub49');
 // Replace only the content below a club's tabs. Its title and its return
 // address stay in the same dialog, even after visiting a rival's dossier.
 const same=root&&root.dataset.club===id;
 const returnTo=(same&&root.returnClub345)||previous?.returnTo;
 const panels=(same&&root.panels345)||previous?.panels||new Map();
 if(same&&!previous){
  const from=root.dataset.tab;
  if(from===active&&active===tab)return;
  panels.set(from,from==='squad'?modUiClubSquad.state(w,team):position345(sheet,root.querySelector('.tabBody345')));
  if(tab===active)previous=panels.get(active);
 }
 const rows=profile&&(active==='identity'||active==='prestige')?modWorldPrestige.table(w):[];
 const rank=rows.find(item=>item.id===id);
 let html;
 if(archived)html=modUiPrestige.archived49(w,team);
 else if(active==='squad')html=modUiClubSquad.html(w,team,previous);
 else if(active==='schedule')html=schedule345(w,team,fixtureRow);
 else if(active==='honours')html=modUiPrestige.honours(w,team);
 else if(active==='prestige'&&rank)html=modUiPrestige.explanation(w,team,rows);
 else if(active==='money')html='<div class="prBody finances345">'+financesOf(w,team)+'</div>';
 else html=club345(w,team,tab,rank);
 if(!same){
  const nav=archived?'':'<nav class="prTabs" aria-label="Clubpagina">'+keys.map(key=>
   '<button data-key="'+key+'" data-act="clubpage:'+esc(id)+':'+key+'">'+icon(key)+tabs345[key]+'</button>').join('')+'</nav>';
  const header=archived?'':hero345(w,team);
  modal(team.name,'<section class="prClub49 dossier345" data-club="'+esc(id)+'" style="'+modUiPrestige.theme345(team)+';'+modUiPrestige.palette346(team)+'">'+
   header+nav+'<div class="tabBody345"></div></section>');
 }
 const page=sheet.querySelector('.prClub49');
 page.returnClub345=returnTo;page.panels345=panels;
 if(!same){
  const header=sheet.querySelector('header'),panel=sheet.querySelector('.sheetbody');
  header.style.setProperty('--base',page.style.getPropertyValue('--base'));
  if(returnTo){
   const back=document.createElement('button');
   back.type='button';back.className='backClub345';back.setAttribute('aria-label','Terug');
   back.innerHTML=icon('next');back.onclick=returnTo;header.prepend(back);
  }
  const compact=()=>header.classList.toggle('compact345',panel.scrollTop>45);
  panel.addEventListener('scroll',compact,{passive:true});
  compact();
 }
 page.dataset.tab=active;
 const body=page.querySelector('.tabBody345');
 body.innerHTML=html;
 modUiShared.showEuros42(body);
 for(const a of page.querySelectorAll('.prTabs button')){
  const current=a.dataset.key===active;
  a.classList.toggle('sel',current);a.setAttribute('aria-pressed',String(current));
 }
 const pane=sheet.querySelector('.sheetbody');
 pane.scrollTop=0;sheet.scrollTop=0;
 const restore=state=>clubDossier(w,team,active,fixtureRow,{...state,returnTo,panels});
 if(active==='identity')kit49(team);
 if(active==='squad')modUiClubSquad.bind(w,team,previous,restore);
 if(tab==='history')body.querySelector('.year345')?.scrollIntoView({block:'start'});
 if(tab==='staff'||tab==='directie')body.querySelector('details[open]')?.scrollIntoView({block:'nearest'});
 if(previous?.opened){
  [...body.querySelectorAll('details')].forEach((el,i)=>el.open=previous.opened.includes(i));
  pane.scrollTop=previous.scroll;sheet.scrollTop=previous.top;
  [...body.querySelectorAll('[data-act]')].find(el=>el.dataset.act===previous.focus)?.focus({preventScroll:true});
 }
 // Capture the active panel before delegation to the central action handler.
 body.onclick=e=>{
  const button=e.target.closest('button[data-act]');
  if(!button||!body.contains(button))return;
  const [action,dest]=button.dataset.act.split(':');
  if(['clubpage','clubview'].includes(action)&&dest===id)return;
  if(!['report','archscore','oldreport','clubpair49','toezicht11'].includes(action))return;
  const state=position345(sheet,body,button);
  modUiShared.return345(button,()=>restore(state),tabs345[active]+' · '+team.name);
 };
}
return {clubDossier,icon};
})();
