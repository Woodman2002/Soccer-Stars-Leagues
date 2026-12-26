import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,appendFileSync,rmSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {serialize} from 'node:v8';
import {passages,generations} from '../tools/generation-audit.mjs';
const a=(id,rating,club='a',age=23)=>({id,rating,club,age});

test('passages van de zes grenzen sluiten per ID, ook bij transfers en herintreding',()=>{
 const before=[a('transfer',96),a('daalt',90),a('stopt',95),a('groeit',87),a('vrij',82,null)];
 const after=[a('transfer',96,'b'),a('daalt',85),a('instroom',95),a('groeit',91),a('vrij',82,'b')];
 const rows=passages(before,after);
 assert.deepEqual(rows[90],{start:3,added:['instroom'],up:['groeit'],out:['stopt'],down:['daalt'],end:3});
 assert.deepEqual(rows[95],{start:2,added:['instroom'],up:[],out:['stopt'],down:[],end:2});
 for(const r of Object.values(rows)){
  assert.equal(r.start+r.added.length+r.up.length-r.out.length-r.down.length,r.end);
  assert.ok(![...r.added,...r.up,...r.out,...r.down].includes('transfer'));
 }
 assert.throws(()=>passages(before,[...after,after[0]]),/Dubbele/);
 assert.throws(()=>passages([a('geen',null)],after),/rating/);
});

