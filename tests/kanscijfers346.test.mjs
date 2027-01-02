import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {core_match:M,core_match_stats:S,core_players:P,core_ai:AI,data_clubs:{clubs}}=await engine();
globalThis.location=new URL('https://localhost/');
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.localStorage={getItem:()=>null};
// Alleen de testkopie krijgt toegang tot dezelfde tabbladen als de gebruiker.
const {ui_statistics:D}=await engine('ui/game.js','ui/month.js',
 source=>source.replace(/return \{(?=[^{}]*\bgoalMaps06\b[^{}]*\bmatchDetail\b)/,'return {panels23,'));
assert(D.panels23 instanceof Map,'De statistiektabbladen van de testkopie zijn niet beschikbaar');
delete globalThis.document;

const game=()=>M.createMatch(...clubs.filter(c=>!c.empty22).slice(0,2).map(c=>P.teamFrom(c,123)),
 {seed:123,perHalf:6,first:0});
function play(m){
 assert(M.shoot(m,{slot:m.turn*5,power:.035,angle:0}));
 while(m.phase==='rolling')M.tick(m);
}
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
function view(m){
 const html=D.matchDetail(m,['Thuis','Uit']);
 const {render,state}=D.panels23.get(+html.match(/data-lab="(\d+)"/)[1]);
 const tab=(tab,options)=>render({...state,tab,...options});
 const players=tab('Spelers');
 return {
  summary:text(html),
  player:id=>text(players.split('data-player346="'+id+'"')[1].split('</details>')[0]),
  shots:()=>text(tab('Schoten',{outcome:'Met xG'})),
  sources:()=>state.sources346.map(render=>text(render()))
 };
}
function compare(m,home,away,labels){
 const ui=view(m);
 for(const label of labels){
  const expected=home+' '+label+' '+away;
  assert(ui.summary.includes(expected),expected+' ontbreekt in '+ui.summary.slice(0,800));
  assert(ui.player(0).includes(label+' '+home));
  assert(ui.player(100).includes(label+' '+away));
 }
 return ui;
}
const big=['Grote kansen','Grote kansen gemist'];
test('Alleen aftrap, één meting en twee gemeten nullen blijven onderscheiden',()=>{
 const m=game();
 play(m);
 let ui=compare(m,'–','–',big);
 assert(ui.summary.includes('Geen kansmetingen beschikbaar'));
 assert(ui.player(0).includes('xG – xA –'));
 play(m);
 ui=compare(m,'–','0',big);
 assert(ui.summary.includes('– xG 0,00'));
 assert(ui.summary.includes('0,00 xGA –'));
 assert(ui.shots().includes('1 moment · 0,00 xG'));
 play(m);
 ui=compare(m,'0','0',big);
 assert(ui.summary.includes('Alle gemeten zetten kwamen uit op 0,00 xG.'));
 assert(ui.shots().includes('2 momenten · 0,00 xG'));
 assert(ui.player(0).includes('xG 0,00 xA 0,00'));
 assert(ui.player(100).includes('xG 0,00 xA 0,00'));
 assert.deepEqual(m.expected,[[0,0],[0,0]]); // geen schot, wel kansmetingen
});

test('Zonder kansmodel blijven zetten en pogingen meetbaar, ook na inpakken',()=>{
 const m=game();
 delete m.expected;
 play(m);play(m);play(m);
 const report=S.report21(m);
 const actor=report.rows.find(p=>p.s===0&&p.i===0);
 delete actor.contacts12;
 const saved={sc:m.score,stats:m.stats,packed23:S.packReport23(report)};
 const ui=compare(saved,'–','–',big);
 assert(ui.summary.includes('0 Pogingen 0'));
 assert(ui.summary.includes('2 Zetten 1'));
 assert(ui.summary.includes('Geen kansmetingen beschikbaar'));
 assert(!ui.summary.includes('0,00 xG'));
 assert(ui.player(0).includes('Botsingen –'));
 assert(ui.player(100).includes('Botsingen 0'));
 assert(ui.player(100).includes('xG – xA –'));
});

test('Een ontbrekende waarde bij de thuisploeg laat de kansen en bronnen van de uitploeg intact',()=>{
 const m=game();
 AI.simulate(m);
 const r=S.report21(m),away=r.actions.filter(a=>a[1]===1&&a[7]>=400);
 const misses=away.filter(a=>a[9]!==1).length;
 assert(away.length>0&&misses>0);
 // Alleen een kanswaarde van de thuisploeg ontbreekt in dit rapport.
 const j=r.actions.findIndex(a=>a[1]===0&&a[7]>0);
 assert(j>=0);
 r.actions[j][7]=null;
 r.extra23[j][8]=[];
 const saved={sc:m.score,stats:m.stats,expected:m.expected,goals:m.goals,packed23:S.packReport23(r)};
 const ui=view(saved);
 assert(ui.summary.includes('– Grote kansen '+away.length));
 assert(ui.summary.includes('– Grote kansen gemist '+misses));
 assert(ui.summary.includes('– xG '+D.value21(m.expected[1][1])));
 assert(ui.summary.includes(D.value21(m.expected[1][1])+' xGA –'));
 assert(ui.summary.includes('Grootste kansen'));
 for(const [key,n] of [['big21',away.length],['miss23',misses]]){
  const player=r.rows.find(p=>p.s===1&&p.v[key]>0);
  assert(ui.sources().some(s=>s.includes('Thuis · – Uit · '+n)&&s.includes(player.name)));
 }
});
