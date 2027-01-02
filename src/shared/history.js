// Career ledger. Each season lives with its existing history entry. Names are indexed once.
// No animation frames, shot paths, scouting reports or candidate lists enter the archive.
const hall32=(()=>{
 const {bound,identity,mean,fields}=craft32;
 const vals=Object.values,entries=Object.entries;
 const stamp=(w,day=w.day)=>Math.floor((epoch16(w)+day*86400000)/86400000);
 const month=(w,d=w.day)=>new Date(stamp(w,d)*86400000).getUTCMonth()+1;
 const age=(w,p)=>p.birth?2025+w.year-p.birth.year-Number(p.birth.key>(w.aug16?805:705)):p.age;
 const key=f=>f.type==='decider'?(f.source21||'decider')+'/'+f.code:f.type+'/'+(f.source21??f.code);
 const current=w=>w.track32??={y:w.year,aug:!!w.aug16,runs:{},goals:[],prizes:[],moves:[],clubs:{},form:{},table:{},month:{},elig:{},samples:{},grade:{}};
 const years=w=>[...(w.history||[]).map(h=>h.track32).filter(Boolean).reverse(),...(w.track32?[w.track32]:[])];
 const data=w=>w.hall32??={names:{},people:{},spells:[],links:{},watch:[],buys:{},since:[w.year,w.day]};
 function live(w){
  const a=new Map();
  for(const t of vals(w.teams))if(t.boss20)a.set(t.boss20.id,{b:t.boss20,t,c:t.id});
  for(const [id,n] of entries(w.globe20.nations))if(n.coach)a.set(n.coach.id,{b:n.coach,c:id});
  for(const b of w.globe20.coaches)if(!a.has(b.id))a.set(b.id,{b});
  if(w.unemployed20?.boss)a.set('me',{b:w.unemployed20.boss,u:w.unemployed20});
  return a
 }
 const me=w=>w.unemployed20?.boss||w.teams[w.club]?.boss20;
 function name(w,b){if(b?.id)data(w).names[b.id]=b.name}
 function sync(w){
  if(!w.globe20||w.custom)return;
  const first=!w.hall32;
  const h=data(w),y=current(w),jobs=live(w),now=stamp(w);
  if(first&&w.fixtures.some(f=>f.sc&&f.type!=='friendly'))recover(w);

  modWorldCoachRecord.migrate(w,jobs);
  const open=new Map();
  for(const r of h.spells)if(!r.end){
   const obj=jobs.get(r.id);
   if((r.national?w.coach:obj?.c)===r.c&&(!r.national||r.id==='me')&&!(w.coach===r.c&&r.id!=='me')){open.set(r.c,r);continue}
   r.end=Math.max(r.start,h.checkYear===w.year-1?h.check:now);
   r.why=r.national?'Einde bondsperiode':h.ends?.[r.id]||(!obj?'Gestopt':obj.c?'Overstap':'Einde dienstverband');
   // Close sponsorship at the same handover as the outgoing job. A
   // voluntary move already settled against the original pay packet.
   // detach skips settled plans and agreements with another employer.
   if(w.teams[r.c]&&w.education49?.people?.[r.id])
    modWorldEducation.detach(w,w.teams[r.c],obj?.b||{id:r.id});
   if(!r.national&&w.teams[r.c])link(w,r.id,'c',r.c,r.why.includes('ntslag')?-13:obj?.c?-3:1,r.why,true);
  }
  delete h.ends;
  for(const [id,{b,t,c,u}] of jobs){
   const q=identity(b,t?.manager??u?.rating??b.rating??55,t?.style);
   if(t){t.manager=q;b.style=t.style}
   else if(u)u.rating=q;else b.rating=q;
   if(id==='me'&&b.profileName34)b.name=b.profileName34;
   name(w,b);
   // Keep the latest compact snapshot even if retirement removes the live object.
   const z=h.people[id]??={};
   Object.assign(z,{a:b.age,q,s:b.style,r:Math.round(b.reputation),f:b.craft32,v:b.values32,o:b.origin22,y:w.year});
   if(c&&!open.has(c)&&!(c===w.coach&&id!=='me')){
    const prior=(y.form[id]||[]).filter(r=>r[1]===c);
    h.spells.push({id,c,start:first&&prior.length?stamp(w,prior[0][0]):now,partial:first&&w.day>0})
   }
   if(t)y.clubs[t.id]??=[t.country,t.division,t.name];
  }
  if(w.coach&&!open.has(w.coach))h.spells.push({id:'me',c:w.coach,start:now,national:true});
  h.check=now;h.checkYear=w.year;
 }
 // Live awards and reconstructed tables count the same observed defensive
 // actions. The xG threshold in the diagnostic error flag is not a verdict.
 const defence=v=>(v.blocks||0)+.7*(v.cuts21||0)+.6*(v.saves21||0)-.25*(v.exposed21||0);
 // Older builds retained match reports and a manager ID, but not resources at kick-off.
 function recover(w){
  const y=current(w),h=data(w),lookup=new Map();
  for(const t of [...vals(w.teams),{roster:w.free},...vals(w.globe20.nations).map(n=>({roster:n.depth21||[]}))])for(const p of t.roster)lookup.set(p.id,p);
  for(const f of w.fixtures.filter(f=>f.sc&&f.type!=='friendly').sort((a,b)=>a.day-b.day)){
   const k=key(f),m=month(w,f.day),old=f.summary23?.[0];
   let report=f.analysis21;
   if(!report&&f.packed23)try{report=modCoreMatchStats.unpackReport23(f.packed23)}catch{}
   for(const s of [0,1]){
    const c=s?f.a:f.h,id=old?.[s]?.[0];
    if(id&&!(f.human22===c&&id!=='me')){
     h.names[id]=old[s][1];
     (y.form[id]??=[]).push([f.day,c,k,f.sc[s],f.sc[1-s],null,null,null,null,s?f.h:f.a,+!!f.forfeit14?.double,f.pens?f.winner===c?1:-1:0,f.type==='decider'?-1:+!!f.pool21])
    }
    for(const x of report?.rows||[]){
     if(x.s!==s||!x.id||!x.minutes&&!x.v?.goals&&!x.start&&x.grade==null)continue;
     const v=x.v||{},g=v.goals||0,p=lookup.get(x.id);
     h.names[x.id]=x.name;
     if(p)y.elig[x.id]=age(w,p);
     if(g)y.goals.push([k,m,x.id,c,g]);
     const a=((y.appear??={})[k]??={})[c]??=[];if(!a.includes(x.id))a.push(x.id);
     const row=[c,1,x.minutes||0,g,+!!x.grade,x.grade||0,(x.grade||0)**2,defence(v),(v.assists21||0)+.35*(v.created21||0),1,Number(!!x.motm)+.25*Number(f.winner===c)];
     addRow(y.table[k]??={},x.id,row);
     if(m===month(w))addRow(y.month[k]??={},x.id,row)
    }
   }
   if(m===month(w)&&report)y.samples[k]=(y.samples[k]||0)+1;
  }
 }
 function leave(w,b,why){
  if(!b||!w.globe20)return;
  const h=data(w);(h.ends??={})[b.id]=why;
  const c=b.deal21;
  // Record only a term which took effect. An unstarted renewal is
  // separate. The personal trainer already has a contract ledger.
  if(!c||b.id==='me'||b.caretaker21||c.start>w.year)return;
  const until=c.renew22?c.start+c.years-1:c.until;
  if(until<=w.year||!Number.isSafeInteger(until))return;
  const spell=h.spells.findLast(s=>!s.end&&!s.national&&s.id===b.id&&s.c===c.club);
  if(spell)spell.contractUntil49=until
 }
 function value(w,id,type,target,reverse=false){
  const l=w.hall32?.links[id]?.[type+target];if(!l)return 0;
  return Math.round((reverse?l.back:l.val)*Math.exp(-Math.max(0,stamp(w)-l.last)/(Math.abs(l.val)>20?2300:860)))
 }
 function link(w,id,type,target,delta,why,pub=false,other=delta){
  if(!w.globe20||!id||target==null||!delta&&!other)return;
  const h=data(w),bag=h.links[id]??={},k=type+target,now=stamp(w);
  const l=bag[k]??={type,target,val:0,back:0,start:now,first:why,last:now};
  const add=(a,x)=>bound(Math.round(a+x*(1-Math.sign(x)*a/55)),-49,49);
  l.val=add(value(w,id,type,target),delta);l.back=add(value(w,id,type,target,true),other);
  l.last=now;l.event=why;if(pub)l.public=why;
  if(Object.keys(bag).length>24){
   const loss=x=>Math.abs(x.val)+Math.abs(x.back)-(now-x.last)/50;
   delete bag[entries(bag).sort((a,b)=>loss(a[1])-loss(b[1]))[0][0]]
  }
 }
 function affinity(w,id,c){
  const t=w.teams[c];return value(w,id,'c',c)*.074+value(w,id,'b',c+'|'+t?.board20?.name,true)*.05
 }
 function contact(w,t,p,score,msg){
  if(!t?.boss20||!score||!p)return;
  if(!t.lesson49||!modWorldCoachRecord.study49.cover(w,t)){
   modWorldCoachRecord.social(w,t.boss20.id,p,score);
   if(w.practice49)modWorldCoachRecord.study49.contact(w,t,score)
  }
  name(w,p);link(w,t.boss20.id,'p',p.id,Math.sign(score)*Math.ceil(Math.abs(score)*.6),msg,false,Math.round(score*1.6))
 }
 function transaction(w,p,from,to,fee,type,by,net=fee){
  if(!w.globe20||!p)return;
  const t=w.teams[to],h=data(w),loan=['Huur','Verhuur'].includes(type),prev=h.buys[from+'|'+p.id];
  if(!loan){
   modWorldCoachRecord.recordFee(w,p,from,to,fee);
   if(prev){prev.sale=net;prev.end=stamp(w);closeBuy(w,prev);delete h.buys[from+'|'+p.id]}
   else if(p.purchase32?.c===from){
    const past=p.purchase32;
    (current(w).sales??=[]).push([p.id,from,past.start,net]);
    const q=current(w).grade[past.id]??=[0,0];
    q[0]+=.65*Math.tanh((net-past.fee)/Math.max(1,past.cost));q[1]++
   }
   delete p.purchase32
  }
  if(!t?.boss20)return;
  const id=by||t.boss20.id;name(w,p);
  const signing=p.intent32?.club===to?p.intent32.sign:0;
  delete p.intent32;
  const row={p:p.id,c:to,id,fee,signing,loan,start:stamp(w),year:w.year,day:w.day,role:p.mood17?.role??1,q:modCorePlayers.overall(p),young:age(w,p)<=20,
   wage:modCorePlayers.wage(p)*(loan?(p.loan?.share??1):1),n:0,miss:0,m:0,sum:0,marks:0,g:0,level:modCorePlayers.quality(t)};
  if(!loan)p.purchase32={id,c:to,start:row.start,fee,cost:fee+signing+52*row.wage};
  const prior=h.buys[to+'|'+p.id];
  if(prior)closeBuy(w,prior);
  if(w.practice49)modWorldCoachRecord.study49.transfer(w,t,row);
  h.buys[to+'|'+p.id]=row;
  if(value(w,id,'p',p.id)>4)link(w,id,'p',p.id,4,'Opnieuw samengewerkt bij '+t.name,true,6)
 }
 function outcome(r){
  const games=r.n-r.miss;
  const target=modWorldDeals.target17[r.role]??.5,part=r.m/90/Math.max(1,games);
  const availability=games/Math.max(1,r.n),growth=(r.now??r.q)-r.q;
  const price=Math.log1p((r.fee+(r.signing||0)+52*r.wage)/Math.max(1,modCorePlayers.valueFrom(r.level)));
  const contribution=r.marks?(r.sum/r.marks-61)/10:0;
  const trade=r.sale!=null?Math.tanh((r.sale-r.fee)/Math.max(1,r.fee+52*r.wage)):0;
  const used=Math.min(1,r.m/270);
  const score=(part-target)*1.6+contribution*used+growth*(r.young?.16:.07)-.24*price+.65*trade;
  return {score:bound(score,-2,2),part,target,availability,growth,ready:games>=5||r.sale!=null&&games>=2}
 }
 function closeBuy(w,r){
  const x=outcome(r);r.end??=stamp(w);
  if(x.ready){
   const q=current(w).grade[r.id]??=[0,0];q[0]+=x.score*x.availability;q[1]++;
   link(w,r.id,'p',r.p,Math.round(x.score*4),x.score>0?'Geslaagde aanwinst':'Inzet bleef achter bij de verwachtingen',false,0)
  }
  current(w).moves.push(r)
 }
 function follow(w,t,f,rows){
  const h=data(w);
  for(const p of t.roster){
   const k=t.id+'|'+p.id,r=h.buys[k];if(!r)continue;
   r.n++;r.now=modCorePlayers.overall(p);
   const x=rows?.find(x=>x.id===p.id);
   if(!x?.minutes&&(p.injuredUntil>w.day||p.suspended20>w.day||w.nationalCamp?.members?.[p.id]))r.miss++;
   if(x){r.m=modCoreMatchStats.addMinutes21(r.m,x.minutes||0);r.g+=x.v?.goals||0;if(x.grade!=null){r.sum+=x.grade;r.marks++}}
  }
 }
 // Reconcile the actual annual player development once it is available.
 function development(w){
  const y=current(w),by=new Map();
  for(const t of vals(w.teams))for(const p of t.roster)by.set(t.id+'|'+p.id,p);
  for(const r of y.moves){
   if(r.end!==stamp(w)||r.sale!=null)continue;
   const p=by.get(r.c+'|'+r.p);if(!p)continue;
   const old=outcome(r);r.now=modCorePlayers.overall(p);
   if(!old.ready)continue;
   const change=(outcome(r).score-old.score)*old.availability;
   if(y.grade[r.id])y.grade[r.id][0]+=change;
   if(y.progress?.[r.id])y.progress[r.id][2]=assessment(y,r.id).now
  }
  modWorldCoachRecord.development(w,by);
  if(w.practice49)modWorldCoachRecord.study49.review(w);
 }
 function wrapBuys(w){
  for(const [k,r] of entries(data(w).buys)){
   const t=w.teams[r.c],p=t?.roster.find(a=>a.id===r.p);
   if(p)r.now=modCorePlayers.overall(p);
   if(!p||r.loan||w.year>r.year||r.n>=14){closeBuy(w,r);delete data(w).buys[k]}
  }
 }
 // Result assessment: compare available teams, independent of the coaching rating.
 function mark(w,t,rival,f,s,teams){
  const strength=x=>x?.roster?.length>=5?modCorePlayers.quality(x):null;
  const own=strength(teams[s]),opp=strength(teams[1-s]);
  const abs=t?Math.max(0,t.roster.length-teams[s].roster.length):0;
  const money=t&&rival?Math.tanh((Math.log1p(Math.max(0,t.cash))-Math.log1p(Math.max(0,rival.cash)))/3):0;
  const goal=t?.objective45;
  const ambition=goal?.year===w.year?(goal.type==='rank'?goal.target:null):
   t?.assignment?.year===w.year?t.assignment.place:null;
  const target=Number.isFinite(ambition)?bound((4.5-ambition)/4,-1,1):0;
  const opponentAbs=rival?Math.max(0,rival.roster.length-teams[1-s].roster.length):0;
  const expected=Math.tanh((own!=null&&opp!=null?(own-opp)/23:0)+.1*money+.07*target-.04*(abs-opponentAbs));
  const diff=f.sc[s]-f.sc[1-s],result=f.forfeit14?.double?-1:Math.sign(diff);
  const bonus=f.ko&&f.winner===teams[s].id?.14:0;
  return [Math.round(100*((result*.85+.15*Math.tanh(diff/2)-expected)*(f.ko?1.13:1)+bonus)),opp==null?null:Math.round(opp),abs,own==null?null:Math.round(own)]
 }
 function assessment(y,id){
  const a=(y.form[id]||[]).filter(r=>r[5]!=null),q=y.grade?.[id],extra=q?.[1]?q[0]/q[1]:0;
  let sum=0;
  const trace=a.map((r,i)=>{
   sum+=r[5]/100;return bound(Math.round(60+33*sum/(i+6)),10,99)
  });
  return {trace,now:a.length?bound(Math.round(trace.at(-1)+extra*2+(y.final?.[id]||0)),10,99):null}
 }
 // Coach event [day,team,competition,gf,ga,relative performance,opposition,absent,strength,opponent,double forfeit,shootout].
 function match(w,f,teams,report){
  if(!w.globe20||w.custom)return;
  if(!w.hall32)sync(w);
  if(f.type==='friendly')return modWorldCoachRecord.friendly(w,f,teams);
  modWorldCoachRecord.invalidate(w);
  const y=current(w),h=data(w),k=key(f),m=month(w,f.day),intl=f.type==='intl',ids=[];
  for(const s of [0,1]){
   const team=teams[s],c=team.id,o=teams[1-s],t=w.teams[c],b=intl?(w.coach===c?me(w):w.globe20.nations[c]?.coach):t?.boss20;
   const rows=report?.rows?.filter(x=>x.s===s)||[];
   if(t&&!f.forfeit14){follow(w,t,f,rows);modWorldCoachRecord.young(w,t,rows)}
   if(b&&!(f.human22===c&&b.id!=='me')){
    ids[s]=b.id;name(w,b);
    if(w.practice49)modWorldCoachRecord.study49.match(w,t,b,f,s,rows);
    const r=[f.day,c,k,f.sc[s],f.sc[1-s],...mark(w,t,w.teams[o.id],f,s,teams),o.id,+!!f.forfeit14?.double,f.pens?f.winner===c?1:-1:0,f.type==='decider'?-1:+!!f.pool21];
    r.push(s);if(f.type==='euro')r.push(f.stage);
    (y.form[b.id]??=[]).push(r);
    if(t&&Math.abs(r[5])>105)link(w,b.id,'b',c+'|'+t.board20.name,Math.sign(r[5])*2,'Uitslag tegen '+o.name,false,Math.sign(r[5])*4);
   }
   if(f.forfeit14||!report)continue;
   const weight=bound(1+(modCorePlayers.quality(o)-65)*.011,.62,1.42)*(f.ko?1.13:1)*(['euro','intl'].includes(f.type)?1.07:1);
   for(const x of rows){
    const p=team.roster.find(a=>a.id===x.id);if(!p||p.coverSlot!=null)continue;
    const v=x.v||{},g=v.goals||0;
    if(!x.minutes&&!g&&!x.start&&x.grade==null)continue;
    name(w,p);
    y.elig[p.id]??=age(w,p);
    const played=((y.appear??={})[k]??={})[c]??=[];if(!played.includes(p.id))played.push(p.id);
    if(g)y.goals.push([k,m,p.id,c,g]);
    if(t&&ids[s]&&p.life20){
     if(p.life20.gp===1&&age(w,p)<=22)link(w,b.id,'p',p.id,5,'Debuut bij '+t.name,true,11);
     else if(x.motm&&f.ko)link(w,b.id,'p',p.id,6,'Uitblinker tegen '+o.name,true,3);
     else if(p.rel21?.met>=8&&Math.abs((p.life20.trust??50)-50)>17&&!h.links[b.id]?.['p'+p.id])contact(w,t,p,(p.life20.trust-50)*.3,'Samenwerking bij '+t.name)
    }
    const add=board=>{
     const row=board[p.id]??=[c,0,0,0,0,0,0,0,0,0,0];
     row[0]=c;row[1]++;row[2]=modCoreMatchStats.addMinutes21(row[2],x.minutes||0);row[3]+=g;
     if(x.grade!=null){row[4]++;row[5]+=x.grade;row[6]+=x.grade*x.grade}
     row[7]+=defence(v);
     row[8]+=(v.assists21||0)+.35*(v.created21||0);
     row[9]+=weight;row[10]+=Number(!!x.motm)+.25*Number(f.winner===c);
    };
    add(y.table[k]??={});add(y.month[k]??={})
   }
  }
  if(ids[0]&&ids[1]&&(f.ko&&f.stage>=4||!intl&&modWorldDeals.rivalry20(w,f.h,f.a)>=5))
   for(const s of [0,1]){
    const close=Math.abs(f.sc[0]-f.sc[1])<=1,win=f.winner===teams[s].id;
    link(w,ids[s],'t',ids[1-s],close?3:win?2:-4,(close?'Spannend duel':'Rivalenduel')+' · '+teams[0].name+' '+f.sc.join('–')+' '+teams[1].name,true,close?3:win?-4:2)
   }
  if(!f.forfeit14&&rowsExist(report))y.samples[k]=(y.samples[k]||0)+1;
 }
 const rowsExist=r=>!!r?.rows?.length;
 function addRow(board,id,a){
  const r=board[id]??=Array(a.length).fill(0);
  if(a[2]>(r.best??-1)){r.best=a[2];r[0]=a[0]}
  for(let i=1;i<a.length;i++)r[i]=i===2?modCoreMatchStats.addMinutes21(r[i],a[i]):r[i]+a[i]
 }
 function playerScore(r){
  const [,n,min,g,marks,sum,sq,def,created,weights,star]=r;
  const games=min/90,avg=marks?sum/marks:60,sd=Math.sqrt(Math.max(0,sq/Math.max(1,marks)-avg*avg));
  const evidence=games/(games+2.6),level=weights/n;
  return evidence*((avg-58)/10+.07*Math.log1p(min)-sd*.026+1.4*(level-1))+
    (.26*g+.24*created+.21*def+.24*star)/(games+2.6)*level;
 }
 const regional=(w,c)=>w.teams[c]?.country||(modDataNations.nations.find(n=>'n'+n.c===c)?.k==='UEFA'?'UEFA':null);
 // The yearbook and the actual election must rank the same eligible
 // players in the given competition. Never substitute global form.
 function nominees33(board,m=0){
  return entries(board).filter(([,r])=>r[2]>=(m?75:45)&&r[4]&&(!m||r[1]>=2))
   .sort(([,a],[,b])=>playerScore(b)-playerScore(a)||b[2]-a[2]||b[7]-a[7]);
 }
 function winners(w,k,board,coaches,m=0){
  const y=current(w),pool=nominees33(board,m);
  const award=(type,id,c,val)=>{if(id)y.prizes.push([k,type,id,c,m,val])};
  for(const [type,who] of [['P',pool[0]],['Y',pool.find(([id])=>y.elig[id]<=20)]])if(who){
   const [id,r]=who;award(type,id,r[0],type==='Y'?y.elig[id]:Math.round(r[5]/r[4]))
  }
  const scores=entries(coaches).filter(([,rows])=>rows.length>=(m?2:3)).map(([id,a])=>{
   const n=a.length,s=a.reduce((v,r)=>v+r[5]/100+.24*Math.sign(r[3]-r[4])+(r[6]-64)*.012+(r[2].startsWith('euro/')?.07:0),0);
   const titles=m?0:y.prizes.filter(z=>z[1]==='C'&&z[2]===id&&a.some(r=>r[1]===z[3]&&r[2]===z[0])).length;
   const by={};for(const r of a)by[r[1]]=(by[r[1]]||0)+1;
   return [id,entries(by).sort((a,b)=>b[1]-a[1])[0][0],(s+.55*titles)/(n+4)+.065*Math.log1p(n)]
  }).sort((a,b)=>b[2]-a[2]);
  if(scores.length)award('T',scores[0][0],scores[0][1],Math.round(scores[0][2]*100));
  if(!m&&!k.startsWith('@')){
   const max=Math.max(0,...vals(board).map(r=>r[3]));
   if(max)for(const [id,r] of entries(board))if(r[3]===max)award('G',id,r[0],max)
  }
 }
 function elect(w,m=0){
  const y=current(w),boards=m?y.month:y.table,groups={},coaches={};
  if(!m)for(const [key,table] of entries(boards))for(const [id,row] of entries(table)){
   const country=regional(w,row[0]),scopes=['@wereld'];
   if(country)scopes.push('@europa');
   if(w.teams[row[0]])scopes.push('@'+country);
   for(const scope of scopes)addRow(groups[scope]??={},id,row)
  }
  for(const [id,rows] of entries(y.form))for(const r of rows){
   if(m&&month(w,r[0])!==m)continue;
   if(r[5]==null)continue;
   const country=regional(w,r[1]),keys=[r[2]];
   if(!m){keys.push('@wereld');if(country)keys.push('@europa');if(w.teams[r[1]])keys.push('@'+country)}
   for(const k of keys)((coaches[k]??={})[id]??=[]).push(r)
  }
  const start=y.prizes.length;
  for(const [k,board] of entries({...boards,...groups})){
   if(m&&(y.samples[k]||0)<3)continue;
   winners(w,k,board,coaches[k]||{},m)
  }
  if(!m)y.world32=groups['@wereld'];
  const mine=y.prizes.slice(start).filter(x=>x[3]===w.club&&!w.unemployed20||x[2]==='me'||x[3]===w.coach);
  if(m&&mine.length)modWorldDeals.news20(w,'Loopbaan','Maandprijzen · '+[...new Set(mine.map(x=>data(w).names[x[2]]))].join(', '),w.club);
  if(m){y.month={};y.samples={};return}
  const top=y.prizes.filter(x=>x[0]==='@wereld'&&x[1]==='T')[0];
  if(top)modWorldDeals.news20(w,'Trainers','Wereldtrainer · '+data(w).names[top[2]],top[3]);
  if(mine.length)modWorldDeals.news20(w,'Loopbaan',mine.length+' onderscheidingen voor jouw ploeg. Bekijk de prijzenkast.',w.club)
 }
 function endMonth(w){
  if(!w.globe20||!w.track32||w.track32.closed)return;
  if(month(w)!==month(w,w.day+1)||w.day>=end16(w)){
   elect(w,month(w));modWorldCoachRecord.checkpoint(w)
  }
 }
 function lastCoach(w,y,k,c,type){
  // If the last match was taken over by the owner, no earlier coach
  // automatically receives the title, promotion or relegation.
  const relevant=competition=>modWorldCoachRecord.eligible(k,type,competition);
  let last=-1,who;
  for(const [id,rows] of entries(y.form)){
   const r=rows.findLast(r=>r[1]===c&&relevant(r[2]));
   if(r&&r[0]>last){last=r[0];who=id}
  }
  if(who&&!w.fixtures.some(f=>f.sc&&f.day>last&&(f.h===c||f.a===c)&&relevant(key(f))))return who
 }
 function finish(w,records){
  const y=current(w);if(y.closed)return;
  if(Object.keys(y.month).length)elect(w,month(w));
  wrapBuys(w);y.final={};
  for(const [c,x] of entries(records)){
   const t=w.teams[c];if(!t)continue;
   const a=y.clubs[c]??=[t.country,x.division,t.name];
   a[3]=x.place;a[4]=x.next;
   const k=x.division===4?'wait/'+t.country:'league/'+t.country+'/'+x.division;
   if(x.place===1&&w.pyramid[t.country]?.[x.division]?.length>1)title(k,c);
   if(w.winners[t.country]===c)title('cup/'+t.country,c);
   modWorldCompetitions.euros.forEach((v,i)=>{if(w.winners[v]===c)title('euro/'+i,c)});
   if(x.next!==x.division)title(k,c,x.next<x.division?'U':'D');
   const id=t.boss20?.id,rows=y.form[id]?.filter(r=>r[1]===c&&r[2]===k);
   if(rows?.length){
    const place=modWorldDeals.expected25(w,t,w.pyramid[t.country][x.division]);
    const objective=t.objective45;
    const goal=objective?.year===w.year?(objective.type==='rank'?objective.target:place):
     t.assignment?.year===w.year?t.assignment.place??place:place;
    const delta=bound((place-x.place)*1.45+(goal-x.place)*.55,-10,10)*Math.min(1,rows.length/10);
    y.final[id]=Math.round(delta);
    link(w,id,'c',c,Math.round(3+delta),'Seizoen '+w.year+' · plaats '+x.place,true,Math.round(2+1.3*delta));
    if(delta)link(w,id,'b',c+'|'+t.board20.name,Math.round(delta*.65),'Evaluatie · plaats '+x.place,false,Math.round(delta))
   }
  }
  for(const f of w.fixtures)if(f.type==='supercup'&&f.winner)title(key(f),f.winner);
  for(const [k,c] of entries(w.winners))if(w.globe20.nations[c])title('intl/'+k,c);
  function title(k,c,type='C'){
   const who=lastCoach(w,y,k,c,type);
   if(who){
    y.prizes.push([k,type,who,c,0,0]);
    if(type==='C'||type==='U')link(w,who,'c',c,type==='C'?10:7,(type==='C'?'Titel':'Promotie')+' bij '+(w.teams[c]?.name||c)+' · S'+w.year,true,12)
   }
   // Player appearances, including appearances before a transfer.
   for(const id of y.appear?.[k]?.[c]||[])if(type!=='D')y.prizes.push([k,type==='C'?'B':'A',id,c,0,0]);
  }
  elect(w);y.closed=true;modWorldCoachRecord.invalidate(w)
 }
 function align(w,a){
  const y=current(w);if(!y.closed)return;
  const row=(k,type)=>y.prizes.find(x=>x[0]===k&&!x[4]&&x[1]===type);
  const trainer=x=>x?[data(w).names[x[2]],x[3],x[5],x[2]]:undefined;
  const person=(x,table)=>{
   if(!x)return;
   const q=table[x[2]];
   if(q){const a=q.slice(0,15);a[1]=x[3];return a}
  };
  for(const [k,v] of entries(a.groups21||{})){
   const table=w.globe20.measure21?.[k]||{};
   const star=person(row(k,'P'),table);
   if(star)v.top=[star,...v.top.filter(z=>z[2]!==star[2])].slice(0,3);
   v.young=person(row(k,'Y'),table);v.coach=trainer(row(k,'T'))
  }
  a.trainer=trainer(row('@wereld','T'))
 }
 function grow(w,b,level,style,games,load){
  const y=current(w);identity(b,level,style);
  // Every coach learns here. Older saves can have a completed personal
  // review without a learn32 marker. Never teach that season twice.
  if(b.learn32===w.year||b.id==='me'&&y.skills34)return mean(b.craft32);
  const r=modCoreRandom.random(modCoreRandom.hash(w.seed+'/'+b.id+'/'+w.year+'/vak')),v=modCoreStrategy.traits22(b,style);
  const exp=y.form[b.id]||[],n=exp.length||games||0,transfers=y.grade[b.id],jobs=new Set(exp.map(x=>x[1])).size;
  if(!n&&!transfers)return level;
  b.learn32=w.year;
  const study=(v.discipline+v.learning+100-v.stubborn)/300;
  const exposure=1-Math.exp(-n/11),change=jobs>1||b.year===w.year;
  const a={...b.craft32};
  for(const k of fields){
   const deal=k==='market'||k==='finance',opportunity=deal?Math.min(1,(transfers?.[1]||0)/2):exposure;
   const feedback=deal&&transfers?bound(transfers[0]/(transfers[1]+1),-1,1)*(k==='market'?.49:.18):0;
   if(deal&&!transfers)continue;
   const learning=study**2*(1+.34*Number(change));
   const growth=opportunity*(.16+.86*learning+(change&&k==='adapt'?.18:0)+feedback)*(1-.63*(a[k]/100)**2);
   const loss=(.094+.48*(1-study)+.15*bound(load/15,0,1)*(1-v.pressure/100)-feedback)*opportunity;
   const step=x=>r()<-Math.expm1(-x)?1+Math.floor(5*r()):0;
   a[k]=bound(a[k]+step(growth)-step(loss))
  }
  b.craft32=a;
  if(n&&r()<exposure){
   const attr=['stubborn','risk','direct','academy','patience','security','experienced'][Math.floor(r()*7)];
   b.values32={...b.values32,[attr]:bound(v[attr]+Math.round((r()-.5)*12+(attr==='stubborn'&&change?-2:0)),0,100)};
   const t=w.teams[exp.at(-1)?.[1]];
   if(t?.boss20===b&&b.id!=='me'){t.clubStyle??=t.style;t.style=b.style=bound(style+(r()-.5)*.11*(1-v.stubborn/130),0,1)}
  }
  return mean(a)
 }
 function review(w){
  const y=current(w),h=data(w);
  // An assistant who returned to the staff keeps credit for the matches
  // actually managed. This does not open a second job or a vacancy.
  const coaches=live(w);
  for(const club of vals(w.teams)){
   const b=club.assistant40;
   if(b&&!coaches.has(b.id))coaches.set(b.id,{b})
  }
  for(const [id,{b,t,u}] of coaches){
   const a=(y.form[id]||[]).filter(r=>r[5]!=null),n=a.length,old=t?.manager??u?.rating??b.rating;
   if(!n&&!y.grade[id])continue;
   const q=grow(w,b,old,t?.style??b.style??.5,n,0);
   if(t)t.manager=q;else if(u)u.rating=q;else b.rating=q;
   const prizes=y.prizes.filter(x=>x[2]===id);
   const fame=prizes.reduce((s,x)=>s+(x[4]?.16:x[1]==='C'?x[0].startsWith('euro/')?2.4:1.1:x[1]==='T'?x[0]==='@wereld'?3:1:0),0);
   const perf=assessment(y,id).now??60,learners=b.record22?.at(-1)?.young||0;
   const reputation=b.reputation??old;
   const reach=a.reduce((s,r)=>s+r[6],0)/Math.max(1,n);
   const conduct=bound(b.words14||0,-4,4);
   const delta=(perf-60)*.23+Math.log1p(n)*.21+Math.log1p(learners)*.32+.25*conduct+fame+
     (n?(reach-reputation)*.069:0);
   b.reputation=bound(reputation+delta);
   if(u)u.rep=b.reputation;
   const row=b.record22?.at(-1);if(row?.year===w.year)row.repEnd=Math.round(b.reputation);
   (y.progress??={})[id]=[q,Math.round(b.reputation),perf];
   if(h.people[id])Object.assign(h.people[id],{q,r:Math.round(b.reputation),f:b.craft32,v:b.values32});
  }
 }
 function archive(w){
  const y=current(w),h=data(w);
  for(const [c,a] of entries(y.clubs)){
   const rec=w.history[0].clubs[c];
   if(!rec||rec.next===a[4])continue;
   a[4]=rec.next;
   y.prizes=y.prizes.filter(x=>x[3]!==c||!'UAD'.includes(x[1]));
   if(rec.next!==rec.division){
    const k=rec.division===4?'wait/'+a[0]:'league/'+a[0]+'/'+rec.division;
    const type=rec.next<rec.division?'U':'D',who=lastCoach(w,y,k,c,type);
    if(who)y.prizes.push([k,type,who,c,0,0]);
    if(rec.next<rec.division)for(const id of y.appear?.[k]?.[c]||[])y.prizes.push([k,'A',id,c,0,0])
   }
  }
  for(const k of ['month','elig','samples','appear','table','runs'])delete y[k];
  modWorldCoachRecord.tickets(w,y);
  w.history[0].track32=y;delete w.track32;
  for(const [id,bag] of entries(h.links)){
   for(const [k,l] of entries(bag))if(!value(w,id,l.type,l.target)&&!value(w,id,l.type,l.target,true))delete bag[k];
   if(!Object.keys(bag).length)delete h.links[id]
  }
  h.watch=[]
 }
 function scout(w,prospects,rep){
  const h=data(w);if(!w.day||w.day>finals16(w)+4||w.day%7!==0)return;
  const old=h.watch,watch=[],person=me(w),jobs=live(w);
  if(!person)return;
  // Only an actual vacancy warrants sounding out managers under contract.
  // Other boards retain their shortlist for the end of the season.
  const teams=vals(w.teams);
  const free=w.globe20.coaches.filter(b=>b.id!=='me'&&!jobs.get(b.id)?.c&&Number.isFinite(b.rating));
  const meNow={...person,rating:w.unemployed20?.rating??w.teams[w.club].manager,reputation:rep};
  const candidates=now=>[...free,...teams.filter(t=>modWorldCoachMarket.canApproach(w,t,now))
    .map(t=>({...t.boss20,rating:t.manager,style:t.style,at:t.id})),meNow];
  const pools=[];
  const ranks={};
  for(const t of teams){
   const now=!!(t.boss20?.caretaker21&&t.boss20.cover11&&w.day<finals16(w));
   if(!now&&(w.day<63||t.division>=4)||t.insolvent22||t.pending22||t.policy21||t.id===w.owner21?.active||
    !w.unemployed20&&t.id===w.club||t.cash<=0||t.id===w.private21?.next?.club||w.jobOffer?.signed&&t.id===w.jobOffer.id)continue;
   const order=ranks[t.country+t.division]??=modWorldCompetitions.standings(w,t.country,t.division).map(v=>v.id);
   const place=order.indexOf(t.id)+1;if(!place)continue;
   const expected=modWorldDeals.expected25(w,t,order),p=prospects(w,t,rep,expected,place);
   if(!now&&p.gap<2&&(!p.turnover||w.day<105&&!t.boss20?.caretaker21))continue;
   const q=modCorePlayers.quality(t),start=w.year+Number(!now);
   const budget=now?modWorldCoachMarket.interimBudget(w,t,q):null;
   const available=pools[+now]??=candidates(now);
   const shortlist=[];
   for(const b of available){
    if(t.boss20?.id===b.id||b.id==='me'&&(w.owner21?.active===w.club&&!w.unemployed20||!p.interest||w.private21?.next||w.jobOffer?.signed||w.jobContacts?.includes(t.id)))continue;
    if(now&&b.id!=='me'&&modWorldCoachMarket.recentlyLeft(w,t,b))continue;
    const deal=b.id==='me'?w.private21.contract:b.at?b.deal21:null;
    const buy=deal?.until>=start?deal.buy||0:0;
    if(buy>(b.at&&budget?budget.limit:t.cash))continue;
    const a=modCoreStrategy.traits22(b,b.style);
    const ask=((b.reputation??50)-q)*(.45+a.ambition/220)+(b.at?a.loyalty*.065:0);
    const visible=b.id==='me'&&w.private21?.available34;
    const score=modWorldJobs.suitability(w,t,b)-Math.max(0,ask-6)*.4+(visible?1:0);
    shortlist.push({b,score,buy})
   }
   shortlist.sort((a,b)=>b.score-a.score);
   let index=0;
   for(const {b,score,buy} of shortlist){
    if(index>=4)break;
    const contract=modWorldDeals.draftCoach21(w,t,start,b);
    const sign=b.id==='me'?0:modWorldCoachFinance.signing49(w,t,b,contract.pay,contract.until);
    if(budget&&b.id!=='me'&&!budget.fits(contract.pay,buy,sign))continue;
    const exit=t.boss20.deal21?.until>=start?t.boss20.deal21.exit:0;
    const fee=buy+(exit||0)+sign;
    if(!modWorldDeals.coachPermit11(w,t,fee,contract.pay).ok)continue;
    const last=old.find(z=>z.c===t.id&&z.id===b.id&&z.at===b.at);
    const stage=Math.min(index>=2?2:index?3:4,(last?.stage||0)+Number(last?.day!==w.day));
    const visible=stage>1||affinity(w,b.id,t.id)>.25||b.jobs?.includes(t.id);
    watch.push({id:b.id,c:t.id,at:b.at,stage,visible,day:w.day,pay:contract.pay,score:Math.round(score),why:now?'Tijdelijke trainer in functie':p.turnover?'Mogelijk vertrek':'Onder de doelstelling'});
    index++;
   }
  }
  h.watch=watch;
  return modWorldCoachTalk.contacts(w,watch,old)
 }
 function totals(rows){
  const a={games:0,w:0,d:0,l:0,gf:0,ga:0,cs:0,lg:0,pts:0,win:0,run:0,pens:0,won:0,euro:0,intl:0};
  let wins=0,run=0;
  for(const r of rows){
   const [,c,k,f,z]=r,result=r[10]?-1:Math.sign(f-z);
   a.games++;a[result>0?'w':result<0?'l':'d']++;a.gf+=f;a.ga+=z;if(!z&&!r[10])a.cs++;
   if(r[12]!==-1&&(k.startsWith('league/')||k.startsWith('wait/')&&r[12])){a.lg++;a.pts+=result>0?3:result===0?1:0}
   if(k.startsWith('euro/'))a.euro++;if(k.startsWith('intl/'))a.intl++;
   if(r[11]){a.pens++;a.won+=Number(r[11]>0)}
   wins=result>0?wins+1:0;run=result>=0?run+1:0;
   a.win=Math.max(a.win,wins);a.run=Math.max(a.run,run);
   if(result>0&&(!a.best||f-z>a.best[3]-a.best[4]))a.best=r;
   if(result<0&&(!a.worst||z-f>a.worst[4]-a.worst[3]))a.worst=r
  }
  return a
 }
 return {sync,development,leave,live,me,value,link,affinity,contact,transaction,outcome,match,assessment,finish,review,archive,align,grow,scout,endMonth,totals,stamp,month,age,years,current,data,key,playerScore,nominees33}
})();