test('jaarovergang telt stoppers en jongeren met dezelfde opvolgduur, inclusief niet-doorbrekers',t=>{
 const dir=mkdtempSync('dist/generaties-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const seed=13,build='controle',start=[a('blijft',93),a('stopt',95)],arrival=a('nieuw',89,'b',19);
 const store=(year,label,fields)=>writeFileSync(dir+'/season-'+year+'-'+label+'.json.gz',
  gzipSync(JSON.stringify({seed,year,build,...fields})));
 const opening=(year,players)=>store(year,'market-opening',{stage:'opening',day:0,rows:{players}});
 opening(1,start);
 const prior=[...start,arrival];
 store(1,'market-after-window',{day:28,rows:{players:prior}});
 const mapped=prior.map(p=>({...p,team:p.club,status:'active',minutes:380}));
 Object.assign(mapped[2],{entry:1,origin:'a',entryRating:87,promoted:1,graduateClub:'b'});
 store(1,'players',{rows:[...mapped,{...a('afval',61),team:'a',status:'academy',entry:1,origin:'a',minutes:0}]});
 opening(2,[a('blijft',93,'b',24),a('nieuw',91,'b',20)]);
 const retired=(id,reason)=>[id,0,0,0,0,0,0,0,0,JSON.stringify({end26:1,outside:reason})];
 writeFileSync(dir+'/after-1.v8',serialize({seed,build,w:{year:2,day:0,teams:{},
  globe20:{retired:[retired('stopt',false),retired('afval',true)]}}}));
 const {summary,players,details}=generations(dir);
 assert.equal(summary.years,1);assert.equal(summary.openings[1].counts[90],2);
 assert.equal(summary.thresholds[0].grades[90].documentedRetirements,1);
 assert.deepEqual(details[0].annual[90].added,['nieuw']);
 assert.deepEqual(details[0].periods.at(-1).grades[90].up,['nieuw']);
 const cohort=summary.cohorts[0];
 assert.equal(cohort.n,2);assert.equal(cohort.signed,1);
 assert.deepEqual(cohort.byStatus,{active:1,outside:1});
 assert.equal(players.find(p=>p.id==='blijft').peak.longest,2);
 assert.deepEqual(players.find(p=>p.id==='nieuw').firstPro,{year:1,day:28,rating:89,club:'b',source:'after-window'});
 store(1,'market-deadline',{day:27,rows:{players:prior}});
 const log=(n,rows)=>appendFileSync(dir+'/season-'+n+'-events.jsonl.gz',
  gzipSync(rows.map(x=>JSON.stringify({year:1,arrive:[],out:[],...x})).join('\n')+'\n'));
 log(1,[{day:7,event:'academy',club:'a',arrive:[['nieuw',87,'a',1,3]]}]);
 log(1,[{day:14,event:'loan',club:'a',out:[['nieuw',88,'a',1,3]]},
  {day:14,event:'loan',club:'b',arrive:[['nieuw',88,'a',1,3]]}]);
 log(2,[{day:172,event:'develop12',club:'b',out:[['nieuw',89,'a',1,3]]},
  {year:2,day:7,event:'market',club:'b',arrive:[['na-proef',93,'b',2,2]]}]);
 const full=generations(dir),player=full.players.find(p=>p.id==='nieuw');
 assert.deepEqual(player.firstPro,{year:1,day:7,rating:87,club:'a',source:'academy'});
 assert.deepEqual(player.moves.map(x=>[x.kind,x.rating,x.owner,x.year]),[
  ['arrive',87,'a',1],['out',88,'a',1],['arrive',88,'a',1],['out',89,'a',1]
 ]);
 assert.equal(full.players.some(p=>p.id==='na-proef'),false);
 assert.deepEqual(full.details[0].periods.map(x=>x.to),['day-27','day-28','closing','next']);
 assert.deepEqual(full.summary.thresholds,summary.thresholds);
});

test('late meetstart houdt wereldwijde groei, jeugd en administratieve toegang gescheiden',t=>{
 const dir=mkdtempSync('dist/latere-meting-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const save=(year,label,fields)=>writeFileSync(dir+'/season-'+year+'-'+label+'.json.gz',
  gzipSync(JSON.stringify({seed:6,year,build:'herstart',...fields})));
 const local=a('lokaal',93),imported=a('eerder-buitenland',91,'extBRA'),student=a('extern-talent',84,'extBRA');
 imported.origin42={initial:true,year:7,rating:91};student.origin42={initial:false,year:7,rating:84};
 save(7,'market-opening',{stage:'opening',day:0,rows:{players:[local]}});
 save(7,'opening',{external42:[imported,{...student,young42:true}],academy42:[]});
 save(7,'players',{rows:[{...imported,status:'active',team:'a',minutes:100},
   {...student,status:'active',team:'a',minutes:320,firstContractRating:86,firstPlayedRating:87}],
   external42:[{...local,team:'extBRA',status:'external',minutes:0,estimated:210}]});
 save(8,'market-opening',{stage:'opening',day:0,rows:{players:[{...student,rating:90,club:'a'},{...imported,club:'a'}]}});
 save(8,'opening',{external42:[{...local,club:'extBRA'},{...student,id:'naschool',young42:true,origin42:{initial:false,year:8,rating:84}}],academy42:[]});
 const {summary,players}=generations(dir),world=summary.world42;
 assert.equal(summary.firstObservation,7);
 assert.equal(summary.years,1);assert.equal(world.observations[0].unique,3);
 assert.equal(world.observations[0].foreignYouth.n,1);
 assert.equal(world.combined[90].start,2);assert.equal(world.combined[90].end,3);
 assert.equal(world.combined[90].firstObservedBelow,1);
 assert.equal(world.playedAndFree[90].movedInAtGrade,1);assert.equal(world.playedAndFree[90].abroadAtEnd,1);
 const kid=players.find(p=>p.id===student.id);
 assert.equal(kid.firstContractRating,86);assert.equal(kid.firstPlayedRating,87);
 assert.equal(players.find(p=>p.id===local.id).firstPlayedRating,undefined);
 assert.equal(world.externalCohorts[0].meanChangeAmongKnown,6);
 assert.equal(world.development.stages.externalAcademy.n,1);
 assert.deepEqual(world.transitions[0],{year:7,start:3,end:4,unresolved:[],flows:{
  active:{external:1},external:{active:1},foreignYouth:{active:1},new:{foreignYouth:1}}});
 save(8,'opening',{external42:[imported],academy42:[]});
 assert.throws(()=>generations(dir),/Dubbele/);
});

test('een buitenlandse contractafloop, pensioen en afgevallen jongere hebben andere eindbestemmingen',t=>{
 const dir=mkdtempSync('dist/uitstroom-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const save=(year,label,fields)=>writeFileSync(dir+'/season-'+year+'-'+label+'.json.gz',
  gzipSync(JSON.stringify({seed:6,year,build:'einde',...fields})));
 const release={...a('afloop',91,'extARG'),origin42:{year:1,initial:true,rating:91}},
  retired={...release,id:'pensioen'},trial={...release,id:'jeugd',origin42:{year:1,initial:false,rating:91},young42:true};
 save(1,'market-opening',{stage:'opening',day:0,rows:{players:[]}});
 save(1,'opening',{external42:[release,retired,trial],academy42:[]});
 save(1,'players',{rows:[],external42:[release,retired,trial].map(p=>({...p,team:p.club,status:p.young42?'externalAcademy':'external',minutes:0}))});
 save(2,'market-opening',{stage:'opening',day:0,rows:{players:[a('afloop',91,null)]}});
 save(2,'opening',{external42:[],academy42:[]});
 const leave=(id,outside)=>[id,0,0,0,0,0,0,0,0,JSON.stringify({end26:1,outside})];
 writeFileSync(dir+'/after-1.v8',serialize({seed:6,build:'einde',w:{year:2,day:0,teams:{},globe20:{retired:[leave('pensioen',false),leave('jeugd',true)]}}}));
 const {world42:z}=generations(dir).summary;
 assert.deepEqual(z.transitions[0].flows,{external:{free:1,retired:1},foreignYouth:{outside:1}});
 assert.equal(z.playedAndFree[90].movedInAtGrade,1);assert.equal(z.combined[90].documentedRetirements,1);
 assert.equal(z.externalCohorts[0].states.outside,1);
});
