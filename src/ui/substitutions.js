// ui/substitutions.js
const modUiSubstitutions=(()=>{
const {dragLineup}=modUiDrag;
const {freeRange}=modCorePhysics;
const {overall,powerLimit}=modCorePlayers;
const {point,seconds,directions,field49,fieldLine49}=modUiPlayerProfile;
const {esc,modal,btn,$,options,crest}=modUiShared;
const {forms,teamForm,legal}=modCoreFormations;
const {remainingSubs,setBreakLineup}=modCoreMatch;
const {W}=modCorePhysics;
const speed=p=>freeRange(powerLimit(p))+'%';
// Keep career templates in the same backup as the club. The WeakMap avoids
// sending the entire career with every AI job or saved shot.
const books22=new WeakMap();
function attach22(m,w){if(m)books22.set(m,w)}
function designs22(m){
 const w=books22.get(m);
 return {...(w?modWorldLineups.ownShapes(w):library21()),...forms};
}
function ordered22(m,team,ids,title,points){
 return modWorldLineups.positionsFor(books22.get(m),title,points,ids.map(id=>team.roster[id]));
}
async function store22(m,title,points,players){
 const w=books22.get(m);
 if(!w){
  if(!write21(title,points))throw Error('Kies een eigen naam en controleer de opslagruimte.');
  return 'Bewaard op dit toestel.';
 }
 const copy=structuredClone(w.formationBook),ids=structuredClone(w.formationPlayers22);
 try{
  modWorldLineups.saveShape(w,title,points,players.some(p=>p.out21)?null:players);
  await modWorldStorage.saveWorld(w);return 'Bewaard in je carrière.';
 }catch(error){w.formationBook=copy;w.formationPlayers22=ids;throw error}
}
function liveLine12(p){
 if(p.out21)return '';
 const v=modCorePlayers.effective12(p);
 return '<small class="qualities12"><em>'+modUiShared.fitness49(p.fit)+'% fit</em> · Kracht '+point(v.power)+' · Precisie '+point(v.aim)+'</small>';
}
function delta14(a,b,m,group){
 const before=field49(group,m),after=field49(group.map(p=>p===a?b:p),m);
 const current=m.phase==='aim'&&!m.series&&!(m.practice&&!m.decider)?' Deze beurt houdt zijn limiet van '+seconds(modCoreClock.turnLimit(m)/modCorePhysics.HZ)+'.':'';
 const clock=m.practice&&!m.decider?' · Vrij richten.':' · ploegklok '+before.clock+' → '+after.clock+' bij deze fitheid.'+current;
 const team='<span class="team49">Gem. rating nu '+before.actual+' → '+after.actual+clock+'</span>';
 const x=modCorePlayers.effective12(a),y=modCorePlayers.effective12(b);
 const effect=(name,k,unit='',pretty=point)=>{
  const left=pretty(x[k]),right=pretty(y[k]),sign=right===left?'same':y[k]>x[k]?'up':'down';
  return '<span class="'+sign+'"><small>'+name+'</small><b>'+String(left).replace('.',',')+' → '+String(right).replace('.',',')+unit+'</b></span>';
 };
 return '<div class="effect14"><strong>'+esc(a.name)+' → '+esc(b.name)+'</strong>'+
  effect('Fitheid','fit','%',Math.round)+effect('Kracht','power')+effect('Precisie','aim')+effect('Massa','mass')+effect('Conditie','stamina')+effect('Actietijd','time',' s',n=>n.toFixed(2))+'<span><small>Richtingen</small><b>'+directions(a)+' → '+directions(b)+'</b></span>'+team+'</div>';
}
function captain14(team,ids){
 if(!team.line14)return null;
 const eligible=ids.map(i=>team.roster[i]).filter(p=>!p.out21);
 return eligible.find(p=>p.id===team.line14.captain)||modWorldDeals.relations21.captain(team,eligible);
}
// Account for the user's half-time draft, never the other coach's draft.
function budget49(state,side){
 const m=state.m,original=m.phase==='break'&&state.controls.includes(side)&&m.breakDraft?.[side]?.on;
 return remainingSubs(m,side)-(original?m.on[side].filter(i=>!original.includes(i)).length:0);
}
function rosterPanel(state,side,save){
 const m=state.m,team=m.teams[side],active=m.on[side],used=m.used[side],rest=m.phase==='break',mine=state.controls.includes(side);
 const left=remainingSubs(m,side),eligible=mine&&m.phase==='aim'&&m.turn===side&&left>0;
 const reserves=team.roster.map((p,i)=>i).filter(i=>!active.includes(i)&&!used.includes(i)&&!team.roster[i].out21);
 const tabs='<div class="ssl-tabs">'+m.teams.map((t,s)=>{
  const count=budget49(state,s);
  return btn('team:'+s,crest(t)+esc(t.name)+'<small data-left23="'+s+'">'+count+(count===1?' wissel':' wissels')+' over</small>',s===side?'chosen':'');
 }).join('')+'</div>';
 if(rest&&mine){
  const number=modUiTeamSheet.matchNumbers(books22.get(m),team);
  const ids=active.slice(),menu=designs22(m);let selected=m.pending21?.[side]?.name||m.active21?.[side]?.name||'',form=structuredClone(m.pending21?.[side]?.points||teamForm(team)),focus=0;
  const now=m.active21?.[side]?.name||modCoreFormations.label21(teamForm(team)),later=m.pending21?.[side]?.name;
  const status='<div class="halfStatus22"><span>Actief · <b>'+esc(now)+'</b>'+(later?'<br>Klaar na rust · <b>'+esc(later)+'</b></span><button id="unschedule22">Plan wissen</button>':'</span>')+'</div>';
  modal('Opstelling na rust',tabs+status+'<select aria-label="Formatie" id="halfForm">'+options([['','Huidige formatie'],...Object.keys(menu).map(k=>[k,k])],selected)+'</select><div id="halfPitch"></div>'+tools17('halfEdit17')+'<div id="halfStats17" class="stats17"></div><small role="status" id="halfHint"></small><div id="five"></div><div class="ssl-ok"><button class="primary" id="setFive">Opstelling opslaan</button></div>');
  const pitch=$('#halfPitch');pitch.setAttribute('style',modUiPrestige.theme345(team));let picked=null,change='';
  focus=Math.max(0,ids.findIndex(i=>!team.roster[i].out21));
  if(later)$('#unschedule22').onclick=()=>{
   modCoreFormations.plan21(m,side,null);save();rosterPanel(state,side,save);
  };
  const history=history17($('#halfEdit17'),()=>({points:structuredClone(form),ids:ids.slice(),selected,focus}), (x,key)=>{
   ids.splice(0,5,...x.ids);form=structuredClone(x.points);focus=x.focus;selected=x.selected;picked=null;change='';
   if(key==='mirror'||key==='step')edited();else{
    $('#halfForm').value=selected;
    const picker=$('[data-source21="halfForm"]');
    picker.querySelector('.pickTitle21 b').textContent=selected||'Eigen vorm';
    picker.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===selected)));
   }
   $('#halfHint').textContent=key==='step'?'Plek '+(focus+1)+' bijgesteld.':key==='mirror'?'Flanken gespiegeld.':key==='reset'?'Beginpositie hersteld.':'Wijziging ongedaan gemaakt.';paint()
  });
  function paint(){
   const about=$('[data-source21="halfForm"] .about17');if(about)about.innerHTML=describe17(form,selected);
   $('#halfStats17').innerHTML=player17(team.roster[ids[focus]],number(ids[focus],focus)-1)+'<span>'+fieldLine49(ids.map(i=>team.roster[i]),m)+'</span>';
   pitch.innerHTML=form.map(([x,y],k)=>team.roster[ids[k]].out21?'':'<button aria-label="'+number(ids[k],k)+' · '+esc(team.roster[ids[k]].name)+'" data-pos="'+k+'" style="'+modUiDrag.position(x,y)+'" class="'+(k===focus?'chosen':'')+'">'+number(ids[k],k)+'</button>').join('');
   showLanes(pitch,form,ids.map(id=>team.roster[id].out21));
   const first=m.breakDraft?.[side]?.on||active,remaining=left-ids.filter(i=>!first.includes(i)).length;
   $('[data-left23="'+side+'"]').textContent=remaining+(remaining===1?' wissel':' wissels')+' over';
   const captain=captain14(team,ids);
   const playerButton=(i,k=null)=>{
    const p=team.roster[i],limited=p.hurt21?' · beperkt':'';
    const sub=k==null;
    const locked=p.out21||sub&&(remaining<=0&&!first.includes(i)&&first.includes(ids[focus])||team.roster[ids[focus]].out21);
    return '<button class="breakChoice21" '+(locked?'disabled':'')+' '+(sub?'data-replace21="'+i+'"':'data-active21="'+k+'"')+' aria-pressed="'+(k===focus)+'"><b>'+(sub?'↑':number(i,k))+'</b><span>'+esc(p.name)+(p===captain?' <em class="arm14" title="Aanvoerder">A</em>':'')+'<small>'+esc(p.profile)+' · '+(p.out21?'Uitgevallen':speed(p)+' bereik'+limited)+'</small>'+liveLine12(p)+'</span><strong class="'+modUiShared.rating346(overall(p))+'">'+overall(p)+'</strong></button>';
   };
   const bench=team.roster.map((p,i)=>i).filter(i=>!used.includes(i)&&!ids.includes(i));
   $('#five').innerHTML=change+'<div class="breakLabel21">Veld <span>'+remaining+' wissel'+(remaining===1?'':'s')+' over</span></div>'+ids.map((i,k)=>playerButton(i,k)).join('')+(bench.length?'<div class="breakLabel21">Wisselbank</div>'+bench.map(i=>playerButton(i)).join(''):'');
   $('#five').onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    const target=button.dataset.active21,sub=button.dataset.replace21;
    if(target!=null){
     change='';
     if(picked!=null&&picked!==+target){history.remember();[ids[+target],ids[picked]]=[ids[picked],ids[+target]];picked=null;$('#halfHint').textContent='Posities omgewisseld.'}
     else{picked=+target;$('#halfHint').textContent='Kies een medespeler of een invaller voor '+team.roster[ids[picked]].name+'.'}
     focus=+target;
    }
    else if(sub!=null){
     history.remember();change=delta14(team.roster[ids[focus]],team.roster[+sub],m,ids.map(i=>team.roster[i]));
     $('#halfHint').textContent='Controleer de wissel en sla je opstelling op.';
     ids[focus]=+sub;picked=null;
    }
    paint();if(change)$('#five .effect14')?.scrollIntoView({block:'nearest'});
   };
  }
  paint();
  picker21($('#halfForm'),menu,(title,points)=>{
   history.remember();form=ordered22(m,team,ids,title,points);change='';selected=title;picked=null;paint();
   $('#halfHint').textContent=title+' · de vijf op het veld blijven geselecteerd.';
  },modWorldLineups.stars17(books22.get(m)||{}));
  function edited(){
   selected='';$('#halfForm').value='';
   const picker=$('[data-source21="halfForm"]');picker.querySelector('.pickTitle21 b').textContent='Eigen vorm';
   picker.querySelectorAll('[data-layout]').forEach(x=>x.setAttribute('aria-pressed','false'));
  }
  dragLineup(pitch,()=>form,(i,trial,bad)=>{
   if(trial){history.remember();form=trial;edited()}focus=i;picked=null;paint();
   $('#halfHint').textContent=bad?'Te dicht bij een andere speler.':'Plek '+(i+1)+' · '+team.roster[ids[i]].name;
  },trial=>showLanes(pitch,trial,ids.map(id=>team.roster[id].out21)));
  pitch.onclick=e=>{
   if(e.target.dataset.pos!=null){
    const target=+e.target.dataset.pos;
    if(picked!=null&&picked!==target){history.remember();[ids[target],ids[picked]]=[ids[picked],ids[target]];picked=null}
    else picked=picked===target?null:target;
    change='';focus=target;
   }
   else{
    if(team.roster[ids[focus]].out21)return;
    const r=pitch.getBoundingClientRect(),trial=structuredClone(form);
    trial[focus]=modUiDrag.point(r,e);
    if(!legal(trial)){$('#halfHint').textContent='Te dicht bij een andere speler.';return}
    history.remember();form=trial;edited();
   }
   $('#halfHint').textContent='Plek '+(focus+1)+' · '+team.roster[ids[focus]].name;paint();
  };
  paint();
  $('#halfHint').textContent='Sleep een speler of tik op twee spelers om te ruilen. Alleen invallers tellen mee voor je twee wissels.';
  $('#setFive').onclick=()=>{
   if(!setBreakLineup(m,side,ids,form)){$('#halfHint').textContent='Je mag maximaal twee spelers wisselen. Spelers die al gewisseld zijn mogen niet terugkeren.';return}
   if(selected)modCoreFormations.plan21(m,side,form,selected);
   save();$('#sheet').close();
  };
  return;
 }
 const captain=captain14(team,active);
 const tile=i=>{
  const p=team.roster[i];
  return '<button class="ssl-player" data-inspect="'+i+'" aria-pressed="false"><strong class="'+modUiShared.rating346(overall(p))+'">'+overall(p)+'</strong><span>'+esc(p.name)+(p===captain?' <em class="arm14" title="Aanvoerder">A</em>':'')+'<small>'+esc(p.profile)+' · '+(p.out21?'Uitgevallen':p.hurt21?'Beperkt inzetbaar':'Conditie '+p.stamina)+'</small>'+liveLine12(p)+'</span><b>'+(p.out21?'–':speed(p))+'<small>bereik</small></b></button>';
 };
 const choose=(ids,slot)=>options(ids.map((id,i)=>[String(slot?i:id),team.roster[id].name]),String(slot?0:ids[0]));
 const message=!state.controls.length?'Je volgt de keuzes van de trainer.':!mine?'Je bekijkt de tegenstander.':!left?'Beide wissels zijn gebruikt.':!reserves.length?'Geen invallers meer beschikbaar.':!eligible?'Wisselen kan tijdens je eigen beurt.':'Tik één veldspeler en één invaller aan.';
 const selectPane=eligible&&reserves.length?'<div class="ssl-ok"><select hidden id="subout">'+choose(active,true)+'</select><select hidden id="subin">'+choose(reserves,false)+'</select><div id="subdelta"></div>'+btn('swap:'+side,'Wissel bevestigen','primary')+'</div>':'';
 modal('Spelers & wissels',tabs+'<p>'+message+'</p><div id="subprofile"></div><h3>Op het veld</h3><small>'+fieldLine49(active.map(i=>team.roster[i]),m)+'</small>'+active.map(tile).join('')+'<h3>Wisselbank</h3>'+reserves.map(tile).join('')+selectPane+(used.length?'<small>Al gewisseld · '+used.filter(i=>!active.includes(i)).map(i=>esc(team.roster[i].name)).join(', ')+'</small>':''));
 const before=$('#subout'),after=$('#subin');
 // The first player and first reserve are not a user choice.
 if(before&&after)before.selectedIndex=after.selectedIndex=-1;
 function preview(){
  if(!before||!after)return;
  const confirm=$('#sheet [data-act="swap:'+side+'"]');
  const from=before.selectedIndex<0?null:active[+before.value],into=after.selectedIndex<0?null:+after.value;
  $('#sheet').querySelectorAll('[data-inspect]').forEach(x=>x.setAttribute('aria-pressed',[from,into].includes(+x.dataset.inspect)));
  if(from==null||into==null){
   confirm.disabled=true;
   $('#subdelta').textContent=from!=null?'Kies een invaller voor '+team.roster[from].name+'.':into!=null?'Wie maakt plaats voor '+team.roster[into].name+'?':'Kies een veldspeler en een invaller.';
   return;
  }
  const a=team.roster[from],b=team.roster[into];
  if(confirm)confirm.disabled=!!a.out21;
  if(a.out21){$('#subdelta').textContent=a.name+' is uitgevallen. Kies een andere speler.';return}
  $('#subdelta').innerHTML=delta14(a,b,m,active.map(i=>team.roster[i]))+'<span>Bereik '+speed(a)+' → '+speed(b)+(m.practice&&!m.decider?'':' · Actietijd vanaf de volgende beurt')+'</span>';

 }
 for(const tile of $('#sheet').querySelectorAll('[data-inspect]'))tile.onclick=()=>{
  const i=+tile.dataset.inspect,p=team.roster[i];
  const v=modCorePlayers.effective12(p);
  $('#subprofile').textContent=p.name+(p.out21?' · uitgevallen':' · rating nu '+overall(v)+' · kracht '+point(v.power)+'/'+p.power+' · precisie '+point(v.aim)+'/'+p.aim+' · massa '+p.mass+' · conditie '+p.stamina+' · +'+seconds(v.time)+' · '+directions(p)+' richtingen');
  if(before&&after){if(active.includes(i))before.value=active.indexOf(i);else after.value=i;preview()}
 };
 preview();
}

