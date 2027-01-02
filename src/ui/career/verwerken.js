async function run(job,options){
 busy=true;
 if(job==='advance'&&!w.custom)options={...options,interactive346:true};
 const days=job==='advance'?(options.arrive??options.until+1)-w.day:0;
 if(job==='advance'&&!w.custom&&w.day<16&&w.day+days>17)options={...options,pauseForEntry:true};
 const control=days>1?new AbortController():null;
 $('#app').innerHTML='<div class="busy" role="status">Speeldag wordt voorbereid…</div>'+
  (control?'<div class="actions"><button type="button" id="stopDay">Stop na deze dag</button></div><p id="daysDone" class="quiet"></p>':'');
 const button=$('#stopDay'),completed=$('#daysDone'),status=$('#app .busy');
 if(button)button.onclick=()=>{
  control.abort();button.disabled=true;button.textContent='Pauze aangevraagd';
  if(!completed.textContent)completed.textContent='Eerst deze dag afronden en de volgende ochtend voorbereiden.';
 };
 let calculated=false;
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
    completed.textContent='Laatste dag · '+label+' · '+count+' van maximaal '+quantity(days,'dag','dagen')+' afgerond.';
   }
  },undefined,control?.signal));
  calculated=true;
  if(button)button.disabled=true;
  status.textContent='Carrière bewaren…';
  await saveWorld(next,job==='fixture');
  if(!w.unemployed20&&next.unemployed20){
   tab='Overzicht';page15='';trail=[];places31.clear();scrollTo(0,0)
  }
  const paused=control?.signal.aborted&&next.day>w.day&&!next.finished;
  const intraday=job==='advance'&&next.day===w.day&&(next.minute346>modWorldMarket.clock346.now(w)||
    next.minute346===1439&&next.news[0]?.msg!==w.news[0]?.msg);
  w=next;
  if(intraday){
   const current=w.news.find(n=>n.year===w.year&&n.day===w.day&&n.minute346===w.minute346);
   toast(clockText346()+(current?' · '+current.msg:modWorldMarket.clock346.deadline(w)?' · Deadline Day · sluit om 00:00':''));
  }
  if(paused)toast(dateLabel(w,w.day-1)+' is afgerond. Je gaat verder op '+dateLabel(w)+'.');
  return paused;
 }catch(error){
  if(calculated)throw error; // The storage layer has its own recovery dialog.
  const label={fixture:'De wedstrijd',season:'De seizoenswisseling',advance:'De kalender'}[job];
  // Every job works on its own copy. Leave the caller via rejection so
  // it cannot announce a result, display a report or start the next job.
  console.error('Carrière onderbroken',job,w.year,w.day,error);
  modal('Verwerking onderbroken','<div class="saveStatus" role="alert"><p>'+label+
   ' kon niet worden verwerkt. Je staat nog op '+esc(dateLabel(w))+'. Er is geen nieuwe stand opgeslagen.</p>'+
   '<p>Ga terug en probeer opnieuw. Lukt dat niet, maak dan een back-up voordat je het spel herstart.</p>'+
   btn('close','Terug naar de carrière','primary')+btn('exportworld','Back-up maken')+'</div>');
  throw Object.assign(new Error('Verwerking onderbroken',{cause:error}),{jobHandled:true});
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
  if(!state.controls.length&&modWorldDeals.ownerMatch21(w,fixture))state.watchSide=fixture.h===w.owner21.active?0:1;
  const name36=modUiRivalry.label(w,fixture);
  const rivalry=w.custom?0:modWorldDeals.rivalry20(w,fixture.h,fixture.a);
  const base=name36?(fixture.ko?1:fixture.type==='league'?.85:.65):0;
  const form=modUiAudio.standForm(w,fixture);
  if(form||base)seats={...seats,form,atmosphere36:Math.max(base,Math.min(1,rivalry/12))};
  if(fixture.type==='wait'&&fixture.leg&&!state.m.forfeit14)
   state.m.outcomes=state.m.teams.map(t=>modWorldCareer.waitOutcome49(fixture,t.name));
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

