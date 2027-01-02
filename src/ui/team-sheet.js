// ui/team-sheet.js
const modUiTeamSheet=(()=>{
const {fixtureStories}=modWorldSeasonRecord;
const {btn,esc,modal,options,$,toast}=modUiShared;
const {teamForm}=modCoreFormations;
const {overall}=modCorePlayers;
const {lineupNames}=modWorldLineups;
const {fixtureName,dateLabel}=modWorldCareer;
function missingName(w,t,id){
 const p=t.roster.find(a=>a.id===id);
 if(!p){
  const sold=Object.values(w.teams).find(c=>c.roster.some(a=>a.id===id));
  const player=(sold?.roster||w.free||[]).find(a=>a.id===id);
  return player?player.name+' · vertrokken'+(sold?' naar '+sold.name:''):'Vertrokken speler';
 }
 const reason=[];
 if(p.injuredUntil>w.day)reason.push('geblesseerd');
 if(p.suspended20>w.day)reason.push('geschorst');
 if(p.loan?.owner===t.id)reason.push('verhuurd');
 if(modWorldInternationalDuty.awayOnDuty(w,p))reason.push('op interlandreis');
 return p.name+' · '+(reason.join(' en ')||'niet inzetbaar');
}
function lateAbsence(w,f){
 const t=w.teams[w.club];
 if(!t||f?.type==='intl'||!f?.start17)return [];
 const plan=modWorldCareer.fixturePlan17(w,t,f);
 if(!plan)return [];
 const pool=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 if(pool.length<5)return [];
 return plan.ids.flatMap((id,i)=>pool.some(p=>p.id===id)?[]:[{i,name:missingName(w,t,id)}]);
}
// Use a draft until the coach has seen the missing players and explicitly
// chosen a valid replacement for each slot. Never overwrite the saved five.
async function useGroup(w,t,slot,back,done,fixture=null){
 const preset=t.lineups?.[slot],draft={...t},available=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const excluded=Object.fromEntries(t.roster.filter(p=>!available.includes(p)).map(p=>[p.id,true]));
 const result=modWorldLineups.useLineup(draft,slot,w.day,excluded);
 if(!result||available.length<5){
  const missing=preset?.players?.filter(id=>!available.some(p=>p.id===id))||[];
  const reason=available.length<5?'Er zijn vijf inzetbare spelers nodig. Je hebt er '+available.length+'.':'Bewaar de wedstrijdselectie opnieuw.';
  modal(lineupNames[slot],'<p>'+reason+'</p>'+missing.map(id=>'<p>'+esc(missingName(w,t,id))+'</p>').join('')+'<button id="leave49">Terug</button>');
  $('#leave49').onclick=back;
  return true;
 }
 const fixed=preset.players.map(id=>available.find(p=>p.id===id)),rest=available.filter(p=>!fixed.includes(p));
 const proposed=draft.roster.slice(0,5);
 const choose=async()=>{
  const five=fixed.map((p,i)=>p||rest.find(x=>x.id===$('#sub49-'+i)?.value));
  if(five.includes(undefined)||new Set(five).size!==5||five.some(p=>!modWorldEmergency.playable(w,t,p))){
   const err=$('#replace49 [role=alert]');
   if(err)err.textContent='Kies voor elke lege plek een andere inzetbare speler.';
   else toast('Controleer de beschikbare spelers.');
   return;
  }
  const old={roster:t.roster,formation:t.formation,shapeName22:t.shapeName22};
  const once=fixture?.start17;
  if(fixture)fixture.start17={club:t.id,ids:five.map(p=>p.id),points:structuredClone(draft.formation),name:draft.shapeName22};
  else if(!modWorldLineups.applyShape(t,draft.formation,five,draft.shapeName22))return;
  try{await modWorldStorage.saveWorld(w)}
  catch(e){
   Object.assign(t,old);if(fixture){if(once)fixture.start17=once;else delete fixture.start17}
   toast('Bewaren lukt niet. Je oorspronkelijke opstelling blijft staan.');return;
  }
  await done();
 };
 if(fixed.every(Boolean)){await choose();return true}
 const rows=fixed.map((p,i)=>{
  if(p)return '<p>'+(i+1)+' · '+esc(p.name)+'</p>';
  const items=rest.map(x=>[x.id,x.name+' · niveau '+overall(x)+' · '+modUiShared.fitness49(x.fit)+'% fit']);
  return '<label>'+(i+1)+' · '+esc(missingName(w,t,preset.players[i]))+
   '<select id="sub49-'+i+'">'+options(items,proposed[i]?.id)+'</select></label>';
 }).join('');
 modal(lineupNames[slot],'<div id="replace49"><p>Controleer de vervangers. De bewaarde ploeg blijft ongewijzigd.</p>'+rows+
  '<p role="alert"></p><div class="actions"><button id="leave49">Terug</button><button id="start49" class="primary">Deze vijf opstellen</button></div></div>');
 $('#leave49').onclick=back;
 $('#start49').onclick=async e=>{
  const button=e.currentTarget;
  if(button.disabled)return;
  button.disabled=true;
  try{await choose()}finally{button.disabled=false}
 };
 return true;
}
function absence14(w,t,profiles=false){
 const out=t.roster.filter(p=>!modWorldEmergency.playable(w,t,p));
 if(!out.length)return '';
 return '<div class="out14"><b>Niet inzetbaar</b>'+out.map(p=>{
  const reasons=[];
  if(p.injuredUntil>w.day)reasons.push(modWorldTraining.health21.advice(w,t,p).estimate);
  if(p.suspended20>w.day)reasons.push('Geschorst');
  if(modWorldInternationalDuty.awayOnDuty(w,p))reasons.push('Op interlandreis');
  const label=profiles?btn('player:'+t.roster.indexOf(p),esc(p.name),'tiny'):esc(p.name);
  return '<span>'+label+' · '+esc(reasons.join(' · ')||'Niet speelgerechtigd')+'</span>';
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
 const summary=ps=>modUiPlayerProfile.field49(ps).clock;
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
    if(promised)desc.push('Basisplaats toegezegd');
    if(plan.official&&p.mood17?.promise20?.kind==='minutes')desc.push('Speeltijd afgesproken');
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
   '<small>Kracht '+modUiPlayerProfile.point(now.power)+' · Precisie '+modUiPlayerProfile.point(now.aim)+' · Massa '+p.mass+' · Conditie '+p.stamina+'</small></span><span><strong class="'+modUiShared.rating346(skill)+'">'+skill+'</strong><small>'+mark(p.fit)+'%</small></span></div>';
  };
  const diff=(v,k)=>{const a=Math.round(10*v)/10;return (a>0?'+':'')+modUiPlayerProfile.point(a||0)+' '+k};
  const swaps=five.flatMap((p,i)=>{
   const q=current[i];if(q===p)return [];
   const a=person(q).now,b=person(p).now;
   return ['<p><b>Plek '+(i+1)+' · '+esc(q.name)+' → '+esc(p.name)+'</b><small>'+
    [diff(b.fit-a.fit,'procentpunt fitheid'),diff(b.power-a.power,'kracht'),diff(b.aim-a.aim,'precisie'),diff(b.mass-a.mass,'massa')].join(' · ')+'</small></p>'];
  });
  $('#plan14').innerHTML='<div class="scene14"><small>'+esc(title)+'</small><strong>'+esc(slot)+' · '+summary(five)+' per beurt</strong>'+
    '<small>'+esc(plan.context?.label||'')+'</small><small>'+esc(extra)+'</small></div>'+
    '<p>'+(rotate?'Vaste krachten en veelgebruikte spelers krijgen eerder rust.':'De staf weegt spelkracht, formatie, tegenstander, afspraken en herstel.')+' Beoordeling op basis van de fitheid van vandaag.</p>'+
    (f?.type==='friendly'&&pool.some(p=>['start','minutes'].includes(p.mood17?.promise20?.kind)||p.loan?.pact27?.goal)?
     '<p>Dit oefenduel telt niet mee voor afspraken over basisplaatsen en speeltijd.</p>':'')+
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
// The match roster is reordered for one-off plans and substitutions.
// Resolve the number by player ID without writing to the career on preview.
function matchNumbers(w,t){
 const club=w?.teams?.[t.id];
 const kit=club&&!w.custom?modUiShared.shirtNumbers(club):null;
 return (index,slot)=>kit?.[t.roster[index]?.id]??slot+1;
}
function teamSheet(w,f,m,side,resumed){
 const t=m.teams[side],opp=m.teams[1-side];
 const current=m.on[side].map(i=>t.roster[i]),number=matchNumbers(w,t);
 const title=resumed?'Wedstrijd hervatten':'Wedstrijdvoorbereiding';
 const note=m.stakes?.[side]?.label||(m.occasion==='Rivalenduel'?'':m.occasion)||'';
 const stories=modUiRivalry.banner(w,f)+fixtureStories(w,f).map(s=>'<p class="match-story"><b>'+esc(s.label)+'</b> '+esc(s.text)+'</p>').join('');
 const saved=(w.teams[t.id]?.lineups||{});
 const choices=Object.keys(saved).filter(k=>lineupNames[k]);
 const presets=!resumed&&t.id===w.club&&choices.length?'<div class="subchoice"><label>Opgeslagen ploeg<select id="readygroup">'+options(choices.map(k=>[k,lineupNames[k]]),choices[0])+'</select></label>'+btn('readygroup','Alleen dit duel')+'</div>':'';
 const national=!resumed&&f.type==='intl'&&t.id===w.coach;
 const userTeam=w.teams[t.id],personal=national||!resumed&&t.id===w.club&&userTeam;
 const playing=current.filter(p=>!p.out21);
 const late=personal?lateAbsence(w,f):[];
 const captain=userTeam&&(playing.find(p=>p.id===t.line14?.captain)||modWorldDeals.relations21.captain(t,playing));
 let editor='';
 if(national){
  editor='<p>Je kiest de vijf en hun posities uit de opgeroepen groep. De keuze geldt alleen voor deze interland.</p>';
 }else if(personal&&t.roster.length>=5){
  const pool=t.roster;
  const notice=late.length?'<div id="late49" role="alert"><b>Controleer je vervangers</b>'+
   late.map(({i,name})=>'<p>'+(i+1)+' · '+esc(name)+'<small>Voorstel · '+esc(current[i].name)+'</small></p>').join('')+
   'Kies wie start en bevestig de vijf voor dit duel.</div>':'';
  editor=notice+'<div class="actions"><button id="prompt14">Basisadvies en rotatie</button></div>'+
   '<details class="match-selection"'+(late.length?' open':'')+'><summary>Spelers per startpositie kiezen</summary>'+current.map((p,i)=>'<label>Plek '+(i+1)+'<select data-slot="'+i+'">'+options(pool.map(x=>[x.id,x.name+' · '+x.profile+' · '+modUiShared.fitness49(x.fit)+'%']),p.id)+'</select></label>').join('')+
   '<div id="clock49" role="status"></div><div id="rests14"></div>'+btn('readyfive','Deze vijf opstellen','primary')+'</details>'+absence14(w,userTeam);
 }
 // An unfilled slot keeps its original index for the rest of the match.
 const out=current.filter(p=>p.out21);
 const draft=m.phase==='break'?m.breakDraft?.[side]?.on:null;
 const points=draft&&m.pending21?.[side]?.points||teamForm(t);
 const field='<div class="lineup-pitch field22">'+points.map(([x,y],i)=>!current[i]||current[i].out21?'':'<span class="shirt22" style="left:'+100*y+'%;top:'+(100-200*x)+'%">'+number(m.on[side][i],i)+'</span>').join('')+'</div>'+
 '<ol class="sheetRoster22">'+current.map((p,i)=>p.out21?'':'<li><b>'+number(m.on[side][i],i)+'</b>'+esc(p.name)+(p===captain?' <em class="arm14" title="Aanvoerder">A</em>':'')+'<small>'+(p.hurt21?'Beperkt inzetbaar':esc(p.profile))+' · '+modUiShared.fitness49(p.fit)+'%</small></li>').join('')+'</ol>'+
 (out.length?'<p>Uitgevallen · '+out.map(p=>esc(p.name)).join(', ')+'</p>':'');
 const pending=draft?m.on[side].filter(i=>!draft.includes(i)).length:0;
 const left=modCoreMatch.remainingSubs(m,side)-pending;
 const bench=left>0&&!m.series?t.roster.filter((p,i)=>!m.on[side].includes(i)&&!draft?.includes(i)&&!m.used[side].includes(i)&&!p.out21):[];
 const names=bench.map(p=>esc(p.name)+' ('+overall(p)+' · '+modUiShared.fitness49(p.fit)+'%)').join(' · ');
 const availability=m.series?'Tijdens de strafschoppenserie zijn geen wissels mogelijk.':
  !left?(pending?'Alle resterende wissels zijn ingepland. Je kunt de opstelling in de rust nog aanpassen.':'Beide wissels zijn gebruikt.'):
  names?(resumed?left+(left===1?' wissel':' wissels')+' over · ':'')+names:'Geen wisselspelers beschikbaar.';
 const order=playing.length===5?'De eerste vijf zijn de veldspelers.':'Verder met '+modUiShared.quantity(playing.length,'veldspeler')+'.';
 modal(title,'<p class="muted">'+esc(fixtureName(f))+' · '+esc(dateLabel(w,f.day))+'</p><h3>'+esc(t.name)+' tegen '+esc(opp.name)+'</h3>'+(note?'<p>'+esc(note)+'</p>':'')+(m.leg?'<p>Eerste duel vanuit jouw ploeg · '+m.agg[side]+'–'+m.agg[1-side]+'</p>':'')+stories+(!resumed&&personal&&modWorldCareer.fixturePlan17(w,t,f)?'<p class="fixture17">Alleen dit duel · '+esc(f.start17.name)+'</p>':'')+(personal?'<button class="editPreview31" data-act="tactics:prep"><span>Opstelling bewerken · '+esc(t.shapeName22||modCoreFormations.label21(teamForm(t)))+' ›</span>'+field+'</button>':field)+editor+presets+
 '<details class="fold12"><summary>Spelkracht bij huidige fitheid</summary><p>'+modUiPlayerProfile.fieldLine49(playing,m)+'</p>'+modUiPlayerProfile.preview12([...playing,...bench])+'<small>'+order+' Conditie bepaalt hoe lang ze de inspanning kunnen volhouden.</small></details><details class="fold12"><summary>Beschikbare wissels</summary><p>'+availability+'</p></details><div class="actions">'+btn('cplay',resumed?'Hervatten':'Aftrappen','primary')+btn('csim',resumed?'Rest simuleren':'Simuleren')+'</div>'+modUiShared.simulationHint49(resumed));
 if(late.length){
  for(const a of ['cplay','csim'])$('#sheet [data-act="'+a+'"]').disabled=true;
  $('#late49').scrollIntoView({block:'nearest'});
 }
 const selects=Array.from($('#sheet').querySelectorAll('[data-slot]'));
 const previous=selects.map(el=>el.value);
 if($('#prompt14'))$('#prompt14').onclick=()=>suggest14(w,userTeam,()=>teamSheet(w,f,modWorldCareer.matchFor(w,f),side,false),f);
 const resting=new Set(t.line14?.rest||[]);
 function paintRest(){
  const pane=$('#rests14');if(!pane)return;
  const reserves=t.roster.filter(p=>!previous.includes(p.id));
  const selected=previous.map(id=>t.roster.find(p=>p.id===id));
  $('#clock49').textContent='Gekozen vijf · '+modUiPlayerProfile.fieldLine49(selected,m);
  pane.innerHTML=reserves.length?'<small>Geef aan wie je bewust rust geeft. Deze spelers blijven inzetbaar als invaller.</small>'+reserves.map(p=>'<label><input type="checkbox" data-rest14="'+esc(p.id)+'" '+(resting.has(p.id)?'checked':'')+'>Rust · '+esc(p.name)+'</label>').join(''):'';
  pane.onchange=e=>e.target.checked?resting.add(e.target.dataset.rest14):resting.delete(e.target.dataset.rest14);
 }
 paintRest();
 selects.forEach((el,i)=>el.onchange=()=>{
  const j=selects.findIndex((other,k)=>k!==i&&other.value===el.value);
  if(j>=0){selects[j].value=previous[i];previous[j]=previous[i]}previous[i]=el.value;paintRest();
 });
}

function libraryMarkup345(national,fixture,ready){
 return '<section class="library345" aria-label="Opstellingen">'+
  '<div class="bookHead345"><strong id="book49">Opstellingen</strong><button type="button" id="new17" aria-label="Nieuwe opstelling opslaan">＋ Nieuwe</button></div>'+
  '<div id="choices22"></div>'+
  '<div class="foot22">'+(national?'<button id="order44">Basisadvies van de staf</button>':'<button id="apply22">Als startopstelling</button>')+
  (fixture?'<button id="once17">Alleen dit duel</button>':'')+'</div>'+
  '<details id="examples345"><summary>Standaardformaties</summary><div id="presets345"></div><div class="about17" id="about17"></div></details>'+
  '<details id="settings345"><summary>Voorkeuren</summary>'+
   '<label class="bind17"><input type="checkbox" id="bind17" '+(ready?'checked':'disabled')+'>Spelers bij deze opstelling bewaren</label>'+
   '<button type="button" id="revert22">Startopstelling laden</button><button type="button" id="star17" class="star17">Favoriet</button>'+
   '<p>Tijdens een duel kies je via Tactiek alleen de posities. De vijf spelers blijven op het veld.</p></details>'+
  '<details id="device22"><summary>Op dit toestel</summary><p>Kopieer de vijf posities voor losse duels. Je spelers blijven in de carrière.</p><button id="copy33">Kopie op toestel bewaren</button><small id="deviceNote33" role="status"></small><div id="imports33"></div></details>'+
  '<dialog class="libraryDialog345" aria-labelledby="caption345">'+
   '<h3 id="caption345"></h3><div id="actions22" hidden>'+
    '<button id="rename345">Hernoemen</button><button id="duplicate22">Dupliceren</button>'+
    '<button id="favourite345">Favoriet</button><button id="delete22">Verwijderen</button></div>'+
   '<form id="name345" hidden><label for="formname">Naam</label><input id="formname" maxlength="28" autocomplete="off" placeholder="Naam voor je opstelling">'+
    '<label class="bind17" id="keep345"><input type="checkbox" id="remember345">Spelers onthouden</label>'+
    '<label class="bind17" id="starting345"><input type="checkbox" id="start345">Als startopstelling instellen</label>'+
    '<button type="submit" id="submit345">Opslaan</button></form>'+
   '<div id="confirm22" hidden><span></span><button id="yes22">Bevestigen</button></div>'+
   '<div role="alert" id="libraryError345"></div><button id="no22">Annuleren</button></dialog></section>';
}

// include team-sheet/veld.js
// include team-sheet/slepen.js
function editor22(w,t,{pool,onApply,onBack,fixture=null,mount=null}){
 const {ownShapes,applyShape,saveShape,deleteShape,lineupFor,stars17,toggle17}=modWorldLineups;
 const {forms,legal,label21}=modCoreFormations;
 const {saveWorld}=modWorldStorage;
 const {tools17,history17,describe17,player17,options21}=modUiSubstitutions;
 const national=fixture?.type==='intl'&&t.id===w.coach;
 const single=modWorldCareer.fixturePlan17(w,t,fixture);
 pool=pool.slice();
 if(!national&&pool.length>=5)modWorldTraining.health21.arrange(w,t,pool,fixture);
 const ready=pool.length>=5;
 const testable=ready&&!national&&!w.custom&&!w.unemployed20&&t.id===w.club&&!t.pending22;
 const start=single?modWorldCareer.matchTeams(w,fixture).find(x=>x.id===t.id):t;
 const starters=Array.from({length:5},(_,i)=>(single?start.roster:pool)[i]||null);
 let five=starters.slice(),points=structuredClone(teamForm(start)),choice='',focus=0,picked=null,working=false;
 let bench=pool.filter(x=>!five.includes(x));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const active=start.shapeName22||label21(points);
 const known=()=>({...forms,...ownShapes(w)});
 const startName=!single?baseName345():Object.hasOwn(known(),active)&&same(known()[active],points)?active:'';
 choice=startName;
 const device=Object.fromEntries(Object.entries(modUiSubstitutions.library21()).filter(([k])=>modWorldLineups.goodName(k)));
 const contents='<div id="coach22">'+editorMarkup345(testable,pool.length)+libraryMarkup345(national,fixture,ready)+'</div>';
 if(mount)mount.innerHTML=contents;else modal('Opstellingseditor',contents);
 const title=$('#formname'),board=$('#formation'),list=$('#starter22'),wrap=$('#coach22'),confirm=$('#confirm22'),hint=$('#hint22'),bind=$('#bind17');
 const isCustom=()=>!!choice&&Object.hasOwn(ownShapes(w),choice);
 const choices=$('#choices22');
 let baseline='',dirty=false,originalDraft=false;
 function snapshot(layout=points,players=five){return JSON.stringify([layout,players.map(p=>p?.id),bind.checked])}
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
 // Keep the draft and the chosen players separate from name entry. Cancelling
 // a dialog must not change the restore point or mark the editor as dirty.
 const ui345=selector=>wrap.querySelector(selector);
 const popup=ui345('.libraryDialog345'),errors=ui345('#libraryError345');
 let saved345=null,importName345='';
 function clean(){
  saved345={...read(),bind:bind.checked};
  baseline=snapshot();dirty=false;
 }
 function changed(){dirty=baseline!==snapshot()}
 function popup345(id,caption){
  errors.textContent='';
  ui345('#caption345').textContent=caption;
  for(const key of ['actions22','name345','confirm22'])ui345('#'+key).hidden=key!==id;
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
 }
 ui345('#no22').onclick=()=>{if(!working)popup.close()};
 popup.oncancel=e=>{if(working)e.preventDefault()};
 function ask(text,ok,label='Bevestigen'){
  confirm.querySelector('span').textContent=text;
  ui345('#yes22').textContent=label;
  ui345('#yes22').onclick=()=>{if(!working){popup.close();ok()}};
  popup345('confirm22','Even controleren');
  ui345('#no22').focus();
 }
 function maybe(fn){
  if(working)return;
  if(popup.open){popup.close();return}
  if(dirty)ask('Je hebt wijzigingen die nog niet zijn opgeslagen. Wil je die weggooien?',fn,'Wijzigingen weggooien');
  else fn();
 }
 function read(){return {points:structuredClone(points),five:five.slice(),bench:bench.slice(),focus,bind:bind.checked}}
 const history=history17($('#editTools17'),read,(x,key)=>{
  points=structuredClone(x.points);five=x.five.slice();bench=x.bench.slice();bind.checked=x.bind;focus=x.focus;picked=null;changed();paint();
  hint.textContent=key==='step'?'Positie bijgesteld.':key==='mirror'?'Flanken gespiegeld.':key==='reset'?'Beginpositie hersteld.':'Wijziging ongedaan gemaakt.';
 },i=>five[i]?.name||'Plek '+(i+1));
 function choose(k,layout,initial=null){
  originalDraft=!!(single&&initial===starters);
  choice=k;points=structuredClone(layout);picked=null;focus=0;importName345='';
  const assigned=isCustom()?lineupFor(w,k,pool):null;
  if(initial)five=initial.slice();
  else if(assigned)five=assigned.players;
  bench=pool.filter(x=>!five.includes(x));
  bind.checked=ready&&(!isCustom()||!!assigned);
  hint.textContent=!ready?'Voor de basis zijn vijf inzetbare spelers nodig.':assigned?.missing?modUiShared.quantity(assigned.missing,'afwezige speler')+'. Controleer de vervanging.':'';
  clean();history.clean();cards();paint();
  if(assigned?.missing&&!initial)ui345('#missing49').scrollIntoView({block:'nearest'});
 }
 function restore345(){
  if(!saved345||working||!dirty)return;
  history.remember();
  points=structuredClone(saved345.points);five=saved345.five.slice();focus=saved345.focus;bench=saved345.bench.slice();
  bind.checked=saved345.bind;picked=null;changed();paint();
  hint.textContent='Opstelling hersteld.';
 }
 function showDevice(){
  ui345('#imports33').innerHTML=Object.keys(device).length?'<p>Tik op een vorm om die te laden.</p>'+options21(device,''):'';
 }
 showDevice();
 function copyDevice345(key){
  const msg=ui345('#deviceNote33');
  const existing=Object.keys(modUiSubstitutions.library21()).find(k=>k.toLowerCase()===key.toLowerCase());
  if(existing&&existing!==key){msg.textContent='Er bestaat al een variant met de naam '+existing+'.';return}
  const copy=structuredClone(points);
  const write=()=>{
   if(!modUiSubstitutions.write21(key,copy)){msg.textContent='Opslaan op dit toestel is mislukt.';return}
   device[key]=copy;showDevice();msg.textContent='‘'+key+'’ is nu beschikbaar voor losse duels.';
  };
  if(existing)ask('‘'+key+'’ op dit toestel vervangen?',write,'Vervangen');else write();
 }
 ui345('#copy33').onclick=()=>isCustom()?copyDevice345(choice):name345('device');
 ui345('#device22').onclick=e=>{
  const el=e.target.closest('[data-layout]');if(!el)return;
  const k=el.dataset.layout;
  loadPositions345(()=>{choose('',device[k]);importName345=Object.hasOwn(ownShapes(w),k)?'':k;
   ui345('#device22').open=false;hint.textContent='Posities geladen. Kies Opslaan om ze in je carrière te bewaren.';
   board.scrollIntoView({block:'center'});
  });
 };
 // The club's actual roster and its five starting points are authoritative.
 // A fixture-specific choice and a remembered template can differ from both.
 function baseName345(){
  const k=t.shapeName22||label21(teamForm(t)),ids=w.formationPlayers22?.[k];
  if(!Object.hasOwn(known(),k)||!same(known()[k],teamForm(t)))return '';
  return isSaved345(k)&&Array.isArray(ids)&&!same(ids,t.roster.slice(0,5).map(p=>p.id))?'':k;
 }
 function isSaved345(k){return Object.hasOwn(ownShapes(w),k)}
 function loadBase345(){
  choose(baseName345(),teamForm(t),Array.from({length:5},(_,i)=>pool[i]||null));
  hint.textContent='Startopstelling geladen.';
 }
 // A formation with no remembered players only changes positions. In
 // particular it must never undo a selection just made for a national side.
 function loadPositions345(run){
  if(working)return;
  const previous=saved345,changedPlayers=dirty&&five.some((p,i)=>p!==previous.five[i]);
  function load(){
   run();
   if(!changedPlayers)return;
   // These manual substitutions came from the editor, not from the
   // unbound template. Keep them pending until the user actually saves.
   saved345.five=previous.five;saved345.bench=previous.bench;
   baseline=snapshot(saved345.points,saved345.five);changed();paint();
  }
  if(dirty&&!same(saved345.points,points))ask('De gewijzigde posities vervangen? Je gekozen vijf blijven staan.',load,'Posities vervangen');
  else load();
 }
 function load345(k){
  const guard=k&&!lineupFor(w,k,pool)?loadPositions345:maybe;
  guard(()=>{
   if(!k)loadBase345();else choose(k,known()[k]);
   ui345('#examples345').open=false;
   (ui345('#missing49').hidden?board:ui345('#missing49')).scrollIntoView({block:'center'});
  });
 }
 function cards(){
  const mine=ownShapes(w),stars=stars17(w),count=Object.keys(mine).length;
  const baseKey=!national&&baseName345(),all={...forms,...mine};
  const keys=[...new Set([...(national?[]:[baseKey]),...stars.filter(k=>Object.hasOwn(mine,k)),...Object.keys(mine)])];
  if(!count)for(const k of ['Balans','Aanvallend','Verdedigend','Counter'])if(keys.length<4&&!keys.includes(k))keys.push(k);
  choices.classList.toggle('moreCards345',keys.length>3);
  ui345('#book49').textContent=count?'Opgeslagen ('+count+')':'Opstellingen';
  const tile=k=>{
   const saved=Object.hasOwn(mine,k),initial=!national&&k===baseKey;
   const name=k||'Mijn basis',shape=k?all[k]:teamForm(t);
   const more=saved?'<button type="button" class="more345" data-manage="'+esc(k)+'" aria-label="'+esc('Beheer '+name)+'" aria-haspopup="dialog"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="4" r="1.7"/><circle cx="10" cy="10" r="1.7"/><circle cx="10" cy="16" r="1.7"/></svg></button>':'';
   const field='<svg class="shape345" aria-hidden="true" viewBox="0 0 96 84"><path d="M1 1h94v82H1z M32 83V67h32v16 M36 1a12 12 0 0 0 24 0"/>'+
    shape.map(([x,y])=>'<circle cx="'+96*y+'" cy="'+(84-168*x)+'" r="5.6"/>').join('')+'</svg>';
   return '<div class="tile345'+(initial?' initial345':'')+'">'+
    '<button type="button" class="tpl345" data-layout="'+esc(k)+'" aria-pressed="false">'+
    field+'<span>'+esc(name)+'</span>'+(initial?'<small>★ Start</small>':stars.includes(k)?'<small>Favoriet</small>':'')+'</button>'+more+'</div>';
  };
  const last=choices.scrollLeft;
  choices.innerHTML=keys.map(tile).join('');
  choices.scrollLeft=last;
  ui345('#presets345').innerHTML=options21(forms,choice,[],stars);
  choices.onclick=e=>{
   if(working)return;
   const manage=e.target.closest('[data-manage]'),tile=e.target.closest('[data-layout]');
   if(manage)manage345(manage.dataset.manage);
   else if(tile)load345(tile.dataset.layout);
  };
  ui345('#presets345').onclick=e=>{
   const tile=e.target.closest('[data-layout]');
   if(tile)load345(tile.dataset.layout);
  };
  const selected=Array.from(choices.querySelectorAll('[data-layout]')).find(el=>el.dataset.layout===choice);
  if(selected){
   const a=selected.getBoundingClientRect(),b=choices.getBoundingClientRect();
   choices.scrollLeft+=a.left<b.left?a.left-b.left:Math.max(0,a.right-b.right);
  }
 }
 function libraryPaint345(){
  const fav=stars17(w).includes(choice),star=ui345('#star17');
  star.setAttribute('aria-pressed',String(fav));
  star.textContent=fav?'Favoriet verwijderen':'Als favoriet markeren';
  star.disabled=!choice||!same(known()[choice],points);
  ui345('#about17').innerHTML=describe17(points,choice);
  ui345('#current31').textContent=(choice||'Eigen vorm')+(dirty?' •':'');
  for(const el of wrap.querySelectorAll('#choices22 [data-layout],#presets345 [data-layout]')){
   const k=el.dataset.layout;
   el.setAttribute('aria-pressed',String(k===choice&&(!!k||same(points,teamForm(t)))));
  }
  if(!national){
   const startButton=ui345('#apply22');
   const current=ready&&!fixture&&baseName345()===choice&&same(points,teamForm(t))&&five.every((p,i)=>p===t.roster[i]);
   startButton.disabled=!ready||current;
   startButton.classList.toggle('current345',current);
   startButton.textContent=current?'✓ Huidige startopstelling':'Als startopstelling';
  }
  if(fixture)ui345('#once17').disabled=!ready;
  const caption=ui345('#save22 span');
  if(caption)caption.textContent=isCustom()?'Bijwerken':'Opslaan';
  ui345('#cancel22').disabled=!dirty;
 }
 function paint(){
  invalidatePreview?.();
  const p=five[focus];
  const assigned=originalDraft?single.ids:isCustom()&&w.formationPlayers22?.[choice];
  const info=$('#diff49'),current=teamForm(start);
  const changes=five.map((v,i)=>v?.id!==starters[i]?.id||!same(current[i],points[i]));
  const count=changes.filter(Boolean).length;
  info.querySelector('summary').textContent=count?modUiShared.quantity(count,'wijziging','wijzigingen'):'Huidige vijf';
  info.querySelector('div').innerHTML='<p>Huidige opstelling · '+esc(start.shapeName22||label21(current))+'</p>'+starters.map((v,i)=>{
   const different=v?.id!==five[i]?.id,move=!same(current[i],points[i]);
   return '<p>Plek '+(i+1)+' · '+esc(v?.name||'Vrij')+(different?' → <b>'+esc(five[i]?.name||'Vrij')+'</b>':'')+(move?' · verplaatst':'')+'</p>';
  }).join('')+(count?'<small>Pas na het opstellen verandert de ploeg. Bewaren maakt het ontwerp beschikbaar.</small>':'');
  const issues=Array.isArray(assigned)?assigned.map((id,i)=>pool.some(x=>x.id===id)?'':'<button type="button" data-replace49="'+i+'">Plek '+(i+1)+' · '+esc(missingName(w,t,id))+'<small>Op deze plek · '+esc(five[i]?.name||'Nog niemand')+'</small></button>').filter(Boolean):[];
  const warning=$('#missing49');
  warning.hidden=!issues.length;
  warning.innerHTML=issues.length?'<b>Niet beschikbaar</b><p>Tik op een plek om de vervanger te kiezen.</p>'+issues.join(''):'';
  warning.onclick=e=>{
   const button=e.target.closest('[data-replace49]');
   if(!button)return;
   focus=+button.dataset.replace49;picked=focus;paint();
   if(bench.length){
    ui345('#reserves22').scrollIntoView({block:'nearest'});hint.textContent='Tik op het nummer van de invaller.';
   }else hint.textContent='Kies een andere basisspeler om van plek te wisselen.';
  };
  draw345();
  libraryPaint345();
  $('#focus22').innerHTML=player17(p,p?numberOf(p)-1:focus)+(five.every(Boolean)?'<span>'+modUiPlayerProfile.fieldLine49(five)+'</span>':'');
 }
// include team-sheet/bewerken.js
 // Keep edits local until every affected field and the IndexedDB write
 // have succeeded. A personal library is not a one-match team sheet.
 async function persist(operation,{apply=false,once=false,keepFive=false,selectName='',after=null,notice='Opstelling opgeslagen.'}={}){
  if(working||!wrap.isConnected)return;
  const before={book:structuredClone(w.formationBook),players:structuredClone(w.formationPlayers22),stars:w.stars17,roster:t.roster,formation:t.formation,name:t.shapeName22,single:fixture?.start17};
  working=true;wrap.inert=true;popup.inert=true;
  try{
   operation();
   if(apply||once){
    const name=selectName||label21(points);
    if(national){
     if(!once||!modWorldCareer.nationalPlan44(w,fixture,five.map(p=>p?.id),points,name))
      throw Error('Controleer de opgeroepen spelers en de vijf posities.');
    }else{
     if(t.id!==w.club||w.unemployed20||!legal(points)||five.some(p=>!p||!t.roster.includes(p)||!modWorldEmergency.playable(w,t,p))||new Set(five).size!==5)throw Error('Controleer de vijf spelers.');
     if(once)fixture.start17={club:t.id,ids:five.map(p=>p.id),points:structuredClone(points),name};
     else{
      if(!applyShape(t,points,keepFive?t.roster.slice(0,5):five,name))throw Error('Controleer de vijf spelers.');
      if(fixture)delete fixture.start17;
     }
    }
   }
   await saveWorld(w);
  }catch(err){
   w.formationBook=before.book;w.formationPlayers22=before.players;w.stars17=before.stars;
   t.roster=before.roster;t.formation=before.formation;t.shapeName22=before.name;
   if(fixture)fixture.start17=before.single;
   if(err.saveHandled&&popup.open)popup.close();
   const box=popup.open?errors:hint;
   box.textContent=err.message||'Opslaan mislukt. Je wijzigingen staan nog in de editor.';
   box.scrollIntoView({block:'nearest'});return;
  }finally{working=false;wrap.inert=false;popup.inert=false}
  if(popup.open)popup.close();
  if(apply||once){
   const display=ui345('#display345').value;
   await onApply();
   if(!mount)toast(once?'Opstelling voor dit duel ingesteld':'Basisopstelling ingesteld');
   else{
    const next=$('#inline31 #display345');
    if(next&&next.value!==display){next.value=display;next.dispatchEvent(new Event('change'))}
   }
   return;
  }
  if(!wrap.isConnected)return;
  after?.();cards();paint();
  hint.textContent=notice;toast(notice);
 }
 function save345(name,previous,remember,apply,keepFive=false){
  const players=remember?(keepFive?t.roster.slice(0,5):five):previous&&!ready?modWorldLineups.savedPlayers(w,previous):null;
  const operation=()=>saveShape(w,name,points,players,previous);
  return persist(operation,{apply,keepFive,selectName:name,after:()=>{
   choice=name;bind.checked=remember;originalDraft=false;importName345='';
   clean();history.clean();
  }});
 }
 function favourite345(k){
  if(!k)return;
  const adding=!stars17(w).includes(k);
  return persist(()=>toggle17(w,k),{notice:adding?'Favoriet in de tactiekbalk.':'Favoriet verwijderd.'});
 }
 function name345(action,source=''){
  const rename=action==='rename',copy=action==='copy',fresh=action==='new';
  let suggestion=rename?source:fresh?importName345:'';
  if(copy){
   const existing=new Set(Object.keys(known()).map(k=>k.toLowerCase()));
   let n=2;
   do{
    const suffix=' '+n++;
    // Truncate only the excess and never split an emoji in two.
    const stem=source.slice(0,28-suffix.length).replace(/[\ud800-\udbff]$/,'').trimEnd();
    suggestion=stem+suffix;
   }while(existing.has(suggestion.toLowerCase()));
  }
  title.value=suggestion;
  ui345('#keep345').hidden=!fresh||!ready;
  ui345('#remember345').checked=ready&&bind.checked;
  ui345('#starting345').hidden=!fresh||!ready||!!fixture;
  ui345('#start345').checked=false;
  ui345('#submit345').textContent=rename?'Hernoemen':copy?'Dupliceren':'Opslaan';
  popup345('name345',rename?'Opstelling hernoemen':copy?'Opstelling dupliceren':fresh?'Nieuwe opstelling':'Op toestel bewaren');
  title.focus();title.select();
  title.oninput=()=>{errors.textContent=''};
  ui345('#name345').onsubmit=e=>{
   e.preventDefault();if(working)return;
   const name=title.value.trim();
   if(!modWorldLineups.goodName(name)){
    errors.textContent='Kies een eigen naam van maximaal 28 tekens. De standaardnamen zijn gereserveerd.';
    title.focus();return;
   }
   if(action==='device'){popup.close();copyDevice345(name);return}
   if(fresh)return save345(name,null,ui345('#remember345').checked,!fixture&&ui345('#start345').checked);
   return persist(()=>modWorldLineups.copyShape(w,source,name,rename),{
    after:()=>{
     if(rename&&choice===source)choice=name;
     if(copy&&!dirty)choose(name,ownShapes(w)[name]);
    },
    notice:rename?'Naam gewijzigd.':'Kopie opgeslagen.'
   });
  };
 }
 function manage345(k){
  if(!isSaved345(k))return;
  ui345('#rename345').onclick=()=>name345('rename',k);
  ui345('#duplicate22').onclick=()=>name345('copy',k);
  ui345('#favourite345').textContent=stars17(w).includes(k)?'Favoriet verwijderen':'Als favoriet markeren';
  ui345('#favourite345').onclick=()=>favourite345(k);
  ui345('#delete22').onclick=()=>ask('‘'+k+'’ verwijderen? Je startopstelling blijft op het veld staan.',()=>{
   persist(()=>deleteShape(w,k),{notice:'Opstelling verwijderd.',after:()=>{
    if(choice!==k)return;
    choice='';
    if(!dirty)loadBase345();
   }});
  },'Verwijderen');
  popup345('actions22',k);
 }
 function update345(forStart=false){
  if(!isCustom())return name345('new');
  const current=!fixture&&baseName345()===choice;
  const missing=lineupFor(w,choice,pool)?.missing;
  // The editor fills absent starters for today's game. An update of
  // positions or binding alone must retain the permanent five, including
  // the unavailable player. A deliberate new lineup is still possible.
  const provisional=current&&ready&&starters.some((p,i)=>p!==t.roster[i]);
  const keepFive=provisional&&!forStart&&five.every((p,i)=>p===starters[i]);
  const run=()=>save345(choice,choice,bind.checked,forStart||current&&ready,keepFive);
  if(provisional&&!keepFive&&!forStart)return ask('Er ontbreekt iemand uit je vaste basis. Wil je de gekozen vijf ook na terugkeer als vaste basis houden?',run,'Vaste basis wijzigen');
  if(missing&&bind.checked&&!keepFive)return ask('Niet iedereen is inzetbaar. Wil je de bewaarde spelers vervangen door deze vijf?',run,'Deze vijf bewaren');
  run();
 }
 function apply(once){
  const key=choice&&same(known()[choice],points)?choice:'';
  if(!once&&dirty&&isCustom()){
   return ask('‘'+choice+'’ bijwerken en als startopstelling gebruiken?',()=>update345(true),'Bijwerken en starten');
  }
  return persist(()=>{},{once,apply:!once,selectName:key});
 }
 bind.onchange=()=>{changed();paint()};
 ui345('#save22').onclick=()=>update345();
 ui345('#new17').onclick=()=>name345('new');
 ui345('#star17').onclick=()=>favourite345(choice);
 ui345('#revert22').onclick=()=>maybe(loadBase345);
 ui345('#cancel22').onclick=restore345;
 if(national)$('#order44').onclick=()=>{
  history.remember();
  five=modWorldInternational.eligibleNationals(w,t.id,pool).slice(0,5);
  picked=null;changed();paint();
  hint.textContent='Advies op basis van vorm, fitheid en kwaliteiten. Bevestig of wijzig de vijf.';
 };
 else $('#apply22').onclick=()=>apply(false);
 if(fixture)$('#once17').onclick=()=>apply(true);
 if(mount){
  mount.guard31=fn=>{if(!working)maybe(fn)};
 }else{
  const dialog=$('#sheet'),close=dialog.querySelector('header .close');
  close.removeAttribute('data-act');close.onclick=()=>{if(!working)maybe(onBack)};
  const dismiss=e=>{
   if(!wrap.isConnected||e.defaultPrevented||e.target!==dialog)return;
   e.preventDefault();close.onclick();
  };
  dialog.addEventListener('cancel',dismiss);
  dialog.addEventListener('close',()=>dialog.removeEventListener('cancel',dismiss),{once:true});
 }
 choose(startName,points,starters);

}

return {teamSheet,matchNumbers,editor22,suggest14,absence14,useGroup,lateAbsence};
})();
