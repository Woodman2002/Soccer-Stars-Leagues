const integer=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const amount=n=>Number.isFinite(n)&&n>=0&&integer(Math.round(n*1000))&&round(n)===n;
const pair=x=>Array.isArray(x)&&x.length===2&&integer(x[0])&&x[0]>0&&integer(x[1],320);
const ordinal=([year,day])=>year*366+day;
function entries(w,p,occupied){
 if(!Array.isArray(p.lessons)||p.lessons.length!==p.done||!Array.isArray(p.terms)||p.terms.length!==2||
   !integer(p.terms[0],p.requested)||typeof p.terms[1]!=='boolean'||![173,321].includes(p.period)||
   p.share&&p.share!==p.terms[0]||p.leave&&!p.terms[1]||p.detached&&(p.leave||p.share))return false;
 let at=ordinal(p.enrolled),club=0,own=0;
 for(const row of p.lessons){
  if(!Array.isArray(row)||row.length!==5||!pair(row.slice(0,2))||ordinal(row)<=at||ordinal(row)>ordinal(stamp(w)))return false;
  const [,,self,sponsored,cover]=row;
  at=ordinal(row);
  if(occupied.has(at)||!amount(self)||!amount(sponsored)||round(self+sponsored)!==unit(p)||
     typeof cover!=='string'||cover&&!p.terms[1]||sponsored&&!p.terms[0])return false;
  occupied.add(at);own=round(own+self);club=round(club+sponsored);
 }
 if(club!==p.clubPaid||own!==p.selfPaid||p.done&&!p.last||p.last&&ordinal(p.last)<at)return false;
 if(p.attempts!==0||p.exams!=null){
  if(!Array.isArray(p.exams)||p.exams.length!==p.attempts)return false;
  for(const [i,row] of p.exams.entries()){
   if(!Array.isArray(row)||row.length!==3||!pair(row.slice(0,2))||typeof row[2]!=='string'||
     ordinal(row)>ordinal(stamp(w))||(i===0?ordinal(row)!==at:ordinal(row)<=at||occupied.has(ordinal(row))))return false;
   at=ordinal(row);occupied.add(at);
  }
  if(!p.last||ordinal(p.last)!==at)return false;
 }
 if(p.refunds!==undefined&&!Array.isArray(p.refunds))return false;
 let total=0;
 for(const row of p.refunds||[]){
  if(!Array.isArray(row)||row.length!==3||!pair(row.slice(0,2))||!amount(row[2])||row[2]<=0||
    !p.detached||ordinal(row)<ordinal(p.detached)||ordinal(row)>ordinal(stamp(w)))return false;
  total=round(total+row[2]);
 }
 return total===(p.repaid||0);
}
function terms(w,q,id){
 return q?.id===id&&q.ok===true&&allowed(q.key)&&q.price===cost(q.key)&&integer(q.share,100)&&
  integer(q.requested,100)&&q.share<=q.requested&&typeof q.leave==='boolean'&&typeof q.requestLeave==='boolean'&&
  typeof q.bound==='boolean'&&typeof q.linked==='boolean'&&typeof q.club==='string'&&
  (q.club===''?!q.share&&!q.leave:Object.hasOwn(w.teams,q.club)||Object.hasOwn(w.defunct22||{},q.club))&&
  integer(q.until)&&integer(q.start)&&q.until>=q.start&&integer(q.year)&&integer(q.day,320);
}
function valid(w){
 const e=w.education49;
 if(w.applications!=null&&!Array.isArray(w.applications))return false;
 if((w.applications||[]).some(r=>r?.study49&&(!terms(w,r.study49,'me')||!r.study49.linked||r.study49.club!==r.id)))return false;
 for(const t of Object.values(w.teams)){
  const a=t.lesson49;if(a===undefined)continue;
  if(!a||a.year!==w.year||a.day!==w.day||typeof a.id!=='string'||typeof a.name!=='string'||
    ![a.youth,a.social].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||
    !Array.isArray(e?.people?.[a.id]?.plans)||!e.people[a.id].plans.some(p=>p?.club===t.id&&Array.isArray(p.lessons)&&p.lessons.some(r=>r?.[0]===w.year&&r[1]===w.day&&r[4]===a.name)||p?.club===t.id&&Array.isArray(p.exams)&&p.exams.some(r=>r?.[0]===w.year&&r[1]===w.day&&r[2]===a.name)))return false;
 }
 if(e===undefined)return !w.practice49||!Object.keys(w.practice49).length;
 if(!e||!e.people||typeof e.people!=='object'||Array.isArray(e.people)||e.last&&(!pair(e.last)||ordinal(e.last)>ordinal(stamp(w))))return false;
 for(const [id,a] of Object.entries(e.people)){
  if(!id||Object.hasOwn(Object.prototype,id)||!a||!Array.isArray(a.plans)||!amount(a.spent))return false;
  if(a.reminders!==undefined&&(id!=='me'||!Array.isArray(a.reminders)||a.reminders.some(q=>
   !q||!allowed(q.key)||!integer(q.year)||!integer(q.due,320)||!integer(q.requested,100)||
   typeof q.leave!=='boolean'||typeof q.linked!=='boolean'||typeof q.reason!=='string'||
   (!Object.hasOwn(w.teams,q.club)&&!Object.hasOwn(w.defunct22||{},q.club)))))return false;
  if(a.future&&(!terms(w,a.future,id)||id!=='me'||!a.future.linked))return false;
  if(a.invitation&&(id!=='me'||!allowed(a.invitation.key)||!Object.hasOwn(w.teams,a.invitation.club)&&!Object.hasOwn(w.defunct22||{},a.invitation.club)||
    !integer(a.invitation.year)||!integer(a.invitation.day,320)))return false;
  const active=new Set(),occupied=new Set();
  let spent=0;
  for(const p of a.plans){
   if(!terms(w,p,id)||!pair(p.enrolled)||!integer(p.done,courses[p.key].lessons)||!integer(p.attempts)||
      !integer(p.missed)||!integer(p.due,320)||!integer(p.dueYear)||!amount(p.selfPaid)||!amount(p.clubPaid)||
      !Number.isFinite(p.effort)||p.effort<0||p.effort>p.done||typeof p.reason!=='string'||
      p.last&&!pair(p.last)||p.detached&&!pair(p.detached)||
      (!open(p)&&(!['passed','stopped'].includes(p.state)||!pair(p.end))))return false;
   if(!entries(w,p,occupied)||ordinal(p.enrolled)>ordinal(stamp(w))||p.state==='resit'&&!p.attempts||
     p.state==='active'&&p.done===courses[p.key].lessons&&!p.attempts)return false;
   spent=round(spent+p.selfPaid+(p.repaid||0));
   if(p.state!=='stopped'){
    if(active.has(p.key))return false;
    active.add(p.key);
   }
   if(p.state==='passed'){
    const record=w.practice49?.[id]?.[p.key];
    if(!Number.isFinite(p.quality)||p.quality<0||p.quality>1||!p.attempts||!record||
       ordinal(p.end)!==ordinal(p.last)||record.quality!==p.quality||
       record.year!==p.end[0]||record.day!==p.end[1])return false;
   }
   if((p.state==='resit'||p.attempts>0)&&p.done!==courses[p.key].lessons)return false;
   if(round(p.selfPaid+p.clubPaid)!==round(p.done*unit(p)))return false;
   if(['owed','repaid','waived'].some(k=>p[k]!=null&&!amount(p[k]))||
      round((p.owed||0)+(p.repaid||0)+(p.waived||0))>p.clubPaid||p.owed&&p.club!==p.sponsor)return false;
  }
  if(a.spent!==(id==='me'?0:spent))return false;
 }
 // A paid, completed course and its practice record travel together.
 // Neither an isolated certificate nor isolated knowledge is a full save.
 for(const [id,bag] of Object.entries(w.practice49||{})){
  if(!bag||Object.keys(bag).some(key=>!diplomas(w,id).includes(key)))return false;
 }
 return true;
}
