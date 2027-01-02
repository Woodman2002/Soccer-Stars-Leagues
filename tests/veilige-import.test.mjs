import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
let opened=false;
globalThis.indexedDB={open(){opened=true;throw Error('Opslag bereikt')}};
const {world_storage:S,world_career:C,core_match_stats:M,world_finance:F,world_licence:V,world_lineups:L,core_formations:T}=await engine('ui/game.js','ui/month.js');
const sample={format:'ssl-backup-1',w:C.createWorld('c0',42,['c0','c1','c2','c3'])};
const read=bytes=>S.readBackupFile(new Blob([bytes]));
const MiB=1024**2;

test('Extreem grote bron stopt vóór lezen, ook met de kop van een gzip of gewone JSON',async()=>{
 for(const [size,head] of [[2**40,null],[513*MiB,[31,139]],[193*MiB,[123,125]]]){
  const source={size,slice(){assert.ok(head,'te grote bron geopend');return new Blob([Uint8Array.from(head)])},
   text(){assert.fail('hele bestand ingelezen')},stream(){assert.fail('inhoud ingelezen')}};
  await assert.rejects(S.readBackupFile(source),/te groot/i);
 }
});

test('Werkelijke uitgepakte omvang begrensd, ook bij archiefregels en buiten een geldige gzip',async()=>{
 // Inerte witruimte toetst de afbreekroute met een kleine invoer.
 const padding=' '.repeat(10*MiB);
 for(const prefix of ['{}','\t{"sslParts32":1,\n"history":[\n{}\n]}']){
  const file=new Blob([gzipSync(prefix+padding)]);
  assert.ok(file.size<20000);
  await assert.rejects(S.readBackupFile(file),/te groot/i);
  const local=await S.readBackupFile(file,true);
  assert.deepEqual(local,prefix==='{}'?{}:{history:[{}]});
 }
 const source=new Blob(['{"titel":"goed"}']);
 const other={size:2,slice:(i,j)=>source.slice(i,j),stream:()=>source.stream(),text:()=>source.text()};
 await assert.rejects(S.readBackupFile(other),/te groot|beschadigd/i);
});

test('Ongeldige UTF-8, beschadigd transport, onvolledige groepen en overmatige diepte',async()=>{
 const brokenText=Buffer.concat([Buffer.from('{"tekst":"'),Buffer.from([0xc3]),Buffer.from('"}')]);
 const deep='['.repeat(500)+'13'+']'.repeat(500);
 for(const bad of [brokenText,deep,'{"onvolledig":','\t{"sslParts32":1,\n"history":[\n{},\n]}',
  '\t{"sslParts32":1,\n"history":[\n{},{}\n]}','\t{"sslParts32":1,\n"history":[\n{}\n],"history":[\n{}\n]}']){
  for(const body of [bad,gzipSync(bad)])await assert.rejects(read(body),/ongeldige|onvolledig|beschadigd/i);
 }
 const file=gzipSync(JSON.stringify(sample));
 for(const broken of [file.slice(0,-1),file.slice(0,4),Buffer.from(file)]){
  if(broken.length===file.length)broken[broken.length-7]^=1;
  await assert.rejects(read(broken),/ongeldige|onvolledig|beschadigd/i);
 }
});

test('Plain en gzip behouden oude witruimte, geldige namen, letterlijke tekens en groepsgrenzen',async()=>{
 const source=structuredClone(sample);
 source.w.teams.c0.name='FC Van ’t Hoff & Zoë < 21';
 source.w.teams.c0.roster[0].name='Ľuboš D’Ávila';
 source.w.news.push({text:'[{}]'.repeat(96)+' "de bal" \\ [\\] · ⚽'});
 const json='\uFEFF\t  '+JSON.stringify(source,null,2);
 for(const bytes of [json,gzipSync(json)])assert.deepEqual(await read(bytes),source);
 const long={...source,w:{...source.w,history:Array.from({length:110},(_,i)=>({year:110-i}))}};
 assert.deepEqual(await S.readBackupFile(await S.backupFile(long)),long);
});

