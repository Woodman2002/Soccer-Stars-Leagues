// ui/audio.js
const modUiAudio=(()=>{
const paths={
 applause:new URL('../assets/sound/applause.mp3',import.meta.url),
 booWhistles:new URL('../assets/sound/booWhistles.mp3',import.meta.url),
 smallBed:new URL('../assets/sound/smallBed.mp3',import.meta.url),
 fullBed:new URL('../assets/sound/fullBed.mp3',import.meta.url),
 localGoal:new URL('../assets/sound/localGoal.mp3',import.meta.url),
 smallGoal:new URL('../assets/sound/smallGoal.mp3',import.meta.url),
 penaltySave:new URL('../assets/sound/penaltySave.mp3',import.meta.url),
 lateGoal:new URL('../assets/sound/lateGoal.mp3',import.meta.url),
 benfica:new URL('../assets/sound/benfica.mp3',import.meta.url),
 unionBerlin:new URL('../assets/sound/unionBerlin.mp3',import.meta.url),
 kaiserslautern:new URL('../assets/sound/kaiserslautern.mp3',import.meta.url),
 koeln:new URL('../assets/sound/koeln.mp3',import.meta.url),
 frankfurt:new URL('../assets/sound/frankfurt.mp3',import.meta.url),
 dortmund:new URL('../assets/sound/dortmund.mp3',import.meta.url),
 charleroi:new URL('../assets/sound/charleroi.mp3',import.meta.url),
 gent:new URL('../assets/sound/gent.mp3',import.meta.url),
 unionSG:new URL('../assets/sound/unionSG.mp3',import.meta.url),
 mechelen:new URL('../assets/sound/mechelen.mp3',import.meta.url),
 beerschot:new URL('../assets/sound/beerschot.mp3',import.meta.url),
 sunderland:new URL('../assets/sound/sunderland.mp3',import.meta.url),
 palace:new URL('../assets/sound/palace.mp3',import.meta.url),
 westHam:new URL('../assets/sound/westHam.mp3',import.meta.url),
 arsenal:new URL('../assets/sound/arsenal.mp3',import.meta.url),
 leeds:new URL('../assets/sound/leeds.mp3',import.meta.url),
 newcastle:new URL('../assets/sound/newcastle.mp3',import.meta.url),
 gladbach:new URL('../assets/sound/gladbach.mp3',import.meta.url),
 werder:new URL('../assets/sound/werder.mp3',import.meta.url),
 juve:new URL('../assets/sound/juve.mp3',import.meta.url),
 bayern:new URL('../assets/sound/bayern.mp3',import.meta.url),
 vitoriaSC:new URL('../assets/sound/vitoriaSC.mp3',import.meta.url),
 porto:new URL('../assets/sound/porto.mp3',import.meta.url),
 sporting:new URL('../assets/sound/sporting.mp3',import.meta.url),
 braga:new URL('../assets/sound/braga.mp3',import.meta.url),
 bilbao:new URL('../assets/sound/bilbao.mp3',import.meta.url),
 sevilla:new URL('../assets/sound/sevilla.mp3',import.meta.url),
 barca:new URL('../assets/sound/barca.mp3',import.meta.url),
 betis:new URL('../assets/sound/betis.mp3',import.meta.url),
 atletico:new URL('../assets/sound/atletico.mp3',import.meta.url),
 atalanta:new URL('../assets/sound/atalanta.mp3',import.meta.url),
 lazio:new URL('../assets/sound/lazio.mp3',import.meta.url),
 inter:new URL('../assets/sound/inter.mp3',import.meta.url),
 milan:new URL('../assets/sound/milan.mp3',import.meta.url),
 napoli:new URL('../assets/sound/napoli.mp3',import.meta.url),
 nantes:new URL('../assets/sound/nantes.mp3',import.meta.url),
 lyon:new URL('../assets/sound/lyon.mp3',import.meta.url),
 asse:new URL('../assets/sound/asse.mp3',import.meta.url),
 psg:new URL('../assets/sound/psg.mp3',import.meta.url),
 lens:new URL('../assets/sound/lens.mp3',import.meta.url),
 magdeburg:new URL('../assets/sound/magdeburg.mp3',import.meta.url),
 bochum:new URL('../assets/sound/bochum.mp3',import.meta.url),
 hertha:new URL('../assets/sound/hertha.mp3',import.meta.url),
 stuttgart:new URL('../assets/sound/stuttgart.mp3',import.meta.url),
 nuernberg:new URL('../assets/sound/nuernberg.mp3',import.meta.url),
 rayo:new URL('../assets/sound/rayo.mp3',import.meta.url),
 valencia:new URL('../assets/sound/valencia.mp3',import.meta.url),
 palermo:new URL('../assets/sound/palermo.mp3',import.meta.url),
 genoa:new URL('../assets/sound/genoa.mp3',import.meta.url),
 fiorentina:new URL('../assets/sound/fiorentina.mp3',import.meta.url),
 portsmouth:new URL('../assets/sound/portsmouth.mp3',import.meta.url),
 forest:new URL('../assets/sound/forest.mp3',import.meta.url),
 everton:new URL('../assets/sound/everton.mp3',import.meta.url),
 villa:new URL('../assets/sound/villa.mp3',import.meta.url),
 chelsea:new URL('../assets/sound/chelsea.mp3',import.meta.url),
 manCity:new URL('../assets/sound/manCity.mp3',import.meta.url),
 strasbourg:new URL('../assets/sound/strasbourg.mp3',import.meta.url),
 bastia:new URL('../assets/sound/bastia.mp3',import.meta.url),
 stvv:new URL('../assets/sound/stvv.mp3',import.meta.url),
 hsv:new URL('../assets/sound/hsv.mp3',import.meta.url),
 stPauli:new URL('../assets/sound/stPauli.mp3',import.meta.url),
 genk:new URL('../assets/sound/genk.mp3',import.meta.url),
 antwerp:new URL('../assets/sound/antwerp.mp3',import.meta.url),
 roma:new URL('../assets/sound/roma.mp3',import.meta.url),
 rkc:new URL('../assets/sound/rkc.mp3',import.meta.url),
 almere:new URL('../assets/sound/almere.mp3',import.meta.url),
 eindhoven:new URL('../assets/sound/eindhoven.mp3',import.meta.url),
 oss:new URL('../assets/sound/oss.mp3',import.meta.url),
 volendam:new URL('../assets/sound/volendam.mp3',import.meta.url),
 fortuna:new URL('../assets/sound/fortuna.mp3',import.meta.url),
 mvv:new URL('../assets/sound/mvv.mp3',import.meta.url),
 feyenoordVandaag:new URL('../assets/sound/feyenoordVandaag.mp3',import.meta.url),
 dordrecht:new URL('../assets/sound/dordrecht.mp3',import.meta.url),
 excelsior:new URL('../assets/sound/excelsior.mp3',import.meta.url),
 emmen:new URL('../assets/sound/emmen.mp3',import.meta.url),
 standard:new URL('../assets/sound/standard.mp3',import.meta.url),
 anderlecht:new URL('../assets/sound/anderlecht.mp3',import.meta.url),
 brugge:new URL('../assets/sound/brugge.mp3',import.meta.url),
 vvv:new URL('../assets/sound/vvv.mp3',import.meta.url),
 denBosch:new URL('../assets/sound/denBosch.mp3',import.meta.url),
 pec:new URL('../assets/sound/pec.mp3',import.meta.url),
 heerenveen:new URL('../assets/sound/heerenveen.mp3',import.meta.url),
 utrecht:new URL('../assets/sound/utrecht.mp3',import.meta.url),
 eagles:new URL('../assets/sound/eagles.mp3',import.meta.url),
 cambuur:new URL('../assets/sound/cambuur.mp3',import.meta.url),
 psvBoeren:new URL('../assets/sound/psvBoeren.mp3',import.meta.url),
 schalke:new URL('../assets/sound/schalke.mp3',import.meta.url),
 nec:new URL('../assets/sound/nec.mp3',import.meta.url),
 spurs:new URL('../assets/sound/spurs.mp3',import.meta.url),
 manUtd:new URL('../assets/sound/manUtd.mp3',import.meta.url),
 groningen:new URL('../assets/sound/groningen.mp3',import.meta.url),
 heracles:new URL('../assets/sound/heracles.mp3',import.meta.url),
 helmond:new URL('../assets/sound/helmond.mp3',import.meta.url),
 vitesse:new URL('../assets/sound/vitesse.mp3',import.meta.url),
 graafschap:new URL('../assets/sound/graafschap.mp3',import.meta.url),
 uitbarsting:new URL('../assets/sound/uitbarsting.mp3',import.meta.url),
 stadiongoal:new URL('../assets/sound/stadiongoal.mp3',import.meta.url),
 misEen:new URL('../assets/sound/misEen.mp3',import.meta.url),
 misTwee:new URL('../assets/sound/misTwee.mp3',import.meta.url),
 schaam:new URL('../assets/sound/schaam.mp3',import.meta.url),
 psv:new URL('../assets/sound/psv.mp3',import.meta.url),
 feyenoord:new URL('../assets/sound/feyenoord.mp3',import.meta.url),
 ajaxZang:new URL('../assets/sound/ajaxZang.mp3',import.meta.url),
 spartaMars:new URL('../assets/sound/spartaMars.mp3',import.meta.url),
 telstar:new URL('../assets/sound/telstar.mp3',import.meta.url),
 ado:new URL('../assets/sound/ado.mp3',import.meta.url),
 az:new URL('../assets/sound/az.mp3',import.meta.url),
 nac:new URL('../assets/sound/nac.mp3',import.meta.url),
 willemII:new URL('../assets/sound/willemII.mp3',import.meta.url),
 twenteVak:new URL('../assets/sound/twenteVak.mp3',import.meta.url),
 twenteStad:new URL('../assets/sound/twenteStad.mp3',import.meta.url),
 twenteHel:new URL('../assets/sound/twenteHel.mp3',import.meta.url),
 twenteTrom:new URL('../assets/sound/twenteTrom.mp3',import.meta.url),
 liverpool:new URL('../assets/sound/liverpool.mp3',import.meta.url),
 dresden:new URL('../assets/sound/dresden.mp3',import.meta.url),
 realMadrid:new URL('../assets/sound/realMadrid.mp3',import.meta.url),
 marseille:new URL('../assets/sound/marseille.mp3',import.meta.url),
 tribune:new URL('../assets/sound/tribune.mp3',import.meta.url),
 thuis:new URL('../assets/sound/thuis.mp3',import.meta.url),
 uit:new URL('../assets/sound/uit.mp3',import.meta.url),
 rodaTrom:new URL('../assets/sound/rodaTrom.mp3',import.meta.url),
 rodaKlap:new URL('../assets/sound/rodaKlap.mp3',import.meta.url),
 rodaForza:new URL('../assets/sound/rodaForza.mp3',import.meta.url),
 rodaKoor:new URL('../assets/sound/rodaKoor.mp3',import.meta.url),

 rodaGoal:new URL('../assets/sound/rodaGoal.mp3',import.meta.url),
 rodaMarkt:new URL('../assets/sound/rodaMarkt.mp3',import.meta.url),
 awayGoal:new URL('../assets/sound/awayGoal.mp3',import.meta.url),
 ball:new URL('../assets/sound/ball.mp3',import.meta.url),
 bed:new URL('../assets/sound/bed.mp3',import.meta.url),
 disc:new URL('../assets/sound/disc.mp3',import.meta.url),
 finish:new URL('../assets/sound/finish.mp3',import.meta.url),
 fluiten:new URL('../assets/sound/fluiten.mp3',import.meta.url),
 goal:new URL('../assets/sound/goal.mp3',import.meta.url),
 miss:new URL('../assets/sound/miss.mp3',import.meta.url),
 near:new URL('../assets/sound/near.mp3',import.meta.url),
 post:new URL('../assets/sound/post.mp3',import.meta.url),
 roar:new URL('../assets/sound/roar.mp3',import.meta.url),
 save:new URL('../assets/sound/save.mp3',import.meta.url),
 shot:new URL('../assets/sound/shot.mp3',import.meta.url),
 stands:new URL('../assets/sound/stands.mp3',import.meta.url),
 whistle:new URL('../assets/sound/whistle.mp3',import.meta.url)
};
const clips={applause:.34,booWhistles:.32,localGoal:.9,smallGoal:.9,lateGoal:.94,penaltySave:.46,uitbarsting:.9,stadiongoal:.9,misEen:.39,misTwee:.36,schaam:.17,thuis:.87,uit:.75,tribune:.15,roar:.80,save:.27,finish:.22,disc:.20,post:.38,miss:.28,stands:.06,bed:.15,goal:.87,awayGoal:.75,near:.33,shot:.47,ball:.72,whistle:.21,fluiten:.31};
const audience=new Set(['applause','booWhistles','penaltySave','bed','goal','awayGoal','near','fluiten','save','roar','miss','stands']);
let bedKey='bed',lastCheer,lastMiss,chant,epoch=0,goalSequence=0;
let engine,master,crowd,enabled=true,crowdLevel=2,effectsLevel=2,songsEnabled=true,lastHit=0,reaction;
const banks=new WeakMap(),playing=new Set();const output21=new WeakMap();
try{
 enabled=localStorage.getItem('ssl-sound')!=='off';
 const volume=key=>{const v=localStorage.getItem(key);return ['0','1','2'].includes(v)?+v:2};
 crowdLevel=volume('ssl-terrace');effectsLevel=volume('ssl-effects');
 songsEnabled=localStorage.getItem('ssl-club-songs')!=='off';
}catch{}
const levels=['uit','zacht','normaal'];
const crowdLabel=()=>levels[crowdLevel],effectsLabel=()=>levels[effectsLevel];
function savePreference(key,value){
 try{localStorage.setItem(key,value);return true}catch{return false}
}
function cycleEffects(){
 effectsLevel=(effectsLevel+1)%3;
 return savePreference('ssl-effects',effectsLevel);
}
function toggleSongs(){
 songsEnabled=!songsEnabled;
 if(!songsEnabled)stopSong();
 return savePreference('ssl-club-songs',songsEnabled?'on':'off');
}
function resetSound(){
 crowdLevel=effectsLevel=2;songsEnabled=true;
 if(!enabled){enabled=true;unlockSound()}
 return [savePreference('ssl-terrace',2),savePreference('ssl-effects',2),
  savePreference('ssl-sound','on'),savePreference('ssl-club-songs','on')].every(Boolean);
}
const soundOn=()=>enabled;
function cycleCrowd(){
 crowdLevel=(crowdLevel+1)%3;if(!crowdLevel){goalSequence++;lastCrowdCue49++;releaseReaction();stopSong()}
 return savePreference('ssl-terrace',crowdLevel)
}
const homeSounds=new Map([
 ['c238',{songs:['benfica']}],
 ['c81',{songs:['unionBerlin']}],
 ['c88',{songs:['kaiserslautern']}],
 ['c82',{songs:['koeln']}],
 ['c74',{songs:['frankfurt']}],
 ['c69',{songs:['dortmund']}],
 ['c209',{songs:['charleroi']}],
 ['c208',{songs:['gent']}],
 ['c204',{songs:['unionSG']}],
 ['c213',{songs:['mechelen']}],
 ['c219',{songs:['beerschot']}],
 ['c52',{songs:['sunderland']}],
 ['c46',{songs:['palace']}],
 ['c50',{songs:['westHam']}],
 ['c34',{songs:['arsenal']}],
 ['c48',{songs:['leeds']}],
 ['c41',{songs:['newcastle']}],
 ['c78',{songs:['gladbach']}],
 ['c76',{songs:['werder']}],
 ['c139',{songs:['juve']}],
 ['c68',{songs:['bayern']}],
 ['c243',{songs:['vitoriaSC']}],
 ['c240',{songs:['porto']}],
 ['c239',{songs:['sporting']}],
 ['c241',{songs:['braga']}],
 ['c107',{songs:['bilbao']}],
 ['c112',{songs:['sevilla']}],
 ['c102',{songs:['barca']}],
 ['c105',{songs:['betis']}],
 ['c104',{songs:['atletico']}],
 ['c143',{songs:['atalanta']}],
 ['c142',{songs:['lazio']}],
 ['c136',{songs:['inter']}],
 ['c138',{songs:['milan']}],
 ['c140',{songs:['napoli']}],
 ['c187',{songs:['nantes']}],
 ['c173',{songs:['lyon']}],
 ['c185',{songs:['asse']}],
 ['c170',{songs:['psg']}],
 ['c175',{songs:['lens']}],
 ['c95',{songs:['magdeburg']}],
 ['c92',{songs:['bochum']}],
 ['c84',{songs:['hertha']}],
 ['c72',{songs:['stuttgart']}],
 ['c91',{songs:['nuernberg']}],
 ['c111',{songs:['rayo']}],
 ['c109',{songs:['valencia']}],
 ['c156',{songs:['palermo']}],
 ['c147',{songs:['genoa']}],
 ['c145',{songs:['fiorentina']}],
 ['c61',{songs:['portsmouth']}],
 ['c47',{songs:['forest']}],
 ['c45',{songs:['everton']}],
 ['c38',{songs:['villa']}],
 ['c37',{songs:['chelsea']}],
 ['c35',{songs:['manCity']}],
 ['c177',{songs:['strasbourg']}],
 ['c202',{songs:['bastia']}],
 ['c210',{songs:['stvv']}],
 ['c83',{songs:['hsv']}],
 ['c89',{songs:['stPauli']}],
 ['c207',{songs:['genk']}],
 ['c211',{songs:['antwerp']}],
 ['c137',{songs:['roma']}],
 ['c21',{songs:['rkc']}],
 ['c20',{songs:['almere']}],
 ['c31',{songs:['eindhoven']}],
 ['c30',{songs:['oss']}],
 ['c19',{songs:['volendam']}],
 ['c11',{songs:['fortuna']}],
 ['c32',{songs:['mvv']}],
 ['c29',{songs:['dordrecht']}],
 ['c14',{songs:['excelsior']}],
 ['c25',{songs:['emmen']}],
 ['c212',{songs:['standard']}],
 ['c206',{songs:['anderlecht']}],
 ['c205',{songs:['brugge']}],
 ['c28',{songs:['vvv']}],
 ['c27',{songs:['denBosch']}],
 ['c12',{songs:['pec']}],
 ['c7',{songs:['heerenveen']}],
 ['c6',{songs:['utrecht']}],
 ['c8',{songs:['eagles']}],
 ['c15',{songs:['cambuur']}],
 ['c87',{songs:['schalke']}],
 ['c5',{songs:['nec']}],
 ['c40',{songs:['spurs']}],
 ['c39',{songs:['manUtd']}],
 ['c10',{songs:['groningen']}],
 ['c13',{songs:['heracles']}],
 ['c33',{songs:['helmond']}],
 ['c26',{songs:['vitesse']}],
 ['c24',{songs:['graafschap']}],
 ['c0',{songs:['psv','psvBoeren']}],
 ['c1',{songs:['feyenoord','feyenoordVandaag']}],
 ['c2',{songs:['ajaxZang']}],
 ['c3',{songs:['az']}],
 ['c9',{songs:['spartaMars']}],
 ['c16',{songs:['ado']}],
 ['c17',{songs:['nac']}],
 ['c18',{songs:['telstar']}],
 ['c22',{songs:['willemII']}],
 ['c4',{songs:['twenteVak','twenteStad','twenteHel','twenteTrom']}],
 ['c36',{songs:['liverpool']}],
 ['c98',{songs:['dresden']}],
 ['c103',{songs:['realMadrid']}],
 ['c171',{songs:['marseille']}],
 ['c23',{goal:'rodaGoal',goalGain:.06*10**(14/20),songs:['rodaTrom','rodaKlap','rodaForza','rodaKoor','rodaMarkt']}]
]);
// EBU R128 per MP3. Opnamen boven −20 LUFS krijgen +7 dB, zachtere +9 dB.
const louderSongs=new Set([
 'ajaxZang','az','dresden','feyenoord','liverpool','marseille','nac','realMadrid',
 'rodaForza','rodaKlap','rodaKoor','rodaMarkt','rodaTrom','spartaMars','telstar',
 'twenteHel','twenteStad','twenteTrom','twenteVak','willemII'
]);
let clubAudio=false;
function setClubAudio(available){clubAudio=available}
const hasHomeSounds=id=>homeSounds.has(id);
let homeVoice49=1,awayVoice49=.77,awayClub49,visitorSong49=false;
let atmosphere36=0,club,occupancy=1,crowdGain=1,tune,matchAudio,lastSong,candidate,quietTime,threshold,previousTime;
// Alleen bekende uitslagen tellen mee. Neem nooit een gesimuleerde uitslag
// van later op dezelfde wedstrijddag mee in de sfeer bij de aftrap.
function standForm(w,f){
 if(!f||w.custom||['friendly','intl'].includes(f.type))return null;
 const sides=[f.h,f.a];
 const games=[[],[]];
 for(const game of w.fixtures){
  if(game.day>=f.day||!Number.isInteger(game.day)||game.forfeit14||game.withdrawn22||
     !['league','cup','euro','wait','playoff','supercup'].includes(game.type)||
     !Array.isArray(game.sc)||game.sc.length!==2||!game.sc.every(v=>Number.isSafeInteger(v)&&v>=0))continue;
  for(const [side,id] of sides.entries()){
   if(id!==game.h&&id!==game.a)continue;
   const own=Number(id===game.a);
   games[side].push({day:game.day,lost:game.sc[own]<game.sc[1-own]});
  }
 }
 return sides.map((id,i)=>{
  let losses=0;
  for(const game of games[i].sort((a,b)=>b.day-a.day)){
   if(!game.lost||losses===3)break;
   losses++;
  }
  return {losses,country:w.teams[id]?.country};
 });
}
let form=null,liveMatch,awayBurst=false;
const voice=side=>side?awayVoice49:homeVoice49;
function behind(m,side){
 // Geen protest bij een voorsprong over twee wedstrijden of een gelijke stand.
 const other=1-side,diff=m.score[other]-m.score[side];
 return Math.max(0,Math.min(diff,diff+(m.agg?.[other]||0)-(m.agg?.[side]||0)));
}
function protest(state,coach){
 const m=state.m;
 if(state.protested||m.practice||m.series||m.phase!=='aim'||m.half<2||
    m.clock.elapsed<=m.clock.regular*.75||!enabled||!crowdLevel||!crowdGain||
    document.hidden||engine?.state!=='running'||engine.currentTime-lastGoalAt21<8||
    tune||booing()||!banks.get(engine)?.schaam)return false;
 const side=m.score[0]<m.score[1]?0:1,deficit=behind(m,side);
 if(!deficit||!voice(side))return false;
 const own=coach?.boss20?.id==='me'&&m.teams[side].id===coach.id;
 const country=form?.[side]?.country||(own&&coach.country);
 if(!['Nederland','België'].includes(country))return false;
 const fedUp=own&&Number.isFinite(coach.support20)&&coach.support20<29;
 if(!fedUp&&deficit<3&&(form?.[side]?.losses||0)<2)return false;
 releaseReaction();
 stopSong();
 if(chant)chant.src.stop();
 chant=sample(engine,master,'schaam',0);
 chant.local=true;
 chant.protest=side?Math.min(.85,voice(side)*.65/.77):voice(side);
 quietTime=0;
 state.protested=true;
 return true;
}
function prepareSong(){
 // Only a known travelling contingent can start an away song. Draw
 // the stand first, so a club with a longer playlist has no advantage.
 visitorSong49=!!awayClub49&&(!club||noise21()<awayVoice49**2);
 const songs=(visitorSong49?awayClub49:club).songs;
 const pool=songs.length>1?songs.filter(key=>key!==(matchAudio.last||lastSong)):songs;
 candidate=pool[Math.floor(noise21()*pool.length)];
 threshold=-Math.log(1-noise21());
 quietTime=0;
 if(engine&&enabled)loadHome(engine);
}
function homeCrowd(state,seats){
 const m=state?.m;
 liveMatch=m;
 form=seats?.form||null;
 awayBurst=false;
 nextStand21=0;
 awayClub49=null;visitorSong49=false;
 club=clubAudio&&m&&!m.practice?homeSounds.get(m.teams[0].id):null;
 bedKey=m&&noise21()<.5?'tribune':'bed';
 atmosphere36=Math.max(0,Math.min(1,seats?.atmosphere36||0));
 occupancy=crowdGain=homeVoice49=1;awayVoice49=.77;
 previousTime=null;
 matchAudio=null;
 candidate=null;
 if(!m||m.practice)return;
 const visitors=Number.isFinite(seats?.attendance)?Math.max(0,seats.attendance):null;
 occupancy=visitors!==null&&seats.capacity>0?Math.sqrt(Math.min(1,visitors/seats.capacity)):.8;
 // Een volle kleine tribune blijft levendig. De stadionomroep volgt alleen de bezetting.
 crowdGain=visitors===null?occupancy:visitors===0?0:occupancy*(.5+.5*Math.sqrt(Math.min(1,visitors/40000)));
 // Uncorrelated voices add in power. Keep the old mix for matches
 // without a ticket breakdown. Whistles and ball contacts are separate.
 if(visitors>0&&Number.isFinite(seats.away)){
  const away=Math.min(1,Math.max(0,seats.away/visitors));
  homeVoice49=Math.sqrt(1-away);
  awayVoice49=Math.sqrt(away);
  if(!homeVoice49)club=null;
  if(away&&clubAudio&&m.teams[1]?.id!==m.teams[0].id)awayClub49=homeSounds.get(m.teams[1]?.id);
 }
 if(visitors>0&&visitors<4000)bedKey='smallBed';
 else if(visitors>=25000)bedKey='fullBed';
 if(engine&&enabled)loadHome(engine);
 if(!club&&!awayClub49)return;
 // Bewaar alleen het laatste lied. Negeer de oude wachtrij van 32.3.
 const last=state.terrace?.last;
 matchAudio=state.terrace={last:last==='ajaxTrom'?'ajaxZang':last};
 prepareSong();
}
function booing(){
 return reaction?.key==='fluiten'||reaction?.key==='booWhistles';
}
function updateSong(t,amount,intensity){
 const dt=previousTime==null?0:Math.min(1,Math.max(0,t-previousTime));
 previousTime=amount?t:null;
 if(!amount||!candidate||chant?.local||tune||booing()||!dt)return;
 // Integreer de kans over actieve speeltijd, onafhankelijk van de beeldfrequentie.
 // Na gezang of een goal groeit de kans geleidelijk vanuit stilte.
 quietTime+=dt;
 const buildup=Math.min(1,quietTime/(matchAudio.last?18:8));
 threshold-=dt*buildup*buildup*intensity*intensity/(matchAudio.last?21:13);
 if(threshold>0||chant||t-lastGoalAt21<8)return;
 // Geef een enkel clublied meer ruimte tussen twee uitvoeringen.
 const rest=candidate===matchAudio.last?30:8;
 if(matchAudio.last&&quietTime<rest/Math.max(1,Math.min(1.55,intensity)))return;
 chant=sample(engine,master,candidate,0);
 if(chant){
  chant.local=true;
  chant.baseGain=(visitorSong49?awayVoice49:homeVoice49)*.092*10**((louderSongs.has(candidate)?7:9)/20);
  matchAudio.last=lastSong=candidate;
  nextStand21=t+25+noise21()*18;
 }
 prepareSong();
}
async function decode(ctx,bank,key){
 const response=await fetch(paths[key]);
 if(!response.ok)throw Error(key);
 bank[key]=await ctx.decodeAudioData(await response.arrayBuffer());
 if((key==='bed'||key==='tribune'||key==='smallBed'||key==='fullBed')&&ctx===engine)joinBed21(bank[key]);
}
function loadHome(ctx){
 const bank=banks.get(ctx);
 const keys=[club?.goal,candidate].filter(Boolean);
 if(!(bedKey in clips))keys.push(bedKey);
 bank.loading??={};
 for(const key of keys){
  bank.loading[key]??=decode(ctx,bank,key).catch(()=>{delete bank.loading[key]});
 }
}
function stopSong(){
 if(tune){tune.src.stop();tune=null}
 if(chant?.local){chant.src.stop();chant=null}
}
function loadSamples(ctx){
 if(banks.has(ctx))return banks.get(ctx).ready;
 const bank={};banks.set(ctx,bank);
 // De aftrap hoeft niet te wachten op de rest van de tribune.
 // A suspended save can resume only a frame before the deciding goal.
 // Decode these separately so neither a song nor a slow bed holds them up.
 bank.signals=Object.fromEntries(['whistle','finish','goal','awayGoal','post','save','applause','miss','near'].map(key=>[key,decode(ctx,bank,key).catch(()=>null)]));
 bank.opening=bank.signals.whistle;
 bank.ready=Promise.allSettled([...Object.values(bank.signals),...Object.keys(clips).filter(key=>!bank.signals[key]).map(key=>decode(ctx,bank,key))]);
 return bank.ready;
}
function unlockSound(){
 if(!enabled)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  if(!engine){engine=new Audio();master=engine.createGain();
   if(engine.createDynamicsCompressor){
    const limiter=engine.createDynamicsCompressor();
    limiter.threshold.value=-6;limiter.knee.value=4;limiter.ratio.value=12;
    limiter.attack.value=.003;limiter.release.value=.15;
    master.connect(limiter);limiter.connect(engine.destination);
   }else master.connect(engine.destination);
   loadSamples(engine)}
  loadHome(engine);
  master.gain.value=.78;
  if(!document.hidden&&['suspended','interrupted'].includes(engine.state)){
   const bank=banks.get(engine);
   bank.waking??=engine.resume().catch(()=>{}).finally(()=>{delete bank.waking});
  }
 }catch{}
}
function toggleSound(){
 enabled=!enabled;
 if(enabled)unlockSound();else if(master){master.gain.value=0;stopStadium()}
 return savePreference('ssl-sound',enabled?'on':'off');
}
function releaseReaction(){
 if(!reaction)return;
 const {amp,src}=reaction;reaction=null;
 const t=engine.currentTime;amp.gain.setTargetAtTime(0,t,.035);src.stop(t+.18);
}
function openingWhistle(){
 const id=++epoch,began=performance.now();
 if(engine&&enabled)banks.get(engine).opening.then(()=>{if(id===epoch&&performance.now()-began<1200)stadium('whistle')});
}
function sample(ctx,output,key,gain,loop=false,rate=1,delay=0){
 const buffer=banks.get(ctx)?.[key];if(!buffer)return;
 const src=ctx.createBufferSource(),amp=ctx.createGain();
 src.buffer=buffer;src.loop=loop;
 if(loop)src.loopStart=seams21.get(buffer)||0;
 const vary=ctx===engine&&(key==='goal'||key==='awayGoal'||key==='roar'||key==='post'||key==='near');
 src.playbackRate.value=rate*(vary?.976+noise21()*.048:1);amp.gain.value=gain;
 src.connect(amp).connect(output);src.start(delay?ctx.currentTime+delay:0,loop?src.loopStart+noise21()*(buffer.duration-src.loopStart):0);
 if(ctx===engine){playing.add(src);output21.set(src,amp)}
 src.onended=()=>{playing.delete(src);src.disconnect();amp.disconnect();if(reaction?.src===src)reaction=null;if(tune?.src===src)tune=null;if(chant?.src===src)chant=null};
 return {src,amp,key};
}
function playStadiumEvent(ctx,output,event,strength=1,level=1){
 const ambient=audience.has(event),volume=[0,.52,1][ambient?level:effectsLevel];
 if(!volume)return;
 const goal=['goal','awayGoal'].includes(event);
 const visiting=event==='awayGoal';
 const supporters=event==='goal'?homeVoice49:visiting?awayVoice49:1;
 if(goal&&ctx===engine){
  if(club||awayClub49){
   stopSong();
   quietTime=0;
   threshold=-Math.log(1-noise21());
   if(event==='goal'&&crowdGain&&club?.goal&&songsEnabled&&clubAudio)tune=sample(ctx,output,club.goal,(club.goalGain??.06)*volume*occupancy,false,1,.35);
  }
  lastGoalAt21=ctx.currentTime;
  awayBurst=visiting;
  if(chant){chant.src.stop();chant=null}
  if(!supporters){releaseReaction();return}
  const pool=event==='goal'?['goal','thuis','roar','uitbarsting','stadiongoal']:['awayGoal','uit'];
  const special=bedKey==='smallBed'?['localGoal','smallGoal']:strength>=1.3?['lateGoal']:[];
  const preferred=event==='goal'?special.filter(key=>banks.get(ctx)[key]&&key!==lastCheer):[];
  const ready=pool.filter(key=>banks.get(ctx)[key]);
  const fresh=ready.filter(key=>key!==lastCheer);
  // Een uitdoelpunt heeft twee eigen, kortere opnamen. Alleen als beide
  // ontbreken valt het spel terug op het algemene stadiongeluid.
  const available=preferred.length?preferred:fresh.length?fresh:ready.length?ready:
   ['uitbarsting','stadiongoal'].filter(key=>banks.get(ctx)[key]);
  if(available.length)lastCheer=event=available[Math.floor(noise21()*available.length)];
 }
 if(event==='miss'&&ctx===engine){
  const pool=['miss','misEen','misTwee'].filter(key=>banks.get(ctx)[key]&&key!==lastMiss);
  if(pool.length)lastMiss=event=pool[Math.floor(noise21()*pool.length)];
 }
 const contact={rail:['disc',.16,.76]}[event];
 const [key,gain,rate]=contact||[event,clips[event],1];if(!gain)return;
 if(ambient&&ctx===engine){
  if(!goal&&(ctx.currentTime-lastGoalAt21<2.8||chant?.protest))return;
  if(!crowdGain||!banks.get(ctx)?.[key])return;
  if(event==='fluiten'||event==='booWhistles'){
   if(chant){chant.src.stop();chant=null}
   quietTime=0;
  }
  releaseReaction();strength*=1.1;
  if(visiting)strength*=1.12;
 }
 // Beperk eerst de piek, zodat ook een late goal het verschil in opkomst behoudt.
 const peak=Math.min(.99,gain*volume*Math.min(1.3,Math.max(0,strength)));
 const played=sample(ctx,output,key,ambient&&ctx===engine?peak*crowdGain*supporters:peak,false,rate);
 // Laat de eerste uitbarsting staan en maak pas bij de start van de thuistune ruimte.
 if(goal&&ctx===engine&&tune&&played){
  const gain=played.amp.gain;
  gain.setTargetAtTime(gain.value*.62,ctx.currentTime+.35,.28);
 }
 if(ambient&&ctx===engine)reaction=played;
 return played;
}
let lastCrowdCue49=0;
function stadium(event,strength=1){
 if(!enabled||document.hidden||!engine||(!effectsLevel&&!audience.has(event)))return;
 const bank=banks.get(engine);
 // The other goal can already have been scored by the time a delayed
 // home buffer arrives. Keep the whistle independent of the crowd.
 const cheer=event==='goal'||event==='awayGoal'?++goalSequence:null;
 const cue=audience.has(event)?++lastCrowdCue49:null;
 const brief=cue!==null&&cheer===null;
 if(bank?.signals?.[event]&&(!bank[event]||engine.state!=='running')){
  if(audience.has(event)&&(!crowdLevel||!crowdGain))return;
  // Wait only on the audio path. Never pause, replay or advance a game tick.
  // A contact needs a tighter time window than a goal. Drop old callbacks
  // on pause, leaving the match, losing visibility or disabling sound.
  const id=epoch,began=performance.now(),ctx=engine;
  Promise.all([bank.signals[event],bank.waking]).then(()=>{
   if(cheer!=null&&cheer!==goalSequence)return;
   if(brief&&cue!==lastCrowdCue49)return;
   const limit=event==='post'?150:brief?400:1200;
   if(id!==epoch||engine!==ctx||!enabled||document.hidden||ctx.state!=='running'||performance.now()-began>=limit)return;
   playStadiumEvent(ctx,master,event,strength,crowdLevel);
  });
  return;
 }
 if(engine.state==='running')return playStadiumEvent(engine,master,event,strength,crowdLevel);
}
// Cosmetische variatie heeft haar eigen stroom, onafhankelijk van wedstrijd en carrière.
let take21=0,nextStand21=0,lastPost21=-Infinity,lastGoalAt21=-Infinity;
function noise21(){
 if(!take21)take21=(performance.now()*1000|0)||1;
 take21=(Math.imul(take21,1664525)+1013904223)>>>0;
 return take21/4294967296;
}
// De aanloop van het publieksbed is de tweede helft van de naad. Na de
// overgang loopt de bron door bij het eerstvolgende sample van die aanloop.
const seams21=new WeakMap();
function joinBed21(b){
 if(!b.getChannelData||b.duration<8)return;
 const n=Math.floor(b.sampleRate*1.25);
 for(let c=0;c<b.numberOfChannels;c++){
  const a=b.getChannelData(c),last=a.length-n;
  for(let i=0;i<n;i++){
   const k=i/(n-1),f=k*k*(3-2*k);
   a[last+i]=a[last+i]*(1-f)+a[i]*f;
  }
 }
 seams21.set(b,n/b.sampleRate);
}
function shotSound21(m,slot){
 const d=m.board[slot];
 if(d)stadium('shot',.17+Math.min(1,Math.hypot(d.vx,d.vy)/990)*.93);
}
function blockSound(block){
 const homeSave=block?.[0]===0&&block[2];
 stadium(homeSave&&!chant?.protest&&banks.get(engine)?.applause?'applause':'save');
}
function discontent(m,stronger){
 if(chant?.protest||m.practice||m.series||m.phase!=='aim'||m.half!==2||
    !crowdGain||!crowdLevel||!enabled||engine?.state!=='running'||tune||engine.currentTime-lastGoalAt21<2.8)return false;
 const side=m.score[0]<m.score[1]?0:1,deficit=behind(m,side);
 if(!deficit||!voice(side))return false;
 const streak=(form?.[side]?.losses||0)>=2;
 const heavy=deficit>=3||streak&&deficit>=2;
 if(m.clock.elapsed<=m.clock.regular*(streak?.55:.75)||!heavy&&!streak&&!stronger)return false;
 return !!stadium(heavy&&banks.get(engine)?.booWhistles?'booWhistles':'fluiten',voice(side));
}
function penaltySound21(p){
 const a=p.attempts.at(-1);
 const event=a.result==='Raak'?(a.side?'awayGoal':'goal'):a.result==='Gered'?'save':a.result==='Paal'?'near':'miss';
 if(event==='save'&&a.side&&banks.get(engine)?.penaltySave){
  stadium('penaltySave',p.stage==='done'?1.3:1);
  return;
 }
 stadium(event,p.stage==='done'?1.3:1);
}
function crowdBed(active,intensity=1){
 const audible=active&&enabled&&crowdLevel&&crowdGain>0&&!document.hidden&&engine?.state==='running';
 if(!audible)stopSong();
 if(!audible&&!crowd&&!chant)return;
 if(audible&&!crowd){
  const bank=banks.get(engine);
  if(!bank[bedKey]&&bank.loading?.[bedKey])return;
  crowd=sample(engine,master,bank[bedKey]?bedKey:'bed',0,true,.98+.04*noise21());
 }
 if(!crowd)return;
 // The boost follows the live crowd mix and remains silent in an empty stadium.
 intensity=Math.min(1.62,intensity+atmosphere36*occupancy*(intensity>1.3?.14:.24));
 const t=engine.currentTime,amount=audible?crowdGain*(crowdLevel===1?.5:1):0;
 if((club||awayClub49)&&songsEnabled&&clubAudio){
  const participation=club&&awayClub49?1:club?homeVoice49:awayVoice49;
  const standSide=visitorSong49?1:0;
  const struggling=liveMatch?.half===2&&behind(liveMatch,standSide)>=2;
  const tension=intensity*(1+.35*atmosphere36);
  updateSong(t,amount,tension*participation*(struggling?.68:1));
 }
 const duck=t-lastGoalAt21<2.8;
 const lift=(1+.38*atmosphere36)*(1+.38*Math.max(0,intensity-1));
 const stand=chant?.local?amount*(chant.protest?clips.schaam*chant.protest:chant.baseGain*lift):
  intensity>1.17&&!duck&&!tune&&!booing()?amount*clips.stands*lift:0;
 // Een tribune valt af en toe in. Geen lus van hetzelfde korte gezang.
 if(stand&&!chant&&t>=nextStand21&&(!songsEnabled||!candidate||threshold>0||!banks.get(engine)[candidate])){
  chant=sample(engine,master,'stands',0,false,.97+noise21()*.06);
  if(chant)nextStand21=t+(18+noise21()*22)/(1+.3*atmosphere36);
 }
 if(chant&&chant.level!==stand){chant.level=stand;chant.amp.gain.setTargetAtTime(stand,t,stand?.4:.13)}
 // Compenseer de gemeten luidheid van de bron ten opzichte van -20,9 LUFS.
 const trim=crowd.key==='bed'?.733:crowd.key==='tribune'?1.122:1;
 // Bij een uitgoal valt het thuisvak even stil. Houd het uitvak apart
 // hoorbaar, zonder de omvang van het uitpubliek kunstmatig op te hogen.
 const dip=awayBurst?.19+.4*awayVoice49:.6;
 const level=amount*clips.bed*trim*Math.min(1.5,intensity)*(duck?dip:1);
 if(level!==crowd.level){const rising=level>(crowd.level??0);crowd.level=level;crowd.amp.gain.setTargetAtTime(level,t,rising?.32:.12)}
}
function stopStadium(fade=false){
 epoch++;previousTime=null;tune=null;reaction=null;crowd=null;chant=null;lastHit=lastPost21=lastGoalAt21=-Infinity;
 const smooth=fade&&engine?.state==='running'&&!document.hidden&&enabled;
 for(const src of playing){
  try{
   if(smooth){
    const t=engine.currentTime,amp=output21.get(src);
    amp.gain.setTargetAtTime(0,t,.005);
    src.stop(t+.032);
   }else{src.stop();src.disconnect()}
  }catch{}
 }
 if(!smooth)playing.clear();
}
function impactSound(kind,a,b,speed){
 if(!enabled||speed<48||!engine)return;
 // Een botsing vlak vóór paalcontact mag de klank van de paal niet onderdrukken.
 const post=kind==='post'&&a.side<0,t=engine.currentTime;
 if(t-(post?lastPost21:lastHit)<.048)return;
 if(post)lastPost21=t;
 lastHit=t;
 const event=kind==='disc'?(a.side<0||b?.side<0?'ball':'disc'):kind;
 stadium(event,Math.min(1,Math.max(.18,speed/620)));
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  stopStadium();
  engine?.suspend().then(()=>{if(!document.hidden&&enabled)unlockSound()}).catch(()=>{});
 }
 else if(engine&&enabled)unlockSound();
});

return {standForm,songsAvailable:()=>clubAudio,songsOn:()=>songsEnabled,toggleSongs,effectsLabel,cycleEffects,resetSound,setClubAudio,blockSound,discontent,protest,hasHomeSounds,homeCrowd,shotSound21,penaltySound21,crowdBed,crowdLabel,cycleCrowd,impactSound,loadSamples,openingWhistle,playStadiumEvent,soundOn,stadium,stopStadium,toggleSound,unlockSound};
})();
