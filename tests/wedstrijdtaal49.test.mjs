import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_statistics:S,ui_review:V}=await engine('ui/game.js','ui/career.js');

test('Loopbaancijfers tellen optredens, beoordelingen en gemeten kansen per beschikbare bron',()=>{
 const old=[1,'c0','league/Nederland',1,1,700,1,0,0,0,1,1,0,0,0,1,0,1,0,68,0,5.1,0,1,0];
 const current=[2,'c0','league/Nederland/0',2,1,1100,0,1,625,150,3,2,1,0,0,1,0,3,2,62,0,7.2,1,0,1,0,1,1,7,0,1,2,1,8,2,1,2];
 const data={detail21:[old,current]},copy=structuredClone(data);
 const html=S.careerRows21(data);
 assert.deepEqual(data,copy);
 assert.doesNotMatch(html,/\b(?:rode kaarten?|gele kaarten?)\b/i);
 assert.equal(data.detail21[1][9],150);
 assert.ok(html.includes('Wedstrijden met statistieken · 3 · gemiddeld cijfer 6,50'));
 const totals=html.split('</div>')[0];
 for(const [name,value] of [['Duels met extra cijfers',2],['Duels met xG',2],['xG','0,63'],['Assists',1],['xA','0,15'],
  ['Grote kansen gemist',1],['Balverlies',2],['Geslaagd via de band',1],['Schietlijn vrijgemaakt',2],
  ['Schietlijn afgesloten',1],['Positieve acties',4],['Negatieve acties',2],['Inspanning','12,3'],['Kansen voorbereid',1]])
  assert.ok(totals.includes(name+'<b>'+value+'</b>'),name);
 for(const note of ['xG is het verwachte aantal doelpunten','xA telt de scoringskansen','Een schietlijn is','Een zet via de band','fitheidspunten'])
  assert.ok(html.includes(note),note);
 assert.doesNotMatch(html,/testbouw|Fysieke duels|Groot gemist|Effectieve band|undefined|NaN/);
 assert.equal(S.careerRows21({}),'');
 const prior=S.careerRows21({detail21:[old]});
 assert.ok(prior.includes('xG<b>–</b>'));
 assert.ok(prior.includes('xA<b>–</b>'));
 assert.doesNotMatch(prior,/Duels met extra cijfers/);
});

test('Doelgemiddelde, onvolledige beoordelingen en gemeten nul blijven herkenbaar',()=>{
 const q=[3,'c0','league/Nederland',1,0,239,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1.9,0,0,1];
 const html=S.careerRows21({detail21:[q]});
 assert.ok(html.includes('gemiddeld cijfer –'));
 assert.ok(html.includes('xG<b>0,00</b>'));
 assert.ok(html.includes('xA<b>0,00</b>'));
 assert.ok(html.includes('Assists<b>0</b>'));
 assert.ok(html.includes('Goals / 90<b>–</b>'));
 assert.doesNotMatch(html,/NaN|undefined|Infinity/);
});

test('Competitie zonder bewaarde divisie toont geen verzonnen niveau of intern nummer',()=>{
 assert.equal(S.compName21('league/Nederland/0'),'Nederland · Divisie 1');
 assert.equal(S.compName21('league/Nederland/3'),'Nederland · Divisie 4');
 assert.equal(S.compName21('league/Nederland'),'Nederland');
 assert.equal(S.compName21('league/Nederland/'),'Nederland');
 assert.equal(S.compName21('wait/Nederland'),'Wachtcompetitie · Nederland');
 assert.equal(S.compName21('friendly'),'Oefenwedstrijd');
});

test('De film telt alleen afspeelbare zetten en houdt strafschoppen apart',()=>{
 const old=globalThis.document;
 let label;
 const host={childNodes:[],querySelector(){return null},prepend(b){label=b.textContent}};
 globalThis.document={querySelector:()=>host,createElement:()=>({})};
 try{
  V.bindFilm21({shots20:[{}],penReplays21:[{},{}]});
  assert.equal(label,'Opnamen bekijken · 1\u00a0zet · 2\u00a0strafschoppen');
  V.bindFilm21({penReplays21:[{}]});
  assert.equal(label,'Opnamen bekijken · 1\u00a0strafschop');
  const board=Array.from({length:11},()=>[1,2,0,0,1,1]);
  V.bindFilm21({film21:[[{},board],[{},board],[{},[]],[{goalie:0},board]]});
  assert.equal(label,'Opnamen bekijken · 2\u00a0zetten · 1\u00a0strafschop');
  label=null;V.bindFilm21({film21:[[{},[]]]});
  assert.equal(label,null);
  V.bindFilm21({film21:[null,[null,board],[{},Array(11).fill(null)],[{},[...board.slice(1),[0,0]]]]});
  assert.equal(label,null);
  V.bindFilm21({film21:[null,[{},board]]});
  assert.equal(label,'Opnamen bekijken · 1\u00a0zet');
 }finally{globalThis.document=old}
});