const report={rows:[{s:0,i:0,name:'José',v:{}}],actions:[],extra23:[],version23:1,duration:90,shapes23:[],pauses23:[]};
const altered=M.packReport23({...report,rows:[{s:0,i:0,name:'<b>opmaak</b>'+'a'.repeat(1000),v:{}}]});
test('Ook de tekst van een gecodeerd rapport wordt na het uitpakken gecontroleerd',()=>{
 assert.match(altered,/^(M1|L1):/);
 assert.ok(M.unpackReport23(altered).rows[0].name.startsWith('<b>'));
});

const title='<b>test</b>';
async function checkImport(data,allowed){
 opened=false;
 await assert.rejects(async()=>S.importBackup(data,'ssl-81-nieuw'),allowed?/Opslag bereikt/:/Ongeldige carrière/);
 assert.equal(opened,allowed);
}
test('Alleen geldige opstellingstitels blijven letterlijke tekst, ook in een onderbroken duel',async()=>{
 const data=structuredClone(sample),{w}=data,t=w.teams.c0,points=T.forms.Compact,five=t.roster.slice(0,5);
 L.saveShape(w,title,points,five);
 assert.ok(L.applyShape(t,points,five,title)&&L.saveLineup(t,0)&&L.toggle17(w,title));
 const f=w.fixtures.find(x=>x.h===w.club),side=0;
 f.start17={club:t.id,ids:five.map(p=>p.id),points,name:title};
 const m=C.matchFor(w,f);
 assert.equal(m.active21[side].name,title);
 assert.ok(T.plan21(m,side,T.forms.Breed,title));
 T.restart21(m);
 assert.equal(m.shapeEvents21[0].name,title);
 assert.ok(T.plan21(m,side,points,title));
 m.opening23=[title,'Compact'];
 data.match={m,controls:[side],worldId:w.id,fid:f.id,year:w.year};
 const copy=await S.readBackupFile(await S.backupFile(data));
 await checkImport(copy,true);
 for(const edit of [
  b=>b.w.teams.c0.roster[0].name=title,
  b=>b.w.formationPlayers22[title][0]=title,
  b=>b.w.stars17.push('<b>onbekend</b>'),
  b=>b.w.teams.c0.lineups[0].formation=[],
  b=>b.match.m.active21[0].name=title.repeat(3),
  b=>b.match.m.teams[0].name=title,
  b=>b.match.m.opening23.push(title),
  b=>b.match.m.shapeEvents21[0].points=[],
  b=>b.w.extra={name:title,points}
 ]){
  const bad=structuredClone(copy);edit(bad);
  await checkImport(bad,false);
 }
});
test('Een gearchiveerde opstelling kan uit de bibliotheek verdwenen zijn',async()=>{
 const data=structuredClone(sample),{w}=data;
 const detail={...report,opening23:[title,'Ruit'],shapes23:[{s:0,turn:5,name:title,points:T.forms.Compact}]};
 const summary23=[[],detail.opening23];
 const raw=JSON.stringify(detail),packed=M.packReport23(detail);
 assert.match(packed,/^(M1|L1):/);
 const plans49=[{name:title,points:T.forms.Breed},{name:'Ruit',points:T.forms.Ruit}];
 Object.assign(w.fixtures[0],{summary23,analysis21:detail,film21:[[{plans49},[]]]});
 w.year=2;
 w.history=[{year:1,reports:[{summary23,packed23:raw},{packed23:packed}],
  scores:[[...Array(12).fill(null),[null,null,summary23]]]}];
 await checkImport(await S.readBackupFile(await S.backupFile(data)),true);
 for(const edit of [
  b=>b.w.fixtures[0].film21[0][0].plans49[0].points=[],
  b=>b.w.fixtures[0].film21[0][0].plans49[1].extra=title,
  b=>b.w.history[0].scores[0][12][2][0]=[title,null],
  b=>b.w.history[0].reports[0].packed23=JSON.stringify({...detail,rows:[{...report.rows[0],name:title}]}),
  b=>b.w.history[0].reports[1].packed23=M.packReport23({...detail,shapes23:[{name:title,points:[]}]}),
  b=>b.w.fixtures[0].analysis21.opening23[0]=title+'\n'
 ]){
  const bad=structuredClone(data);edit(bad);
  await checkImport(bad,false);
 }
});

