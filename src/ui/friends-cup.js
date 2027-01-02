// ui/friends-cup.js
// A knockout bracket between people on one device. The result ledger is
// independent of the current match, free game, countries cup and careers.
const modUiFriendsCup=(()=>{
 const {$,esc,btn,byId,crest,newSeed,options,modal,toast,teamSelect}=modUiShared;
 const {database}=modWorldStorage;
 const {hash,shuffle,random}=modCoreRandom;
 const key='friends-cup',matchKey='match/friends';
 const tidy=s=>s.normalize('NFC').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu,'').trim().replace(/\s+/gu,' ');
 function draw(players,duration,seed,ordered=false){
  if(players.length<2||players.length>6||![6,12,20].includes(duration))throw Error('Kies 2 tot 6 spelers en een speelduur.');
  const names=new Set(),teams=new Set();
  for(const p of players){
   if(typeof p.name!=='string'||!tidy(p.name)||p.name.length>22||!Object.hasOwn(byId,p.id))throw Error('Vul voor iedereen een naam en team in.');
   names.add(tidy(p.name).toLocaleLowerCase('nl-NL'));teams.add(p.id);
  }
  if(names.size!==players.length||teams.size!==players.length)throw Error('Kies voor elke deelnemer een andere naam en team.');
  const slots=players.map((_,i)=>i),order=ordered?slots:shuffle(slots,random(seed));
  const size=2**Math.ceil(Math.log2(order.length));
  const pairs=order.length-size/2;
  const cup={seed,duration,ordered,players:players.map(p=>({name:tidy(p.name),id:p.id})),games:[],round:size,waiting:order.slice(2*pairs)};
  schedule(cup,order.slice(0,2*pairs));
  return cup;
 }
 function schedule(cup,list){
  for(let i=0;i<list.length;i+=2)cup.games.push({round:cup.round,pair:list.slice(i,i+2)});
 }
 function next(cup){return cup.games.find(g=>g.winner==null)}
 function match(cup){
  const game=next(cup),number=cup.games.indexOf(game);
  if(!game)return null;
  const seed=hash(cup.seed+'/duel/'+number);
  const players=game.pair.map(i=>cup.players[i]);
  // One starting roster per person throughout the cup. Every match
  // starts with rested, uninjured teams as it does in a standalone duel.
  const sides=players.map(p=>modCorePlayers.teamFrom(byId[p.id],hash(cup.seed+'/'+p.id)));
  const m=modCoreMatch.createMatch(...sides,{seed,perHalf:cup.duration,ko:true});
  return {m,controls:[0,1],friends:{seed:cup.seed,number,names:players.map(p=>p.name)}};
 }
 function valid(cup,s){
  const game=cup&&next(cup);
  return !!game&&s?.friends?.seed===cup.seed&&s.friends.number===cup.games.indexOf(game)&&
   s.m?.ko&&s.m.seed===hash(cup.seed+'/duel/'+s.friends.number)&&
   game.pair.every((n,i)=>s.m.teams?.[i]?.id===cup.players[n].id);
 }
 function record(cup,s){
  if(!valid(cup,s)||s.m.phase!=='done'||![0,1].includes(s.m.winner))throw Error('Dit duel is nog niet beslist of de beker is al verder.');
  const updated=structuredClone(cup),g=next(updated);
  g.score=s.m.score.slice();g.penalties=s.m.series?.goals?.slice();g.winner=g.pair[s.m.winner];
  if(!next(updated)){
   const winners=updated.games.filter(v=>v.round===g.round).map(v=>v.winner);
   advanceRound(updated,winners);
  }
  return updated;
 }
 function advanceRound(cup,winners){
  const waiting=cup.waiting,remaining=waiting.concat(winners);
  cup.waiting=[];
  if(remaining.length===1){cup.winner=remaining[0];return}
  cup.round=remaining.length;
  // The draw of an existing cup uses its original seed and order. The
  // manual route pairs qualifiers with waiting players in input order.
  if(!cup.ordered){
   schedule(cup,shuffle(remaining,random(hash(cup.seed+'/loting/'+cup.round))));
   return;
  }
  const list=[];
  for(const [i,winner] of winners.entries()){
   list.push(winner);
   if(i<waiting.length)list.push(waiting[i]);
  }
  list.push(...waiting.slice(winners.length));
  schedule(cup,list);
 }
 // Placeholders refer to prior match numbers. They are never recorded as
 // players or wins. Run the same scheduling function as for real results.
 function bracket(cup){
  const copy=structuredClone(cup);
  while(copy.round>2){
   const winners=copy.games.flatMap((g,i)=>g.round===copy.round?[g.winner??{from:i+1}]:[]);
   advanceRound(copy,winners);
  }
  return copy.games;
 }

 // The cup and its one active match form a single checkpoint. Compare
 // revisions in the write transaction, including replacement and finish.
 // Pre-revision saves open as revision zero and retain their original draw.
 function same(a,b){
  return a?.seed===b?.seed&&(a?.revision??0)===(b?.revision??0);
 }
 async function checkpoint(change){
  const db=await database();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('records',change?'readwrite':'readonly');
   const store=tx.objectStore('records'),header=store.get(key),active=change?null:store.get(matchKey);
   let updated,error;
   if(change)header.onsuccess=()=>{
    try{
     if(!same(header.result,change.before))throw new DOMException('De beker is elders gewijzigd.','VersionError');
     if(change.cup){
      updated={...change.cup,revision:(header.result?.revision??0)+1};
      store.put(updated,key);
     }else store.delete(key);
     if(change.active)store.put(change.active,matchKey);
     else store.delete(matchKey);
    }catch(e){error=e;tx.abort()}
   };
   tx.onabort=()=>reject(error||tx.error||Error('Beker opslaan mislukt'));
   tx.oncomplete=()=>resolve(change?updated:{cup:header.result,active:active.result});
  });
 }
 let shown;
 const sessions=new WeakMap();
 function save(state,finish=false){
  const session=sessions.get(state);
  // A late autosave must neither replace a finished game nor attach to a
  // newly opened cup. Snapshot before waiting for a preceding write.
  const snapshot=structuredClone(state);
  const write=session.queue.then(async()=>{
   const before=session.cup;
   if(!valid(before,snapshot))throw new DOMException('Verouderd bekerduel.','VersionError');
   const cup=finish?record(before,snapshot):before;
   session.cup=await checkpoint({before,cup,active:finish?null:snapshot});
  });
  session.queue=write.catch(()=>{});
  return write;
 }
 async function failure(state,error){
  if(error.name==='VersionError'){
   if(state){
    if(modUiLive.liveState()!==state)return;
    modUiLive.dispose();
    await sessions.get(state).leave();
   }else await show();
   toast('De beker is in een ander venster gewijzigd. De nieuwste stand is geopend.');
  }else{
   if(error.name!=='QuotaExceededError')console.error(error);
   toast('Beker niet opgeslagen. Controleer de vrije ruimte en probeer opnieuw.');
  }
 }

 const title=n=>n===2?'Finale':n===4?'Halve finale':'Kwartfinale';
 const person=p=>'<span class="cupPerson">'+crest(byId[p.id])+'<span><b>'+esc(p.name)+'</b><small>'+esc(byId[p.id].name)+'</small></span></span>';
 function fixture(c,g){
  const slot=i=>typeof i==='number'?person(c.players[i]):'<span class="cupSlot">Winnaar duel '+i.from+'</span>';
  return '<div class="cupPair">'+slot(g.pair[0])+'<strong>'+(g.score?g.score.join('–'):'–')+'</strong>'+slot(g.pair[1])+'</div>';
 }
 function scheduleView(c,preview){
  const games=bracket(c),round=games[0].round;
  const first=new Set(games.filter(g=>g.round===round).flatMap(g=>g.pair));
  const free=c.players.filter((_,i)=>!first.has(i));
  const byes=free.length?'<h3>Vrijgeloot</h3><p>Direct naar de '+title(round/2).toLowerCase()+', zonder een duel te spelen.</p><div class="cupWaiting">'+free.map(person).join('')+'</div>':'';
  return byes+games.map((g,i)=>{
   const current=!preview&&i===c.games.indexOf(next(c));
   return '<div class="cupFixture"'+(current?' aria-current="step"':'')+'><small>'+title(g.round)+' · Duel '+(i+1)+(current?' · Nu':'')+'</small>'+
    fixture(c,g)+(g.winner!=null?'<p>'+esc(c.players[g.winner].name)+' wint'+(g.penalties?' na strafschoppen ('+g.penalties.join('–')+')':'')+'</p>':'')+'</div>';
  }).join('');
 }
 let seed;
 function setup(replace){
  const clubs=modDataClubs.clubs;
  seed=newSeed();
  modal('Vriendenbeker','<section class="labRoom"><p>Geef na elke beurt het toestel door. De klok wacht tot de ander klaar is.</p>'+
   '<div class="labActions"><label>Deelnemers<select id="friendCount">'+options([2,3,4,5,6].map(i=>[i,i+' spelers']),4)+'</select></label>'+
   '<label>Per duel<select id="friendTime">'+options([[6,'1 minuut'],[12,'2 minuten'],[20,'4 minuten']],12)+'</select></label></div>'+
   modUiTeamPicker.strength49('Club of land')+
   '<div id="friendEntries">'+clubs.slice(0,6).map((t,i)=>'<div class="friendRow"><label>Naam<span class="friendTeam49"> op plek '+(i+1)+'</span><input autocomplete="off" id="friendName'+i+'" value="Speler '+(i+1)+'" maxlength="22"></label><label><span class="friendTeam49">Team op plek '+(i+1)+' · basissterkte</span>'+teamSelect('friendClub'+i,t.id)+'</label></div>').join('')+'</div>'+
   '<label>Volgorde<select id="friendOrder"><option value="draw">Loting</option><option value="entered">Zelf bepalen</option></select></label>'+
   '<button id="friendRedraw">Opnieuw loten</button><div id="friendPositions" hidden></div>'+
   '<h3>Speelschema</h3><p role="alert"></p><div id="friendPreview"></div>'+
   '<small>Iedereen start elk duel fit. Bij gelijkspel volgen verlenging en zo nodig strafschoppen.</small>'+
   (replace?'<p>Bij de start vervang je je vorige vriendenbeker. Andere wedstrijden en carrières blijven bewaard.</p>':'')+
   btn('drawFriends',replace?'Vervangen en starten':'Beker starten','primary wide')+'</section>');
  modUiTeamPicker.titleBreak49('Vrienden');
  const form=$('#friendEntries');
  for(const field of [$('#friendCount'),$('#friendTime'),$('#friendOrder')])modUiTeamPicker.showChoice49(field);
  function update(){
   const n=+$('#friendCount').value,custom=$('#friendOrder').value==='entered';
   form.querySelectorAll('.friendRow').forEach((el,i)=>{
    el.hidden=i>=n;
    if(!el.hidden)modUiTeamPicker.showChoice49(el.querySelector('select'),true);
   });
   $('#friendRedraw').hidden=custom;
   const positions=$('#friendPositions');
   positions.hidden=!custom;
   if(custom)positions.innerHTML=Array.from({length:n},(_,i)=>{
    const arrow=(step,label)=>'<button data-shift="'+i+','+step+'" aria-label="'+label+' · speler '+(i+1)+'"'+(i+step<0||i+step>=n?' disabled':'')+'>'+(step<0?'↑':'↓')+'</button>';
    return '<div><span>'+(i+1)+' · '+esc($('#friendName'+i).value)+'</span>'+arrow(-1,'Naar boven')+arrow(1,'Naar beneden')+'</div>';
   }).join('');
   try{
    $('#friendPreview').innerHTML=scheduleView(selection(),true);
    $('.labRoom [role=alert]').textContent='';
   }catch(e){
    $('#friendPreview').innerHTML='';
    $('.labRoom [role=alert]').textContent=e.message;
   }
  }
  $('#friendPositions').onclick=e=>{
   const shift=e.target.dataset.shift;
   if(!shift)return;
   const [i,step]=shift.split(',').map(Number),j=i+step;
   for(const prefix of ['#friendName','#friendClub']){
    const a=$(prefix+i),b=$(prefix+j);[a.value,b.value]=[b.value,a.value];
   }
   update();
   $('#friendPositions [data-shift="'+j+','+(-step)+'"]').focus();
  };
  $('#friendRedraw').onclick=()=>{seed=newSeed();update()};
  form.oninput=update;
  $('#friendCount').onchange=$('#friendOrder').onchange=update;
  update();
 }
 function selection(){
  const players=Array.from({length:+$('#friendCount').value},(_,i)=>({name:$('#friendName'+i).value.trim(),id:$('#friendClub'+i).value}));
  return draw(players,+$('#friendTime').value,seed,$('#friendOrder').value==='entered');
 }
 async function start(){
  let c;
  try{c=selection()}
  catch(e){$('.labRoom [role=alert]').textContent=e.message;return}
  try{await checkpoint({before:shown,cup:c})}
  catch(e){await failure(null,e);return}
  await show();
 }
 async function erase(home){
  try{await checkpoint({before:shown,cup:null})}
  catch(e){await failure(null,e);return}
  const d=$('#sheet');
  if(d.querySelector('#toast'))document.body.append($('#toast'));
  d.close();d.replaceChildren();shown=null;await home();
 }
 async function show(){
  const {cup:c,active}=await checkpoint();
  shown=c;
  if(!c){setup(false);return}
  const g=next(c),m=g&&valid(c,active)?active.m:null;
  const status=m?'<p>'+esc(m.phase==='done'?'Eindsignaal':m.phase==='break'?'Pauze tussen de helften':m.series?'Strafschoppen':modCoreClock.clockText(m))+
   (m.series?' · '+m.series.goals.join('–'):'')+'</p>':'';
  modal('Vriendenbeker','<section class="labRoom"><div class="cupNow">'+
   (g?'<small>'+title(g.round)+' · Duel '+(c.games.indexOf(g)+1)+' van '+(c.players.length-1)+'</small>'+fixture(c,m?{...g,score:m.score}:g)+status+
     btn('playFriends',m?m.phase==='done'?'Naar de uitslag':'Duel hervatten':'Duel spelen','primary wide'):
    '<h3>Bekerwinnaar</h3>'+person(c.players[c.winner]))+'</div>'+
   '<h3>Speelschema</h3>'+scheduleView(c,false)+
   '<div class="labActions">'+btn('close','Hoofdmenu')+btn('newFriends','Nieuwe beker')+'</div>'+
   '<details><summary>Beker wissen</summary><p>Namen, uitslagen en een eventueel lopend bekerduel worden van dit toestel gewist.</p>'+btn('eraseFriends','Beker definitief wissen','danger wide')+'</details></section>');
 }
 function handoff(state,side,text,accept){
  const m=state.m,team=m.teams[side],d=$('#sheet');
  const score=m.series?'Strafschoppen · '+m.series.goals.join('–'):m.score.join('–');
  modal('Geef het toestel door','<div class="cupPass">'+crest(team)+'<h2>'+esc(state.friends.names[side])+' is aan zet</h2><p>'+esc(team.name)+' · '+score+'</p><p>'+esc(text)+'</p>'+
   '<button class="primary wide" id="friendReady">Ik ben klaar</button>'+btn('exitlive','Opslaan en naar de beker','wide')+'</div>');
  const ready=$('#friendReady');
  ready.onclick=()=>{
   if(!d.open||modUiLive.liveState()!==state)return;
   d.close();accept();
  };
  // Closing a mandatory handoff would just open it again one frame
  // later. Back, Escape and the close button all return to the cup.
  const exit=$('#sheet [data-act="exitlive"]'),close=$('#sheet .close');
  close.setAttribute('aria-label','Opslaan en naar de beker');
  close.onclick=e=>{e.stopPropagation();exit.click()};
 }
 if(typeof document!=='undefined')document.addEventListener('cancel',e=>{
  if(e.target.id!=='sheet'||!e.target.querySelector('#friendReady'))return;
  e.preventDefault();e.target.querySelector('[data-act="exitlive"]').click();
 },true);
 async function play(leave){
  const {cup:c,active}=await checkpoint();
  if(!same(c,shown)||!c||!next(c)){await show();toast('Bekijk het bijgewerkte speelschema.');return}
  const s=valid(c,active)?active:match(c);
  sessions.set(s,{cup:c,queue:Promise.resolve(),leave});
  try{await save(s)}
  catch(e){await failure(null,e);return}
  $('#sheet').close();
  modUiLive.startLive(s,async state=>{
   try{await save(state,true)}
   catch(e){await failure(state,e);return}
   modUiLive.dispose();await leave();
  },leave);
 }
 return {draw,match,valid,record,next,bracket,show,setup,start,play,save,failure,erase,handoff};
})();
