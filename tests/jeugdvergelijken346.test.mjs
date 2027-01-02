import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};

const {ui_career:P,ui_shared:H,world_career:C,world_market:M,core_players:Q}=await engine('ui/game.js','ui/team-picker.js',src=>
 src.replace('return {careerAction,getW,',`return {T:talent29,school(world,players){
  w=world;compare29=players.map(p=>p.id);
  return {comparison:comparison29(),reports:reports21(),row:schoolRow29};
 },careerAction,getW,`));
const T=P.T;
function school(seed){
 const w=C.createWorld('c0',seed),t=w.teams.c0;
 w.day=1;
 C.academy14.open(w);
 const p=T.list(w,t)[0];
 assert.ok(p&&!t.roster.includes(p));
 return {w,t,p};
}
function values(html,label){
 const row=html.split('<th scope="row">'+label+'</th>')[1]?.split('</tr>')[0];
 assert.ok(row,label);
 return [...row.matchAll(/<td>(.*?)<\/td>/g)].map(g=>g[1].replace(/<[^>]*>/g,''));
}
const range=(w,p,k)=>{
 const [a,b]=M.guess20(w,p,k);
 return a===b?String(a):a+'–'+b;
};
test('UI-22-02 · eigen jeugd en een andere opleiding blijven herkenbaar vóór en na een scoutingsrapport',()=>{
 const {w,t,p}=school(23903);
 const {t:source,p:other}=T.prospects(w,t).find(z=>z.t.outside42);
 const before=M.scouting20(w,other);
 function verify(sent){
  const {comparison,reports,row}=P.school(w,[p,other]);
  const check=(label,a,b)=>assert.deepEqual(values(comparison,label),[String(a),String(b)],label);
  check('Rating',Q.overall(p),range(w,other,'rating'));
  for(const [k,label] of Object.entries(Q.attributes))check(label,p[k],range(w,other,k));
  check('Mogelijke piek',range(w,p,'potential'),range(w,other,'potential'));
  check('Informatie','Eigen club',M.scouting20(w,other)+'%');
  check('Rapport','–',sent?'S1 · '+C.dateLabel(w,w.day):'Eerste indruk');
  check('Voorstel','Nog geen bod','Nog geen bod');
  check('Weekloon','–','–');
  assert.ok(row(t,p).includes('>'+Q.overall(p)+'<'));
  assert.ok(row(source,other).includes('>'+range(w,other,'rating')+'<'));
  assert.equal(reports.includes(row(source,other)),sent);
 }
 verify(false);
 assert.ok(T.start(w,source.country,'aim',null,0,{},other.id));
 w.day=w.scout.due;
 T.complete(w);
 assert.equal(w.reports15[0].rows[0].id,other.id);
 const after=M.scouting20(w,other);
 assert.ok(after>before&&after<100);
 verify(true);
});

test('UI-22-02 · een eerste eigen jeugdvoorstel blijft een bod en wordt geen lopende loonlast',()=>{
 const {w,t,p}=school(23901);
 const q=T.ask(w,t,t,p);
 assert.equal(T.offer(w,t,t,p,q.weekly,q.years),'');
 const bid=p.race29.offers.find(x=>x.club===t.id);
 const {comparison}=P.school(w,[p]);
 assert.equal(values(comparison,'Voorstel')[0],'Eigen voorstel');
 assert.equal(values(comparison,'Weekloon')[0],H.cash(bid.weekly));
 assert.equal(values(comparison,'Tekengeld')[0],H.cash(bid.fee));
 assert.equal(values(comparison,'Totaal bij volle seizoenen')[0],H.cash(bid.weekly*52*bid.years+bid.fee));
 assert.equal(values(comparison,'Rating')[0],String(Q.overall(p)));
});