async function checkSchedule(w,fixtures,allowed){
 const data={format:'ssl-backup-1',w:{...w,fixtures}};
 assert.ok(S.validWorld(data.w));
 await checkImport(data,allowed);
}
test('Reguliere wereld vergt competitie, oudere indeling zonder tegenstander mag leeg blijven',async()=>{
 const w=C.createWorld(null,34733);
 assert.ok(w.fixtures.some(f=>f.type==='league'));
 const other=w.fixtures.filter(f=>f.type!=='league');
 assert.ok(other.length);
 await checkSchedule(w,[],false);
 await checkSchedule(w,other,false);
 await checkSchedule(w,w.fixtures,true);
 // Boundary case in the old calendar format. The sole participant has
 // no opponent. No requirement for a fixed number of clubs or matches.
 delete w.calendar16;
 for(const t of Object.values(w.teams))t.pending22=t.id!==w.club;
 await checkSchedule(w,[],true);
});

test('Ontbrekend of dubbel competitieduel geweigerd, geldige intrekking na faillissement behouden',async()=>{
 const w=C.createWorld(null,34733);
 const first=w.fixtures.find(f=>f.type==='league');
 const back=w.fixtures.find(f=>f.type==='league'&&f.h===first.a&&f.a===first.h);
 assert.ok(back);
 await checkSchedule(w,w.fixtures.filter(f=>f!==back),false);
 await checkSchedule(w,w.fixtures.map(f=>f===back?{...first,id:f.id}:f),false);
 // Artificial cash shortfall and a recorded score. Let the actual
 // withdrawal procedure preserve the score and delete the return leg.
 w.day=1;
 for(const team of Object.values(w.teams))F.licence9(w,team);
 w.day=17;F.groundYear42(w,true);
 w.day=35;first.sc=[2,1];
 const t=w.teams[first.h];
 t.cash=-1e9;t.deadline22={year:w.year,day:w.day};
 V.distress22(w);
 const exit=w.withdrawals22.find(x=>x.club===t.id);
 assert.ok(first.withdrawn22&&exit.played11.includes(first.id));
 assert.ok(exit.cancelled11.includes(back.id)&&!w.fixtures.includes(back));
 const {w:restored}=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 await checkSchedule(restored,restored.fixtures,true);
 const active=restored.fixtures.find(f=>f.type==='league'&&f.code===first.code&&!f.withdrawn22);
 assert.ok(active);
 await checkSchedule(restored,restored.fixtures.filter(f=>f!==active),false);
});

