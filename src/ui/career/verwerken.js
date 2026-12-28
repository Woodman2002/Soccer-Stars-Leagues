async function run(job,options){
 busy=true;
 const days=job==='advance'?(options.arrive??options.until+1)-w.day:0;
 const control=days>1?new AbortController():null;
 $('#app').innerHTML='<div class="busy" role="status">Speeldag wordt voorbereid…</div>'+
  (control?'<div class="actions"><button type="button" id="stopDay">Stop na deze dag</button></div><p id="daysDone" class="quiet"></p>':'');
 const button=$('#stopDay'),completed=$('#daysDone'),status=$('#app .busy');
 if(button)button.onclick=()=>{
  control.abort();button.disabled=true;button.textContent='Pauze aangevraagd';
  completed.textContent='Eerst deze dag afronden en de volgende ochtend voorbereiden.';
 };
 const stage={start:'Dag voorbereiden',market:'Clubs vergelijken spelers en contracten',clubs:'Training en clubbesluiten verwerken'};
 try{
  const saved=job==='fixture'?await read('match/'+w.id):null;
  const next=await modWorldStorage.withRecentArchive(w,job,thin=>runJob({job,w:thin,options,saved},info=>{
   if(info.fallback){status.textContent='Spel rekent verder op dit apparaat…';return}
   const label=dateLabel(w,info.day);
   status.textContent=info.dayDone?label+' afgerond':label+' · '+(stage[info.stage]||
    info.completed+' van '+quantity(info.total,'duel')+' doorgerekend');
   if(button&&info.dayDone){
    const count=info.day+1-w.day;
    if(control.signal.aborted||count>=days)button.disabled=true;
    completed.textContent=count+' van maximaal '+quantity(days,'dag','dagen')+' afgerond.';
   }
  },undefined,control?.signal));
  if(button)button.disabled=true;
  status.textContent='Carrière bewaren…';
  await saveWorld(next,job==='fixture');
  if(!w.unemployed20&&next.unemployed20){
   tab='Overzicht';page15='';trail=[];places31.clear();scrollTo(0,0)
  }
  const paused=control?.signal.aborted&&next.day>w.day&&!next.finished;
  w=next;
  if(paused)toast(dateLabel(w,w.day-1)+' is afgerond. Je gaat verder op '+dateLabel(w)+'.');
  return paused;
 }finally{busy=false;render()}
}
async function resumeWorldMatch(state){
 modUiSubstitutions.attach22(state.m,w);
 const fixture=w.fixtures.find(x=>x.id===state.fid);
 let seats;
 if(fixture&&!w.custom&&fixture.type!=='friendly'){
  const host=w.teams[fixture.h],visitor=w.teams[fixture.a];
  if(host?.commerce9?.year===w.year&&!host.pending22&&visitor)seats=modWorldFinance.matchCrowd(w,fixture,host,visitor);
 }
 if(fixture&&state.m){
  const name36=modUiRivalry.label(w,fixture);
  if(name36&&seats)seats={...seats,atmosphere36:fixture.ko?.95:fixture.type==='league'?.65:.5};
  modUiMatchEffects.describe23(state.m,fixture,name36);
  modUiMatchEffects.attachGroup(state.m,w,fixture);
 }
 startLive(state,async s=>{
  const f=w.fixtures.find(x=>x.id===s.fid&&w.year===s.year);
  if(!f)throw Error('Wedstrijd ontbreekt in deze carrière');
  if(!f.sc&&s.controls.length)f.human22=s.m.teams[s.controls[0]].id;
  if(!f.sc)commitMatch(w,f,s.m.score,s.m.winner,s.m);
  await saveWorld(w,true);dispose();tab='Overzicht';render();fixtureReport(f,w.year);
 },()=>openCareer(w),seats,fixture&&fixture.type!=='intl'&&!w.unemployed20&&!modWorldDeals.ownerMatch21(w,fixture)?me():null);
}
async function sheetTactics(prep){
 const fixture=prep?ownPending(w):null;
 if(prep){
  if(!fixture||modWorldDeals.ownerMatch21(w,fixture))return;
  const old=await read('match/'+w.id);
  if(old?.fid===fixture.id&&old.year===w.year)return careerAction('prep');
 }
 const national=fixture?.type==='intl';
 const t=national?modWorldInternational.generateNational(w,w.coach):me();
 const pool=national?t.roster:t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const leave=()=>{if(prep)return careerAction('prep');$('#sheet').close();render()};
 modUiTeamSheet.editor22(w,t,{pool,fixture,onBack:leave,onApply:leave});
}

