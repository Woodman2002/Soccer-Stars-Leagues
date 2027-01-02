// core/formations.js
const modCoreFormations=(()=>{
const {random,clamp}=modCoreRandom;
const forms={
 'Ruit':[[.12,.5],[.29,.21],[.29,.79],[.36,.5],[.465,.40]],
 'Breed':[[.14,.47],[.27,.14],[.25,.84],[.45,.29],[.43,.68]],
 'Dubbel anker':[[.12,.32],[.12,.68],[.31,.45],[.42,.19],[.465,.72]],
 'Pressie':[[.18,.52],[.32,.32],[.42,.14],[.410,.52],[.42,.84]],
 'Schuine as':[[.12,.49],[.23,.72],[.34,.40],[.43,.20],[.46,.63]]
};
// Formation coordinates describe the physical 420 × 480 half-pitch. Leave
// room for the posts and the ball during mirrored starts and rail drills.
function clampPoint(x,y){
 x=clamp(x,32/840,.465);
 const minY=Math.max(32,480*.023+Math.sqrt(Math.max(0,38**2-((.5-x)*840)**2)))/480;
 return [x,clamp(y,minY,1-minY)];
}
function fits(p,others,limit=others.length){
 if(!Array.isArray(p)||p.length!==2||!Number.isFinite(p[0])||!Number.isFinite(p[1]))return false;
 const [x,y]=clampPoint(...p);
 if(p[0]!==x||p[1]!==y)return false;
 for(let j=0;j<limit;j++)if(Math.hypot((x-others[j][0])*840,(y-others[j][1])*480)<55)return false;
 return true;
}
function legal(points){
 if(!Array.isArray(points)||points.length!==5)return false;
 for(let i=0;i<5;i++)if(!fits(points[i],points,i))return false;
 return true;
}
function teamForm(team){
 if(legal(team.formation))return team.formation;
 const r=random(team.formSeed),base=Object.values(forms)[Math.floor(r()*5)];
 for(let t=0;t<10;t++){const points=base.map(([x,y])=>[clamp(x+(r()-.5)*.084,.08,.465),clamp(y+(r()-.5)*.14,.09,.91)]);if(legal(points))return points}
 return base;
}

Object.assign(forms,{
 'Laag blok':[[.085,.50],[.125,.34],[.125,.66],[.22,.47],[.37,.64]],
 'Verdedigend':[[.09,.49],[.18,.25],[.18,.74],[.26,.50],[.41,.57]],
 'Licht verdedigend':[[.105,.48],[.205,.32],[.225,.70],[.34,.40],[.43,.68]],
 'Balans':[[.12,.5],[.245,.24],[.245,.76],[.41,.38],[.41,.62]],
 'Licht aanvallend':[[.14,.47],[.27,.68],[.34,.29],[.409,.46],[.43,.78]],
 'Aanvallend':[[.15,.45],[.33,.58],[.45,.19],[.408,.48],[.45,.8]],
 'Alles vooruit':[[.22,.54],[.43,.19],[.46,.40],[.46,.61],[.43,.82]],
 'Compact':[[.14,.5],[.245,.37],[.245,.63],[.375,.60],[.401,.40]],
 'Counter':[[.095,.56],[.18,.32],[.20,.69],[.41,.17],[.46,.60]]
});
function label21(p){
 return Object.keys(forms).find(k=>forms[k].every(([x,y],i)=>p[i][0]===x&&p[i][1]===y))||'Eigen vorm';
}
function mirror17(points){
 // Reflect across the attack axis. Keep the same five slot identities.
 const flipped=points.map(([x,y])=>clampPoint(x,1-y));
 return legal(flipped)?flipped:null;
}
function plan21(m,s,points,name,automatic=false){
 if(![0,1].includes(s)||m.series||m.decider||!['aim','rolling','break'].includes(m.phase))return false;
 if(points!==null&&!legal(points))return false;
 m.pending21??=[null,null];
 m.pending21[s]=points===null?null:{points:structuredClone(points),name:String(name||label21(points)).slice(0,36),turn:m.count,automatic};
 return true;
}
function restart21(m){
 m.active21??=[null,null];
 for(let s=0;s<2;s++){
  const t=m.teams[s],plan=m.pending21?.[s];
  if(plan&&legal(plan.points)){
   t.formation=structuredClone(plan.points);
   // A substitution at the break can resubmit the unchanged layout.
   const last=m.active21[s]?.points;
   if(!last||!same18(last,plan.points)){
    (m.shapeEvents21??=[]).push({s,turn:m.count,half:m.half,score:m.score.slice(),on:m.stats?.map(row=>row[3]),name:plan.name,points:plan.points});
   }
   m.pending21[s]=null;
  }
  const points=teamForm(t);
  const old=m.active21[s];
  m.active21[s]={name:plan?.name||(!old&&t.shapeName22)||(old&&JSON.stringify(old.points)===JSON.stringify(points)?old.name:label21(points)),points:structuredClone(points)};
 }
}
// A coach remembers spaces, never roster indices. Two permutations of the
// same geometry refer to the same entry, even after a transfer.
const maxBook18=12;
function same18(a,b){
 return a.every(([x,y])=>b.some(p=>p[0]===x&&p[1]===y));
}
function validBook18(b){
 const book=b?.book18;
 if(book==null)return true;
 return !!b.id&&b.id!=='me'&&book.coach===b.id&&Array.isArray(book.items)&&book.items.length<=maxBook18&&
  book.items.every((v,i)=>v&&legal(v.points)&&typeof v.name==='string'&&v.name.length>0&&v.name.length<=36&&
   ['uses','turns','gf','ga','on','against'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)&&
   v.turns>=v.uses&&typeof v.trained==='boolean'&&
   !book.items.slice(0,i).some(other=>other.name===v.name||same18(other.points,v.points)));
}
function layouts18(b){
 return b?.book18&&validBook18(b)?b.book18.items:[];
}
// A small, sample-dependent preference in the coach's decision only.
// Sparse or untested plans cannot acquire a large reputation from one goal.
function evidence18(v){
 return clamp(((v.gf-v.ga)*4+v.on-v.against)/(36+v.turns),-.32,.32);
}
function shapeLine(points){
 const depth=points.reduce((a,p)=>a+p[0],0)/5;
 const deep=points.filter(([x])=>x<.20).length,high=points.filter(([x])=>x>=.37).length;
 return high>=4?'Alles vooruit':deep>=3&&high?'Counter':depth<.245?'Laag blok':
  depth>.33?'Hoge druk':high>=3?'Drie voorin':deep>=2&&high>=2?'Dubbel anker':'Middenblok';
}
function name18(points,items){
 const preset=Object.keys(forms).find(k=>same18(points,forms[k]));
 const left=Math.min(...points.map(p=>p[1])),right=Math.max(...points.map(p=>p[1]));
 const title=preset||(shapeLine(points)+' · '+
  (right-left<.47?'compact':right-left>.7?'breed':left+right<.9?'links':left+right>1.1?'rechts':'centraal'));
 let name=title,n=2;
 while(items.some(v=>v.name===name))name=title+' '+n++;
 return name;
}
function roleAt(x){return clamp((x-.27)*4.8,-1,1)}
// Clearance for a straight approach to a sample ball on the halfway line.
// Stop the swept disc at first contact. The editor uses the same geometry
// as the coach, without assuming power, aim precision or a future ball draw.
function laneGap(points,k,y,available){
 const {W,H,BALL,R}=modCorePhysics;
 const [x0,y0]=points[k],dx=(.5-x0)*W,dy=(y-y0)*H;
 const distance=Math.sqrt(dx*dx+dy*dy),end=Math.max(0,1-(R+BALL)/distance);
 let closest=Infinity;
 for(let j=0;j<points.length;j++){
  if(j===k||!available[j])continue;
  const u=(points[j][0]-x0)*W,v=(points[j][1]-y0)*H;
  const along=clamp((dx*u+dy*v)/(distance*distance),0,end);
  const a=u-dx*along,b=v-dy*along;
  closest=Math.min(closest,a*a+b*b);
 }
 return Math.sqrt(closest)-2*R;
}
function centreLanes(points,absent=[]){
 const {W,H,R,BALL}=modCorePhysics;
 const available=points.map((_,k)=>!absent[k]);
 if(points.some(([x,y],k)=>available[k]&&Math.hypot((.5-x)*W,(.5-y)*H)<R+BALL+1))return null;
 return points.map((_,i)=>available[i]&&laneGap(points,i,.5,available)>0);
}
function adapt21(m,s,opening=false){
 if(m.decider||m.series||(!opening&&!m.count&&m.phase!=='break'))return;
 // A manual order survives resuming a game in simulation mode.
 if(m.pending21?.[s]&&!m.pending21[s].automatic)return;
 const t=m.teams[s],plan=modCoreStrategy.gamePlan(m,s,opening);
 const coach=t.boss20,identity=coach?.id??t.formSeed??t.id,book=layouts18(coach);
 const q=clamp(plan.skills.adapt/100,.18,.99)*(.7+.3*plan.flex);
 // At kickoff assess each previous start separately. Once play begins
 // only the opponent's last visible restart is relevant.
 const current=teamForm(t),observed=opening?[]:m.active21?.[1-s]?.points||teamForm(m.teams[1-s]);
 const starts=plan.preparation?m.opposition[1-s].starts:[observed.filter((_,k)=>!m.teams[1-s].roster[m.on[1-s][k]].out21)];
 const rival=starts.length===1?starts[0]:starts.flat();
 const confidence=opening?plan.preparation:1;
 const players=m.on[s].map(i=>t.roster[i]);
 const playing=players.filter(p=>!p.out21).length;if(!playing)return;
 const forward=players.map(p=>{
  if(p.out21)return 0;
  const v=modCorePlayers.effective12(p);
  return (v.aim+v.power)*.5-v.mass;
 });
 const seenWidth=!rival.length ? .18 : rival.reduce((sum,p)=>sum+Math.abs(.5-p[1]),0)/rival.length;
 const theirWidth=opening?.18+(seenWidth-.18)*confidence:seenWidth;
 // Value an outlet on the open side, but cover the opponent's high
 // players when defending. Use the last restart, never the queued shape.
 const marked=plan.mark>=0?observed[plan.mark%5]:null;
 const weight=p=>p[0]**2*(p===marked?1+plan.repeated:1);
 const threat=rival.reduce((n,p)=>n+weight(p),0)||1;
 const lean=rival.reduce((n,p)=>n+weight(p)*(.5-p[1]),0)/threat;
 // During the break the turn still refers to the previous half.
 const kickoff=(m.phase==='break'?(m.half===3?m.first:1-m.first):m.turn)===s;
 const shift=q*lean*(plan.protect*.4-plan.chase*.28+.15*plan.repeated)*confidence;
 const style=(t.style??.5)-.5;
 // A direct coach can defend a lead with a high outlet. A rival that
 // presses repeatedly leaves extra space behind the first line.
 const counter=plan.protect*(.66*plan.direct+.34*plan.riskAppetite+.25*plan.press);
 const desired=clamp(.281+.041*counter+.129*plan.pressure+.048*style+.019*plan.stalled-.021*plan.stress
  +.016*plan.buildup+.042*(plan.riskAppetite-.5)+(kickoff?.009:-.009),.17,.392);
 const width=clamp(.167+.072*plan.banks+.043*plan.block+.018*plan.chase-.032*plan.protect+
  (.18-theirWidth)*q*.4+.085*(plan.direct-.5)+.028*(plan.riskAppetite-.5),.105,.247);
 const span=.218+.097*plan.direct+.018*plan.protect+.085*counter;
 const {W,H,BALL,R,GOAL}=modCorePhysics;
 const range=players.map(p=>p.out21?0:modCorePhysics.rollDistance(modCorePlayers.powerLimit(p)));
 const centre=forward.reduce((a,b)=>a+b)/playing;
 // Can a player actually reach a loose ball without first hitting a
 // teammate? Sample the centre and both sides, never a future kickoff draw.
 function access(points,y){
  let best=0,second=0,options=0;
  for(let k=0;k<5;k++){
   if(!range[k])continue;
   const [x0,y0]=points[k],dx=(.5-x0)*W,dy=(y-y0)*H;
   const distance=Math.sqrt(dx*dx+dy*dy);
   if(distance<R+BALL+1)return 0;
   const run=distance-R-BALL;
   if(run>range[k])continue;
   const space=clamp((laneGap(points,k,y,range)+3)/12,0,1);
   const value=space*(.4+.6*dx/distance)*(1-.55*run/range[k]);
   options+=value;
   if(value>best){second=best;best=value}
   else second=Math.max(second,value);
  }
  // A third approach can keep the restart playable if two lines are
  // crowded. Give the best two routes most of the weight.
  return best+.52*second+(opening?.18*(options-best-second):0);
 }
 // Measure cover on paths to both posts and the middle from midfield.
 // Two players screening the same line cannot increase its coverage.
 function screen(points){
  let covered=0;
  for(const post of [BALL-GOAL,0,GOAL-BALL]){
   let margin=0;
   for(let k=0;k<5;k++){
    if(players[k].out21)continue;
    const [x,y]=points[k];
    const gap=Math.abs((y-.5)*H-post*(1-2*x));
    margin=Math.max(margin,clamp((R+BALL+8-gap)/20,0,1)*(1-x));
   }
   covered+=margin;
  }
  return covered/3;
 }
 const cost=points=>{
  let d=0,w=0,align=0,lanes=0,keeper=Infinity,cover=0,high=0,low=1,balance=0;
  for(let k=0;k<5;k++){
   if(players[k].out21)continue;
   const [x,y]=points[k];
   high=Math.max(high,x);low=Math.min(low,x);
   d+=x/playing;w+=Math.abs(y-.5)/playing;balance+=(y-.5)/playing;
   align+=(forward[k]-centre)*roleAt(x)/1700;
   if(rival.length)for(const line of starts){
    let free=.18;
    for(const p of line)free=Math.min(free,Math.abs(1-p[1]-y));
    lanes+=free*x/playing*confidence/starts.length;
   }
   keeper=Math.min(keeper,Math.hypot(x,1.35*(.5-y)));
  }
  for(const opponent of rival){
   const [rx,ry]=opponent;let gap=1;
   for(let k=0;k<5;k++)if(!players[k].out21){
    const [x,y]=points[k];
    const lane=.5+(.5-ry)*x/(1-rx);
    gap=Math.min(gap,Math.abs(y-lane));
   }
   cover+=weight(opponent)*gap/threat*confidence;
  }
  const reach=(access(points,.5)*(kickoff?2:1)+access(points,.32)+access(points,.68))/(kickoff?4:3);
  const shield=screen(points)*(.083+.117*plan.protect+.053*plan.hard+.048*plan.press);
  const outlet=counter*Math.min(.16,Math.max(0,high-.275));
  return 1.8*Math.abs(d-desired)+.82*Math.abs(w-width)+.48*Math.abs(balance-shift)
   +q*((.17+.09*plan.protect)*keeper-align-lanes*.52+cover*(.22+plan.protect)-shield-.55*outlet
     -reach*(.15+.09*plan.chase+(kickoff?.085:0))+(playing>=4?.25*Math.abs(high-low-span):0));
 };
 // Compare remembered shapes, stock options and new designs under the
 // same spatial criteria. Slot assignment is recalculated from today's five.
 const prior=v=>{
  if(!v)return 0;
  const style=!rival.length?null:seenWidth<.16?'tight':'spread';
  const against=style&&v.split23?.[style];
  const specific=against?evidence18(against)*q*confidence:0;
  return q*(.16*evidence18(v)+.08*specific);
 };
 const known=book.find(v=>same18(v.points,current));
 const base=cost(current)-prior(known);
 let best=base,other=current,source=known;
 function consider(points,entry=null){
  if(!legal(points))return;
  const score=cost(points)-prior(entry);
  if(score<best-1e-10){best=score;other=points;source=entry}
 }
 const order=forward.map((_,i)=>i).filter(i=>!players[i].out21).sort((a,b)=>forward[a]-forward[b]);
 function assign(points){
  const sorted=order.map(i=>points[i]).sort((a,b)=>a[0]-b[0]);
  const assigned=points.slice();order.forEach((slot,i)=>assigned[slot]=sorted[i]);
  return assigned;
 }
 for(const v of book){
  consider(v.points,v);consider(assign(v.points),v);
 }
 // Developing a new variant needs a meaningful tactical reason. A coach
 // who already knows a similar setup can simply reuse it with today's five.
 const familiar={points:other,entry:source,value:best};
 // Develop each line around the role of the deepest player. Keeping
 // the cover close to goal permits a press without advancing all five.
 // Adapt the closest remembered layout too, even if a different plan
 // was used at the previous restart. Keep its original coordinates intact.
 const models=[current,...Object.values(forms)];
 if(familiar.entry&&!same18(familiar.points,current))models.push(familiar.points);
 for(const points of models){
  const entry=book.find(v=>same18(v.points,points));
  consider(assign(points),entry);
  const depth=points.reduce((sum,p)=>sum+p[0]/5,0);
  const spread=points.reduce((sum,p)=>sum+Math.abs(p[1]-.5)/5,0);
  const factor=clamp(width/Math.max(.05,spread),.70,1.35);
  const delta=(desired-depth)*(.5+.5*q);
  const developed=assign(points.map(([x,y])=>clampPoint(x+delta*(x<.17?.55:1.12),.5+(y-.5)*factor)));
  consider(developed);
  if(q>.35)consider(developed.map(([x,y])=>clampPoint(x,1-y)));
  if(Math.abs(shift)>.004)consider(developed.map(([x,y])=>clampPoint(x,y+shift)));
 }
 if(identity!=null&&identity!=='me'&&playing>=4){
  const rng=random(modCoreRandom.hash(identity+'/ruimte/'+plan.mode));
  // Explore staggered lines outside the library. One player covers the
  // centre while the width of the support and the outlet can differ.
  for(let n=0;n<3+Math.floor(q*5);n++){
   const flank=rng()<.5?1:-1,back=desired-span*.55,front=desired+span*.45;
   const rear=width*(.72+.65*rng()),wide=width*(1.12+.78*rng());
   const step=(rng()-.5)*.11;
   const candidate=[[back,.5+shift*.35],[desired-.064,.5+shift+rear*flank],
    [desired-.064+step,.5+shift-rear*flank],[front-step,.5+shift-wide*flank],
    [front+step,.5+shift+wide*flank]];
   // With four players try the single support on either flank.
   if(playing===4)candidate.splice(1+n%2,1);
   const layout=current.slice();
   order.forEach((slot,i)=>layout[slot]=clampPoint(...candidate[i]));
   consider(layout);
  }
  // Build from the coach's own lines. A lone outlet, a staggered pair
  // and a high triangle compete for space without inheriting a preset.
  if(playing===5){
   const back=desired-.54*span,front=desired+.46*span;
   for(const flank of [-1,1]){
    const wide=width*(1.3+.5*rng())*flank;
    const support=width*(.72+.45*rng())*flank;
    const offset=.5+shift;
    const keeper=[back,.5+shift*.3];
    for(const shape of [
     [keeper,[back+.072,offset-support],[desired,offset+wide],
       [desired+.048,offset-wide],[front,offset+support*.55]],
     [keeper,[desired-.08,offset+support],[desired-.04,offset-wide],
       [front-.05,offset-support*.47],[front,offset+wide]],
     [keeper,[desired-.105,offset-support],[front-.068,offset+support*.2],
       [front-.015,offset-wide],[front,offset+wide]]
    ]){
     const positions=shape.map(p=>clampPoint(...p));
     consider(assign(positions));
    }
   }
  }
  // Build openings without a template. Draw candidate spaces from the
  // coach's own search, independent of the match seed and kickoff draw.
  // Keep one central screen. Each other player can occupy a different
  // depth and lane, including an overload on either side.
  if(opening){
   const space=random(modCoreRandom.hash(identity+'/opbouw'));
   const outfield=order.slice(1);
   for(let n=0;n<10+Math.floor(20*q);n++){
    const depths=outfield.map((_,i)=>i===0?1:space()).sort((a,b)=>a-b);
    const back=desired-span*depths.reduce((sum,d)=>sum+d,0)/playing;
    const lanes=outfield.map(()=>space()-.5);
    const mid=lanes.reduce((sum,y)=>sum+y,0)/outfield.length;
    const spread=lanes.reduce((sum,y)=>sum+Math.abs(y-mid),0)/playing;
    if(!spread)continue;
    const layout=current.slice();
    layout[order[0]]=clampPoint(back,.5);
    outfield.forEach((slot,i)=>{
     layout[slot]=clampPoint(back+depths[i]*span,.5+width*(lanes[i]-mid)/spread);
    });
    consider(layout);
   }
  }
  // Improve a promising layout one disc at a time. The original remains in
  // the book until the derivative is actually used or wins a training trial.
  for(let n=0;n<1+Math.floor(3*q);n++){
   const k=order[Math.floor(rng()*order.length)],[x,y]=other[k];
   for(const [dx,dy] of [[-.047,0],[.047,0],[0,-.085],[0,.085]]){
    const trial=other.slice();trial[k]=clampPoint(x+dx,y+dy);consider(trial);
   }
  }
 }
 if(familiar.entry&&familiar.value-best<.006+.026*(1-plan.flex)+.014*(1-q)){
  best=familiar.value;other=familiar.points;source=familiar.entry;
 }
 const threshold=opening ? .008+.028*(1-q) : .024+.064*(1-q);
 // Even an unchanged geometry can suit a different assignment after a
 // transfer. Retaining the layout must not also lock in the old slot order.
 if(opening){
  const choice=base-best>threshold?other:current;
  const entry=book.find(v=>same18(v.points,choice));
  const sorted=assign(choice);
  const placed=cost(sorted)<cost(choice)-1e-8?sorted:choice;
  return {name:entry?.name||name18(placed,book),points:placed};
 }
 if(base-best>threshold){
  const entry=source||book.find(v=>same18(v.points,other));
  const title=entry?.name||name18(other,book);
  if(!m.pending21?.[s]||cost(m.pending21[s].points)-best>.008)plan21(m,s,other,title,true);
 }else if(m.pending21?.[s]&&cost(m.pending21[s].points)>base)plan21(m,s,null);
}

return {centreLanes,shapeLine,roleAt,validBook18,layouts18,maxBook18,same18,name18,evidence18,mirror17,clampPoint,fits,forms,legal,teamForm,label21,plan21,restart21,adapt21};
})();