function library21(){
 try{
  return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('ssl.shapes.v1')||'{}')).filter(([name,p])=>legal(p)&&!Object.hasOwn(forms,name)&&name!=='__proto__'));
 }catch{return {}}
}
function write21(name,points){
 if(!modWorldLineups.goodName(name)||!legal(points))return false;
 try{localStorage.setItem('ssl.shapes.v1',JSON.stringify({...library21(),[name]:points}));return true}catch{return false}
}
const types17={
 'Laag blok':['Extreem verdedigend','Vier schijven dicht bij je doel schermen het midden af. Voorin staat één speler vaak alleen.'],
 'Verdedigend':['Verdedigend','Een brede tweede lijn dekt beide kanten. De voorste speler heeft weinig steun.'],
 'Licht verdedigend':['Licht verdedigend','Twee schijven geven rugdekking. Aan de buitenkant blijft ruimte voor een kaats.'],
 'Balans':['Gebalanceerd','Twee aanspeelpunten met dekking erachter. Een brede tegenstander kan langs de flanken uitwijken.'],
 'Licht aanvallend':['Licht aanvallend','Twee spelers starten hoog. Bij balverlies ligt de ruimte vooral achter de buitenste schijf.'],
 'Aanvallend':['Aanvallend','Twee hoge vleugels en een teruggetrokken spits geven drie schiethoeken. Eén speler bewaakt het doel.'],
 'Alles vooruit':['Extreem aanvallend','Vier spelers op de voorste lijn kunnen snel bij de bal. Achter de laatste schijf ligt veel ruimte.'],
 'Counter':['Counter','Drie spelers dekken het eigen doel, twee staan klaar om uit te breken. De afstand tussen de linies is groot.'],
 'Compact':['Compact','Twee aanspeelpunten dicht bij elkaar. De flanken blijven open.'],
 'Breed':['Breed','Spelers langs beide kanten bieden opties via de boarding. In het midden is minder dekking.'],
 'Ruit':['Ruit','Schuine lijnen verbinden de flanken met het midden. De achterste schijf moet beide kanten bewaken.'],
 'Dubbel anker':['Dubbel anker','Twee spelers dekken achterin de zijkanten. Tussen beide ligt een vrije lijn.'],
 'Pressie':['Pressie','Drie spelers zetten over de volle breedte druk. Achter de buitenste twee ligt ruimte voor een kaats.'],
 'Schuine as':['Schuine as','Een diagonale verdeling biedt schuine schoten. De andere zijde krijgt minder rugdekking.']
};
function describe17(points,name){
 if(!legal(points))return '';
 const same=k=>points.every(([x,y])=>forms[k].some(([a,b])=>x===a&&y===b));
 const key=Object.keys(types17).find(same);
 if(key)return '<b>'+types17[key][0]+'</b> · '+types17[key][1];
 const ys=points.map(p=>p[1]),spread=Math.max(...ys)-Math.min(...ys);
 const style=modCoreFormations.shapeLine(points);
 const back=Math.min(...points.map(([x,y])=>Math.hypot(x*840,(y-.5)*480)));
 const heading=name?.startsWith(style+' · ')?'':'<b>'+style+'</b> · ';
 return heading+(spread<.47?'Korte lijnen, met ruimte langs de boarding.':spread>.7?'Veel breedte, met langere afstanden tussen de flanken.':back>170?'Dicht bij de middenlijn, met ruimte achter de verdediging.':'Dekking voor het doel, met meer afstand tot de middenlijn.');
}
function player17(p,slot){
 if(!p||p.out21)return 'Deze plek is onbezet.';
 const v=modCorePlayers.effective12(p);
 return '<b>'+(slot+1)+' · '+esc(p.name)+' · '+modUiShared.fitness49(p.fit)+'% fit</b><span>Rating bij volledige fitheid '+overall(p)+' · nu '+overall(v)+'</span><span>Kracht '+point(v.power)+' · Precisie '+point(v.aim)+' · Massa '+p.mass+'</span><span>Conditie '+p.stamina+' · Actietijd '+seconds(v.time)+'</span><span>Bereik '+speed(p)+' · '+directions(p)+' richtingen</span>';
}
function tools17(id,{reset=true}={}){
 const arrows=[['left','links','←'],['up','boven','↑'],['down','beneden','↓'],['right','rechts','→']];
 return '<div class="tools17" id="'+id+'"><button type="button" data-edit17="undo" disabled>Ongedaan</button><button type="button" data-edit17="mirror">Spiegelen</button>'+
  (reset?'<button type="button" data-edit17="reset">Herstellen</button>':'')+
  '<details class="adjust49"><summary>Fijn afstellen</summary><div>'+arrows.map(([key,label,icon])=>'<button type="button" aria-label="Eén stap naar '+label+'" data-edit17="'+key+'">'+icon+'</button>').join('')+
  '</div><small role="status">Tik op een schijf en gebruik de pijlen voor kleine stappen.</small></details></div>';
}
// Each screen supplies its own lightweight snapshot. No history enters the
// world save, and no editor action modifies an in-flight board.
function history17(bar,read,write,label=i=>'Schijf '+(i+1)){
 const stack=[],undo=bar.querySelector('[data-edit17=undo]');
 let initial=read();
 function remember(){stack.push(read());if(stack.length>50)stack.shift();undo.disabled=false}
 function clean(){stack.length=0;initial=read();undo.disabled=true}
 // Chromium can suppress the click immediately after a drag. Handle a
 // completed touch once, leaving cancellation, keyboard and mouse intact.
 let pressed=null,handled=null;
 bar.onpointerdown=e=>{
  handled=null;
  const button=e.target.closest('button[data-edit17]');
  if(e.pointerType==='touch'&&e.isPrimary&&button&&!button.disabled)pressed={button,id:e.pointerId};
 };
 bar.onpointercancel=bar.onlostpointercapture=e=>{
  if(pressed?.id===e.pointerId)pressed=null;
 };
 bar.onpointerup=e=>{
  if(pressed?.id!==e.pointerId)return;
  const {button}=pressed;pressed=null;
  if(button.disabled||!button.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  handled=button;
  apply(button.dataset.edit17);
 };
 bar.onclick=e=>{
  const button=e.target.closest('button[data-edit17]');
  if(!button||button.disabled||handled===button&&e.detail!==0)return;
  apply(button.dataset.edit17);
 };
 function apply(key){
  const hint=bar.querySelector('.adjust49 small');
  hint.textContent='Tik op een schijf en gebruik de pijlen voor kleine stappen.';
  if(key==='undo'){if(stack.length)write(stack.pop(),key)}
  else if(key==='reset'){remember();write(initial,key)}
  else if(key==='mirror'){
   const old=read(),flipped=modCoreFormations.mirror17(old.points);
   if(!flipped)return modUiShared.toast('Te weinig ruimte om te spiegelen.');
   remember();write({...old,points:flipped},key)
  }else if(['left','right','up','down'].includes(key)){
   const old=read(),i=old.focus,points=structuredClone(old.points);
   const problem=modUiDrag.step(points,i,key);
   if(problem){hint.textContent=problem;return}
   remember();write({...old,points},'step');
   hint.textContent=label(i)+' verplaatst. Gebruik Ongedaan om terug te gaan.';
  }
  undo.disabled=!stack.length;
 };
 return {remember,clean};
}
function miniature21(layout,absent=[]){
 return '<svg viewBox="0 0 420 480" aria-hidden="true"><rect width="420" height="480" rx="26" fill="#115849"/><path d="M412 6V474 M412 164a76 76 0 0 0 0 152 M2 115H110V365H2 M5 154V326" fill="none" stroke="#99e0c378" stroke-width="8"/>'+layout.map(([x,y],i)=>absent[i]?'':'<circle cx="'+840*x+'" cy="'+480*y+'" r="27" stroke="#052c30" stroke-width="5" fill="#eeffed"/>').join('')+'</svg>';
}
function options21(layouts,selected,absent=[],stars=[]){
 const order=[...new Set([...stars,...Object.keys(layouts).filter(k=>!Object.hasOwn(forms,k)),...Object.keys(types17)])];
 return '<div class="presets21">'+order.filter(k=>Object.hasOwn(layouts,k)&&legal(layouts[k])).map(k=>{
  const fav=stars.includes(k);
  return '<button type="button" class="preset21" data-layout="'+esc(k)+'" aria-pressed="'+(k===selected)+'" aria-label="'+esc(k)+(fav?' · favoriet':'')+'">'+(fav?'<i aria-hidden="true">★</i>':'')+miniature21(layouts[k],absent)+'<span>'+esc(k)+'</span></button>';
 }).join('')+'</div>';
}
function picker21(input,layouts,onPick,stars=[]){
 const row=document.createElement('div'),label=input.closest('label'),title=label?.firstChild?.textContent?.trim()||'Opstelling';
 const update=()=>{
  const selected=input.value;
  row.className='formSel21';row.dataset.source21=input.id;
  row.innerHTML='<div class="pickTitle21">'+esc(title)+' · <b>'+esc(selected==='club'?'Clubformatie':selected||'Huidig')+'</b>'+(input.options[0]?.value==='club'?'<button type="button" class="tiny" data-reset21 '+(selected==='club'?'hidden':'')+'>Clubformatie</button>':'')+'</div>'+options21(layouts,selected,[],stars)+'<div class="about17">'+describe17(layouts[selected],selected)+'</div>';
  const list=row.querySelector('.presets21');
  if(list&&!stars.length&&!Object.keys(layouts).some(k=>!Object.hasOwn(forms,k)))list.scrollLeft=list.querySelector('[aria-pressed=true]')?.offsetLeft||0;
  row.onclick=e=>{
   if(e.target.closest('[data-reset21]')){input.value='club';onPick('club',null);return}
   const tile=e.target.closest('[data-layout]');if(!tile)return;
   const reset=row.querySelector('[data-reset21]');if(reset)reset.hidden=false;
   const k=tile.dataset.layout;input.value=k;onPick(k,structuredClone(layouts[k]));
   row.querySelectorAll('[data-layout]').forEach(x=>x.setAttribute('aria-pressed',String(x===tile)));
   row.querySelector('.pickTitle21 b').textContent=k;
   row.querySelector('.about17').innerHTML=describe17(layouts[k],k);
  };
 };
 input.hidden=true;input.style.display='none';if(label){label.hidden=true;label.style.display='none'}(label||input).insertAdjacentElement('afterend',row);update();return row;
}
// Preview only the lanes through the user's own discs. No opponent or
// restart seed is needed and the same overlay works in all four editors.
function showLanes(board,points,absent=[]){
 const lanes=modCoreFormations.centreLanes(points,absent);
 const lines=lanes?points.map(([x,y],i)=>lanes[i]?'<path d="M'+840*x+' '+480*y+' L420 240"/>':'').join(''):'';
 board.querySelector('.lanes33')?.remove();
 board.insertAdjacentHTML('afterbegin','<svg class="lanes33" viewBox="0 0 420 480" aria-hidden="true">'+lines+
  '<circle cx="420" cy="240" r="10" fill="'+(lanes?'white':'#ffc969')+'"/></svg>');
 let label=board.nextElementSibling;
 if(!label?.classList.contains('laneInfo33')){
  label=document.createElement('small');label.className='laneInfo33';board.after(label);
 }
 label.textContent=lanes?'Vrij naar de middenstip · '+lanes.filter(Boolean).length+' van '+points.filter((_,k)=>!absent[k]).length:'Middenstip bezet · bal start ernaast';
}
// Named designs live on the device. Each controller also keeps a private
// snapshot for this match, so editing the other side cannot move its discs.
function setupEditor(input,menus){
 const row=picker21(input,menus,load);
 const box=document.createElement('details');
 box.className='drawing33';
 box.innerHTML='<summary>Eigen opstelling maken</summary>'+
  '<p>Sleep een schijf of tik op een nummer en daarna op een vrije plek. Je aanpassingen gelden meteen voor dit duel.</p>'+
  '<div class="formboard" aria-label="Eigen speelhelft"></div>'+
  tools17('tools-'+input.id)+'<div class="name33"><input maxlength="28" aria-label="Naam voor eigen opstelling" placeholder="Naam voor eigen opstelling"><button type="button">Bewaar</button></div>'+
  '<small role="status"></small><div class="confirm33" hidden><button type="button">Annuleer</button><button type="button">Vervang</button></div>';
 row.append(box);
 const board=box.querySelector('.formboard'),title=box.querySelector('input'),note=box.querySelector('small');
 const save=box.querySelector('.name33 button'),confirm=box.querySelector('.confirm33');
 let points=structuredClone(forms.Balans),focus=0,picked=null,name='club';
 const snapshot=()=>({points:structuredClone(points),focus,name});
 const history=history17(box.querySelector('.tools17'),snapshot,(old,key)=>{
  points=old.points;focus=old.focus;name=key==='mirror'||key==='step'?'':old.name;picked=null;
  paint();
 });
 function paint(){
  confirm.hidden=true;
  const club=name==='club';
  input.value=name;
  input.plan33=club?null:{name:name||'Eigen vorm',points:structuredClone(points)};
  row.querySelector('.pickTitle21 b').textContent=club?'Clubformatie':input.plan33.name;
  row.querySelector('[data-reset21]').hidden=club;
  row.querySelectorAll('[data-layout]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.layout===name)));
  row.querySelector('.about17').innerHTML=club?'':describe17(points,name);
  board.innerHTML=points.map(([x,y],i)=>'<button type="button" class="formdot '+(i===focus?'on':'')+'" data-slot="'+i+'" style="'+modUiDrag.position(x,y)+'">'+(i+1)+'</button>').join('');
  showLanes(board,points);
  note.textContent=club?'Begin met Balans of kies bovenaan een opstelling.':name?'Gekozen voor dit duel.':'Alleen dit duel. Geef een naam om de vorm te bewaren.';
 }
 function load(key,layout){
  name=key;points=layout||structuredClone(forms.Balans);focus=0;picked=null;
  title.value=Object.hasOwn(forms,key)||key==='club'?'':key;
  history.clean();paint();
 }
 function move(i,trial,bad){
  if(trial){history.remember();points=trial;name=''}
  focus=i;picked=null;paint();
  if(bad)note.textContent='Te dicht bij een andere schijf.';
 }
 dragLineup(board,()=>points,move,trial=>showLanes(board,trial));
 board.onclick=e=>{
  const trial=structuredClone(points);
  if(e.target.dataset.slot!=null){
   const i=+e.target.dataset.slot;
   if(picked===null||picked===i){picked=picked===i?null:i;focus=i;paint();return}
   [trial[i],trial[picked]]=[trial[picked],trial[i]];move(i,trial);return;
  }
  const r=board.getBoundingClientRect();
  trial[focus]=modUiDrag.point(r,e);
  const valid=legal(trial);move(focus,valid?trial:null,!valid);
 };
 function store(replace){
  const key=title.value.trim();
  if(!modWorldLineups.goodName(key)){note.textContent='Kies een eigen naam van maximaal 28 tekens.';title.focus();return}
  const known=Object.keys(library21()).find(k=>k.toLowerCase()===key.toLowerCase());
  if(known&&known!==key){note.textContent='Er bestaat al een variant met de naam '+known+'.';return}
  if(known&&!replace){note.textContent='Bewaarde opstelling ‘'+key+'’ vervangen op dit toestel?';confirm.hidden=false;return}
  if(!write21(key,points)){note.textContent='Opslaan mislukt. Controleer de vrije ruimte op dit toestel.';return}
  menus[key]=structuredClone(points);
  for(const other of document.querySelectorAll('#sheet .formSel21')){
   const select=document.getElementById(other.dataset.source21);
   if(!Array.from(select.options).some(o=>o.value===key))select.add(new Option(key,key));
   if(other!==row&&select.plan33?.name===key){
    // Retain the other side's chosen spots when a shared name is replaced.
    other.dispatchEvent(new Event('detach33'));
   }
   other.querySelector('.presets21').outerHTML=options21(menus,select.value);
  }
  load(key,structuredClone(points));note.textContent='Bewaard op dit toestel en gekozen voor dit duel.';
 }
 row.addEventListener('detach33',()=>{name='';history.clean();paint()});
 title.oninput=()=>{confirm.hidden=true};
 save.onclick=()=>store(false);
 confirm.firstElementChild.onclick=()=>{confirm.hidden=true;note.textContent='Bewaren geannuleerd.'};
 confirm.lastElementChild.onclick=()=>store(true);
 paint();
}
// A queued shape is applied the instant a goal is awarded. At this
// restart the manager may then confirm, replace or undo it before play
// resumes. Keep only the final change relative to the preceding play.
function confirmRestartShape(state,side){
 const m=state.m;
 modCoreMatch.resetBoard(m);
 const here=e=>e.s===side&&e.half===m.half&&e.turn===m.count;
 const last=m.shapeEvents21?.findLast(here);
 if(!last)return;
 const prior=m.shapeEvents21.findLast(e=>e.s===side&&e.half===m.half&&e.turn<m.count)
  ??(state.controls.length===1&&state.halfStarts?.[m.half]);
 const active=m.active21[side];
 const changed=!legal(prior?.points)||!modCoreFormations.same18(prior.points,active.points);
 m.shapeEvents21=m.shapeEvents21.filter(e=>!here(e)||changed&&e===last);
 if(changed){last.name=active.name;last.points=structuredClone(active.points)}
}
function shapePanel21(state,s,save,goal=false){
 const m=state.m,team=m.teams[s],plan=m.pending21?.[s],active=m.active21?.[s]||{points:teamForm(team),name:'Start'};
 // Half-time and the post-goal interval remain shared. While a friend's
 // turn runs, even a stale editor may only change that person's side.
 const ownTurn=state.friends&&!goal&&m.phase!=='break';
 const allowed=()=>!ownTurn||m.turn===s&&['aim','rolling'].includes(m.phase);
 if(!state.controls.includes(s)||!allowed()||m.series||m.phase==='done')return;
 const w=books22.get(m),designs=designs22(m),turn=m.count;
 const number=modUiTeamSheet.matchNumbers(w,team);
 const stars=()=>modWorldLineups.stars17(w||{});
 let absent=m.on[s].map(id=>!!team.roster[id].out21);
 let points=structuredClone(plan?.points||active.points),name=plan?.name||active.name,focus=Math.max(0,absent.indexOf(false)),from=null;
 $('#plan21')?.remove();
 const pane=document.createElement('aside');pane.id='plan21';pane.setAttribute('aria-label','Opstelling voorbereiden');
 pane.setAttribute('style',modUiPrestige.theme345(team));
 pane.innerHTML='<div class="planTop21"><div><small>'+(goal?'AFTRAP NA DOELPUNT':'VOLGENDE AFTRAP')+'</small><h2>'+esc(team.name)+'</h2></div>'+(goal||m.phase==='break'?'':'<span id="planClock17"></span>')+'<button id="closePlan21" aria-label="Sluiten">×</button></div>'+
 (state.controls.length===2&&!ownTurn?'<div class="side21">'+state.controls.map(i=>'<button data-side21="'+i+'" aria-pressed="'+(s===i)+'">'+crest(m.teams[i])+esc(m.teams[i].name)+'</button>').join('')+'</div>':'')+
 '<div class="current21"><span>Actief<strong>'+esc(active.name)+'</strong></span><span>'+(goal?'Keuze':'Klaargezet')+'<strong id="next17"></strong></span></div>'+
 '<p class="hint21">'+(goal?'Kies je formatie en tik op Nu opstellen voor deze aftrap.':m.phase==='break'?'Tik op een formatie voor de nieuwe helft.':'Tik op een formatie voor de volgende aftrap na een goal of rust. De klok loopt door.')+'</p>'+
 '<select id="bookLive49" class="wide" aria-label="Eigen opstelling kiezen"></select>'+
 '<div id="options21"></div><details class="liveNote31"><summary>Toelichting op de opstelling</summary><div class="about17" id="liveAbout17"></div></details>'+
 '<div class="design21"><div><div class="formboard" id="edit21" aria-label="Eigen speelhelft"></div></div><div id="line21"></div></div>'+
 tools17('liveEdit17')+'<div id="liveStats17" class="stats17"></div>'+
 '<small id="status21" role="status">Sleep een nummer of tik twee spelers aan om ze om te wisselen.</small>'+
 '<div class="custom21"><input id="title21" aria-label="Naam voor eigen formatie" placeholder="Eigen variant" maxlength="28"><button id="store21">Bewaar</button></div>'+
 '<div class="planFoot21"><button id="clear21">'+(goal?'Annuleren':'Plan wissen')+'</button><button class="primary" id="commit21">Klaarzetten</button></div>';
 pane.dataset.turn17=String(turn);
 pane.refresh17=()=>{
  pane.dataset.turn17=String(m.count);
  const out=m.on[s].map(id=>!!team.roster[id].out21);
  if(out.some((v,i)=>v!==absent[i])){
   absent=out;from=null;if(absent[focus])focus=Math.max(0,absent.indexOf(false));
   message.textContent='Een speler is uitgevallen. Controleer de bezetting.';cards();paint();
  }else $('#liveStats17').innerHTML=player17(team.roster[m.on[s][focus]],number(m.on[s][focus],focus)-1);
 };
 if(goal)pane.dataset.goal17='1';
 if(m.phase!=='break')pane.dataset.beforeBreak='1';$('#app').appendChild(pane);
 const edit=$('#edit21'),message=$('#status21'),title=$('#title21'),store=$('#store21');
 const history=history17($('#liveEdit17'),()=>({points:structuredClone(points),name,focus}),(x,key)=>{
  points=structuredClone(x.points);focus=x.focus;name=key==='mirror'||key==='step'?'Eigen vorm':x.name;from=null;
  message.textContent=key==='step'?'Plek '+(focus+1)+' bijgesteld.':key==='mirror'?'Flanken gespiegeld.':key==='reset'?'Beginpositie hersteld.':'Wijziging ongedaan gemaakt.';
  paint();
 });
 function cards(){
  $('#options21').innerHTML=options21(designs,name,absent,stars());
  const saved=Object.keys(designs).filter(k=>!Object.hasOwn(forms,k));
  const select=$('#bookLive49');
  select.hidden=!saved.length;
  select.innerHTML=options([['','Eigen opstellingen ('+saved.length+')'],...saved.map(k=>[k,k])],'');
  select.onchange=()=>{
   const key=select.value;
   select.value='';
   if(key&&pane.isConnected&&allowed())pick(key);
  };
  const row=$('#options21 .presets21');
  if(!stars().length&&!Object.keys(designs).some(k=>!Object.hasOwn(forms,k)))row.scrollLeft=row.querySelector('[aria-pressed=true]')?.offsetLeft||0;
 }
 function paint(){
  const pending=m.pending21?.[s];
  $('#next17').textContent=goal?name:pending?.name||'Geen wijziging';
  $('#clear21').disabled=!goal&&!pending;
  const queued=pending&&name===pending.name&&JSON.stringify(pending.points)===JSON.stringify(points);
  $('#commit21').textContent=goal?'Nu opstellen':queued?'Verder':'Klaarzetten';
  $('#liveAbout17').innerHTML=describe17(points,name);
  $('#liveStats17').innerHTML=player17(team.roster[m.on[s][focus]],number(m.on[s][focus],focus)-1);
  pane.querySelectorAll('[data-layout]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.layout===name)));
  edit.innerHTML=points.map(([x,y],i)=>absent[i]?'':'<button type="button" class="formdot '+(i===focus?'on':'')+'" data-slot="'+i+'" style="'+modUiDrag.position(x,y)+'">'+number(m.on[s][i],i)+'</button>').join('');
  showLanes(edit,points,absent);
  $('#line21').innerHTML=m.on[s].map((id,i)=>'<button data-id21="'+i+'" '+(absent[i]?'disabled':'')+' aria-pressed="'+(focus===i)+'"><b>'+number(id,i)+'</b>'+esc(team.roster[id].name)+(absent[i]?' · uit':'')+'</button>').join('');
 }
 function choose(i){
  if(absent[i])return;
  if(from!=null&&i!==from){history.remember();[points[i],points[from]]=[points[from],points[i]];name='Eigen vorm';from=null;message.textContent='Posities omgewisseld. Bevestig je wijziging.'}
  else {from=from===i?null:i;message.textContent=team.roster[m.on[s][i]].name+' · kies een andere speler of vrije plek.'}
  focus=i;paint();
 }
 pane.onclick=e=>{
  if(!pane.isConnected||!allowed())return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.side21!=null)return shapePanel21(state,+b.dataset.side21,save,goal);
  if(b.dataset.id21!=null)return choose(+b.dataset.id21);
  if(b.dataset.layout)pick(b.dataset.layout);
 };
 function pick(key){
  name=key;points=ordered22(m,team,m.on[s],name,designs[name]);from=null;
  title.value=Object.hasOwn(forms,name)?'':name;history.clean();
  if(!goal&&modCoreFormations.plan21(m,s,points,name)){save();message.textContent=name+' staat klaar. Je spelers blijven tot de aftrap staan.'}
  else message.textContent=name+' geselecteerd.';
  paint();
  const row=$('#options21 .presets21');
  row.scrollLeft=row.querySelector('[aria-pressed=true]')?.offsetLeft||0;
 }
 function move(i,trial){
  if(trial){history.remember();points=trial;name='Eigen vorm'}
  focus=i;from=null;message.textContent=trial?'Positie aangepast. Bevestig je wijziging.':'Kies een vrije positie.';paint()
 }
 dragLineup(edit,()=>points,move,trial=>showLanes(edit,trial,absent));
 edit.onclick=e=>{
  if(e.target.dataset.slot!=null)return choose(+e.target.dataset.slot);
  const r=edit.getBoundingClientRect(),trial=structuredClone(points);
  trial[focus]=modUiDrag.point(r,e);
  move(focus,!absent[focus]&&legal(trial)?trial:null);
 };
 store.onclick=async()=>{
  const text=title.value.trim(),copy=structuredClone(points);
  if(!modWorldLineups.goodName(text)){message.textContent='Vul een unieke naam voor je variant in.';return}
  if(Object.keys(designs).some(k=>k.toLowerCase()===text.toLowerCase())){
   message.textContent='Deze naam bestaat al. Gebruik een nieuwe naam of werk de variant bij in de opstellingseditor.';return
  }
  store.disabled=true;
  try{
   message.textContent=await store22(m,text,copy,m.on[s].map(id=>team.roster[id]));
   if(!pane.isConnected)return;
   if(JSON.stringify(copy)===JSON.stringify(points)){
    name=text;
    message.textContent+=goal?' Tik op Nu opstellen voor deze aftrap.':' Tik op Klaarzetten voor de volgende aftrap.';
   }
   designs[text]=copy;cards();paint();
   const row=$('#options21 .presets21');row.scrollLeft=row.querySelector('[aria-pressed=true]')?.offsetLeft||0;
  }catch(err){message.textContent=err.message}finally{store.disabled=false}
 };
 $('#closePlan21').onclick=()=>pane.remove();
 $('#clear21').onclick=()=>{if(!goal&&pane.isConnected&&allowed()){modCoreFormations.plan21(m,s,null);save();modUiShared.toast('Plan gewist')}pane.remove()};
 $('#commit21').onclick=()=>{
  if(!pane.isConnected||!allowed()||goal&&(m.count!==turn||!m.kick||m.phase!=='aim'||m.clock.aim!==0))return;
  const queued=m.pending21?.[s];
  if(!goal&&queued?.name===name&&JSON.stringify(queued.points)===JSON.stringify(points)){pane.remove();return}
  if(!modCoreFormations.plan21(m,s,points,name))return;
  if(goal)confirmRestartShape(state,s);
  save();pane.remove();modUiShared.toast(name+(goal?' · deze aftrap':' · volgende aftrap'))
 };
 cards();paint();
}

return {budget49,setupEditor,showLanes,describe17,tools17,history17,player17,attach22,miniature21,rosterPanel,shapePanel21,options21,picker21,library21,write21};
})();
