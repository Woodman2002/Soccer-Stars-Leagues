// ui/friends-cup.js
// A knockout bracket between people on one device. The result ledger is
// independent of the current match, free game, countries cup and careers.
const modUiFriendsCup=(()=>{
 const {$,esc,btn,byId,crest,newSeed,options,modal,toast,teamSelect}=modUiShared;
 const {read,put,remove}=modWorldStorage;
 const {hash,shuffle,random}=modCoreRandom;
 const key='friends-cup',matchKey='match/friends';
 function draw(players,duration,seed){
  if(players.length<2||players.length>6||![6,12,20].includes(duration))throw Error('Kies 2 tot 6 spelers en een speelduur.');
  const names=new Set(),teams=new Set();
  for(const p of players){
   if(typeof p.name!=='string'||!p.name.trim()||p.name.length>22||!Object.hasOwn(byId,p.id))throw Error('Vul voor iedereen een naam en club in.');
   names.add(p.name.trim().toLocaleLowerCase('nl-NL'));teams.add(p.id);
  }
  if(names.size!==players.length||teams.size!==players.length)throw Error('Kies voor elke deelnemer een andere naam en club.');
  const order=shuffle(players.map((_,i)=>i),random(seed));
  const size=2**Math.ceil(Math.log2(order.length));
  const pairs=order.length-size/2;
  const cup={seed,duration,players:structuredClone(players),games:[],round:size,waiting:order.slice(2*pairs)};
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
  const game=next(cup);
  return !!game&&s?.friends?.seed===cup.seed&&s.friends.number===cup.games.indexOf(game)&&
   game.pair.every((n,i)=>s.m.teams[i].id===cup.players[n].id);
 }
 function record(cup,s){
  if(!valid(cup,s)||s.m.phase!=='done'||![0,1].includes(s.m.winner))throw Error('Dit duel is nog niet beslist of de beker is al verder.');
  const updated=structuredClone(cup),g=next(updated);
  g.score=s.m.score.slice();g.penalties=s.m.series?.goals?.slice();g.winner=g.pair[s.m.winner];
  if(!next(updated)){
   const remaining=updated.waiting.concat(updated.games.filter(v=>v.round===g.round).map(v=>v.winner));
   updated.waiting=[];
   if(remaining.length===1)updated.winner=remaining[0];
   else{
    updated.round=remaining.length;
    schedule(updated,shuffle(remaining,random(hash(cup.seed+'/loting/'+updated.round))));
   }
  }
  return updated;
 }
 const title=n=>n===2?'Finale':n===4?'Halve finale':'Kwartfinale';
 const person=p=>'<span class="cupPerson">'+crest(byId[p.id])+'<span><b>'+esc(p.name)+'</b><small>'+esc(byId[p.id].name)+'</small></span></span>';
 function setup(replace){
  const clubs=modDataClubs.clubs;
  modal('Vriendenbeker','<section class="labRoom"><p>Geef het toestel na elke beurt door. Jullie kiezen zelf een club. Bij gelijkspel volgen verlenging en zo nodig strafschoppen.</p>'+
   '<div class="labActions"><label>Deelnemers<select id="friendCount">'+options([2,3,4,5,6].map(i=>[i,i+' spelers']),4)+'</select></label>'+
   '<label>Speelduur<select id="friendTime">'+options([[6,'1 minuut'],[12,'2 minuten'],[20,'4 minuten']],12)+'</select></label></div>'+
   '<p>De speeltijd staat stil bij het doorgeven. Elke wedstrijd begint met een fitte selectie.</p>'+
   '<div id="friendEntries">'+clubs.slice(0,6).map((t,i)=>'<div class="friendRow"><label>Speler '+(i+1)+'<input id="friendName'+i+'" value="Speler '+(i+1)+'" maxlength="22"></label><label>Club · sterkte'+teamSelect('friendClub'+i,t.id,false)+'</label></div>').join('')+'</div>'+
   '<p role="alert"></p>'+(replace?'<p>Bij de loting vervang je je vorige vriendenbeker. Andere wedstrijden en carrières blijven bewaard.</p>':'')+
   btn('drawFriends',replace?'Vervang beker en loot':'Start de loting','primary wide')+'</section>');
  function count(){$('#friendEntries').querySelectorAll('.friendRow').forEach((el,i)=>el.hidden=i>=+$('#friendCount').value)}
  $('#friendCount').onchange=count;count();
 }
 async function start(){
  const players=Array.from({length:+$('#friendCount').value},(_,i)=>({name:$('#friendName'+i).value.trim(),id:$('#friendClub'+i).value}));
  let c;
  try{c=draw(players,+$('#friendTime').value,newSeed())}
  catch(e){$('.labRoom [role=alert]').textContent=e.message;return}
  await put(key,c);await show();
 }
 async function show(){
  const c=await read(key);
  if(!c){setup(false);return}
  const g=next(c),playing=g&&valid(c,await read(matchKey));
  const tile=i=>person(c.players[i]);
  const pair=f=>'<div class="cupPair">'+tile(f.pair[0])+'<strong>'+(f.score?f.score.join('–'):'–')+'</strong>'+tile(f.pair[1])+'</div>';
  const rows=c.games.map((f,i)=>f===g?'':(c.games[i-1]?.round!==f.round||c.games[i-1]===g?'<h3>'+title(f.round)+'</h3>':'')+pair(f)+
   (f.winner!=null?'<p>'+esc(c.players[f.winner].name)+' wint'+(f.penalties?' na strafschoppen ('+f.penalties.join('–')+')':'')+'</p>':'')).join('');
  modal('Vriendenbeker','<section class="labRoom"><div class="cupNow">'+
   (g?'<small>'+title(g.round)+' · Duel '+(c.games.indexOf(g)+1)+' van '+(c.players.length-1)+'</small>'+pair(g)+btn('playFriends',playing?'Duel hervatten':'Duel spelen','primary wide'):
    '<h3>Bekerwinnaar</h3>'+tile(c.winner))+'</div>'+
   (c.waiting.length?'<h3>Door zonder te spelen</h3><p>Door loting direct naar de '+title(c.round/2).toLowerCase()+'.</p><div class="cupWaiting">'+c.waiting.map(tile).join('')+'</div>':'')+
   rows+'<div class="labActions">'+btn('close','Hoofdmenu')+btn('newFriends','Nieuwe beker')+'</div></section>');
 }
 async function play(leave){
  const c=await read(key);
  if(!c||!next(c))return show();
  let s=await read(matchKey);
  if(!valid(c,s)){s=match(c);await put(matchKey,s)}
  $('#sheet').close();
  modUiLive.startLive(s,async state=>{
   const live=await read(key);
   const result=record(live,state);
   await put(key,result);
   modUiLive.dispose();
   // If interrupted here, the old match no longer belongs to the new
   // pairing. valid() prevents a duplicate result or a stale resume.
   try{await remove(matchKey)}catch{toast('Uitslag bewaard. Het oude duel kon niet worden opgeruimd.')}
   await leave();
  },leave);
 }
 return {draw,match,valid,record,next,show,setup,start,play};
})();
