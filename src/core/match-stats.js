// core/match-stats.js
const modCoreMatchStats=(()=>{
const {chanceValue}=modCoreChance;
const {playerTouchedBall,creditGoal}=modCorePlayerEvents;
const {W,H,GOAL,POST,BALL}=modCorePhysics;

const statNames=['Gespeelde schijven','Zetten met balcontact','Doelpogingen','Waarvan op doel','Waarvan buiten het kader','Bal op het houtwerk','Bal via de lange band','Schoten afgeblokt','Pogingen met een bandcontact','Zetten met teamcontact en balcontact','Wissels'];
function newStats(){return [statNames.map(()=>0),statNames.map(()=>0)]}

// One entry per launched action, regardless of rebounds. Measurements do not call the RNG.
const bin21=b=>Math.max(0,Math.min(5,Math.floor(b.y*6/H)))*8+Math.max(0,Math.min(7,Math.floor(b.x*8/W)));
// Snapshot before any impulse. Access is a geometric proxy, not a probability.
function inc23(v,k,n=1){v[k]=(v[k]||0)+n}
function access23(m){
 const ball=m.board[10],opts=[[],[]],open=[0,0],packed=[];
 function clearance(x,y,tx,ty,skip,r){
  const u=tx-x,v=ty-y,d=u*u+v*v||1;
  let gap=1;
  for(let k=0;k<10;k++){
   const p=m.board[k];if(k===skip||p.off21)continue;
   const a=p.x-x,b=p.y-y,f=Math.max(0,Math.min(1,(a*u+b*v)/d));
   if((a-u*f)**2+(b-v*f)**2<(p.r+r)**2)gap*=.12;
  }
  return gap;
 }
 for(let s=0;s<2;s++){
  for(let j=0;j<5;j++){
   const k=s*5+j,b=m.board[k];if(b.off21)continue;
   const i=m.on[s][j],p=m.teams[s].roster[i],speed=modCorePlayers.shotLimit(p,m.rules13);
   const range=modCorePhysics.rollDistance(speed,false,m.rules13);
   const dx=ball.x-b.x,dy=ball.y-b.y,d=Math.hypot(dx,dy)||1,run=Math.max(0,d-b.r-BALL);
   const room=clearance(b.x,b.y,b.x+run*dx/d,b.y+run*dy/d,k,b.r);
   const merit=room*Math.max(0,1-run/Math.max(1,range))/(1+run/110);
   opts[s].push({i,merit});
   packed.push((s*100+i)*1e9+Math.round(b.x+80)*1e6+Math.round(b.y)*1000+Math.round(p.fit));
  }
  opts[s].sort((a,b)=>b.merit-a.merit);
  for(let j=-2;j<=2;j++)open[s]+=clearance(ball.x,ball.y,s?0:W,H/2+j*31,-1,BALL)>.9?1:0;
 }
 const sum=opts.map(list=>list.reduce((v,p,i)=>v+p.merit/(i+1),0));
 const side=Math.abs(sum[0]-sum[1])<.05?-1:+(sum[1]>sum[0]);
 return {side,nearest:opts[side]?.[0]?.i??-1,open,packed};
}
function observe23(m,t,ball,kind,disc){
 if(!t.trace23)return;
 const x=Math.round(ball.x),y=Math.round(ball.y);
 t.trace23.path.push(x,y);
 if(kind==='rail')t.trace23.rails++;
 if(kind!=='disc')return;
 const s=disc.side,i=m.on[s][disc.slot%5];
 t.trace23.hits.push(s*100+i,x,y);
 inc23(modCorePlayerEvents.row(m,s,i),'touch23');
}
function collect23(m,t,a,v){
 if(!t.trace23)return;
 const z=t.trace23,s=m.turn,b=m.board[10],pre=z.start,post=access23(m);
 z.path.push(Math.round(b.x),Math.round(b.y));
 const change=(b.x-t.xy21[0])*(s?-1:1),finished=a.goal>=0;
 const regain=!finished&&!m.kick&&pre.side===1-s&&post.side===s;
 const loss=!finished&&!m.kick&&pre.side===s&&post.side===1-s;
 if(regain)inc23(v,'gain23');
 if(loss)inc23(v,'loss23');
 const opened=!finished&&!m.kick&&!t.touch&&post.open[s]>pre.open[s]&&post.side===s;
 const closed=!finished&&!m.kick&&!t.touch&&post.open[1-s]<pre.open[1-s]&&pre.side===1-s&&post.side!==1-s;
 const att=a.attack||opened||change>W*.12&&t.touch;
 const def=closed||regain||t.touch&&(s?W-t.xy21[0]:t.xy21[0])<W/3&&change>W*.12;
 const effective=z.rails>0&&(a.goal===s||!finished&&(regain||change>W*.12&&post.side===s));
 for(const [k,yes] of Object.entries({open23:opened,close23:closed,att23:att,def23:def,board23:effective,post23:!m.kick&&t.post,miss23:a.xg>=400&&a.goal!==s}))if(yes)inc23(v,k);
 inc23(v,'rails23',z.rails);
 // Match each optional layer to its immutable action number.
 a.detail23=[pre.side,post.side,Math.round(t.power23*100),z.rails,+att+2*def+4*opened+8*closed+16*effective+32*loss+64*regain+128*(+!!t.pushed22)+256*(+!!m.kick),z.hits,z.path,pre.packed,t.test23?[...t.test23.slice(0,5),...t.test23.slice(13)]:[],Math.round(m.clock.elapsed*900/m.clock.regular)/10,pre.open[s],a.cut??-1,modCoreClock.clockText(m)];
 if(m.currentShot){m.currentShot.post23=!!t.post;m.currentShot.stop23=!!a.save;m.currentShot.bank23=effective;m.currentShot.chance21=!!a.attack}
}
function gradeParts23(v,mins){
 const add=(...ks)=>ks.reduce((n,k)=>n+(v[k]||0),0);
 // Rate observed actions. The chance estimate belongs to a team move,
 // which can involve a different scorer or an involuntary deflection.
 const avoidable=Math.max(0,add('ownGoals')-add('pushed22'));
 const weights=[
  .8*add('goals')+.09*add('target21')+.56*add('assists21')+.14*add('created21'),
  .42*add('blocks')+.81*add('saves21')+.20*add('cuts21')+Math.min(.36,add('screen21')*.055),
  .16*(add('gain23')-add('loss23'))+.18*add('open23','close23')+.08*add('board23')-.16*add('exposed21')-.48*avoidable
 ];
 return weights.map(x=>Math.round(x*Math.min(1,.55+mins/70)*100)/100);
}
function start21(m,t){
 t.trace23={start:access23(m),path:[],hits:[],rails:0};
 t.origin21=bin21(m.board[10]);t.xy21=[m.board[10].x,m.board[10].y].map(Math.round);
 t.at21=m.clock.elapsed;t.touches21=[];
 const slots=[];
 for(let k=0;k<10;k++){
  const b=m.board[k],s=k<5?0:1,i=m.on[s][k%5];if(!b||b.off21)continue;
  const r=modCorePlayerEvents.row(m,s,i);
  (r.bins21??=Array(48).fill(0))[bin21(b)]++;
  r.fitStart21??=Math.round(m.teams[s].roster[i].fit);
  if(s!==m.turn&&(s?W-b.x:b.x)<W*.33){
   slots.push(b.y);
   // Measured geometric cover: between an advanced ball and the centre of the goal.
   const ball=m.board[10],dist=s?W-ball.x:ball.x,depth=s?W-b.x:b.x;
   if(!m.kick&&dist>0&&dist<W*.48&&depth>=0&&depth<dist){
    const y=H/2+(ball.y-H/2)*depth/dist;
    if(Math.abs(y-b.y)<b.r+BALL)r.screen21=(r.screen21||0)+1;
   }
  }
 }
 t.cover21=slots.length;
}
function deflect21(m,t,ball,b){
 if(!t.touches21)return;
 const side=b.side,i=m.on[side][b.slot%5],id=i+32*side;
 if(t.touches21.at(-1)!==id)t.touches21.push(id);
 if(side===m.turn||m.kick)return;
 if(trajectory(ball,m.turn,m.currentShot?.rules??m.rules13)===2)t.block21=[side,i,Math.min(b.x,W-b.x)<W*.18];
 else if(t.touches21.length>1&&Math.floor(t.touches21.at(-2)/32)===m.turn&&ball.vx*(side?1:-1)>40)t.cut21=[side,i];
}
function collect21(m,t,a,goal,attempt){
 if(!t.touches21||t.selected==null||!m.playerEvents)return;
 const side=m.turn,index=m.on[side][t.selected%5],v=modCorePlayerEvents.row(m,side,index),own=goal===1-side;
 const touches=t.touches21,wasOwn=i=>i!=null&&Math.floor(i/32)===side;
 const xg=t.value21||0;
 Object.assign(a,{actor:index,origin:t.xy21,xg,clock:t.at21,cover:t.cover21,goal,post:t.post,n:m.count+1});
 function inc(e,k,n=1){e[k]=(e[k]||0)+n}
 if(attempt===2)inc(v,'target21');
 if(xg>=400)inc(v,'big21');
 // Keep the launch, shot and xG attached to the initiator. A finish
 // by a different teammate earns the goal, including goals off the rail.
 if(a.converted){
  const scorer=modCorePlayerEvents.scorer21(m,goal)?.[1]??index;
  if(scorer!==index)a.scorer346=scorer;
  if(a.bank)inc(modCorePlayerEvents.row(m,side,scorer),'bankGoals21');
 }
 if(a.counter)inc(v,'counters21');
 if(t.block&&t.block21&&goal!==side){
  const [s,i,saved]=t.block21;
  a.stop=i;a.save=saved;
  if(saved)inc(modCorePlayerEvents.row(m,s,i),'saves21');
 }else if(t.cut21&&goal!==side){
  const [s,i]=t.cut21;
  inc(modCorePlayerEvents.row(m,s,i),'cuts21');a.cut=i;
 }
 // Only two different consecutive teammates in this action. An opposing touch breaks the chain.
 let end=touches.length-1;
 // Ignore trailing defending touches on a goal. A defending contact
 // in between the two attacking touches still breaks the combination.
 // For an older shot in motion, keep the old return-to-shooter rule.
 if(a.converted&&(t.shooter42||t.goalCredit21))while(end>=0&&!wasOwn(touches[end]))end--;
 const last=touches[end],prev=touches[end-1];
 const combination=t.credit346||!t.shooter42||last===side*32+t.shooter42[1];
 if(combination&&!a.ownGoal22&&(a.attack||xg)&&!own&&wasOwn(last)&&wasOwn(prev)&&prev!==last){
  const partner=modCorePlayerEvents.row(m,side,prev%32);
  // Preserve xA for the analysis even if the move never produced a shot.
  if(a.attack)inc(partner,'created21');
  inc(partner,'xa21',xg);a.creator=prev%32;
  if(a.converted){
   inc(partner,'assists21');a.assist=true;
   const entry=m.goals?.at(-1);
   if(t.credit346&&entry?.side===side)entry.assist346=m.teams[side].roster[a.creator].name;
  }
 }
 // Losing the ball is not synonymous with a scheduled change of turn.
 const depth=side?W-m.board[10].x:m.board[10].x,progress=(m.board[10].x-t.xy21[0])*(side?-1:1);
 if(t.touch&&!m.kick&&!a.attack&&goal<0&&depth<W/3&&progress<-W*.12){
  a.exposed=true;inc(v,'exposed21');
 }
 const prior=m.actions20?.at(-2);
 if(prior?.exposed&&prior.h===a.h&&prior.s!==a.s&&prior.n+1===a.n&&a.attack){
  a.afterLoss=true;prior.cost=xg;if(xg>=100||goal===side)inc(modCorePlayerEvents.row(m,prior.s,prior.actor),'error21');
 }
 if(goal===side||!own&&(attempt===2||!a.attack&&t.touch&&progress>W*.12)){inc(v,'positive21');a.good=true}
 else if(own||a.exposed||t.post&&!attempt||a.attack&&!a.on){inc(v,'negative21');a.bad=true}
 collect23(m,t,a,v);if(m.auditInput23)a.test23=t.test23;
 if(m.currentShot){m.currentShot.chance21=!!attempt;m.currentShot.origin21=t.xy21}
}
// The five game clocks have 80, 160, 240, 320 or 400 ticks per
// football minute. Their LCM preserves every tick, including mixed lengths.
// Snap only floating-point drift, leaving nonstandard clock values intact.
function addMinutes21(a,b){
 const sum=a+b,exact=Math.round(sum*4800)/4800;
 return Math.abs(exact-sum)<1e-8?exact:sum;
}
function minuteText21(n,limit){
 if(!Number.isFinite(n))return '–';
 n=addMinutes21(n,0);
 const shown=Math.round(n*10)/10;
 if(n>0&&!shown)return '<0,1';
 if((shown===limit||shown===20||shown===30||shown===45)&&n!==shown)return (n<shown?'bijna ':'ruim ')+shown;
 return shown.toLocaleString('nl-NL',{maximumFractionDigits:1});
}
function minutes21(m,s,i){
 if(!m.clock?.regular)return 0;
 const old=m.time17?.sum?.[s]?.[i]||0,field=m.breakDraft?.[s]?.on||m.on[s];
 const current=field.includes(i)&&!m.teams[s].roster[i].out21?Math.max(0,m.clock.elapsed-(m.time17?.last?.[s]||0)):0;
 return (old+current)*90/m.clock.regular;
}
function grade21(v,mins){
 // Eligibility uses actual playing time before display rounding, including extra time.
 if(!(mins>=30))return null;
 return Math.min(100,Math.max(10,Math.round(60+10*gradeParts23(v,mins).reduce((a,b)=>a+b,0))));
}
// M1 encodes the JSON value of a finished report. Small integers are common
// in actions, coordinates and counters. Object names only need one byte.
// Existing codes are immutable, even when a statistic is no longer collected.
const reportKeys=('rows version23 extra23 shapes23 opening23 pauses23 xgFrom11 actions skips subs duration '+
 's i id name minutes grade parts start fit load startFit12 contacts12 impacts12 hurt v zones motm '+
 'turns direct power goals ownGoals fitStart21 touch23 fires bank positive21 att23 rails23 blocks saves21 xg21 def23 board23 target21 big21 bankGoals21 screen21 gain23 xa21 negative21 loss23 cuts21 counters21 created21 assists21 post23 exposed21 miss23 error21 close23 open23 '+
 'turn half score on points pushed22').split(' ');
const reportKeyCodes=new Map(reportKeys.map((key,i)=>[key,i]));
const reportByteLimit=262144,reportDepthLimit=16;
// Backup import and the reader must agree about the lists consumed by
// the analysis screens. Older reports can lack the extra layer entirely.
function validReport(r){
 const list=Array.isArray;
 if(!list(r?.rows)||!r.rows.every(p=>p&&(p.s===0||p.s===1)&&Number.isInteger(p.i)&&typeof p.name==='string')||
    !list(r.actions)||!r.actions.every(a=>list(a)&&a.length>=10))return false;
 if(!r.version23)return true;
 return list(r.extra23)&&r.extra23.length===r.actions.length&&
  r.extra23.every(a=>a==null||list(a)&&list(a[5])&&list(a[6])&&list(a[7])&&list(a[8]))&&
  r.rows.every(p=>p.v&&typeof p.v==='object'&&!list(p.v)&&(p.grade==null||list(p.parts)))&&
  list(r.shapes23)&&r.shapes23.every(z=>z&&typeof z==='object')&&list(r.pauses23)&&r.pauses23.every(list);
}
// JSON is also the lossless escape for an extended schema, oversized report
// or a lone surrogate. A decoder never accepts unknown object keys.
function packReport23(report){
 if(!validReport(report)||typeof btoa!=='function'||typeof TextEncoder==='undefined')return JSON.stringify(report);
 const bytes=[],encoder=new TextEncoder(),buf=new DataView(new ArrayBuffer(8));
 function count(n){
  while(n>=128){bytes.push(128+(n%128));n=Math.floor(n/128)}
  bytes.push(n);
 }
 function text(s){
  if(s.length>reportByteLimit||/[\uD800-\uDFFF]/u.test(s)){compact=false;return}
  const u=encoder.encode(s);
  count(u.length);
  for(const b of u)bytes.push(b);
 }
 let prev=[],compact=true;
 function write(x,depth){
  if(!compact)return;
  if(depth>reportDepthLimit||bytes.length>reportByteLimit){compact=false;return}
  if(typeof x==='number'){
   if(Number.isSafeInteger(x)){
    if(x>=-1&&x<223){bytes.push(x+1);return}
    if(x>=223&&x<4096){bytes.push(224+(x>>8),x&255);return}
    bytes.push(x<0?240:241);count(Math.abs(x));
   }else if(Number.isFinite(x)){
    const tenths=x*10;
    if(Number.isSafeInteger(tenths)&&tenths>=0&&tenths/10===x){bytes.push(249);count(tenths);return}
    bytes.push(242);buf.setFloat64(0,x);
    for(let i=0;i<8;i++)bytes.push(buf.getUint8(i));
   }else bytes.push(243);
  }else if(x==null)bytes.push(243);
  else if(typeof x==='string'){bytes.push(244);text(x)}
  else if(typeof x==='boolean')bytes.push(x?245:246);
  else if(Array.isArray(x)){
   // The ten full position codes recur in consecutive shots. Equal
   // entries need only one mask bit. Store other differences as signed
   // integers without JS bitwise truncation of the original coordinates.
   if(x.length===10&&!x.includes(undefined)&&x.every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e12)&&x.some(n=>n>1e6)){
    bytes.push(250);
    let same=0;
    for(let i=0;i<10;i++)if(x[i]===prev[i])same|=1<<i;
    count(same);
    for(let i=0;i<10;i++)if(!(same&(1<<i))){
     const d=x[i]-(prev[i]||0);
     count(d>=0?2*d:-2*d-1);
    }
    prev=x;
   }else{
    bytes.push(247);count(x.length);
    for(const v of x)write(v,depth+1);
   }
  }else{
   bytes.push(248);
   for(const k of Object.keys(x))if(x[k]!==undefined){
    const i=reportKeyCodes.get(k);
    if(i==null){compact=false;return}
    bytes.push(i);
    write(x[k],depth+1);
   }
   bytes.push(255);
  }
 }
 write(report,0);
 if(!compact||bytes.length>reportByteLimit)return JSON.stringify(report);
 let str='';
 for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.slice(i,i+8192));
 return 'M1:'+btoa(str);
}
function readCompactReport(data){
 function invalid(){throw Error('Ongeldig wedstrijdverslag')}
 if(data.length>3+4*Math.ceil(reportByteLimit/3)||(data.length-3)%4)invalid();
 const str=atob(data.slice(3));
 if(str.length>reportByteLimit||btoa(str)!==data.slice(3))invalid();
 const bytes=new Uint8Array(str.length);
 for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
 const view=new DataView(bytes.buffer),decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
 let pos=0,prev=[];
 function byte(){
  if(pos>=bytes.length)invalid();
  return bytes[pos++];
 }
 function count(){
  let n=0,factor=1;
  for(let i=0;i<8;i++){
   const b=byte();
   n+=factor*(b&127);
   if(b<128){
    if(!Number.isSafeInteger(n)||i&&b===0)invalid();
    return n;
   }
   factor*=128;
  }
  invalid();
 }
 function read(depth){
  if(depth>reportDepthLimit)invalid();
  const tag=byte();
  if(tag<224)return tag-1;
  if(tag<240)return (tag-224)*256+byte();
  if(tag===240)return -count();
  if(tag===241)return count();
  if(tag===242){
   if(pos+8>bytes.length)invalid();
   const n=view.getFloat64(pos);pos+=8;
   if(!Number.isFinite(n))invalid();
   return n;
  }
  if(tag===243)return null;
  if(tag===244){
   const size=count(),start=pos;
   if(size>bytes.length-pos)invalid();
   pos+=size;
   return decoder.decode(bytes.subarray(start,pos));
  }
  if(tag===245||tag===246)return tag===245;
  if(tag===247){
   const n=count(),array=[];
   if(n>bytes.length-pos)invalid();
   for(let i=0;i<n;i++)array.push(read(depth+1));
   return array;
  }
  if(tag===248){
   const x={};
   for(let code=byte();code!==255;code=byte()){
    const k=reportKeys[code];
    if(k===undefined||Object.hasOwn(x,k))invalid();
    x[k]=read(depth+1);
   }
   return x;
  }
  if(tag===249)return count()/10;
  if(tag===250){
   const same=count(),grid=[];
   if(same>1023||same&&!prev.length)invalid();
   for(let i=0;i<10;i++){
    const d=same&(1<<i)?0:count();
    const n=(prev[i]||0)+(d%2?-(d+1)/2:d/2);
    if(n<0||n>=1e12)invalid();
    grid.push(n);
   }
   prev=grid;
   return grid;
  }
  invalid();
 }
 const report=read(0);
 if(pos!==bytes.length||!validReport(report))invalid();
 return report;
}
// Legacy saves use raw JSON or a 12-bit LZW dictionary per report.
function unpackReport23(data){
 if(data.startsWith('M1:'))return readCompactReport(data);
 if(!data.startsWith('L1:'))return JSON.parse(data);
 if(data.length>3000000)throw Error('Ongeldig rapport');
 const bytes=atob(data.slice(3)),dict=Array.from({length:256},(_,i)=>String.fromCharCode(i));
 let out='',prev='';
 function accept(index){
  const cur=index===dict.length&&prev?prev+prev[0]:dict[index];
  if(!cur||out.length>4000000)throw Error('Onvolledig rapport');
  if(prev&&dict.length<4096)dict.push(prev+cur[0]);
  out+=cur;prev=cur;
 }
 for(let i=0;i<bytes.length;i+=3){
  const a=bytes.charCodeAt(i),b=bytes.charCodeAt(i+1);
  if(!Number.isFinite(b))throw Error('Onvolledig rapport');
  accept((a<<4)|(b>>4));
  if(i+2<bytes.length)accept(((b&15)<<8)|bytes.charCodeAt(i+2));
 }
 return JSON.parse(new TextDecoder().decode(Uint8Array.from(out,c=>c.charCodeAt(0))));
}

