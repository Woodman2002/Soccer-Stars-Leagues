// ui/match-effects.js
const modUiMatchEffects=(()=>{
// Display state is local to one canvas. No effect advances the clock or consumes match RNG.
function matchEffects(){
 const marks=[];let shake=0;
 return {
  contact(kind,a,b,speed){
   if(speed<190||marks.length>=16||!['post','disc','rail','goal'].includes(kind))return;
   const x=b?(a.x*b.r+b.x*a.r)/(a.r+b.r):a.x,y=b?(a.y*b.r+b.y*a.r)/(a.r+b.r):a.y;
   marks.push({x,y,kind,age:0,strength:Math.min(1,speed/750)});
   if(kind==='goal')shake=110;
  },
  active(){return marks.length>0||shake>0},
  update(ms){shake=Math.max(0,shake-ms);for(let i=marks.length-1;i>=0;i--){marks[i].age+=ms;if(marks[i].age>=290)marks.splice(i,1)}},
  offset(ctx){if(shake)ctx.translate(Math.sin(shake*.16)*shake/90,Math.cos(shake*.20)*shake/115)},
  paint(c){
   c.save();
   for(const e of marks){
    const t=e.age/290,n=e.kind==='goal'?10:5;
    c.globalAlpha=(1-t)*.65;c.fillStyle=e.kind==='post'?'#ffcf6a':e.kind==='goal'?'#eafb9a':'#eaffdb';
    for(let i=0;i<n;i++){
     const a=i*Math.PI*2/n+e.x*.04,d=4+(8+e.strength*17)*t;
     c.fillRect(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,2.4*(1-t)+.3,1.3);
    }
   }c.restore();
  }
 };
}
// Presentation only. Never copy a fixture or the career into a shot or save.
const fixtures23=new WeakMap(),occasions36=new WeakMap();
function describe23(m,f,occasion=''){
 const title=modWorldCareer.fixtureName(f);
 if(occasion)occasions36.set(m,occasion);else occasions36.delete(m);
 if(title)fixtures23.set(m,title+(['league','custom'].includes(f.type)&&!f.pool21&&Number.isInteger(f.stage)?' · ronde '+(f.stage+1):''));
}
function context23(m){
 const fields=[fixtures23.get(m),occasions36.get(m),m.occasion==='Rivalenduel'?'':m.occasion];
 if(m.goldenGoal)fields.push('Golden Goal');
 else if(m.ko&&!m.leg&&!m.directSeries&&!fields.some(Boolean))fields.push('Knock-out');
 if(m.leg)fields.push('Totaal '+m.score.map((n,s)=>n+m.agg[s]).join('–'));
 if(m.phase==='done'){
  if(m.resolution==='Verlenging')fields.push('Na verlenging');
  if(m.winner!=null&&m.outcomes?.[m.winner])fields.push(m.outcomes[m.winner]);
 }
 const title=[...new Set(fields.filter(Boolean))].join(' · ');
 return title?'<p class="context23">'+modUiShared.esc(title)+'</p>':'';
}
function arenaOccasion(m){
 return occasions36.get(m)||m.occasion||'';
}
// The view is reattached on resume. Nothing is sent to the shot worker,
// written to the match save or committed to the official table.
const groups=new WeakMap();
function attachGroup(m,w,f){
 const games=modWorldStakes.programme(w,f);
 if(!games.length)return;
 const rounds=new Map();
 for(const game of games){
  if(!rounds.has(game.day)){
   const date=w.year?' · '+modWorldCareer.dateLabel(w,game.day):'';
   const label='Ronde '+(game.stage+1)+date+(game.day===f.day?' · nu':'');
   rounds.set(game.day,{label,games:[]});
  }
  rounds.get(game.day).games.push(game);
 }
 groups.set(m,{rounds:[...rounds.values()],rows:()=>modWorldStakes.virtualTable(w,f,m.score)});
}
function programmeRows(m,i){
 const {byId,esc}=modUiShared;
 return groups.get(m).rounds[i].games.map(({h,a})=>{
  const here=i===0&&h===m.teams[0].id&&a===m.teams[1].id;
  return '<div class="fixture34'+(here?' my22':'')+'"><span>'+esc(byId[h]?.name||h)+'</span><b>'+
   (here?m.score.join('–'):'–')+'</b><span>'+esc(byId[a]?.name||a)+'</span></div>';
 }).join('');
}
function bindProgramme(m){
 const select=modUiShared.$('#round34');
 if(select)select.onchange=()=>{modUiShared.$('#games34').innerHTML=programmeRows(m,+select.value)};
}
function groupView(m){
 const group=groups.get(m);
 if(!group||m.phase==='done')return '';
 const {esc,crest,byId,options}=modUiShared;
 const rows=group.rows();
 const body=rows.map((r,i)=>{
  const here=m.teams.some(t=>t.id===r.id),team=byId[r.id];
  return '<tr'+(here?' class="my22"':'')+'><td>'+(r.shared21??i+1)+'</td><th scope="row"><span class="tableclub">'+
   crest(team)+'<span>'+esc(team?.name||r.id)+'</span></span></th><td>'+r.gp+'</td><td>'+r.gf+'–'+r.ga+
   '</td><td><strong>'+r.pts+'</strong></td></tr>';
 }).join('');
 const info=(rows.some(r=>r.shared21!=null)?'Gelijke nummers delen een plek. ':'')+
  (rows.some(r=>r.deduction)?'Puntenaftrek is verwerkt.':'');
 const choices=group.rounds.map(({label},i)=>[i,label]);
 return '<details class="fold12" name="pause34"><summary>Virtuele stand</summary>'+
  '<small>Zo staat het als dit duel in '+m.score.join('–')+' eindigt. De andere duels van deze ronde tellen nog niet mee.</small>'+
  '<table class="stand22 virtual34" aria-label="Virtuele stand"><thead><tr><th>#</th><th>Ploeg</th><th aria-label="Gespeeld">G</th><th>Goals</th><th aria-label="Punten">P</th></tr></thead><tbody>'+
  body+'</tbody></table>'+(info?'<small>'+info+'</small>':'')+'</details>'+
  '<details class="fold12" name="pause34"><summary>Programma</summary>'+
  (choices.length>1?'<select id="round34" aria-label="Speelronde">'+options(choices,0)+'</select>':'<b>'+esc(choices[0][1])+'</b>')+
  '<div id="games34" aria-live="polite">'+programmeRows(m,0)+'</div><small>Alleen van dit duel is de tussenstand bekend.</small></details>';
}
// Read exactly the coach's pre-match conditions and the public score.
function requirements(m){
 if(m.series||m.decider||m.practice||m.phase==='done')return '';
 const {esc}=modUiShared;
 const goals=n=>modUiShared.quantity(n,'goal');
 const fold=(rows,explain)=>'<details class="fold12" name="pause34"><summary>Wat staat er op het spel?</summary>'+rows+
  '<small>'+explain+'</small></details>';
 if(m.ko){
  const extra=m.half>=3;
  const tie=extra?'strafschoppen':'verlenging';
  const rows=m.teams.map((team,side)=>{
   const {margin}=modCoreClock.objective19(m,side);
   const status=margin>0?'Deze stand volstaat voor winst':
    margin<0?'Nog '+goals(-margin)+' voor '+tie+' en '+goals(1-margin)+' voor winst':
    extra&&m.goldenGoal?'De volgende goal beslist':
    (extra?'Bij deze stand volgen strafschoppen':'Bij deze stand volgt verlenging')+'. Nog 1 goal voor winst';
   return '<div class="read16"><strong>'+esc(team.name)+'</strong><br><b>'+status+'</b></div>';
  }).join('');
  const rule=m.leg?'De twee uitslagen tellen samen. Uitdoelpunten tellen even zwaar. ':'';
  return fold(rows,rule+'Dit geldt als de tegenstander niet meer scoort.'+
   (m.goldenGoal&&!extra?' In de verlenging beslist de eerste goal.':''));
 }
 const rows=m.teams.map((team,side)=>{
  const {stake,margin,minimum,short,optional}=modCoreClock.objective19(m,side);
  if(!stake?.label)return '';
  const status=optional?'Nog '+goals(short)+' voor zekerheid':
   margin<minimum?'Nog '+goals(minimum-margin)+' nodig':
   stake.draw==='enough'?'Deze stand volstaat':'Vereiste marge gehaald';
  return '<div class="read16"><strong>'+esc(team.name)+'</strong><br>'+esc(stake.label)+
   '<br><b>'+status+'</b></div>';
 }).join('');
 return rows?fold(rows,'Gebaseerd op de ranglijst vóór deze speelronde en de score in dit duel. Tussenstanden op andere velden zijn voor beide trainers onbekend.'):'';
}
function resultMoment(m){
 if(m.phase!=='done')return '';
 if(m.winner!=null&&m.outcomes?.[m.winner])return m.outcomes[m.winner];
 const rows=[];
 for(const side of [0,1]){
  const {stake,secure}=modCoreClock.objective19(m,side);
  if(stake?.draw==='enough'&&secure){
   const label=stake.objective19||stake.label.replace(/^Een punt volstaat voor /,'');
   rows.push(m.teams[side].name+' heeft '+label+' veiliggesteld');
  }
 }
 return rows.join(' · ');
}

return {arenaOccasion,matchEffects,resultMoment,describe23,context23,requirements,attachGroup,groupView,bindProgramme};
})();
