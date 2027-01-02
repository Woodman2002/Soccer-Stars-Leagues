// Directe invoer in de wedstrijdmotor. Locaties in veldeenheden, kracht in procenten.
// Eén invoerregel per zet. De tool kiest geen eigen actie en simuleert geen alternatieven.
// node tools/veldproef.mjs c103 c32 [denktijd in seconden] < acties.txt
import {engine} from '../tests/bundle.mjs';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
const bundle=await engine();
const {world_career:C,world_competitions:T,core_ai:A,core_match:M,core_players:P,core_clock:K,core_physics:F,data_clubs:B}=bundle;
const args=process.argv.slice(2),transcript=args.includes('--verslag');
const observe=args.includes('--controle')?(await import('./veldcontrole49.mjs')).observe(bundle,args.includes('--vijf')):null;
const [h,a,delay='5',key='23901']=args.filter(x=>!x.startsWith('--'));
const seed=Number(key),archive=args.includes('--archief'),quick=args.includes('--los');
assert.ok(Number.isSafeInteger(seed)&&!(quick&&archive));
const club=(id,n)=>P.teamFrom(B.clubs.find(t=>t.id===id),n);
const w=quick?null:C.createWorld(archive?null:h,seed);
const m=quick?M.createMatch(club(h,seed),club(a,seed+7),{seed,perHalf:20}):
 C.matchFor(w,T.fixture(w,0,h,a,'friendly','Niveau'));
M.setupCoaches(m,[0]);m.recordReplays=true;
// live.js assigns the computer to the uncontrolled side. The original
// transcripts used a neutral coach at kickoff and missed this flag.
if(!archive||args.includes('--hervatten'))m.coaches17=[false,true];
assert.equal(m.clock.regular,240*F.HZ);
const point=b=>b.off21?'-':Math.round(b.x)+','+Math.round(b.y);
const label=()=>m.half+'/'+K.clockText(m)+' '+m.score.join('-');
const short=b=>m.board.slice(b,b+5).map(point).join(' ');
const own=()=>m.board.slice(0,5).map((_,i)=>Math.round(F.rollDistance(P.powerLimit(M.active(m,i))))).join(' ');
function play(action){
 const after=observe?.(m,action);
 const before=m.score.join('-');
 assert.ok(M.shoot(m,action));
 let ball=false,rail=false,railFirst=false;
 while(m.phase==='rolling')M.tick(m,(type,p,q)=>{
  if(type==='rail'&&p?.side===0){rail=true;if(!ball)railFirst=true}
  if(type==='disc'&&(p?.side===-1||q?.side===-1))ball=true;
 });
 after?.(m,ball,railFirst);
 if(before!==m.score.join('-'))console.log('GOAL',label());
 if(!archive&&m.lastShot?.goal>=0&&!m.lastShot.valid)console.log('Geen doelpunt uit de aftrap.',m.teams[m.turn].name,'trapt af.');
 if(action.slot<5)console.log('Actie',action.slot,point(m.board[10]),railFirst?'band eerst':rail?'band':'',ball?'bal':'');
}
function prompt(){
 while(m.phase!=='done'){
  if(m.phase==='break'){M.autoSub(m,1);M.resumeHalf(m);continue}
  const side=m.turn;
  if(!side){
   if(K.boundary(m)-m.clock.elapsed<=F.HZ*Number(delay)){
    M.advanceAim(m,Math.floor(F.HZ*Number(delay)));continue;
   }
   if(!archive&&m.kick)console.log('Aftrap. Direct scoren telt niet.');
   console.log(label(),'B',point(m.board[10]),'L',short(0),'R',short(5),'bereik',own(),'t',Math.round(K.turnLimit(m)/F.HZ*10)/10);
   return;
  }
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||m.turn!==side)continue;
  M.autoSub(m,1);
  play(A.computerShot(m));
 }
 console.log('Einde',label(),'zetten',m.count,'wissels',m.changes?.length??0);
 input.close();
}
const input=createInterface({input:process.stdin,terminal:false});
input.on('line',line=>{
 if(!line.trim()||line.startsWith('#'))return;
 const [slot,x,y,power,t=Number(delay)]=line.split(/\s+/).map(Number);
 assert.ok(m.turn===0&&m.phase==='aim'&&slot>=0&&slot<5&&t>0&&power>=3.5&&power<=100);
 // The original terminal transcripts include the input at the point it
 // was chosen. Redirected input normally has no echo.
 if(transcript)console.log(line);
 const b=m.board[slot];
 M.advanceAim(m,Math.round(t*F.HZ));
 if(m.phase==='aim'&&m.turn===0)play({slot,power:power/100,angle:Math.atan2(y-b.y,x-b.x)});
 else console.log('Bedenktijd voorbij');
 prompt();
});
for(const [i,t] of m.teams.entries())console.log(t.name,m.on[i].map(k=>P.overall(t.roster[k])),t.manager);
prompt();