function report21(m){
 if(!m?.clock?.regular||!m.playerEvents||!m.teams||!m.actions20?.some(a=>a.origin)&&!m.measure23)return null;
 const rows=[];
 m.teams.forEach((t,s)=>t.roster.forEach((p,i)=>{
  const raw=minutes21(m,s,i);if(!(raw>0||p.effort21>0||p.absence21>0)&&!m.playerEvents[s][i])return;
  const {bins21,...v}=m.playerEvents[s][i]||{};
  const row={s,i,id:p.id,name:p.name,minutes:raw,grade:grade21(v,raw),parts:gradeParts23(v,raw),start:i<5,fit:Math.round(p.fit),load:Math.round((p.effort21||0)*10)/10,startFit12:Math.round(p.startFit12??v.fitStart21??p.fit),contacts12:p.contacts12||0,impacts12:Math.round((p.impacts12||0)*1000)/1000,hurt:p.hurt21||0,v};
  if(bins21)row.zones=bins21.flatMap((n,k)=>n?[k,n]:[]);
  rows.push(row);
 }));
 rows.sort((a,b)=>b.grade-a.grade||b.minutes-a.minutes);
 if(m.phase==='done'&&rows[0]?.grade>60&&rows[0]?.grade!==rows[1]?.grade)rows[0].motm=true;
 return {rows,version23:m.measure23?1:0,extra23:(m.actions20||[]).filter(a=>a.origin).map(a=>a.detail23||null),shapes23:m.shapeEvents21||[],opening23:m.opening23,pauses23:m.pauses23||[],xgFrom11:m.xgFrom11,actions:(m.actions20||[]).filter(a=>a.origin).map(a=>[a.n,a.s,a.actor,a.h,Math.round(90*mappedClock21(m,a)*10)/10,...a.origin,a.xg,+a.attack+2*(+a.on)+4*(+a.bank)+8*(+a.counter)+16*(+!!a.afterLoss)+32*(+!!a.exposed)+64*(+!!a.post)+128*(+!!a.save)+256*(+!!a.ownGoal22),a.goal,a.cover,a.stop??-1,a.creator??-1,...(a.scorer346==null?[]:[a.scorer346])]),skips:m.skips21||[0,0],subs:m.subs.slice(),duration:Math.max(1,m.clock.elapsed*90/m.clock.regular)};
}
function mappedClock21(m,a){return a.clock/m.clock.regular}

