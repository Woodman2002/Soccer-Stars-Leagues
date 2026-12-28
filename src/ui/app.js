// ui/app.js
const modUiApp=(()=>{
const {installArea}=modUiInstall;
const {matchDetail,shootoutReport}=modUiStatistics;
const {landing}=modUiLanding;
const {clubs}=modDataClubs;
const {teamFrom}=modCorePlayers;
const {createMatch}=modCoreMatch;
const {forms}=modCoreFormations;
const {createWorld}=modWorldCareer;
const {saveWorld,deleteWorld,validWorld,importBackup,readBackupFile,keys,read,put,remove}=modWorldStorage;
const {openCareer,careerAction,getW}=modUiCareer;
const {startLive,liveState,liveAction,dispose}=modUiLive;
const {$,esc,btn,crest,byId,modal,toast,newSeed,teamSelect,options}=modUiShared;
const {pickTeam,pickerAction}=modUiTeamPicker;
modWorldStorage.onFailure=modUiSaves.failure;
let view='home',setup='quick',chosen=[],homeGeneration=0;
function help(){
 const chapters=[
  ['Richt met één vinger','<p>Tik op een eigen schijfje, trek terug en laat los. Verder trekken geeft meer kracht en een langere lijn. Schuif terug tot de pijl verdwijnt om te annuleren. De tijd loopt door. In het pauzemenu kun je de gevoeligheid instellen. Bij een hoge gevoeligheid trek je minder ver voor dezelfde kracht. De maximale kracht blijft gelijk.</p>'],
  ['Richten met twee vingers',''+modUiShotInput.aimHelp+'<p>Je kunt ook één vinger op de schijf houden en met de andere elders trekken. Til ook dan eerst de tweede vinger op om verder te richten en laat de eerste los om te schieten. Bij de boarding kun je na het selecteren ook ergens anders op het veld beginnen te slepen.</p>'],
  ['Lees de tweede bal','<p>De rechte streep geeft de richting van je schijfje aan. Hoe langer de streep, hoe hoger de startsnelheid. Kracht en fitheid bepalen het maximum. Precisie bepaalt hoe fijn je kunt richten. Bereik laat zien hoe ver je schijf zonder botsing zou glijden. 50% is een half veld. De vijf spelers op het veld bepalen samen je bedenktijd. De hoek na een botsing schat je zelf in. Tik op een tegenstander voor zijn kwaliteiten.</p><details class="fold12"><summary>Wanneer is wisselen zinvol?</summary><p>Een schot of een botsing kost fitheid. Conditie bepaalt hoe lang een speler dat volhoudt. Zonder inspanning blijft zijn fitheid gelijk. Bij vermoeidheid nemen zijn kracht, precisie en bijdrage aan de bedenktijd af. Zijn massa blijft gelijk.</p><p>Vergelijk in het wisselmenu wat je basisspeler nu kan met de kwaliteiten van een invaller. Een fitte reserve brengt direct zijn eigen kracht en precisie mee.</p></details><details class="fold12"><summary>Herstel en ontwikkeling</summary><p>Kijk in Selectie bij Fitheid voor het medisch advies en de recente belasting. Een speler kan alweer mogen spelen terwijl zijn conditie en fitheid nog achterblijven. Ook een invalbeurt bij de nationale ploeg telt mee.</p><p>Bij Groei kun je zijn ontwikkeling volgen en extra training plannen. Een individueel blok duurt vier weken. De staf kan sessies overslaan voor rust of herstel. De prognose van de scout kan veranderen, ook nadat de speler de schatting voorbij is.</p></details>'],
  ['Speel in twee helften','<p>De klok loopt tijdens het richten en tijdens elk schot. Standaard speel je twee helften van twee minuten. Bij 45:00, 90:00 en in de verlenging bij 105:00 en 120:00 wordt een lopend schot volledig uitgespeeld. Ook na meerdere kaatsen telt een doelpunt zodra de hele bal over de lijn is. De tijdbalk telt de seconden van je vijf veldspelers bij elkaar op. Als de balk leeg is, gaat de beurt over. Tik nogmaals op een speler om de selectie op te heffen. Gaat de bal vanuit de aftrap meteen in een van beide doelen, dan krijgt de tegenstander de aftrap bij dezelfde stand. Je kunt via je eigen net kaatsen. Alleen als het midden van de schijf na de zet achter je eigen doellijn ligt, komt de schijf terug op een vrije plek op de eigen helft.</p>'+modUiStatistics.goalHelp42+''],
  ['Bewaar je positie','<p>Bij een wissel komt de invaller op dezelfde plek. Je mag per team twee spelers wisselen in de hele wedstrijd, inclusief rust en verlenging. Tijdens je eigen beurt kan dit vóór je schot. De bedenktijd verandert pas bij je volgende beurt. Bij ernstige uitval telt een noodwissel mee. Zonder wissel speel je verder met minder spelers. In de rust kun je de posities van je spelers vrij aanpassen.</p>'],
  ['Opstellingen','<p>Maak je eigen opstelling bij Selectie of direct voor een los duel. Stippellijnen tonen vrije routes tussen je eigen schijven naar de middenstip. Bereik, precisie, de tegenstander en de echte balpositie kunnen de zet veranderen. Sleep een schijf of tik twee spelers aan om ze van plek te laten ruilen. Bewaar een variant met of zonder voorkeursspelers. Met de ster zet je hem vooraan in de tactiekbalk.</p><p>Tik onder Tactiek op een opstelling om die klaar te zetten voor de volgende aftrap na een geldig doelpunt of bij een nieuwe helft. Je bedenktijd loopt door. Met Plan wissen trek je de keuze in. Na een doelpunt kun je via Opstelling voor aftrap direct nog een andere kiezen. Van formatie veranderen kost geen wissel.</p>'],
  ['Verlenging en strafschoppen','<p>Bij een gelijke totaalscore in een knock-outduel volgen twee extra helften van vijftien voetbalminuten. Kies je bij een los duel voor Golden Goal, dan beslist het eerste geldige doelpunt in de verlenging de wedstrijd. Blijft het na de verlenging gelijk, dan volgt bij beide spelvormen een strafschoppenserie. Je kunt bij Spelvorm ook direct voor strafschoppen kiezen.</p><p>Beide teams nemen maximaal vijf strafschoppen zolang de serie nog open is. Daarna beslist het eerste ongelijke paar. Pas als alle inzetbare veldspelers hebben geschoten begint hun volgorde opnieuw.</p>'],
 ];
 modal('Zo speel je',btn('firstSteps','Probeer het zelf · 3 min','wide')+'<label>Kies een onderwerp<select id="helpTopic">'+options(chapters.map(([title],i)=>[i,title]),0)+'</select></label><div id="helpBody" aria-live="polite"></div>');
 const show=()=>$('#helpBody').innerHTML=chapters[$('#helpTopic').selectedIndex][1];
 $('#helpTopic').onchange=show;show();
}
const cups16=[['Wereldkampioenschap','',32],['Europees kampioenschap','UEFA',16],['Copa América','CONMEBOL',8],['Afrika Cup','CAF',8],['Azië Cup','AFC',8],['Gold Cup','CONCACAF',8],['Nations League','UEFA',16]];
let cup16=null,group16=0;
const country16=id=>crest(byId[id])+' '+esc(byId[id].name);
const entries16=k=>modDataNations.nations.filter(n=>!cups16[k][1]||n.k===cups16[k][1]).sort((a,b)=>a.n.localeCompare(b.n,'nl')).map(n=>'n'+n.c);
function cupMenu16(k=0){
 const [title,,size]=cups16[k];
 const ids=entries16(k);
 modal('Landentoernooi','<div class="pills15">'+cups16.map(([t],i)=>btn('pickcup:'+i,['WK','EK','Copa América','Afrika Cup','Azië Cup','Gold Cup','Nations League'][i],k===i?'sel':'')).join('')+'</div><h3>'+title+'</h3><p>'+size+' landen · groepen van vier · de beste twee gaan door. Bij een gelijke stand telt het onderlinge resultaat. Blijft de keuze open, dan volgt een beslissingsduel.</p><label>Jouw land<select id="land16">'+options(ids.map(id=>[id,byId[id].name+' · '+byId[id].rating]),ids.includes('nNED')?'nNED':ids[0])+'</select></label><div class="grid"><label>Spelers<select id="local16"><option value="1">Alleen tegen de computer</option><option value="2">Pass & play · deel je scherm</option></select></label><label>Per helft<select id="time16">'+options([['6','30 seconden'],['10','1 minuut'],['16','1½ minuut'],['20','2 minuten'],['25','2½ minuut']],'20')+'</select></label></div><p class="muted">Bij Pass & play bestuurt de tweede speler telkens de tegenstander.</p>'+btn('draw16:'+k,'Loting starten','primary wide'));
}
function draw16(k){
 const [title,,size]=cups16[k],id=$('#land16').value,seed=newSeed(),r=modCoreRandom.random(seed);
 const list=entries16(k).filter(n=>n!==id).sort((a,b)=>byId[b].rating-byId[a].rating);
 const eligible=list.map(n=>[n,byId[n].rating+r()*27]).sort((a,b)=>b[1]-a[1]).slice(0,size-1).map(x=>x[0]);
 const field=[id,...eligible].sort((a,b)=>byId[b].rating-byId[a].rating);
 const count=size/4,groups=Array.from({length:count},()=>[]),games=[];
 for(let i=0;i<4;i++)modCoreRandom.shuffle(field.slice(i*count,(i+1)*count),r).forEach((n,j)=>groups[j].push(n));
 groups.forEach((g,j)=>modWorldCompetitions.rounds(g,false).forEach((pairs,d)=>pairs.forEach(([h,a])=>games.push({h,a,round:d,group:j}))));
 group16=groups.findIndex(g=>g.includes(id));
 return {title,seed,groups,games,id,local:$('#local16').value==='2',duration:+$('#time16').value,round:0};
}
function miniRounds21(c){
 const pending=c.round===2||c.games.some(x=>x.round===c.round&&x.tie21);
 if(!pending)return false;
 const s={day:c.round,seq:c.games.length,fixtures:c.games,tie21:(c.tie21??={})};
 if(c.round===2){
  c.groups.forEach((g,i)=>{
   const games=c.games.filter(f=>f.group===i);
   modWorldCompetitions.resolve21(s,'mini:'+i,cupRows16(c,i),[1,2],[3,4],{type:'intl',code:c.title,source:c.title,label:c.title},games);
  });
 }else modWorldCompetitions.settle21(s);
 for(const game of c.games)if(game.tie21)game.round=game.day;
 return c.games.some(x=>x.tie21&&x.round>c.round);
}

const cupRows16=(c,i)=>modWorldCompetitions.decided21(c,'mini:'+i,modWorldCompetitions.table(c.groups[i],c.games.filter(f=>f.group===i),byId));
const round16=(c,d)=>c.games.some(f=>f.round===d&&f.tie21)?'Beslissingsduels · ronde '+(d-2):d<3?'Groepsfase · ronde '+(d+1):({1:'Finale',2:'Halve finale',4:'Kwartfinale',8:'Achtste finale'})[c.games.filter(f=>f.round===d).length];
const next16=c=>c.games.find(f=>f.round===c.round&&!f.sc&&[f.h,f.a].includes(c.id));
function cupContext16(c,f){
 const fixtures=c.games.map(x=>({h:x.h,a:x.a,type:'intl',code:c.title,day:x.round,stage:x.round,
  group:x.group,ko:x.round>=3,tie21:x.tie21,sc:x.round<f.round?x.sc:null}));
 return [{teams:byId,fixtures,tournaments:[{title:c.title,places:2,count:1}]},fixtures[c.games.indexOf(f)]];
}
function cupMatch16(c,f,controls=[]){
 const m=createMatch(startClub(f.h,c.seed),startClub(f.a,c.seed),{ko:f.round>=3,seed:modCoreRandom.hash(c.seed+'/'+c.games.indexOf(f)),perHalf:c.duration});
 m.recordReplays=[f.h,f.a].includes(c.id);m.occasion=c.title+' · '+round16(c,f.round);
 m.context=modWorldStakes.matchContext(...cupContext16(c,f));
 modWorldOpposition.prepare(m,c,f);
 if(f.round>=3)m.outcomes=[f.h,f.a].map(id=>byId[id].name+(f.tie21?' wint het beslissingsduel':round16(c,f.round)==='Finale'?' wint de titel':' gaat door'));
 return modCoreMatch.setupCoaches(m,controls);
}
function record16(f,m){
 if(m.phase==='done'&&m.measure23){
  f.analysis21=modCoreMatchStats.report21(m);
  if(m.openingGrid)f.openingGrid=m.openingGrid;
  for(const key of ['goals','expected','stats','periods','changes','injuries21','passLog21'])if(m[key])f[key]=m[key];
  if(m.series)f.kicks=m.series.attempts;
  if(m.recordReplays)f.film21=modCoreReplay.pack21(m);
 }
 f.sc=m.score.slice();f.winner=m.winner==null?null:[f.h,f.a][m.winner];if(m.series)f.pens=m.series.goals.slice();
}
async function sim16(m){
 let worker;
 try{
  worker=new Worker('./world/game-round.js',{type:'module'});
  return await new Promise((ok,fail)=>{
   const timer=setTimeout(fail,35000);
   worker.onmessage=e=>{clearTimeout(timer);e.data.match?.phase==='done'?ok(e.data.match):fail()};
   worker.onerror=e=>{clearTimeout(timer);e.preventDefault();fail()};worker.postMessage(m);
  });
 }catch{return modCoreAi.simulate(m)}finally{worker?.terminate()}
}
async function complete16(played){
 const c=structuredClone(cup16),own=next16(c);
 if(c.winner)return;
 if(played&&own)record16(own,played);
 $('#app').innerHTML='<div class="busy" role="status">'+round16(c,c.round)+' wordt gespeeld…</div>';
 const fixtures=c.games.filter(f=>f.round===c.round&&!f.sc);
 for(const f of fixtures){
  const m=cupMatch16(c,f);
  if(f.round<3&&f!==own)m.quick13=true;
  record16(f,await sim16(m));
 }
 if(c.round>=2&&!miniRounds21(c)){
  let ids=[];
  if(c.round===2||c.games.some(x=>x.round===c.round&&x.tie21)){
   for(let j=0;j<c.groups.length;j+=2){
    const a=cupRows16(c,j),b=cupRows16(c,j+1);ids.push(a[0].id,b[1].id,b[0].id,a[1].id);
   }
  }else ids=c.games.filter(f=>f.round===c.round).map(f=>f.winner);
  if(ids.length===1)c.winner=ids[0];
  else for(let j=0;j<ids.length;j+=2)c.games.push({h:ids[j],a:ids[j+1],round:c.round+1});
 }
 if(!c.winner)c.round++;
 await put('cup16',c);cup16=c;await remove('match/cup16');await show16();
}
async function show16(){
 const c=cup16=await read('cup16');if(!c)return home();
 view='cup16';
 const f=next16(c),saved=await read('match/cup16'),live=saved&&saved.cupSeed===c.seed&&saved.round16===c.round;
 const pairing=x=>'<div class="cuprow16"><span>'+country16(x.h)+'</span><b>'+(x.sc?x.sc.join('–'):'vs')+(x.pens?'<small>pen. '+x.pens.join('–')+'</small>':'')+'</b><span>'+country16(x.a)+'</span></div>';
 const actions=c.winner?'<h2>Winnaar · '+country16(c.winner)+'</h2>':f?pairing(f)+'<div class="actions">'+btn('play16',live?'Hervatten':'Zelf spelen','primary')+(live?'':btn('sim16','Simuleren'))+btn('cupAnalysis','Analysecentrum')+'</div>':(c.games.some(x=>x.round===c.round&&x.tie21)?'<p>De beslissingsduels bepalen de plaatsing.</p>':'<p>'+country16(c.id)+' is uitgeschakeld.</p>')+btn('sim16','Volgende ronde volgen','primary');
 let rounds='';
 for(let i=c.round;i>=0;i--){
  const games=c.games.filter(x=>x.round===i&&(x.group==null||x.group===group16));
  rounds+='<h3>'+round16(c,i)+'</h3>'+games.map(x=>pairing(x)+(x.analysis21?btn('review23:'+c.games.indexOf(x),'Analyse bekijken','a21-film'):'')).join('');
 }
 $('#app').innerHTML='<div class="cup16"><div class="actions">'+btn('home','‹ Hoofdmenu')+btn('replace16','Nieuw toernooi')+'</div><section class="panel accent"><small>'+esc(c.title)+' · '+(c.local?'Pass & play':'Solo')+'</small><h2>'+(c.winner?'Eindstand':round16(c,c.round))+'</h2>'+actions+'</section><section class="panel"><div class="pills15">'+c.groups.map((g,i)=>btn('grp16:'+i,String.fromCharCode(65+i),group16===i?'sel':'')).join('')+'</div><table><thead><tr><th>Groep '+String.fromCharCode(65+group16)+'</th><th>G</th><th>Saldo</th><th>P</th></tr></thead><tbody>'+cupRows16(c,group16).map((r,i)=>'<tr class="'+(r.id===c.id?'me':'')+'"><td>'+country16(r.id)+'</td><td>'+r.gp+'</td><td>'+r.gf+'–'+r.ga+'</td><td>'+r.pts+'</td></tr>').join('')+'</tbody></table>'+rounds+'</section></div>';
 scrollTo(0,0);
}
async function play16(){
 const c=cup16,f=next16(c);if(!f)return;
 let state=await read('match/cup16');
 if(!state||state.cupSeed!==c.seed||state.round16!==c.round){
  const controls=c.local?[0,1]:[f.h===c.id?0:1];
  state={cupSeed:c.seed,round16:c.round,m:cupMatch16(c,f,controls),controls};
 }
 await put('match/cup16',state);view='live';
 modUiMatchEffects.attachGroup(state.m,...cupContext16(c,f));
 startLive(state,async s=>{dispose();await complete16(s.m)},show16);
}

// Only new careers and imports can choose another ID. A stale tab must
// never turn a failed update into a new career or replace another save.
async function saveSeparateCareer(id,create){
 for(let n=0;;n++){
  try{return await create(n?id+'-'+n:id)}
  catch(e){if(e.name!=='CareerExistsError')throw e}
 }
}
async function home(){
 delete $('#app').dataset.hub;view='home';const gen=++homeGeneration;
 $('#app').innerHTML='<div class="busy" role="status">Hoofdmenu openen…</div>';
 let match=null,metas=[],savedCup16=null,friends=null;
 try{
  const [all,saved]=await Promise.race([Promise.all([keys(),read('match/free')]),new Promise((_,reject)=>setTimeout(()=>reject(Error('Lokale opslag reageert niet')),6000))]);match=saved;if(all.includes('friends-cup'))friends=await read('friends-cup');if(all.includes('cup16'))savedCup16=await read('cup16');
  metas=(await Promise.all(all.filter(k=>String(k).startsWith('meta/')).map(read))).filter(Boolean);
 }catch{toast('Lokale opslag is niet beschikbaar. Een los duel kan wel starten.')}
 if(view!=='home'||gen!==homeGeneration)return;
 metas.sort((a,b)=>b.updated-a.updated);
 const current=metas[0];
 if(current&&!current.division31)try{const old=await read(current.id);if(old)Object.assign(current,modUiLanding.summary31(old))}catch(error){console.warn('Carrièredetails niet beschikbaar',error.name)}
 if(view!=='home'||gen!==homeGeneration)return;
 $('#app').innerHTML=landing(!!(metas.length||match),current);
 modUiLanding.colour31($('.hero31'),current?.team31);
 window.scrollTo(0,0);
 const saved=(s,i)=>'<div class="save31">'+crest(s.team31||Object.values(byId).find(t=>t.name===s.club))+'<div><b>'+esc(s.club)+'</b><small>'+esc(s.division31||(s.custom?'Eigen competitie':'Carrière'))+' · S'+s.year+'</small></div>'+(i?btn('load:'+esc(s.id),'Open','tiny'):'<small>Actief</small>')+btn('delete:'+esc(s.id)+':'+(s.revision44??0),'Verwijder','tiny')+'</div>';
 $('#saves').innerHTML='<div class="headline31"><h2>Opgeslagen</h2>'+btn('import','Back-up importeren','tiny')+'</div>'+
 (match?'<div class="save31"><div><b>'+esc(match.m.teams[0].name)+' – '+esc(match.m.teams[1].name)+'</b><small>Los duel · '+match.m.score.join('–')+'</small></div>'+btn('resumefree','Hervatten','tiny')+'</div>':'')+
 (metas.length?'<details><summary>'+metas.length+(metas.length===1?' carrière':' carrières')+' beheren</summary>'+metas.map(saved).join('')+'</details>':!match?'<small>Je voortgang wordt op dit apparaat bewaard.</small>':'');
 if(friends)$('[data-act="friendsCup"] small').textContent=friends.winner!=null?'Eindstand bekijken':'Hervatten · '+friends.players.length+' spelers';
 if(savedCup16){
  const tile=$('[data-act="setup:cup16"]');
  if(tile)tile.innerHTML=modUiNavigation.icon('Competities')+'<span>'+esc(savedCup16.title)+'<small>'+country16(savedCup16.id)+' · '+(savedCup16.winner?'Eindstand':'Hervatten')+'</small></span><i>›</i>';
 }
 clearTimeout(window.bootTimer);installArea();

}
const startClub=(id,seed)=>teamFrom(byId[id],seed);
function freeLive(s){
 view='live';startLive(s,async s=>{
  const [a,b]=s.m.teams,score=s.m.score.slice();await remove('match/free');dispose();await home();
  modal(s.m.resolution==='Golden Goal'?'Eindstand · Golden Goal':'Eindstand',(s.m.directSeries?'<div class="pair">'+crest(a)+'<b>'+esc(a.name)+' '+score.join(' – ')+' '+esc(b.name)+'</b>'+crest(b)+'</div>':'')+(s.m.series?'<p>'+esc(s.m.teams[s.m.winner].name)+' wint '+s.m.series.goals.join('–')+' na strafschoppen.</p>':'')+(s.m.directSeries?shootoutReport(s.m.series?.attempts,[a.name,b.name]):matchDetail(s.m,[a.name,b.name]))+'<div class="actions">'+btn('replay:'+a.id+':'+b.id,'Revanche','primary')+btn('close','Speelkamer')+'</div>');freeLive.last=s;modUiReview.bindFilm21(s.m);
 },home);
}
function launchFree(mode,h,a,perHalf=20,level=null,plans=[],rule='match',relaxed=false){
 const penalties=rule==='pen';
 const seed=newSeed(),ta=startClub(h,seed),tb=startClub(a,seed+7);
 if(!penalties)for(const [s,t] of [ta,tb].entries()){
  const plan=plans?.[s];
  if(modCoreFormations.legal(plan?.points)){t.formation=plan.points;t.shapeName22=plan.name}
 }
 const m=createMatch(ta,tb,{seed,perHalf,penalties,ko:rule==='ko'||rule==='golden',goldenGoal:rule==='golden',first:mode==='training'?0:undefined});
 if(relaxed&&!penalties)m.relaxedAim=true;
 const controls=mode==='local'||mode==='training'?[0,1]:[0];
 if(!penalties&&mode==='quick')modCoreMatch.setupCoaches(m,controls);
 m.directSeries=penalties;freeLive({m,controls,lab:mode==='training',level});
 if(mode==='training')liveAction('labreset');
}
function config(type){
 setup=type;
 if(type==='career'){modal('Nieuwe carrière',btn('newavailable','Zonder club beginnen','wide')+pickTeam('homeclub','Jouw club',null,false)+'<div hidden id="careerChoice">'+btn('previewClub','Bekijk de uitdaging','wide')+'<div role="status"></div>'+btn('newcareer','Carrière starten','primary wide')+'</div>');return}
 const first=34*(newSeed()%8),other=34*((first/34+1+newSeed()%7)%8);
 if(type==='custom'){
  chosen=[first,first+1,other,other+1].map(i=>clubs[i].id);customSheet();return;
 }
 const pick=(title,field,index)=>pickTeam(field,title,clubs[index].id);
 modal(({quick:'Losse wedstrijd',local:'Pass & play',training:'Oefenveld'})[type],
 (type==='training'?'<button type="button" id="measureShots"><b>Meet je schot</b><span>50 vaste doelen · alleen op dit toestel</span></button>':'')+pick('Thuis','homeclub',first)+pick('Uit','awayclub',other)+
 '<div class="grid"><label>Wedstrijdlengte<select id="length">'+options([['6','Kort · 2 × 30 sec'],['10','2 × 1 min'],['16','2 × 1½ min'],['20','2 × 2 min'],['25','2 × 2½ min']],'20')+'</select></label><label>Thuisformatie<select id="form">'+options([['club','Clubformatie'],...Object.keys({...forms,...modUiSubstitutions.library21()}).map(n=>[n,n])],'club')+'</select></label></div>'+
 (type!=='training'?'<label>Spelvorm<select id="dueltype"><option value="match">Wedstrijd</option><option value="ko">Knock-out</option><option value="golden">Golden Goal</option><option value="pen">Strafschoppen</option></select></label>':'')+(type==='quick'?'<label>Tegenstander<select id="level">'+options([['club','Clubtrainer'],['40','Lerend · 40'],['52','Gevorderd · 52'],['65','Ervaren · 65'],['80','Sterk · 80'],['92','Expert · 92']],'club')+'</select></label>':'')+
 '<label class="ease"><input type="checkbox" id="relaxed"> Rustige stand · '+(type==='training'?'De wedstrijdklok staat stil bij het richten. Je hebt hier al onbeperkt tijd per beurt.':'Beide teams krijgen de helft meer bedenktijd per beurt. De wedstrijdklok loopt door.')+'</label>'+btn('newfree',type==='training'?'Oefenveld openen':'Naar de aftrap','primary'));
 if(type==='training')$('#measureShots').onclick=modUiShotMeasurement.open;
 const level=$('#level');
 if(level){
  const help=document.createElement('p');
  help.id='levelHelp';help.setAttribute('aria-live','polite');level.setAttribute('aria-describedby',help.id);
  level.parentElement.after(help);
  const explain=()=>help.textContent=({
   club:'De clubtrainer leest het veld en zoekt zetten met de vaardigheden van deze club en trainer.',
   40:'Lerend ziet posities grover en bekijkt vooral de eenvoudige schoten.',
   52:'Gevorderd verkent meer snijhoeken en kijkt vaker naar een mogelijk antwoord.',
   65:'Ervaren ziet posities scherper en vergelijkt meer schoten en mogelijke tegenzetten.',
   80:'Sterk verkent ook de volgende zet na een tegenaanval en vergelijkt meer routes.',
   92:'Expert schat posities nauwkeurig in en rekent verder vooruit. Ook deze trainer ziet het veld niet perfect.'
  })[level.value]+' Ook de computer kan misrichten. De spreiding is voorlopig geschat. Jouw schot krijgt geen extra afwijking.';
  level.addEventListener('change',explain);explain();
 }
 const menus={...forms,...modUiSubstitutions.library21()};
 const form=$('#form'),parent=form.closest('.grid');
 parent.after(form.parentElement);modUiSubstitutions.setupEditor(form,menus);
 if(type==='local'){
  const dest=$('#dueltype').parentElement;
  dest.insertAdjacentHTML('beforebegin','<label>Uitformatie<select id="away21">'+form.innerHTML+'</select></label>');
  modUiSubstitutions.setupEditor($('#away21'),menus);
 }
 const duel=$('#dueltype');
 if(duel){
  const launch=$('[data-act="newfree"]');
  parent.prepend(duel.parentElement);
  parent.classList.add('modeSetup21');
  const hint=document.createElement('small');
  parent.after(hint);
  const paintMode=()=>{
   hint.textContent=duel.value==='golden'?'Bij gelijkspel wint het eerste doelpunt in de verlenging. Blijft het gelijk, dan volgen strafschoppen.':duel.value==='ko'?'Bij gelijkspel volgt een volledige verlenging en zo nodig een strafschoppenserie.':'';
   if(duel.value==='pen'&&level)hint.textContent='Bij strafschoppen telt de speler die schiet of keept. Het leesniveau geldt alleen voor het veldspel. Ook de computer kan misrichten.';
   hint.hidden=!hint.textContent;
   const penalties=duel.value==='pen';
   for(const node of document.querySelectorAll('#sheet .formSel21,#sheet label:has(#length),#sheet .ease,#sheet #levelHelp,#sheet label:has(#level)'))node.hidden=penalties;
   launch.textContent=penalties?'Naar de strafschoppen':'Naar de aftrap';
  };
  duel.addEventListener('change',paintMode);paintMode()
 }
}
function customSheet(){
 modal('Eigen competitie','<p>Kies vier, zes of acht clubs. De eerste club bestuur je zelf. Iedereen speelt een thuis- en een uitwedstrijd.</p>'+pickTeam('addition','Toevoegen',clubs.find(t=>!chosen.includes(t.id)).id,false)+btn('addclub','Club toevoegen','tiny')+chosen.map((id,i)=>'<div class="row">'+crest(byId[id])+'<span class="grow">'+esc(byId[id].name)+(i===0?' · jij':'')+'</span>'+btn('removeclub:'+i,'×','tiny')+'</div>').join('')+btn('newcustom','Competitie starten','primary'));
}
async function load(id){
 const w=await read(id);if(!validWorld(w))throw Error('Deze carrière kan niet worden geopend');view='career';await openCareer(w);
}
async function importer(){
 const input=document.createElement('input');input.type='file';input.accept='.json,.gz,application/gzip,application/json';
 input.onchange=async()=>{try{
 const x=await readBackupFile(input.files[0]);
 await saveSeparateCareer('ssl-'+newSeed()+'-import',id=>importBackup(x,id));await home();toast('Back-up geïmporteerd als aparte carrière');
 }catch(e){
   toast(e.name==='QuotaExceededError'?'Te weinig opslagruimte om de back-up te openen. Je bestaande carrière blijft bewaard.':
    e.name==='SyntaxError'||e.name==='TypeError'?'Ongeldige carrière. Het bestand is beschadigd of onvolledig.':e.message);
  }};input.click();
}
let locked=false,pendingView=null;
function guard16(){
 if((liveState()||view==='career'||view==='cup16')&&!history.state?.ssl16)history.pushState({ssl16:true},'');
}
window.addEventListener('popstate',async()=>{
 if($('#sheet').open){const d=$('#sheet');if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();guard16();return}
 if($('#inline31')?.guard31){guard16();$('#inline31').guard31(()=>careerAction('back15'));return}
 if(locked){guard16();return}
 if(liveState()){await liveAction('pause');guard16();return}
 if(view==='career'){
  if($('.head15')||$('.nav15 [aria-current]')?.dataset.act!=='tab:Overzicht'){await careerAction('back15');guard16();return}
  await home();return
 }
 if(view==='cup16')await home();
});
document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-act]');if(!button)return;
 const mount=$('#inline31');
 if(!locked&&mount?.guard31&&!$('#sheet').open&&!mount.contains(button)&&!button.dataset.act.startsWith('player:')&&!button.proceed31){
  mount.guard31(()=>{button.proceed31=true;button.click();delete button.proceed31});return
 }
 if(locked){
  if((view==='career'&&button.dataset.act.startsWith('tab:'))||button.dataset.act==='home')pendingView=button.dataset.act;
  return;
 }
 const action=button.dataset.act,[k,v,z]=action.split(':'),d=$('#sheet');
 locked=true;document.body.setAttribute('aria-busy','true');
 try{
 if(k==='close'){d.close();return}
 if(k==='help'){help();return}
 if(k==='tacticsLab'){
  const w=view==='career'?getW():null;
  const club=w?.teams?.[w.club];
  modUiTacticsLab.open(club?modCoreFormations.teamForm(club):null);return
 }
 if(k==='friendsCup'){await modUiFriendsCup.show();return}
 if(k==='newFriends'){modUiFriendsCup.setup(true);return}
 if(k==='drawFriends'){await modUiFriendsCup.start();return}
 if(k==='playFriends'){
  await modUiFriendsCup.play(async()=>{await home();await modUiFriendsCup.show()});
  if(liveState())view='live';return
 }
 if(k==='firstSteps'){modUiFirstSteps.open();return}
 if(liveState()&&await liveAction(action))return;
 if(k==='home'){await home();return}
 if(view==='career'&&await careerAction(action,false,button))return;
 if(k==='setup'&&v==='cup16'){
 const c=await read('cup16');if(c){group16=c.groups.findIndex(g=>g.includes(c.id));await show16()}else cupMenu16();return}
 if(k==='replace16'){modal('Nieuw landentoernooi','<p>Bij de volgende loting vervang je dit toernooi. Je carrières en losse wedstrijd blijven bewaard.</p>'+btn('pickcup:0','Kies een toernooi','primary'));return}
 if(k==='pickcup'){cupMenu16(+v);return}
 if(k==='draw16'){const c=draw16(+v);await put('cup16',c);d.close();await show16();return}
 if(k==='grp16'){group16=+v;await show16();return}
 if(k==='review23'){
  const f=cup16?.games?.[Number(v)];if(!f?.analysis21)return;
  const report=()=>{modal('Landentoernooi · '+f.sc.join('–'),matchDetail(f,[f.h,f.a].map(id=>byId[id].name)));modUiReview.bindFilm21(f,report)};report();return
 }
 if(k==='cupAnalysis'){
  const f=next16(cup16);
  if(f)modUiOpposition.show(cup16,f,f.h===cup16.id?f.a:f.h);
  return
 }
 if(k==='sim16'){await complete16();return}
 if(k==='play16'){await play16();return}
 if(k==='setup'){config(v);return}
 if(pickerAction(button,k,v,z)){
  const choice=$('#careerChoice');
  if(choice&&k==='pickteam'&&choice.preview?.club!==v){
   choice.preview=null;choice.querySelector('[role=status]').replaceChildren();$('[data-act="previewClub"]').hidden=false;
  }
  return;
 }
 if(k==='previewClub'){
  const chosen=$('#homeclub').value,choice=$('#careerChoice');
  if(!choice||!byId[chosen])return;
  const result=choice.querySelector('[role=status]');
  result.textContent='Selectie, verwachtingen en begroting ophalen…';
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(!choice.isConnected||!d.open)return;
  // A preview and a subsequent start share one world. No save on preview.
  const preview=createWorld(chosen,choice.seed??=newSeed());
  modWorldCoachTalk.first(preview);
  result.innerHTML=modUiClubStart.challenge(preview,preview.teams[chosen]);
  if(!choice.previewCleanup){d.addEventListener('close',()=>{choice.preview=null},{once:true});choice.previewCleanup=true}
  choice.preview=preview;button.hidden=true;
  return;
 }
 if(k==='replay'){d.close();const s=freeLive.last;launchFree(s.controls.length===2?'local':'quick',v,z,s.m.perHalf,s.level,null,s.m.directSeries?'pen':s.m.goldenGoal?'golden':s.m.ko?'ko':'match',s.m.relaxedAim);return}
 if(k==='newfree'){
 const a=$('#homeclub').value,b=$('#awayclub').value;if(a===b){toast('Kies twee verschillende teams');return}
 const len=+$('#length').value,lv=$('#level')?.value;const plans=[$('#form').plan33,$('#away21')?.plan33],rule=$('#dueltype')?.value,relaxed=$('#relaxed').checked;d.close();launchFree(setup,a,b,len,lv&&lv!=='club'?+lv:null,plans,rule,relaxed);return
 }
 if(k==='newcareer'||k==='newcustom'||k==='newavailable'){
 if(k==='newcareer'&&!byId[$('#homeclub').value])return;
 if(k==='newcustom'&&![4,6,8].includes(chosen.length)){toast('Kies vier, zes of acht clubs');return}
 const id=k==='newavailable'?null:k==='newcustom'?chosen[0]:$('#homeclub').value;
 const choice=k==='newcareer'?$('#careerChoice'):null;
 const w=choice?.preview?.club===id?choice.preview:createWorld(id,choice?.seed??newSeed(),k==='newcustom'?chosen:null);
 if(k==='newcareer'&&!w.private21?.first34)modWorldCoachTalk.first(w);
 try{await saveSeparateCareer(w.id,id=>{w.id=id;return saveWorld(w,false,null,true)})}catch(error){modUiSaves.failure(error,w,null);return}
 const firstGuide=k==='newcareer'&&!modUiSaves.preferences('welcome').seen;
 if(firstGuide)modUiSaves.change('welcome',{seen:true});
 d.close();view='career';await openCareer(w,'Overzicht',firstGuide);return
 }
 if(k==='addclub'){const id=$('#addition').value;if(chosen.length<8&&!chosen.includes(id))chosen.push(id);customSheet();return}
 if(k==='removeclub'){chosen.splice(+v,1);customSheet();return}
 if(k==='load'){await load(v);return}
 if(k==='delete'){modal('Carrière verwijderen','<p>Deze opgeslagen carrière en de bijbehorende wedstrijd worden gewist.</p><div class="actions">'+btn('close','Annuleren')+btn('confirmdelete:'+v+':'+z,'Verwijderen','danger')+'</div>');return}
 if(k==='confirmdelete'){
  try{await deleteWorld(v,Number(z));modUiSaves.forget(v)}
  catch(e){d.close();await home();toast(e.message);return}
  d.close();await home();return
 }
 if(k==='resumefree'){const s=await read('match/free');if(s)freeLive(s);return}
 if(k==='import'){await importer();return}
 }catch(error){if(!error?.saveHandled){console.error(error);toast(error.message||'Actie kon niet worden afgerond')}}
 finally{
  locked=false;document.body.removeAttribute('aria-busy');guard16();
  if(pendingView){
   const destination=pendingView;pendingView=null;
   if(destination==='home'&&!d.open&&!liveState())document.querySelector('[data-act=home]')?.click();
   else if(view==='career'&&!d.open)$('#app')?.querySelector('[data-act="'+CSS.escape(destination)+'"]')?.click();
  }
 }
});
home().catch(error=>toast('Lokale opslag niet beschikbaar · '+error.message));

// Keep native editing and accessibility controls available in forms.
for(const type of ['contextmenu','selectstart','dragstart']){
 document.addEventListener(type,event=>{
  if(!event.target.closest?.('input,textarea,select,[contenteditable="true"]'))event.preventDefault();
 });
}

return {};
})();
