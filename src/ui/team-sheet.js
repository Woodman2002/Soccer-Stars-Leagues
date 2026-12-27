// ui/team-sheet.js
const modUiTeamSheet=(()=>{
const {fixtureStories}=modWorldSeasonRecord;
const {btn,esc,modal,options,$,toast}=modUiShared;
const {teamForm}=modCoreFormations;
const {overall}=modCorePlayers;
const {lineupNames}=modWorldLineups;
const {fixtureName,dateLabel}=modWorldCareer;
function absence14(w,t){
 const out=t.roster.filter(p=>!modWorldEmergency.playable(w,t,p));
 if(!out.length)return '';
 return '<div class="out14"><b>Niet inzetbaar</b>'+out.map(p=>{
  const reasons=[];
  if(p.injuredUntil>w.day)reasons.push(modWorldTraining.health21.advice(w,t,p).estimate);
  if(p.suspended20>w.day)reasons.push('Geschorst');
  if(modWorldInternationalDuty.awayOnDuty(w,p))reasons.push('Op interlandreis');
  return '<span>'+esc(p.name)+' · '+esc(reasons.join(' · ')||'Niet speelgerechtigd')+'</span>';
 }).join('')+'</div>';
}
function suggest14(w,t,onDone,fixture){
 if(!t||t.id!==w.club||w.unemployed20){modUiShared.toast('Deze opstelling is aan de aangestelde trainer.');return}
 const f=fixture||w.fixtures.filter(x=>!x.sc&&!x.withdrawn22&&x.day>=w.day&&(x.h===t.id||x.a===t.id)).sort((a,b)=>a.day-b.day)[0];
 const pool=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const missing=absence14(w,t);
 if(pool.length<5){
  modal('Basisadvies','<p>Je hebt '+modUiShared.quantity(pool.length,'inzetbare speler')+'. Voor een basisopstelling zijn er vijf nodig.</p>'+missing);
  return;
 }
 const single=modWorldCareer.fixturePlan17(w,t,fixture);
 const start=single?modWorldCareer.matchTeams(w,fixture).find(x=>x.id===t.id):t;
 if(single)pool.splice(0,pool.length,...start.roster);
 else modWorldTraining.health21.arrange(w,t,pool,f);
 const current=pool.slice(0,5),shape=teamForm(start);
 const slot=start.shapeName22||modCoreFormations.label21(shape);
 modal('Basisadvies','<div id="advice14"><div id="choose14"><button aria-pressed="true">Wedstrijd</button><button aria-pressed="false">Rotatie</button></div><div id="plan14"></div>'+
 '<small id="feedback14" role="status"></small><div class="act14"><button id="leave14">Terug</button><button id="use14" class="primary">Opstellen</button></div></div>');
 const pane=$('#advice14'),modes=$('#choose14').children;
 let five,plan,rotation=false,working=false;
 const mark=n=>Math.round(n);
 const summary=ps=>ps.reduce((s,p)=>s+modCorePlayers.timeContribution(p),0).toFixed(2).replace('.',',')+' s';
 function render(rotate){
  rotation=rotate;
  modes[0].setAttribute('aria-pressed',!rotate);modes[1].setAttribute('aria-pressed',rotate);
  plan=modWorldTraining.health21.plan14(w,start,pool,f,rotate,true);
  five=plan.players.slice(0,5);
  const bench=plan.players.slice(5);
  const captain=modWorldDeals.relations21.captain(t,five);
  const title=f?dateLabel(w,f.day)+' · '+(plan.opponent?.name||fixtureName(f)):'Geen duel gepland';
  const extra=plan.next?'Daarna '+modUiShared.quantity((plan.next.day-f.day),'dag','dagen')+' tot het volgende duel.':'';
  const person=p=>plan.rows.find(row=>row.p===p);
  const line=(p,i)=>{
   const {now,growth,tactical,rehab,promised,rotation,rest}=person(p);
   const desc=[];
   if(i<5){
    const [x,y]=shape[i];
    if(tactical[i]>.4){
     const forward=(now.power+now.aim)/2>now.mass;
     desc.push(x>.31&&forward?'Schot en precisie voorin':x<.2&&!forward?'Massa voor het doel':
      Math.abs(y-.5)>.23&&now.aim>now.power?'Precisie aan de zijkant':'Past bij de formatie');
    }
    if(promised>0)desc.push('Basisplaats toegezegd');
    if(p.mood17?.promise20?.kind==='minutes')desc.push('Speeltijd afgesproken');
    if(p.mood17?.promise20?.kind==='recover')desc.push('Afspraak tot 45 minuten');
    if(growth>1)desc.push('Ontwikkelkans');
    if(!desc.length)desc.push('Inzetbaar · '+esc(p.profile));
    if(rest>1||rehab>0)desc.push(rehab>0?'Terug na blessure':'Belasting bewaken');
    if(!current.includes(p))desc.unshift('Van de bank');
   }else if(plan.rest.includes(p.id)){
    desc.push(rehab>0?'Rentree doseren':rotation>rest?'Pauze na basisrol':rest>1?'Herstel nodig':'Rust voor volgende duel');
   }else desc.push(current.includes(p)?'Naar de bank':'Alternatief');
   const skill=modCorePlayers.overall(now);
   return '<div class="pick14"><b>'+(i<5?i+1:'–')+'</b><span><strong>'+esc(p.name)+(p===captain?' <em>A</em>':'')+'</strong><small>'+desc.join(' · ')+'</small>'+
   '<small>Kracht '+mark(now.power)+' · Precisie '+mark(now.aim)+' · Massa '+p.mass+' · Conditie '+p.stamina+'</small></span><span><strong>'+skill+'</strong><small>'+mark(p.fit)+'%</small></span></div>';
  };
  const diff=(v,k)=>{const a=mark(v);return (a>0?'+':'')+a+' '+k};
  const swaps=five.flatMap((p,i)=>{
   const q=current[i];if(q===p)return [];
   const a=person(q).now,b=person(p).now;
   return ['<p><b>Plek '+(i+1)+' · '+esc(q.name)+' → '+esc(p.name)+'</b><small>'+
    [diff(b.fit-a.fit,'procentpunt fitheid'),diff(b.power-a.power,'kracht'),diff(b.aim-a.aim,'precisie'),diff(b.mass-a.mass,'massa')].join(' · ')+'</small></p>'];
  });
  $('#plan14').innerHTML='<div class="scene14"><small>'+esc(title)+'</small><strong>'+esc(slot)+' · '+summary(five)+' per beurt</strong>'+
    '<small>'+esc(plan.context?.label||'')+'</small><small>'+esc(extra)+'</small></div>'+
    '<p>'+(rotate?'Vaste krachten en veelgebruikte spelers krijgen eerder rust.':'De staf weegt spelkracht, formatie, tegenstander, afspraken en herstel.')+' Beoordeling op basis van de fitheid van vandaag.</p>'+
    '<div class="head14"><b>Vijf op het veld</b><span>Nu / fit</span></div>'+five.map(line).join('')+
    (swaps.length?'<details><summary>Verschillen met je basis per plek</summary>'+swaps.join('')+'</details>':'<p>Je huidige opstelling volgt dit advies al.</p>')+
    (bench.length?'<details><summary>Wisselbank · '+bench.length+'</summary>'+bench.map((p,i)=>line(p,i+5)).join('')+'</details>':'<p>Geen invallers. Je kunt bij een blessure niemand inbrengen.</p>')+
    '<p>Huidige vijf · '+summary(current)+' per beurt<br>'+current.map(p=>esc(p.name)).join(' · ')+'</p>'+
    missing+'<button id="copy14">'+(t.lineups?.[rotation?1:0]?'Vervang':'Bewaar als')+' '+(rotation?'rotatieploeg':'eerste keuze')+'</button>'+
    '<small>Bewaren laat de actieve vijf staan. Opstellen wijzigt de basis tot je die opnieuw aanpast.</small>';
  $('#feedback14').textContent='';
  $('#copy14').onclick=()=>{
   const saved=t.lineups?.[rotation?1:0],button=$('#copy14');
   if(saved&&!button.dataset.confirm){button.dataset.confirm='yes';button.textContent='Opgeslagen ploeg overschrijven? Bevestig';return}
   persist(false);
  };
 }
 async function persist(apply){
  if(working)return;
  working=true;pane.inert=true;
  const before={roster:t.roster,rest:t.rest14,ids:f?.start17?.ids,lineups:structuredClone(t.lineups)};
  try{
   if(five.some(p=>!t.roster.includes(p)||!modWorldEmergency.playable(w,t,p)))throw Error('De beschikbaarheid is veranderd. Vraag opnieuw advies.');
   if(apply){
    if(fixture&&f?.start17?.club===t.id)f.start17.ids=five.map(p=>p.id);
    else t.roster=five.concat(t.roster.filter(p=>!five.includes(p)));
    if(f)t.rest14={year:w.year,fixture:f.id,players:plan.rest};
   }else if(!modWorldLineups.saveLineup(t,rotation?1:0,five))throw Error('Controleer de vijf spelers.');
   await modWorldStorage.saveWorld(w);
  }catch(e){
   if(f?.start17)f.start17.ids=before.ids;
   t.roster=before.roster;t.lineups=before.lineups;t.rest14=before.rest;$('#feedback14').textContent=e.message;return;
  }finally{working=false;pane.inert=false}
  if(apply){await onDone();return}
  render(rotation);$('#feedback14').textContent='Bewaard. Je huidige basis is ongewijzigd.';
 }
 modes[0].onclick=()=>render(false);modes[1].onclick=()=>render(true);
 $('#leave14').onclick=onDone;$('#use14').onclick=()=>persist(true);render(false);
}
function teamSheet(w,f,m,side,resumed){
 const t=m.teams[side],opp=m.teams[1-side];
 const current=m.on[side].map(i=>t.roster[i]);
 const title=resumed?'Wedstrijd hervatten':'Wedstrijdvoorbereiding';
 const note=m.stakes?.[side]?.label||(m.occasion==='Rivalenduel'?'':m.occasion)||'';
 const stories=modUiRivalry.banner(w,f)+fixtureStories(w,f).map(s=>'<p class="match-story"><b>'+esc(s.label)+'</b> '+esc(s.text)+'</p>').join('');
 const saved=(w.teams[t.id]?.lineups||{});
 const choices=Object.keys(saved).filter(k=>lineupNames[k]);
 const presets=!resumed&&t.id===w.club&&choices.length?'<div class="subchoice"><label>Opgeslagen ploeg<select id="readygroup">'+options(choices.map(k=>[k,lineupNames[k]]),choices[0])+'</select></label>'+btn('readygroup','Opstellen')+'</div>':'';
 const national=!resumed&&f.type==='intl'&&t.id===w.coach;
 const userTeam=w.teams[t.id],personal=national||!resumed&&t.id===w.club&&userTeam;
 const playing=current.filter(p=>!p.out21);
 const captain=userTeam&&(playing.find(p=>p.id===t.line14?.captain)||modWorldDeals.relations21.captain(t,playing));
 let editor='';
 if(national){
  editor='<p>Je kiest de vijf en hun posities uit de opgeroepen groep. De keuze geldt alleen voor deze interland.</p>';
 }else if(personal&&t.roster.length>=5){
  const pool=t.roster;
  editor='<div class="actions"><button id="prompt14">Basisadvies en rotatie</button></div>'+
   '<details class="match-selection"><summary>Spelers per startpositie kiezen</summary>'+current.map((p,i)=>'<label>Plek '+(i+1)+'<select data-slot="'+i+'">'+options(pool.map(x=>[x.id,x.name+' · '+x.profile+' · '+Math.round(x.fit)+'%']),p.id)+'</select></label>').join('')+
   '<div id="rests14"></div>'+btn('readyfive','Deze vijf opstellen','primary')+'</details>'+absence14(w,userTeam);
 }
 // An unfilled slot keeps its original index for the rest of the match.
 const out=current.filter(p=>p.out21);
 const draft=m.phase==='break'?m.breakDraft?.[side]?.on:null;
 const points=draft&&m.pending21?.[side]?.points||teamForm(t);
 const field='<div class="lineup-pitch field22">'+points.map(([x,y],i)=>!current[i]||current[i].out21?'':'<span class="shirt22" style="left:'+100*y+'%;top:'+(100-200*x)+'%">'+(i+1)+'</span>').join('')+'</div>'+
 '<ol class="sheetRoster22">'+current.map((p,i)=>p.out21?'':'<li><b>'+(i+1)+'</b>'+esc(p.name)+(p===captain?' <em class="arm14" title="Aanvoerder">A</em>':'')+'<small>'+(p.hurt21?'Beperkt inzetbaar':esc(p.profile))+' · '+Math.round(p.fit)+'%</small></li>').join('')+'</ol>'+
 (out.length?'<p>Uitgevallen · '+out.map(p=>esc(p.name)).join(', ')+'</p>':'');
 const pending=draft?m.on[side].filter(i=>!draft.includes(i)).length:0;
 const left=modCoreMatch.remainingSubs(m,side)-pending;
 const bench=left>0&&!m.series?t.roster.filter((p,i)=>!m.on[side].includes(i)&&!draft?.includes(i)&&!m.used[side].includes(i)&&!p.out21):[];
 const names=bench.map(p=>esc(p.name)+' ('+overall(p)+' · '+Math.round(p.fit)+'%)').join(' · ');
 const availability=m.series?'Tijdens de strafschoppenserie zijn geen wissels mogelijk.':
  !left?(pending?'Alle resterende wissels zijn ingepland. Je kunt de opstelling in de rust nog aanpassen.':'Beide wissels zijn gebruikt.'):
  names?(resumed?left+(left===1?' wissel':' wissels')+' over · ':'')+names:'Geen wisselspelers beschikbaar.';
 const order=playing.length===5?'De eerste vijf zijn de veldspelers.':'Verder met '+modUiShared.quantity(playing.length,'veldspeler')+'.';
 modal(title,'<p class="muted">'+esc(fixtureName(f))+' · '+esc(dateLabel(w,f.day))+'</p><h3>'+esc(t.name)+' tegen '+esc(opp.name)+'</h3>'+(note?'<p>'+esc(note)+'</p>':'')+(m.leg?'<p>Eerste duel vanuit jouw ploeg · '+m.agg[side]+'–'+m.agg[1-side]+'</p>':'')+stories+(!resumed&&personal&&modWorldCareer.fixturePlan17(w,t,f)?'<p class="fixture17">Alleen dit duel · '+esc(f.start17.name)+'</p>':'')+(personal?'<button class="editPreview31" data-act="tactics:prep"><span>Opstelling bewerken · '+esc(t.shapeName22||modCoreFormations.label21(teamForm(t)))+' ›</span>'+field+'</button>':field)+editor+presets+
 '<details class="fold12"><summary>Spelkracht bij huidige fitheid</summary>'+modUiPlayerProfile.preview12([...playing,...bench])+'<small>'+order+' Conditie bepaalt hoe lang ze de inspanning kunnen volhouden.</small></details><details class="fold12"><summary>Beschikbare wissels</summary><p>'+availability+'</p></details><div class="actions">'+btn('cplay',resumed?'Hervatten':'Aftrappen','primary')+btn('csim',resumed?'Rest simuleren':'Simuleren')+'</div>');
 const selects=Array.from($('#sheet').querySelectorAll('[data-slot]'));
 const previous=selects.map(el=>el.value);
 if($('#prompt14'))$('#prompt14').onclick=()=>suggest14(w,userTeam,()=>teamSheet(w,f,modWorldCareer.matchFor(w,f),side,false),f);
 const resting=new Set(t.line14?.rest||[]);
 function paintRest(){
  const pane=$('#rests14');if(!pane)return;
  const reserves=t.roster.filter(p=>!previous.includes(p.id));
  pane.innerHTML=reserves.length?'<small>Geef aan wie je bewust rust geeft. Deze spelers blijven inzetbaar als invaller.</small>'+reserves.map(p=>'<label><input type="checkbox" data-rest14="'+esc(p.id)+'" '+(resting.has(p.id)?'checked':'')+'>Rust · '+esc(p.name)+'</label>').join(''):'';
  pane.onchange=e=>e.target.checked?resting.add(e.target.dataset.rest14):resting.delete(e.target.dataset.rest14);
 }
 paintRest();
 selects.forEach((el,i)=>el.onchange=()=>{
  const j=selects.findIndex((other,k)=>k!==i&&other.value===el.value);
  if(j>=0){selects[j].value=previous[i];previous[j]=previous[i]}previous[i]=el.value;paintRest();
 });
}

function editor22(w,t,{pool,onApply,onBack,fixture=null,mount=null}){
 const {ownShapes,applyShape,saveShape,deleteShape,lineupFor,stars17,toggle17}=modWorldLineups;
 const {forms,legal,label21}=modCoreFormations;
 const {saveWorld}=modWorldStorage;
 const {tools17,history17,describe17,player17,options21}=modUiSubstitutions;
 const national=fixture?.type==='intl'&&t.id===w.coach;
 const single=modWorldCareer.fixturePlan17(w,t,fixture);
 const base=teamForm(t);let defaultName=t.shapeName22||label21(base);
 pool=pool.slice();
 if(!national&&pool.length>=5)modWorldTraining.health21.arrange(w,t,pool,fixture);
 const ready=pool.length>=5;
 const testable=ready&&!national&&!w.custom&&!w.unemployed20&&t.id===w.club&&!t.pending22;
 const start=single?modWorldCareer.matchTeams(w,fixture).find(x=>x.id===t.id):t;
 const starters=Array.from({length:5},(_,i)=>(single?start.roster:pool)[i]||null);
 let five=starters.slice(),points=structuredClone(teamForm(start)),choice='',focus=0,picked=null,working=false;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const active=start.shapeName22||label21(points);
 const known=()=>({...forms,...ownShapes(w)});
 const startName=Object.hasOwn(known(),active)&&same(known()[active],points)?active:'';
 choice=startName;
 const device=Object.fromEntries(Object.entries(modUiSubstitutions.library21()).filter(([k])=>modWorldLineups.goodName(k)));
 const imports='<details id="device22"><summary>Opstellingen op dit toestel</summary><p>Deel de vijf plekken met losse duels. Je spelers blijven in de carrière.</p><button id="copy33">Kopie op toestel bewaren</button><small id="deviceNote33" role="status"></small><div id="imports33"></div></details>';
 const contents='<div id="coach22">'+
 (national?'<p>'+esc(t.name)+' · De selectie blijft gelijk. Wissel een speler met de bank of sleep hem naar een andere plek.</p><button id="order44">Basisadvies van de staf</button>':'')+
 '<details class="layouts31"><summary>Opstellingen <span id="current31"></span></summary><div class="summary22"><span>Standaard · <b>'+esc(defaultName)+'</b></span><button type="button" class="tiny" id="revert22">Standaard laden</button></div>'+
 '<div id="choices22"></div><div class="about17" id="about17"></div></details>'+
 '<div class="pitch-dir"><span>Sleep een speler</span><b>Aanval →</b></div>'+
 '<div class="canvas22"><div><div class="formboard" id="formation" aria-label="Eigen speelhelft"></div></div><div class="side31"><div id="pick31"></div>'+tools17('editTools17')+'<small id="hint22" role="status"></small><div id="starter22"></div></div></div>'+
 '<details class="profile31"><summary>Eigenschappen op deze plek</summary><div id="focus22" class="stats17"></div></details>'+
 '<details id="subs22"><summary>Kies een speler van de bank</summary><div id="reserves22"></div></details>'+
 (testable?'<details id="drill44" class="fold12"><summary>Vorm testen</summary><p>Je staf vergelijkt deze vijf en hun posities met varianten bij een gelijke stand, voorsprong en achterstand. Je eigen spelers bootsen openbare of standaardformaties na in korte oefeningen.</p><button id="review44">Start vergelijking</button><p id="verdict44" role="status"></p><button id="try44" hidden>Probeer het advies</button><p><small>Deze oefening kost geen fitheid. Jij kiest of je iets overneemt.</small></p></details>':'')+
 '<div class="saveRow22"><input id="formname" aria-label="Naam voor eigen variant" maxlength="28" placeholder="Naam voor eigen variant"><button id="save22">Bewaar</button></div>'+
 '<label class="bind17"><input type="checkbox" id="bind17" '+(ready?'checked':'disabled')+'> Voorkeursspelers onthouden</label>'+
 '<div class="saveRow22" id="actions22"><button id="new17">Nieuwe variant</button><button id="duplicate22">Dupliceren</button><button id="delete22">Verwijderen</button></div>'+
 imports+'<div id="confirm22" hidden><span></span><button id="no22">Annuleren</button><button id="yes22">Bevestigen</button></div>'+
 '<div class="foot22"><button id="cancel22">Terug</button>'+(national?'':'<button id="apply22" class="'+(fixture?'':'primary')+'">Als standaard</button>')+
 (fixture?'<button id="once17" class="primary">Alleen dit duel</button>':'')+'</div></div>';
 if(mount)mount.innerHTML=contents;else modal('Opstellingseditor',contents);
 const title=$('#formname'),board=$('#formation'),list=$('#starter22'),wrap=$('#coach22'),confirm=$('#confirm22'),hint=$('#hint22'),bind=$('#bind17');
 const isCustom=()=>!!choice&&Object.hasOwn(ownShapes(w),choice);
 const choices=$('#choices22');
 let baseline='',dirty=false;
 function snapshot(){return JSON.stringify([points,five.map(p=>p?.id),title.value,bind.checked])}
 let invalidatePreview=null;
 if(testable){
  const run=$('#review44'),note=$('#verdict44'),apply=$('#try44');
  const current=()=>JSON.stringify([points,five.map(p=>p.id)]);
  let proposed=null,source='';
  const erase=()=>{
   proposed=null;apply.hidden=true;
   note.textContent='Je opstelling is veranderd. Je kunt deze versie opnieuw testen.';
  };
  invalidatePreview=()=>{if(proposed&&source!==current())erase()};
  run.onclick=async()=>{
   if(working||run.disabled)return;
   const options=modWorldTactics.preview44(w,t,five,points,Object.values(ownShapes(w)));
   proposed=null;apply.hidden=true;
   if(!options){note.textContent='Kies vijf inzetbare spelers. Voor de vergelijking zijn nog twee clubs in je competitie nodig.';return}
   source=current();
   run.disabled=true;note.textContent='De staf test je opstelling. Je kunt intussen verder werken.';
   try{
    const result=await modWorldSimulationJobs.runJob({job:'formation44',options});
    if(!wrap.isConnected)return;
    if(source!==current()){erase();return}
    proposed=result.proposal;
    apply.hidden=!proposed;
    note.textContent=proposed?'Een variant hielp ook in de controleoefeningen. Je kunt de posities uitproberen en weer ongedaan maken.':'Geen variant deed het duidelijk beter. Je opstelling blijft staan.';
   }catch{note.textContent='De oefening kon niet worden afgerond. Je opstelling blijft staan.'}
   finally{run.disabled=false}
  };
  apply.onclick=()=>{
   if(working||!proposed)return;
   if(source!==current()){erase();return}
   history.remember();points=structuredClone(proposed.form);picked=null;
   proposed=null;apply.hidden=true;changed();paint();
   note.textContent='Advies in de editor. Bekijk de posities en kies zelf of je ze gebruikt.';
   board.scrollIntoView({block:'center'});
  };
 }
 function clean(){baseline=snapshot();dirty=false}
 function changed(){dirty=baseline!==snapshot();confirm.hidden=true}
 function ask(text,ok){
  confirm.hidden=false;confirm.querySelector('span').textContent=text;
  $('#no22').onclick=()=>confirm.hidden=true;
  $('#yes22').onclick=()=>{confirm.hidden=true;ok()};
  confirm.scrollIntoView({block:'nearest'});
 }
 function maybe(fn){if(dirty)ask('Niet bewaarde wijzigingen verwerpen?',fn);else fn()}
 function read(){return {points:structuredClone(points),five:five.slice(),focus}}
 const history=history17($('#editTools17'),read,(x,key)=>{
  points=structuredClone(x.points);five=x.five.slice();focus=x.focus;picked=null;changed();paint();
  hint.textContent=key==='mirror'?'Flanken gespiegeld.':key==='reset'?'Beginpositie hersteld.':'Wijziging ongedaan gemaakt.';
 });
 function choose(k,layout,initial=null){
  choice=k;points=structuredClone(layout);picked=null;focus=0;
  const assigned=isCustom()?lineupFor(w,k,pool):null;
  if(initial)five=initial.slice();else if(assigned)five=assigned.players;
  title.value=isCustom()?k:'';bind.checked=ready&&(!isCustom()||!!assigned);
  hint.textContent=!ready?'Je kunt een vorm ontwerpen. Voor een basisploeg zijn vijf spelers nodig.':assigned?.missing?modUiShared.quantity(assigned.missing,'afwezige speler')+' vervangen. Controleer de vijf.':'Sleep een nummer of tik twee spelers aan om ze om te wisselen.';
  clean();history.clean();cards();paint();
 }
 function showDevice(){
  $('#imports33').innerHTML=Object.keys(device).length?'<p>Tik om een vorm over te nemen.</p>'+options21(device,''):'';
 }
 showDevice();
 $('#copy33').onclick=()=>{
  const key=title.value.trim(),msg=$('#deviceNote33');
  if(!modWorldLineups.goodName(key)){msg.textContent='Vul bovenaan een eigen naam in voor deze vorm.';title.focus();return}
  const known=Object.keys(modUiSubstitutions.library21()).find(k=>k.toLowerCase()===key.toLowerCase());
  if(known&&known!==key){msg.textContent='Er bestaat al een variant met de naam '+known+'.';return}
  const copy=structuredClone(points);
  const write=()=>{
   if(!modUiSubstitutions.write21(key,copy)){msg.textContent='Opslaan op dit toestel is mislukt.';return}
   device[key]=copy;showDevice();msg.textContent='‘'+key+'’ is nu beschikbaar voor losse duels.';
  };
  if(known)ask('‘'+key+'’ op dit toestel vervangen?',write);else write();
 };
 $('#device22').onclick=e=>{
  const el=e.target.closest('[data-layout]');if(!el)return;
  const k=el.dataset.layout;
  maybe(()=>{choose('',device[k]);title.value=Object.hasOwn(ownShapes(w),k)?'':k;changed();paint();
   $('#device22').open=false;hint.textContent='Geïmporteerd. Controleer de vijf en kies Bewaar om deze variant op te slaan.';
   board.scrollIntoView({block:'center'});
  });
 };
 function cards(){
  const mine=ownShapes(w),stars=stars17(w),fav=stars.includes(choice);
  choices.innerHTML='<div class="pickTitle21"><b></b><button class="star17" id="star17" aria-pressed="'+fav+'" '+(choice?'':'disabled')+'>'+(fav?'★ Favoriet':'☆ Favoriet')+'</button></div>'+options21({...mine,...forms},choice,[],stars);
  choices.onclick=e=>{
   if(working)return;
   if(e.target.closest('#star17'))return persist(()=>toggle17(w,choice),{star:true});
   const tile=e.target.closest('[data-layout]');if(!tile)return;
   const k=tile.dataset.layout;maybe(()=>{choose(k,mine[k]||forms[k]);choices.closest('details').open=false});
  };
  const row=choices.querySelector('.presets21'),sel=row.querySelector('[aria-pressed=true]');
  if(sel&&!stars.length&&!Object.keys(mine).length)row.scrollLeft=Math.max(0,sel.offsetLeft-8);
  $('#delete22').disabled=!isCustom();$('#duplicate22').disabled=!choice;
 }
 function paint(){
  invalidatePreview?.();
  const p=five[focus];
  wrap.querySelector('.pitch-dir b').textContent=(focus+1)+' · '+(p?.name||'Vrij')+'  →';
  $('#current31').textContent=(choice||'Eigen vorm')+(dirty?' •':'');
  $('#pick31').innerHTML='<b>'+ (focus+1)+' · '+esc(p?.name||'Vrij')+'</b><span>'+esc(p?.profile)+' · '+Math.round(p?.fit||0)+'%</span>';
  board.innerHTML=points.map(([x,y],i)=>'<button type="button" aria-label="'+esc((i+1)+' · '+(five[i]?.name||'Vrij'))+'" class="formdot '+(i===focus?'on':'')+'" data-slot="'+i+'" style="left:'+x*200+'%;top:'+y*100+'%">'+(i+1)+'</button>').join('');
  modUiSubstitutions.showLanes(board,points);
  const player=(p,i)=>'<button type="button" data-assignment="'+i+'" aria-pressed="'+(i===focus)+'"><b>'+(i<5?i+1:'↑')+'</b><span>'+esc(p?.name||'Vrije plek')+(p?'<small>'+esc(p.profile)+' · '+Math.round(p.fit)+'%</small></span><strong>'+overall(p)+'</strong>':'</span>')+'</button>';
  list.innerHTML=five.map(player).join('');
  const bench=pool.filter(x=>!five.includes(x));$('#subs22').hidden=!bench.length;
  $('#reserves22').innerHTML=bench.map((p,i)=>player(p,i+5)).join('');
  choices.querySelector('.pickTitle21 b').textContent=(choice||'Eigen vorm')+(dirty?' · aangepast':'');
  const different=!!choice&&!same(known()[choice],points);
  $('#star17').disabled=!choice||different;
  $('#star17').title=different?'Bewaar eerst de aangepaste opstelling.':'Favoriet in de tactiekbalk';
  const el=list.children[focus];
  if(el.offsetLeft<list.scrollLeft||el.offsetLeft+el.offsetWidth>list.scrollLeft+list.clientWidth)list.scrollLeft=el.offsetLeft;
  $('#focus22').innerHTML=player17(p,focus);
  $('#about17').innerHTML=describe17(points,choice);
  if(!national)$('#apply22').disabled=!ready;
  if($('#once17'))$('#once17').disabled=!ready;
  $('#save22').textContent=isCustom()?'Bijwerken':'Bewaar';
 }
 function select(i){
  if(working)return;
  if(i>=5){
   history.remember();five[focus]=pool.filter(x=>!five.includes(x))[i-5];picked=null;changed();hint.textContent=five[focus].name+' op plek '+(focus+1)+'.';$('#subs22').open=false;
  }else if(picked!==null&&picked!==i){
   history.remember();[five[i],five[picked]]=[five[picked],five[i]];picked=null;focus=i;changed();hint.textContent='Spelers omgewisseld.';
  }else{
   picked=picked===i?null:i;focus=i;hint.textContent='Kies een medespeler, een invaller of een vrije plek.';
  }
  paint();
 }
 const dispatch=e=>{const b=e.target.closest('[data-assignment]');if(b)select(+b.dataset.assignment)};
 list.onclick=dispatch;$('#reserves22').onclick=dispatch;
 function moved(i,trial,bad=true){
  if(working)return;
  if(trial){history.remember();points=trial;changed()}
  focus=i;picked=null;
  hint.textContent=trial?'Plek '+(i+1)+' gewijzigd. Bevestig om toe te passen.':'Niet verplaatst. De schijven mogen elkaar niet raken.';paint();if(!trial&&!bad)hint.textContent='Verplaatsing afgebroken. De oude plek blijft staan.'
 }
 modUiDrag.dragLineup(board,()=>points,moved,trial=>modUiSubstitutions.showLanes(board,trial));
 board.onclick=e=>{
  if(e.target.dataset.slot!==undefined)return select(+e.target.dataset.slot);
  const r=board.getBoundingClientRect(),trial=structuredClone(points);
  trial[focus]=modCoreFormations.clampPoint((e.clientX-r.left)/r.width/2,(e.clientY-r.top)/r.height);
  moved(focus,legal(trial)?trial:null);
 };
 async function persist(operation,{apply=false,once=false,star=false,selectName='',notice='Opgeslagen in je carrière.'}={}){
  if(working)return;
  const before={book:structuredClone(w.formationBook),players:structuredClone(w.formationPlayers22),stars:w.stars17,roster:t.roster,formation:t.formation,name:t.shapeName22,single:fixture?.start17};
  working=true;wrap.inert=true;
  try{
   operation();
   if(apply||once){
    const name=selectName||label21(points);
    if(national){
     if(!once||!modWorldCareer.nationalPlan44(w,fixture,five.map(p=>p?.id),points,name))
      throw Error('Controleer de opgeroepen spelers en de vijf posities.');
    }else{
     if(!legal(points)||five.some(p=>!p||!t.roster.includes(p)||!modWorldEmergency.playable(w,t,p))||new Set(five).size!==5)throw Error('Controleer de vijf spelers.');
     if(once)fixture.start17={club:t.id,ids:five.map(p=>p.id),points:structuredClone(points),name};
     else{
      if(!applyShape(t,points,five,name))throw Error('Controleer de vijf spelers.');
      if(fixture)delete fixture.start17;
     }
    }
   }
   await saveWorld(w);
  }catch(err){
   w.formationBook=before.book;w.formationPlayers22=before.players;w.stars17=before.stars;
   t.roster=before.roster;t.formation=before.formation;t.shapeName22=before.name;
   if(fixture)fixture.start17=before.single;
   hint.textContent=err.message;hint.scrollIntoView({block:'nearest'});return
  }finally{working=false;wrap.inert=false}
  if(apply||once){await onApply();if(!mount)toast(once?'Opstelling voor dit duel ingesteld':'Basisopstelling ingesteld');return}
  if(!wrap.isConnected)return;
  if(!star){
   if(before.name&&before.name===selectName&&before.name!==t.shapeName22)notice='Variant bijgewerkt. Kies Als standaard om de nieuwe versie ook als basis te gebruiken.';
   choice=selectName;title.value=selectName;clean();history.clean();
   defaultName=t.shapeName22||label21(teamForm(t));wrap.querySelector('.summary22 b').textContent=defaultName;
  }
  cards();paint();if(!star&&mount)toast(notice);if(!mount&&!star)hint.scrollIntoView({block:'center'});hint.textContent=star?(stars17(w).includes(choice)?'Favoriet staat vooraan in de tactiekbalk.':'Favoriet verwijderd.'):notice;
 }
 function save(copy=false){
  let name=title.value.trim(),old=isCustom()?choice:null;
  if(copy&&(!name||name===choice)){
   const stem=(choice||'Opstelling').slice(0,22);let i=2;
   do{name=stem+' '+i++}while(Object.keys(ownShapes(w)).some(n=>n.toLowerCase()===name.toLowerCase()));
  }
  if(!name){title.focus();hint.textContent='Vul een naam in om de variant te bewaren.';return}
  const submit=()=>persist(()=>saveShape(w,name,points,bind.checked?five:null,copy?null:old),{selectName:name});
  if(old&&!copy&&name!==old)ask('‘'+old+'’ hernoemen naar ‘'+name+'’?',submit);else submit();
 }
 function apply(once){
  const key=choice&&same(known()[choice],points)?choice:'';
  const name=title.value.trim();
  const run=()=>persist(()=>{},{once,apply:!once,selectName:key});
  // Setting a starting lineup must never silently overwrite a stored template.
  if(dirty&&name&&name!==choice){
   if(Object.hasOwn(ownShapes(w),name)){hint.textContent='Die naam bestaat al. Kies een andere naam.';return}
   return persist(()=>saveShape(w,name,points,bind.checked?five:null),{once,apply:!once,selectName:name});
  }
  run();
 }
 bind.onchange=title.oninput=()=>{changed();paint()};
 $('#save22').onclick=()=>save();$('#duplicate22').onclick=()=>save(true);
 $('#new17').onclick=()=>{choose('',points,five);dirty=true;hint.textContent='Werk verder met deze vijf plekken en geef je variant een eigen naam.';title.focus()};
 $('#delete22').onclick=()=>{if(isCustom())ask('‘'+choice+'’ verwijderen? Je actieve opstelling blijft staan.',()=>persist(()=>deleteShape(w,choice),{notice:'Variant verwijderd.'}))};
 if(national)$('#order44').onclick=()=>{
  history.remember();
  five=modWorldInternational.eligibleNationals(w,t.id,pool).slice(0,5);
  picked=null;changed();paint();
  hint.textContent='Advies op basis van vorm, fitheid en kwaliteiten. Bevestig of wijzig de vijf.';
 };
 else $('#apply22').onclick=()=>apply(false);
 if(fixture)$('#once17').onclick=()=>apply(true);
 $('#cancel22').onclick=()=>maybe(onBack);
 if(mount){
  mount.guard31=fn=>{if(!working)maybe(fn)};
  $('#cancel22').textContent='Herstel basis';
 }else{
 const dialog=$('#sheet'),close=dialog.querySelector('header .close');
 close.removeAttribute('data-act');close.onclick=$('#cancel22').onclick;
 const dismiss=e=>{if(!wrap.isConnected){dialog.removeEventListener('cancel',dismiss);return}
  e.preventDefault();if(!working)$('#cancel22').onclick()};
 dialog.addEventListener('cancel',dismiss);dialog.addEventListener('close',()=>dialog.removeEventListener('cancel',dismiss),{once:true});
 }
 $('#revert22').onclick=()=>maybe(()=>{choose(Object.hasOwn(known(),defaultName)&&same(known()[defaultName],base)?defaultName:'',base,pool.slice(0,5).concat(Array(5).fill(null)).slice(0,5));hint.textContent='Standaardopstelling geladen.'});
 choose(startName,points,starters);
 const subs=$('#subs22');
 $('#starter22').before(subs);
 subs.querySelector('summary').textContent='Wissel met een bankspeler';
 if(mount)$('#cancel22').onclick=$('#revert22').onclick;

}

return {teamSheet,editor22,suggest14};
})();
