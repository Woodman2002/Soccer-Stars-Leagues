// The team in the active office is the only party allowed to make a decision.
// This page uses public club data and that team's own experience.
function partnerStatus49(row){
 if(row.from){
  const what=row.renewal?'Verlenging':'Voorstel';
  return what+(row.from===row.id?' ontvangen':' verstuurd')+' · t/m '+dateLabel(w,row.expires);
 }
 if(row.active)return 'Samenwerking t/m seizoen '+row.until;
 return 'Geen samenwerking';
}
function partnerHistory49(t,u){
 const history=[];
 function loans(from,to){
  const m=modWorldLoans.memory27(w,from,to);
  if(!m.n)return;
  history.push([from===t?'Verhuurd aan '+u.name:'Gehuurd van '+u.name,
   quantity(m.n,'huurperiode','huurperiodes')+' · laatste in seizoen '+m.year,
   m.trust>.08?'Positief':m.trust<-.08?'Negatief':'Gemengd']);
 }
 loans(t,u);loans(u,t);
 const P=modWorldPrices,trade=P.tradeHistory49(w,t,u);
 if(trade)history.push(['Onderhandelingen','Laatste contact in seizoen '+t.trades28[u.id][0],
  trade>.08?'Positief':trade<-.08?'Negatief':'Gemengd']);
 for(const [a,b] of [[t,u],[u,t]])if(P.paymentRisk49(w,a,b)>0)
  history.push(['Openstaande vordering',a.name+' heeft nog geld tegoed uit een eerdere faillissementsboedel van '+b.name+'.','']);
 if(!history.length)return quiet('De clubs hebben nog geen ervaring met elkaar op de transfermarkt.');
 return history.map(([key,when,value])=>'<div class="historyLine49"><span><b>'+esc(key)+'</b><small>'+esc(when)+'</small></span><strong>'+esc(value)+'</strong></div>').join('');
}
function partnerPanel49(){
 const t=me(),rows=modWorldMarket.partners49.list(w);
 const active=rows.filter(x=>x.active&&!x.from);
 const waiting=rows.filter(x=>x.from).sort((a,b)=>a.expires-b.expires);
 const clubRow=(u,text)=>btn('clubpair49:'+esc(u.id),crest(u)+'<span><b>'+esc(u.name)+'</b><small>'+esc(text)+'</small></span>'+ico('next'),'pairClub49');
 const clubs=Object.values(w.teams).filter(u=>u!==t&&!u.insolvent22&&u.withdrawn22!==w.year)
  .sort((a,b)=>a.name.localeCompare(b.name,'nl'));
 const search='<div class="pairFind49">'+
  '<input type="search" aria-label="Zoek een club of land" placeholder="Zoek een club of land" id="pairQuery49" autocomplete="off">'+
  '<div id="pairResult49" hidden></div></div>';
 const past=clubs.filter(u=>t.loanLinks27?.[u.id]||u.loanLinks27?.[t.id]||t.trades28?.[u.id]);
 return '<section class="pairPanel49">'+
  panel('Talentontwikkeling',quiet(w.finished?'Je kunt je clubrelaties bekijken. Bij de start van het nieuwe seizoen kun je weer overleggen.':'Zoek samen een plek waar jonge spelers vaker kunnen spelen. Elke huur bespreek je apart.')+search)+
  (waiting.length?panel('Voorstellen',waiting.map(x=>clubRow(w.teams[x.id],partnerStatus49(x))).join('')):'')+
  panel('Samenwerkingen',active.length?active.map(x=>clubRow(w.teams[x.id],partnerStatus49(x))).join(''):
   quiet(rows.some(x=>x.active)?'Je lopende afspraken staan bij de verlengingsvoorstellen.':'Je hebt geen partner. Je kunt ook zonder samenwerking spelers huren en verhuren.'))+
  (past.length?'<details class="panel"><summary>Eerder contact · '+past.length+'</summary>'+
    past.map(u=>clubRow(u,u.country+' · '+divName(u.division))).join('')+'</details>':'')+'</section>';
}
function bindPartners49(){
 const input=$('#pairQuery49'),out=$('#pairResult49');
 if(!input||!out)return;
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const teams=Object.values(w.teams).filter(u=>u!==me()&&!u.insolvent22&&u.withdrawn22!==w.year).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
 input.oninput=()=>{
  const text=normal(input.value.trim());
  out.hidden=!text;
  if(!text){out.replaceChildren();return}
  out.innerHTML=teams.filter(u=>normal(u.name+' '+u.country).includes(text)).map(u=>
   btn('clubpair49:'+esc(u.id),crest(u)+'<span><b>'+esc(u.name)+'</b><small>'+esc(u.country+' · '+divName(u.division))+'</small></span>','pairClub49')
  ).join('')||quiet('Geen clubs gevonden.');
 };
}
const partnerAction49={propose:'Samenwerking voorstellen',renew:'Verlenging voorstellen',accept:'Akkoord gaan',decline:'Afwijzen',withdraw:'Voorstel intrekken',end:'Samenwerking beëindigen'};
const pairChecks49=new WeakMap();
function partnerCard49(id,feedback='',confirm=''){
 const P=modWorldMarket.partners49,u=w.teams[id],t=me();
 if(w.custom||!u||t===u||!modWorldMarket.marketDesk49(w))return;
 const x=P.view(w,id),own=x.from===t.id,idea=x.tip;
 const head='<div class="pairIdentity49">'+crest(t)+crest(u)+'<span><b>'+esc(t.name+' en '+u.name)+'</b><small>'+esc(partnerStatus49(x))+'</small></span></div>';
 const suggestion=idea?'<div class="pairIdea49"><small>Mogelijke verhuur aan '+esc(name(idea.to))+'</small><b>'+
  esc(idea.name)+' · '+idea.age+' jaar</b>'+btn(idea.to===t.id?'bid:'+id+':'+esc(idea.id):'loanout:'+esc(idea.id)+':'+id,
   idea.to===t.id?'Bekijk speler':'Bekijk huurclubs','tiny')+'</div>':'';
 const request=x.from?'<p>'+esc((own?t:u).name)+(x.renewal?' wil verlengen':' stelt een samenwerking voor')+
   ' tot en met seizoen '+(w.year+1)+'.</p>':'';
 const asking=x.actions.includes('propose')||x.actions.includes('renew');
 const text=x.active?'De afspraak loopt van seizoen '+x.start+' t/m '+x.until+'.':
   asking?'Bij akkoord loopt de samenwerking tot en met seizoen '+(w.year+1)+'.':'';
 const details=confirm==='end'?'De clubs delen geen nieuwe kandidaten meer. Lopende huurcontracten blijven geldig.':
   confirm==='withdraw'||confirm==='decline'?'Dit voorstel vervalt. Je kunt opnieuw overleggen als de situatie verandert.':'';
 const buttons=confirm?btn('pairact49:'+id+':'+confirm,partnerAction49[confirm],'primary')+btn('clubpair49:'+id,'Terug'):
  x.actions.map(a=>btn('pairact49:'+id+':'+a,partnerAction49[a],['accept','renew','propose'].includes(a)?'primary':'')).join('');
 const back=$('#sheet[open] .sheetbody:has(.pairCard49) > .return345');
 modal('Clubrelatie','<section class="pairCard49">'+head+
  (feedback?'<p role="status">'+esc(feedback)+'</p>':'')+
  '<h3>Talentontwikkeling</h3>'+request+
  (x.reason&&!x.from&&!confirm?'<p>'+esc(x.reason)+'</p>':'')+(text&&!x.from&&!x.active?quiet(esc(text)):'')+
  (x.renewal?quiet('De lopende afspraak blijft geldig tot en met seizoen '+x.until+'.'):'')+
  (x.blocked?quiet(esc(x.blocked)):'')+(details?'<p>'+esc(details)+'</p>':'')+
  '<div class="pairChoices49">'+buttons+'</div>'+(!confirm?suggestion+
   '<h3>Eerdere ervaringen</h3>'+partnerHistory49(t,u)+
   '<details><summary>Wat telt mee?</summary><p>De verhuurder kijkt naar speeltijd, begeleiding en ontwikkeling. Ook eerdere onderhandelingen en onbetaalde termijnen kunnen meespelen. Nieuwe ervaringen kunnen het vertrouwen herstellen.</p>'+
   '<p>Beide clubs kunnen stoppen. Voor elke overstap blijven het bod, de wensen van de speler en de plannen van de clubs bepalend.</p></details>'+
   btn('clubview:'+id,'Clubprofiel · '+esc(u.name),'tiny'):'')+'</section>');
 if(back)$('#sheet .sheetbody').prepend(back);
 for(const b of document.querySelectorAll('#sheet [data-act^="pairact49:"]'))
  pairChecks49.set(b,{team:t,other:u,confirm,from:x.from,until:x.until,expires:x.expires,year:w.year});
}
async function partnerDecision49(id,act,button){
 const check=pairChecks49.get(button),P=modWorldMarket.partners49;
 if(!check||!button.isConnected||!$('#sheet').open||check.team!==me()||check.other!==w.teams[id])return;
 const now=P.view(w,id);
 if(check.year!==w.year||check.from!==now.from||check.until!==now.until||check.expires!==now.expires||!now.actions.includes(act)){
  partnerCard49(id,'De afspraak is veranderd. Controleer de huidige stand.');return;
 }
 if(['withdraw','end','decline'].includes(act)&&check.confirm!==act){partnerCard49(id,'',act);return}
 pairChecks49.delete(button);
 submitting29=true;
 try{
  const result=P.act(w,id,act);
  if(result.ok){
   const search=$('#pairQuery49')?.value;
   await saveWorld(w);render();
   if(search&&$('#pairQuery49')){$('#pairQuery49').value=search;$('#pairQuery49').oninput()}
  }
  partnerCard49(id,result.message);
 }finally{submitting29=false}
}