for(const [what,edit,id] of [
 ['onvolledige wereld',x=>delete x.w.news],
 ['ontbrekende ploeg',x=>delete x.w.teams.c1],
 ['dubbele speler',x=>x.w.teams.c0.roster.push(x.w.teams.c0.roster[0])],
 ['intern archief in een extern bestand',x=>x.w.packed20={}],
 ['interne dagindex',x=>x.w.reportDays=1],
 ['ontbrekend deelrapport',x=>x.w.fixtures[0].packed23=null],
 ['beschadigd rapport',x=>x.w.fixtures[0].packed23='L1:'],
 ['geen wedstrijdrijen',x=>x.w.fixtures[0].packed23='{}'],
 ['onvolledige actiegegevens',x=>x.w.fixtures[0].analysis21={...report,extra23:{}}],
 ['opmaak in werkelijk ingepakt rapport',x=>x.w.fixtures[0].packed23=altered],
 ['onveilige archiefregel',x=>{x.w.year=2;x.w.history=[{year:1,reports:[{packed23:altered}]}]}],
 ['ontbrekend startgetal',x=>delete x.w.seed],
 ['ongeldige dag',x=>x.w.day=1e8],
 ['eigen competitie verwijst naar onbekende sleutel',x=>x.w.custom[1]='constructor'],
 ['ontbrekende wedstrijd eigen competitie',x=>x.w.fixtures.pop()],
 ['ongeldige speeldag',x=>x.w.fixtures[0].day=999],
 ['onvolledig bericht',x=>x.w.news.push(null)],
 ['toekomstig jaar in seizoenarchief',x=>x.w.history=[{year:345}]],
 ['lege kalender eigen competitie',x=>x.w.fixtures=[]],
 ['verkeerd formatieboek',x=>x.w.formationBook=true],
 ['club zonder eigen sleutel',x=>x.w.club='constructor'],
 ['ongeldige bronsleutel',x=>x.w.id='ssl-\n'],
 ['niet-carrièresleutel als doel',()=>{},'match/free'],
 ['lege spelersnaam',x=>x.w.teams.c0.roster[0].name=''],
 ['onbruikbaar speler-ID',x=>x.w.teams.c0.roster[0].id='prototype'],
 ['onveilige archiefsleutel',x=>x.w.news.push(JSON.parse('{"__proto__":{"lading":"test"}}'))],
 ['constructor als sleutel',x=>x.w.teams.c0.roster[0].constructor='test'],
 ['niet-eindig getal',x=>x.w.extra=JSON.parse('1e999')],
 ['opmaak in naam',x=>x.w.teams.c0.name='<b>naam</b>'],
 ['onvolledige opmaak met attribuut',x=>x.w.teams.c0.name='<b title="test"'],
 ['opmaak in veldnaam',x=>x.w.formationBook['<b>naam</b>']=[]],
 ['verhulde opmaak',x=>x.w.news.push({text:JSON.parse('"\\u003cb>tekst\\u003c/b>"')})],
 ['gewijzigde profielnaam',x=>x.w.teams.c0.boss20={id:'me',profileName34:'1+2'}],
 ['onvolledige wedstrijd',x=>x.match={year:1}],
 ['ongeldige wedstrijdwaarde',x=>x.match=false]
])test('Afgewezen vóór openen van opslag · '+what,async()=>{
 const data=structuredClone(sample);edit(data);opened=false;
 const originalId=data.w.id;
 await assert.rejects(async()=>S.importBackup(data,id||'ssl-99-c0'),/Ongeldige carrière|wedstrijd.*onvolledig/);
 assert.equal(opened,false);
 assert.equal(data.w.id,originalId);
 assert.equal(Object.hasOwn(Object.prototype,'lading'),false);
});

test('Nieuwe export bewaakt ook een los bekerduel, een complete klasse en de onderbroken partij',async()=>{
 const w=C.createWorld(null,34733);
 const original={format:'ssl-backup-1',w,match:{fid:'moment'}};
 const file=await S.backupFile(original),raw=JSON.stringify(await S.readBackupFile(file));
 assert.equal(raw,JSON.stringify(original));
 const data=JSON.parse(new TextDecoder().decode((await import('node:zlib')).gunzipSync(new Uint8Array(await file.arrayBuffer()))));
 assert.ok(data.inventory1);
 const cup=w.fixtures.find(f=>f.type==='cup'),league=w.fixtures.find(f=>f.type==='league');
 assert.ok(cup&&league);
 for(const edit of [
  copy=>copy.w.fixtures=copy.w.fixtures.filter(f=>f.id!==cup.id),
  copy=>copy.w.fixtures=copy.w.fixtures.filter(f=>f.code!==league.code),
  copy=>delete copy.match,
  copy=>copy.inventory1=[]
 ]){
  const copy=structuredClone(data);
  edit(copy);
  await assert.rejects(read(JSON.stringify(copy)),/Onvolledig seizoenarchief/);
 }
});
