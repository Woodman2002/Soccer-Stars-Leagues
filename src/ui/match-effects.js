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
const fixtures23=new WeakMap();
function describe23(m,f){
 const title=modWorldCareer.fixtureName(f);
 if(title)fixtures23.set(m,title+(['league','custom'].includes(f.type)&&!f.pool21&&Number.isInteger(f.stage)?' · ronde '+(f.stage+1):''));
}
function context23(m){
 const fields=[fixtures23.get(m),m.occasion];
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
 return m.occasion||'';
}
function resultMoment(m){
 if(m.phase!=='done')return '';
 if(m.winner!=null&&m.outcomes?.[m.winner])return m.outcomes[m.winner];
 const rows=[];
 for(const side of [0,1]){
  const stake=m.stakes?.[side];
  if(stake?.draw==='enough'&&m.score[side]>=m.score[1-side]){
   const label=stake.label.replace(/^Een punt volstaat voor /,'');
   rows.push(m.teams[side].name+' heeft '+label+' veiliggesteld');
  }
 }
 return rows.join(' · ');
}

return {arenaOccasion,matchEffects,resultMoment,describe23,context23};
})();
