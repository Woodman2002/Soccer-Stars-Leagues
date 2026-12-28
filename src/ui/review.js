// ui/review.js
const modUiReview=(()=>{
const {freeRange}=modCorePhysics;
const {practiceFrame}=modUiReplayPractice;
const {replayFrames}=modCoreReplay;
const {HZ}=modCorePhysics;
const {draw,ballRotations}=modUiPitch;
const {$,esc,modal}=modUiShared;
function bindFilm21(match,back){
 const n=(match.film21?.length||0)+(match.shots20?.length||0)+(match.penReplays21?.length||0);
 if(!n)return;
 const root=$('#sheet .sheetbody');if(!root)return;
 const button=document.createElement('button');button.className='a21-film';const report=match.analysis21||match.measure23&&modCoreMatchStats.report21(match);
 const records=match.film21?modCoreReplay.load21(match):match;
 const verified=report?.version23&&report.actions.length===(records.shots20?.length||0)&&report.actions.every((a,k)=>records.shots20[k].number===a[0]&&records.shots20[k].digest23!=null)&&
  (records.penReplays21?.length||0)===(match.kicks?.length||match.series?.attempts?.length||0)&&(!match.phase||match.phase==='done');
 button.textContent=(verified?'▶ Wedstrijd terugkijken':'▶ Opgenomen zetten')+' · '+n;
 const film=match.film21?{...records,goals:match.goals,teams:[match.h,match.a].map(id=>modUiShared.byId[id]||{id,name:id})}:match;
 const restore=back||(()=>{
  const title=$('#sheet h2').textContent,nodes=[...root.childNodes];
  return ()=>{modal(title,'');$('#sheet .sheetbody').replaceChildren(...nodes)};
 })();
 if(!back){button.onclick=()=>{const title=$('#sheet h2').textContent,nodes=[...root.childNodes];showReplay(film,0,true,1,()=>{modal(title,'');$('#sheet .sheetbody').replaceChildren(...nodes)})}}
 else button.onclick=()=>showReplay(film,0,true,1,restore);
 if(verified)button.title='Alle uitgevoerde zetten, zonder wachttijd en pauzes';
 const x=root.querySelector('.ssl-x');if(x)x.after(button);else root.prepend(button);
 if(verified)button.insertAdjacentHTML('afterend','<small class="note20">Alle gespeelde zetten zonder wachttijd. In de carrière blijft na het seizoen één film bewaard.</small>');
}
// A replay records the initiator. Only a matching goal log can identify
// the scorer, especially after a combination or a pushed own goal.
function goalEvents(match,shots){
 const goals=match.goals||[],scoring=shots.filter(x=>x.valid);
 if(goals.length!==scoring.length||!scoring.every((x,i)=>goals[i]?.side===x.goal&&goals[i].half===x.half))return new Map();
 return new Map(scoring.map((shot,i)=>[shot,goals[i]]));
}
function jump21(match,shots,events,go,back){
 const tags=[];
 const add=(title,i)=>{if(i>=0&&i<shots.length)tags.push([title,i])};
 const firstPen=shots.findIndex(x=>x.goalie!=null);
 if(firstPen>0)add('Strafschoppen',firstPen);
 for(const [i,t] of shots.entries()){
  if(t.stop23)add('Doelreddend blok · '+t.time21,i);
  if(t.post23&&!t.valid)add('Paal · '+t.time21,i);
  if(t.bank23&&!t.valid&&t.xg21>=120)add('Band · '+t.time21,i);
  if(t.valid){
   const event=events.get(t),time=event?.time||t.time21;
   add((event?.own?'Eigen doelpunt':'Goal')+(time?' · '+time:''),i);
  }
  if(t.xg21>=400&&!t.valid)add('Grote kans · '+t.time21,i);
  if((match.changes||[]).some(c=>c.count21===t.number-1))add('Wissel · '+t.time21,i);
  if((match.injuries21||[]).some(z=>z.count+1===t.number))add('Blessure · '+t.time21,i);
  if(t.half>1&&t.half!==shots[i-1]?.half)add(['','','Na rust','Verlenging','Rust verlenging'][t.half],i);
 }
 const host=$('#history20').parentElement;
 if(firstPen===0||match.high23)$('#from21').textContent=match.high23?'Eerste hoogtepunt':'Vanaf begin';
 const selected=shots[+$('#history20').value],hint=document.querySelector('#sheet .hint21');
 if(selected?.goalie!=null){$('#replayboard').dataset.spot='true';if(hint)hint.textContent='Strafschop '+(+$('#history20').value-firstPen+1)}
 else if(hint)hint.textContent=[selected?.time21?'Schot · '+selected.time21:'',selected?.xg21!=null?'xG '+modUiShared.shotChance(selected.xg21):''].filter(Boolean).join(' · ');

 if(tags.length){
  const nav=document.createElement('div');nav.className='a21-jumps';
  nav.innerHTML=tags.map(([title,i])=>'<button data-spot="'+i+'">'+esc(title)+'</button>').join('');
  nav.onclick=e=>{if(e.target.dataset.spot!=null)go(+e.target.dataset.spot)};
  host.after(nav);
 }
 if(back){const btn=document.createElement('button');btn.textContent='‹ Terug naar verslag';btn.className='tiny';btn.onclick=back;host.before(btn)}
}

function showReplay(match,index=-1,continuous=false,rate21=1,back){
 const shots=(match.shots20?.length?match.shots20:match.lastShot?[match.lastShot]:[]).concat(match.penReplays21||[]);
 if(index<0)index=shots.length-1;
 const shot=shots[index];
 if(!shot)return;
 const contacts=[];
 let frames,seconds;
 try{({frames,seconds}=replayFrames(shot,contacts))}
 catch{modal('Herhaling niet beschikbaar','<p>Deze opname is onvolledig of de fysica wijkt af. Er wordt geen vervangende actie getoond.</p><button id="reviewBack23">Terug</button>');$('#reviewBack23').onclick=back||(()=>$('#sheet').close());return}
 // Preserve the original four-tick slider, frame count and ball rotations.
 // Extra frames between samples are only shown on deliberate contact jumps.
 const samples=frames.filter(f=>f.step%4===0||f===frames.at(-1));
 const actions={'breed leggen':'De bal naar de zijkant spelen','dieptepass':'Ruimte in de diepte zoeken','plaatsen':'Met minder kracht plaatsen','schietlijn sluiten':'De vrije schiethoek afsluiten','aansluiten':'Aansluiten achter de bal','vrijspelen':'Een medespeler vrijspelen','terugzakken':'Terugzakken richting eigen doel','netkaats':'Via het eigen net uitverdedigen','doellijn ruimen':'Wegwerken van de lijn','doel':'Doelpoging','controle':'Gedoseerde doelpoging','bal via band':'Bal via de lange band','schijf via band':'Schijf via de lange band','combinatie':'Combinatieschot','ruimen':'Bal wegspelen','dekking':'Schietlijn afdekken','hoek opzoeken':'Bal in de hoek leggen'};
 const idea=shot.intent&&actions[shot.intent.type];
 const events=goalEvents(match,shots),scored=events.get(shot);
 const credit=scored?.player?' van '+scored.player:'';
 const label=scored?.own?'Eigen doelpunt'+credit+(scored.pushed22?' (geduwd)':''):'Doelpunt'+credit;
 const goal=shot.goalie!=null?shot.result:shot.valid?label+' voor '+match.teams[shot.goal].name:shot.goal>=0?'Directe aftrap vervallen':'';
 modal('Schotherhaling','<label>Wedstrijdmoment<select id="history20">'+modUiShared.options(shots.map((x,i)=>[String(i),(x.goalie!=null?'Strafschop · '+x.result:'Zet '+x.number+(x.chance21?' · Schot':''))+' · '+x.player+(events.get(x)?.own?' · Eigen doelpunt':x.valid?' · Goal':'')]).reverse(),String(index))+'</select></label><p class="reviewline">Zet van <b>'+esc(shot.player)+'</b> · '+Math.round(shot.power*100)+'% kracht · '+freeRange(Math.hypot(shot.board[shot.slot].vx,shot.board[shot.slot].vy))+'% veldbereik'+(goal?' · '+esc(goal):'')+'</p>'+(idea?'<p class="muted">Keuze trainer · '+esc(idea)+'<br>'+esc(shot.intent.reason)+'</p>':'')+
 '<canvas id="replayboard" aria-label="Herhaling van het laatste schot"></canvas>'+
 '<label class="reviewtime">Schotverloop <output id="replaytime"></output><input type="range" id="replaystep" aria-label="Tijdstip in de herhaling" min="0" max="'+(samples.length-1)+'" value="0"></label>'+
 '<div class="actions"><button id="reviewplay" class="primary">Pauzeren</button><button id="reviewrate">Snelheid 1×</button>'+ (shot.on&&shot.fitness?'<button id="practiseframe">Oefen vanuit dit beeld</button>':'')+'</div>');
 $('#history20').onchange=e=>showReplay(match,+e.target.value,continuous,speed,back);
 $('#history20').parentElement.insertAdjacentHTML('afterend','<div class="actions"><button id="from21">Vanaf aftrap</button><button id="prev21">Vorige</button><button id="next21">Volgende</button></div><p class="hint21">'+esc(shot.time21||'')+' · '+(shot.xg21!=null?'xG '+esc(modUiShared.shotChance(shot.xg21)):'')+'</p>');
 $('#from21').onclick=()=>showReplay(match,0,true,speed,back);
 $('#prev21').onclick=()=>showReplay(match,Math.max(0,index-1),continuous,speed,back);
 $('#next21').onclick=()=>showReplay(match,Math.min(shots.length-1,index+1),continuous,speed,back);
 const canvas=$('#replayboard'),slider=$('#replaystep'),d=$('#sheet'),play=$('#reviewplay'),rate=$('#reviewrate');
 const rotations=ballRotations(samples),contactRotations=ballRotations(frames);
 let position=0,playing=true,speed=rate21,last=null,frame=0,timer23;
 let idx=0,selectedContact=-1;
 const describe=i=>i===10?'Bal':(match.teams[Math.floor(i/5)]?.name||'Ploeg')+' '+(1+i%5);
 const nav=document.createElement('div');
 if(contacts.length){
  nav.className='contactNav';
  nav.innerHTML='<button type="button" id="contactBack">Vorig contact</button><button type="button" id="contactNext">Volgend contact</button><output aria-live="polite"></output>';
  slider.parentElement.after(nav);
  const [prev,next]=nav.querySelectorAll('button'),label=nav.querySelector('output');
  function jump(direction){
   let i=selectedContact;
   if(i<0)i=direction===1?contacts.findIndex(c=>c.step>samples[idx].step):contacts.findLastIndex(c=>c.step<samples[idx].step);
   else i+=direction;
   const c=contacts[i];
   if(!c)return;
   clearTimeout(timer23);playing=false;selectedContact=i;position=c.step/HZ;
   const other=c.b!=null?describe(c.b):c.kind==='post'?'Paal':'Band';
   label.textContent=(i+1)+' van '+contacts.length+' · '+describe(c.a)+' – '+other;
   paint();
  }
  prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
  nav.refresh=()=>{
   if(selectedContact<0&&label.textContent)label.textContent='';
   prev.disabled=selectedContact>=0?!selectedContact:samples[idx].step<=contacts[0].step;
   next.disabled=selectedContact>=0?selectedContact===contacts.length-1:samples[idx].step>=contacts.at(-1).step;
  };
 }
 jump21(match,shots,events,i=>showReplay(match,i,continuous,speed,back),back);
 rate.textContent='Snelheid '+String(speed).replace('.',',')+'×';
 function paint(){
  idx=position>=seconds?samples.length-1:Math.floor((position*HZ+1e-8)/4);
  const contact=contacts[selectedContact];
  const view=contact?frames[contact.index]:samples[idx];
  const rotation=view===samples[idx]?rotations[idx]:contactRotations[contact.index];
  nav.refresh?.();
  slider.value=idx;
  slider.dataset.tick=view.step;
  draw(canvas,{replayRules:shot.rules??(shot.goalie!=null?4:1),board:view.board,ballRotation:rotation,teams:match.teams,turn:shot.turn},shot.goalie==null?{selected:shot.slot}:{selected:shot.slot,visible:[shot.slot,shot.goalie],rotate:true,spot21:true});
  $('#replaytime').textContent=position.toFixed(1).replace('.',',')+' / '+seconds.toFixed(1).replace('.',',')+' s';
  play.textContent=playing?'Pauzeren':position>=seconds?'Opnieuw afspelen':'Afspelen';
 }
 function loop(now){
  if(!d.open||!canvas.isConnected)return;
  if(last!==null&&playing){position=Math.min(seconds,position+(now-last)*speed/1000);if(position>=seconds){playing=false;if(continuous&&index+1<shots.length){paint();timer23=setTimeout(()=>{if(canvas.isConnected&&d.open&&!playing)showReplay(match,index+1,true,speed,back)},Math.max(90,360/speed));frame=requestAnimationFrame(loop);return}}}
  last=now;paint();frame=requestAnimationFrame(loop);
 }
 const practise=$('#practiseframe');if(practise)practise.onclick=()=>{cancelAnimationFrame(frame);const contact=contacts[selectedContact];const view=contact?frames[contact.index]:samples[idx];practiceFrame(match,shot,view.board,view.step===0)};
 slider.oninput=()=>{selectedContact=-1;clearTimeout(timer23);playing=false;position=samples[+slider.value].step/HZ;paint()};
 play.onclick=()=>{selectedContact=-1;clearTimeout(timer23);if(position>=seconds)position=0;playing=!playing;last=null;paint()};
 rate.onclick=()=>{speed=({1:2,2:4,4:.5,.5:1})[speed];rate.textContent='Snelheid '+String(speed).replace('.',',')+'×'};
 paint();frame=requestAnimationFrame(loop);
}

return {showReplay,bindFilm21};
})();