function recordOpening(m){
 // Only the five places actually seen at kickoff. Anonymous points on a
 // six-unit grid, facing right for either team. Never read a saved design.
 if(!m.count&&m.half===1&&m.kick&&!m.decider&&!m.practice){
  m.openingGrid=[0,1].map(s=>m.board.slice(5*s,5*s+5).filter(d=>!d.off21).map(d=>
   Math.round((s?W-d.x:d.x)/6)*100+Math.round((s?H-d.y:d.y)/6)).sort((a,b)=>a-b));
 }
}
function startTracking(m){
 if(!m.stats)return; // Older in-progress matches have no complete record.
 if(!m.count)recordOpening(m);
 m.stats[m.turn][0]++;
 m.tracking={touch:false,attempt:0,post:false,bank:false};if(m.playerEvents)start21(m,m.tracking);
}
const fieldSlot22=d=>d.side*5+d.slot%5;
function ballContact(m,kind,a,b){
 const t=m.tracking;if(!t)return;
 // Before the first ball contact, follow observed impacts from the
 // launched disc through stationary discs. No inference from turn alone.
 if(!t.touch&&t.selected!=null){
  if(kind==='return')t.moved22&=~(1<<fieldSlot22(a));
  if(kind==='disc'&&a.side>=0&&b?.side>=0){
   const moving=a.vx||a.vy?a:b,still=moving===a?b:a,k=fieldSlot22(moving);
   if(!still.vx&&!still.vy&&(moving.vx||moving.vy)&&(k===t.selected||(t.moved22&(1<<k))))
    t.moved22=(t.moved22||0)|(1<<fieldSlot22(still));
  }
 }
 if(kind==='disc'&&a.side===m.turn&&b?.side===m.turn)t.teamContact=true;
 const ball=a.side===-1?a:b?.side===-1?b:null;if(!ball)return;
 observe23(m,t,ball,kind,a===ball?b:a);
 if(kind==='disc'){
  const disc=a===ball?b:a;deflect21(m,t,ball,disc);
  // Only a single, proven impact on a stationary ball gets this flag.
  if(t.moved22)t.pushed22=!!(!t.touch&&!ball.vx&&!ball.vy&&disc.side!==m.turn&&
   (disc.vx||disc.vy)&&(t.moved22&(1<<fieldSlot22(disc))));
  // Keep tracking the unobstructed trajectory for saves and blocks.
  // It also determines attribution for a legacy shot still rolling.
  const source=t.goalCredit21?.[0]===1-disc.side?t.goalCredit21:
               t.lastTouch?.[0]===1-disc.side?t.lastTouch:null;
  t.goalCredit21=source&&freeGoal22(ball,m.currentShot?.rules??m.rules13)===source[0]?source:null;
  t.flight22=null;
  if(disc.side!==m.turn&&t.lastTouch?.[0]===m.turn){
   // A deflection into goal cannot turn a previous miss into an attempt
   // on target. Retain any actual attempt made before the intervention.
   const incoming=t.goalCredit21?2:(t.attackSeen22||trajectory(ball,m.turn,m.currentShot?.rules??m.rules13)?1:0);
   t.beforeDefender22=Math.max(t.beforeDefender22||0,incoming);
  }
  if(!m.kick&&disc.side!==m.turn&&t.lastTouch?.[0]===m.turn&&(t.goalCredit21||trajectory(ball,m.turn,m.currentShot?.rules??m.rules13)===2)){
   t.block21=[disc.side,m.on[disc.side][disc.slot%5],!!t.goalCredit21];
   t.pendingBlock=true;t.attempt=2;t.blocker20=[disc.side,m.on[disc.side][disc.slot%5]];
  }
  t.touch=true;playerTouchedBall(m,disc);
 }
 if(kind==='post'&&(m.turn===0?ball.x>W/2:ball.x<W/2)){
  t.post=true;if(t.lastTouch?.[0]===m.turn)t.attackSeen22=true;
 }
 if(kind==='rail'&&(ball.y<=BALL+.01||ball.y>=H-BALL-.01))t.bank=true;
}
// A goal threat is assessed in the last third when the ball is moving towards
// the opponent's end. Rolling distance includes the same two drag terms as physics.
function trajectory(b,side,rules){
 const dir=side===0?1:-1,dx=side===0?W-b.x:b.x;
 if(dx>W/3||dx<0||b.vx*dir<1)return 0;
 const miss=Math.abs(b.y+b.vy*dx/(b.vx*dir)-H/2);
 if(miss>GOAL*1.9)return 0;
 const v=Math.hypot(b.vx,b.vy);
 const range=modCorePhysics.rollDistance(v,true,rules);
 if(range*(dir*b.vx/v)<dx)return 0;
 return miss<GOAL-POST-BALL?2:1;
}
function freeGoal22(ball,rules=modCorePhysics.RULES){
 if(!ball.vx&&!ball.vy)return -1;
 const path=[{...ball}];
 if(rules===modCorePhysics.RULES)return modCorePhysics.settle(path).goal;
 // Older in-progress games can still be using an earlier rail geometry.
 for(let n=0;n<1200;n++){const goal=modCorePhysics.step(path,null,rules);if(goal!==-2)return goal}
 return -1;
}
function observeBall(m){
 const t=m.tracking;if(!t||!t.touch)return;
 // The contact callback runs after overlap correction. Retain the prior
 // tick so a near-post collision cannot move the incoming shot on target.
 // For a second impulse in this same tick ballContact uses the new velocity.
 const b=m.board[10],f=t.flight22??={...b};
 f.x=b.x;f.y=b.y;f.vx=b.vx;f.vy=b.vy;
 if(t.attempt===2&&!t.pendingBlock&&(t.attackSeen22||t.lastTouch?.[0]!==m.turn))return;
 const direction=trajectory(m.board[10],m.turn,m.currentShot?.rules??m.rules13);
 if(direction&&t.lastTouch?.[0]===m.turn)t.attackSeen22=true;
 if(t.pendingBlock){
  if(freeGoal22(b,m.rules13)!==m.turn){
   t.block=true;t.confirmed23=t.block21;t.confirmedId23=t.blocker20;
  }
  t.pendingBlock=false;
 }
 t.attempt=Math.max(t.attempt,direction);
}
function finishTracking(m,goal,valid){
 if(!m.count&&!m.tracking)recordOpening(m); // Also record a passed or expired first turn.
 const t=m.tracking;if(!t)return;
 const ownGoal22=valid&&modCorePlayerEvents.ownGoal22(m,goal),converted=valid&&goal===m.turn&&!ownGoal22;
 const redirected=ownGoal22&&goal===m.turn;
 if(redirected)t.attempt=t.beforeDefender22||0;
 if(t.confirmed23){t.block21=t.confirmed23;t.blocker20=t.confirmedId23}
 if(m.kick||valid&&goal===m.turn)t.block=false;
 if(t.block)t.attempt=Math.max(t.attempt,2);
 if(t.prior21!=null&&m.expected){
  // A rolling shot saved before Testbouw 10 retains its original estimate.
  const tally=m.expected[m.turn],xg=t.xg10??[0, 13, 73, 296, 340, 492, 525, 641, 785, 897, 922, 940, 963, 981, 997][t.prior21?t.prior21+2:Math.max(0,3-(t.near21??4))];
  t.value21=xg;if(xg||t.attempt)tally[0]++;
  tally[1]+=xg;
  const i=m.on[m.turn][t.selected%5],v=m.playerEvents?.[m.turn]?.[i];
  if(v)v.xg21=(v.xg21||0)+xg;
  if(m.currentShot)m.currentShot.xg21=xg;
 }else if(t.chance&&m.expected){
  const tally=m.expected[m.turn];tally[0]++;tally[1]+=Math.round(1000*chanceValue(t.chance));
 }
 if(valid)creditGoal(m,goal);
 if(redirected&&t.pushed22){
  const entry=m.goals?.at(-1);
  if(entry?.own&&entry.side===goal)entry.pushed22=true;
 }
 const r=m.stats[m.turn];
 if(t.touch)r[1]++;
 const attempt=m.kick?0:converted?2:redirected?t.attempt:Math.max(t.attempt,t.post?1:0);
 if(attempt){r[2]++;r[attempt===2?3:4]++}
 if(!m.kick&&t.post)r[5]++;
 if(t.bank)r[6]++;
 if(r.length===statNames.length){
  if(!m.kick&&t.block&&!(valid&&goal===m.turn))m.stats[1-m.turn][7]++;
  if(attempt&&t.bank)r[8]++;
  if(t.touch&&t.teamContact)r[9]++;
 }
 const s=m.turn,hist=(m.play20??=[[],[]])[s];
 hist.push([!!t.bank,!!t.full20,attempt]);if(hist.length>10)hist.shift();
 const points=m.playerEvents?.[s]?.[m.on[s][t.selected%5]];
 if(points){points.fires=(points.fires||0)+Number(!!attempt);points.bank=(points.bank||0)+Number(!!attempt&&t.bank)}
 if(!m.kick&&t.block&&t.blocker20&&!(valid&&goal===s)){
  const [side,id]=t.blocker20,ev=m.playerEvents?.[side];
  if(ev){const e=ev[id]??={turns:0,direct:0,power:0,goals:0,ownGoals:0};e.blocks=(e.blocks||0)+1}
 }
 const log=m.actions20??=[];
 const prev=log.at(-1),counter=!!prev&&prev.s!==s&&prev.h===m.half&&prev.attack&&!!attempt;
 log.push({s,h:m.half,prior:t.prior21,near21:t.near21,converted,ownGoal22,kind:t.kind20,attack:!!attempt,on:attempt===2,miss:!t.touch,bank:!!t.bank,counter,late:m.clock.elapsed>.82*m.clock.regular,margin:m.score[s]-m.score[1-s],full:!!t.full20});
 const line=m.board.slice(s*5,s*5+5).filter(d=>!d.off21);
 if(line.length)log.at(-1).depth19=line.reduce((z,d)=>z+(s?W-d.x:d.x),0)/(W*line.length);
 collect21(m,t,log.at(-1),valid?goal:-1,attempt);
 delete m.tracking;
}

function validStats(s){return Array.isArray(s)&&s.length===2&&s[0]?.length===s[1]?.length&&s.every(row=>Array.isArray(row)&&[7,statNames.length].includes(row.length)&&row.every(n=>Number.isSafeInteger(n)&&n>=0)&&row[3]+row[4]===row[2])}

return {validReport,packReport23,unpackReport23,report21,grade21,minutes21,addMinutes21,minuteText21,ballContact,finishTracking,newStats,observeBall,startTracking,statNames,validStats};
})();
