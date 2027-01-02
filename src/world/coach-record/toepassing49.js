 // No course is read in the shot, rating, execution or negotiation code.
 // Attach learning to work done after graduation and assess it exactly once,
 // once both the ordinary AI review and the user's evidence have settled.
 const study49=(()=>{
  const topics={tactics:['attack','defence','management','adapt'],youth:['youth'],social:['social'],market:['market','finance']};
  const titles={tactics:'Tactiek',youth:'Talentontwikkeling',social:'Leiderschap',market:'Scouting'};
  const labels={attack:'aanval',defence:'verdediging',management:'tactisch inzicht',adapt:'aanpassingsvermogen',
   youth:'spelersontwikkeling',social:'spelersmanagement',market:'transferkennis',finance:'financiële kennis'};
  const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const proper=id=>typeof id==='string'&&id.length>0&&!Object.hasOwn(Object.prototype,id);
  const subject=b=>typeof b==='string'?b:b?.id;
  const get=(w,b)=>{const id=subject(b);return w?.practice49&&Object.hasOwn(w.practice49,id)?w.practice49[id]:null};
  const whole=n=>Number.isSafeInteger(n)&&n>=0;
  const positive=n=>Number.isFinite(n)&&n>=0;
  const fraction=n=>positive(n)&&n<=1;
  const vector=(v,n,test)=>Array.isArray(v)&&v.length===n&&v.every(test);
  function valid(data){
   if(data===undefined)return true;
   if(!plain(data))return false;
   for(const [id,bag] of Object.entries(data)){
    if(!proper(id)||!plain(bag))return false;
    for(const [key,q] of Object.entries(bag)){
     if(!Object.hasOwn(topics,key)||!plain(q))return false;
     const n=topics[key].length;
     if(!whole(q.year)||!q.year||!whole(q.day)||!fraction(q.quality)||!vector(q.past,n,positive)||
        !vector(q.work,n,positive)||!vector(q.samples,2,whole))return false;
     if(q.start!==undefined&&!vector(q.start,n,v=>Number.isFinite(v)&&v>=1&&v<=99))return false;
     if(q.work.some(Boolean)&&(!q.start||!q.samples.some(Boolean)))return false;
     if(q.last!==undefined&&(!plain(q.last)||!whole(q.last.year)||q.last.year<q.year||
        !vector(q.last.samples,2,whole)||!vector(q.last.delta,n,x=>whole(x)&&x<99)||!whole(q.last.reason)||q.last.reason>4))return false;
    }
   }
   return true
  }
  function baseline(b,key){
   const skills=b.craft32??craft32.scores(b.id,b.rating);
   return topics[key].map(field=>skills[field])
  }
  function certify(w,b,key,quality){
   if(!w||w.custom||!whole(w.year)||!w.year||!whole(w.day)||!proper(b?.id)||!fraction(quality)||
      typeof key!=='string'||!Object.hasOwn(topics,key)||get(w,b)?.[key])return false;
   const bag=(w.practice49??={})[b.id]??={};
   const zero=()=>topics[key].map(()=>0);
   bag[key]={year:w.year,day:w.day,quality,start:baseline(b,key),past:zero(),work:zero(),samples:[0,0]};
   return true
  }
  // Delegated work belongs to the staff. A coach can still use the same
  // knowledge at the next employer or while managing a national team.
  function cover(w,t,b=t?.boss20){
   const d=t?.lesson49;
   return d&&b&&d.year===w.year&&d.day===w.day&&d.id===b.id?d:null
  }
  function active(w,t,b,key){
   const q=b&&get(w,b)?.[key];
   if(!q||q.last?.year===w.year||q.year>w.year||q.year===w.year&&q.day>w.day||cover(w,t,b))return;
   return q
  }
  function practice(q,who,key,kind,doses){
   if(!q)return;
   q.start??=baseline(who,key);
   q.samples[kind]++;
   for(let j=0;j<q.work.length;j++)q.work[j]+=doses[j];
  }
  function match(w,t,b,f,s,rows){
   if(!w.practice49||f.forfeit14||f.withdrawn22||!f.stats)return;
   const q=active(w,t,b,'tactics');
   if(q){
    const a=f.stats[s],other=f.stats[1-s];
    if(a?.[0]>0&&other?.[0]>0){
     // Execution on target, protecting the goal, ball contact and
     // adjusting the lineup give different evidence. No win or goal bonus.
     const attack=a[3]/Math.max(1,a[2]);
     const guard=1-other[3]/other[0];
     const contact=a[1]/a[0];
     const changed=f.changes?.some(x=>x.side===s&&!x.free);
     practice(q,b,'tactics',0,[attack,guard,contact,changed?Math.sqrt(contact*guard):0]);
    }
   }
   const youth=t&&active(w,t,b,'youth');
   if(youth)for(const r of rows){
    if(!(r.minutes>0))continue;
    const player=t.roster.find(p=>p.id===r.id);
    if(player&&player.coverSlot==null&&hall32.age(w,player)<=22)
     practice(youth,b,'youth',1,[r.minutes/270]);
   }
  }
  function session(w,t,p,sessions){
   const b=t?.boss20,q=active(w,t,b,'youth');
   if(q&&p.coverSlot==null&&hall32.age(w,p)<=22)practice(q,b,'youth',0,[sessions/7])
  }
  function contact(w,t,score){
   const b=t.boss20,q=active(w,t,b,'social');
   if(q&&score)practice(q,b,'social',score>0?0:1,[score>0?Math.tanh(score/4):0])
  }
  function report(w,t){
   const b=t.boss20,q=active(w,t,b,'market');
   if(q)practice(q,b,'market',0,[1,0])
  }
  // A signature by itself is not evidence that a transfer was a good
  // decision. Save a marker on the existing purchase until it can be judged.
  function transfer(w,t,r){
   const b=t.boss20,q=active(w,t,b,'market');
   if(q&&b.id===r.id)r.studied49=true
  }
  function settle(w,b,key,q){
   if(q.last?.year===w.year)return;
   const fields=topics[key],skills=b?.craft32,traits=skills&&modCoreStrategy.traits22(b,b.style);
   // As with player training, the next example adds less than the first.
   // First-team playing time uses the same 270-minute sample as the career
   // review. Seven completed specialist sessions form a full training block.
   const repeated=q.past.some((v,i)=>v>0&&q.work[i]>0);
   let included=false;
   const delta=fields.map((field,j)=>{
    const work=q.work[j],prior=q.past[j];q.past[j]+=work;
    if(!skills||!work||!q.quality)return 0;
    const applied=Math.log1p(work/(minimum[field]+prior));
    const retention=(traits.learning+traits.discipline+100-traits.stubborn)/300;
    const room=Math.sqrt(Math.max(0,1-(skills[field]/99)**2));
    const rate=key==='social'?q.samples[0]/(q.samples[0]+q.samples[1]):1;
    const learning=applied*Math.sqrt(minimum[field]/fields.length)*retention*room*rate*q.quality;
    // Poisson count with this expectation. Exponential waiting times
    // leave room for zero even after intensive practice, without a new cap.
    if(!Number.isFinite(learning))return 0;
    const draw=random(hash([w.seed,w.year,b.id,key,field,'toepassing'].join('/')));
    let remaining=learning,potential=0;
    while(remaining>0){
     remaining+=Math.log(draw());
     if(remaining>0)potential++
    }
    // Credit only the part not already reflected by the normal assessment.
    const ordinary=Math.max(0,skills[field]-q.start[j]);
    if(ordinary&&potential)included=true;
    const addition=Math.max(0,potential-ordinary);
    const next=craft32.bound(skills[field]+addition),earned=next-skills[field];
    skills[field]=next;return earned
   });
   const reason=!skills?3:included?2:!q.work.some(Boolean)?1:repeated?4:0;
   q.last={year:w.year,samples:q.samples,delta,reason};
   // The first usable evidence can be a purchase assessed only after
   // ordinary development next year. Keep the pre-assessment reference
   // even in years without a new scouting report.
   if(skills)q.start=baseline(b,key);
   else delete q.start;
   q.samples=[0,0];q.work=fields.map(()=>0)
  }
  function review(w){
   if(!w.practice49)return;
   const jobs=hall32.live(w);
   for(const t of Object.values(w.teams)){
    const b=t.assistant40;
    if(b&&!jobs.has(b.id))jobs.set(b.id,{b})
   }
   for(const r of w.track32?.moves||[]){
    if(!r.studied49)continue;
    const b=jobs.get(r.id)?.b,q=get(w,r.id)?.market;
    if(!q||!b||q.last?.year===w.year)continue;
    const x=hall32.outcome(r);
    if(x.ready&&Number.isFinite(x.score)&&Number.isFinite(x.availability)){
     const weight=x.availability*(1+Math.tanh(x.score))/2;
     practice(q,b,'market',1,[weight,weight])
    }
   }
   for(const [id,bag] of Object.entries(w.practice49)){
    const {b,t,u}=jobs.get(id)||{};
    let updated=false;
    for(const [key,q] of Object.entries(bag)){
     if(q.last?.year===w.year||!b&&q.last&&!q.samples.some(Boolean))continue;
     settle(w,b,key,q);
     if(id==='me'&&w.track32)(w.track32.training49??=[]).push([key,q.last.samples,q.last.delta,q.last.reason]);
     if(q.last.delta.some(Boolean))updated=true
    }
    if(!updated)continue;
    const level=craft32.mean(b.craft32);
    if(t)t.manager=level;
    if(u)u.rating=level;
    if(b.rating!=null||!t&&!u)b.rating=level;
    const last=b.record22?.at(-1);if(last?.year===w.year)last.skillEnd25=level;
    if(w.track32?.progress?.[id])w.track32.progress[id][0]=level;
    if(w.hall32?.people?.[id])Object.assign(w.hall32.people[id],{q:level,f:b.craft32})
   }
  }
  const amount=(n,one,many)=>n.toLocaleString('nl-NL')+' '+(n===1?one:many);
  function describe(key,[a,b]){
   if(!a&&!b)return 'Geen toepassing in dit seizoen.';
   if(key==='tactics')return amount(a,'gemeten duel','gemeten duels')+'.';
   if(key==='youth')return amount(a,'training','trainingen')+' en '+amount(b,'speelbeurt','speelbeurten')+' met spelers t/m 22 jaar.';
   if(key==='social')return amount(a,'positief contact','positieve contacten')+' en '+amount(b,'negatieve reactie','negatieve reacties')+'.';
   return amount(a,'scoutingsrapport','scoutingsrapporten')+' en '+amount(b,'beoordeelde aanwinst','beoordeelde aanwinsten')+'.'
  }
  function explain(key,record,previous){
   const count=record.samples[0]+record.samples[1];
   const changes=Object.fromEntries(topics[key].map((k,i)=>[k,record.delta?.[i]||0]));
   const earned=Object.entries(changes).filter(([,n])=>n).map(([k,n])=>labels[k]+' +'+n);
   const phrase=earned.length?'Extra groei door de lesstof · '+earned.join(', ')+'.':
    !count?'':!previous?'De beoordeling volgt na dit seizoen.':
    record.reason===3?'Geen beoordeling na het einde van de trainersloopbaan.':
    record.reason===4?'Je had hier al mee geoefend. Deze keer kwam er geen extra punt bij.':
    record.reason===2?'Deze groei telde al mee in de gewone beoordeling.':
    record.reason===1&&key==='social'?'Er was nog geen positieve reactie om op voort te bouwen.':
    'Geen meetbare extra groei boven de gewone beoordeling.';
   const text=titles[key]+' · '+describe(key,record.samples)+(phrase?' '+phrase:'');
   return {count,text,title:titles[key],changes}
  }
  function yearly(y){
   if(!Array.isArray(y?.training49))return [];
   return y.training49.flatMap(row=>{
    if(!Array.isArray(row))return [];
    const [key,samples,delta,reason]=row;
    if(typeof key!=='string'||!Object.hasOwn(topics,key)||!whole(reason)||reason>4||!vector(samples,2,whole)||!vector(delta,topics[key].length,t=>whole(t)&&t<99))return [];
    return [{key,year:y.y,...explain(key,{samples,delta,reason},true)}]
   })
  }
  function rows(w,b,previous){
   const result=[];
   for(const [key,q] of Object.entries(get(w,b)||{})){
    const record=previous?q.last:q;
    if(!record)continue;
    result.push({key,year:previous?record.year:w.year,quality:q.quality,...explain(key,record,previous)})
   }
   return result
  }
  return {certify,cover,match,session,contact,report,transfer,review,valid,yearly,
   summary:(w,b)=>rows(w,b,false),previous:(w,b)=>rows(w,b,true)}
 })();
