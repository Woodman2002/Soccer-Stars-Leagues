// world/coach-record.js
// Add observations to the existing hall32 ledger. Ranking is a read model,
// never a prerequisite for appointments or a source of match modifiers.
const modWorldCoachRecord=(()=>{
 const {random,hash,clamp}=modCoreRandom;
 const {nations,byCode,LEAGUE,pickNat,nameFor}=modDataNations;
 const byName=new Map(nations.map(n=>[n.n,n]));
 const code=origin=>byName.get(origin)?.c||byCode[origin]?.c;
 function person(w,t,id){
  // Separate random stream from staff, wages, age, tactics and match decisions.
  const r=random(hash([w.seed,id,'afkomst'].join('/')));
  const nat=pickNat(t?.country,t?.division,{r});
  return {origin22:byCode[nat].n,name:nameFor(nat,r,true)}
 }
 function migrate(w,jobs){
  const h=w.hall32;if(h.origins34)return;
  // Recover a transfer only if a dated deal and a unique spell agree.
  // Some older saves retained only the user's complete transfer feed.
  h.recordFrom34=w.day>0?w.year:w.year-1;
  if(w.deals?.length){
   const seasons=new Map(hall32.years(w).map(y=>[y.y,y]));
   for(const d of w.deals){
    const y=seasons.get(d.year);
    if(!y||!(d.fee>0)||!d.id||!Number.isInteger(d.day)||['Huur','Verhuur'].includes(d.type))continue;
    const at=hall32.stamp({year:y.y,aug16:y.aug},d.day);
    for(const [side,c] of [[0,d.to],[1,d.from]]){
     const rows=h.spells.filter(s=>s.c===c&&s.start<=at&&(s.end??Infinity)>=at);
     if(rows.length===1)saveFee(h,y,rows[0],d,side,d.fee,d.day)
    }
   }
  }
  if(!Object.keys(h.people).length&&[...jobs].every(([id,x])=>id==='me'||x.b.origin22)){
   h.origins34=true;return
  }
  const retired=new Map((w.globe20.retired||[]).map(([id,name,nat])=>['ex'+id,{name,nat}]));
  // 2.33.7 assigned the last employer's country to retired players and
  // didn't store the country of the generated national team coaches.
  const originals=new Map(Object.values(w.teams).map(t=>['M'+w.seed+t.id,t]));
  for(const id of new Set([...Object.keys(h.people),...jobs.keys()])){
   if(id==='me')continue;
   const b=jobs.get(id)?.b,z=h.people[id],old=b?.origin22??z?.o,name=b?.name??h.names[id];
   let country=old,repaired;
   const ex=retired.get(id),national=/^Nn([A-Z]{3})-?\d+$/.exec(id);
   if(ex?.name===name&&byCode[ex.nat])country=byCode[ex.nat].n;
   else if(national&&byCode[national[1]]&&!old)country=byCode[national[1]].n;
   else{
    const original=originals.get(id),local=/^O\d+-(c\d+)-\d+$/.exec(id),t=original||w.teams[local?.[1]];
    const nat=LEAGUE[t?.country];
    if(nat){
     const key=original?w.seed+t.id+'trainer':w.seed+id;
     const legacy=c=>nameFor(c,random(hash(key)));
     // Only repair a demonstrable output of the old unmapped-code fallback.
     // A Dutch name or foreign posting alone is never evidence of an error.
     if(nat!=='NED'&&name===legacy(undefined)&&name!==legacy(nat)&&(!old||old===t.country)){
      repaired=nameFor(nat,random(hash(key)),true);country=t.country;
     }else if(!old&&name===legacy(nat))country=t.country
    }
   }
   if(repaired){h.names[id]=repaired;if(b)b.name=repaired}
   if(country&&country!==old){if(b)b.origin22=country;if(z)z.o=country}
  }
  h.origins34=true
 }
 function personalise(w,fullName,nat){
  const b=hall32.me(w),name=String(fullName).trim().replace(/\s+/gu,' ').normalize('NFC');
  if(b?.id!=='me'||!byCode[nat]||!/^\p{L}[\p{L}\p{M} .’'\-]{0,47}$/u.test(name))return false;
  b.name=b.profileName34=name;b.origin22=byCode[nat].n;
  hall32.sync(w);return true
 }

 // Observation cache is never serialised. A new match or award invalidates
 // only this world's cached view. A consultation of the same shortlist is cheap.
 const views=new WeakMap();
 function invalidate(w){views.delete(w)}
 function snapshot(w){
  const cache=views.get(w),h=w.hall32,y=w.track32;
  if(cache&&cache.y===y&&cache.spells===h?.spells.length&&cache.year===w.year&&cache.national===w.coach)return cache;
  const years=[y,...(w.history||[]).slice(0,3).map(x=>x.track32)].filter(x=>x&&x.y>=w.year-2);
  const honours=new Map();
  for(const z of years)for(const p of z.prizes){
   if(!['C','T','U','D'].includes(p[1]))continue;
   const a=honours.get(p[2])||[];a.push([z.y,p]);honours.set(p[2],a)
  }
  const v={y,year:w.year,national:w.coach,spells:h?.spells.length,years,honours,records:new Map()};
  views.set(w,v);return v
 }
 const prior49=7;
 function track(w,id){
  const v=snapshot(w);
  if(v.records.has(id))return v.records.get(id).score;
  let sample=0,net=0,opposition=0;
  for(const y of v.years){
   const weight=.72**(w.year-y.y);
   for(const r of y.form[id]||[]){
    if(r[5]==null)continue;
    sample+=weight;
    net+=weight*r[5]/100;opposition+=weight*r[6]
   }
  }
  // League, cup and promotion results are credited to the person in charge
  // of the deciding games, not every former employee. No monthly award stacking.
  for(const [year,p] of v.honours.get(id)||[]){
   if(p[4]||p[1]==='T')continue;
   net+=.72**(w.year-year)*(p[1]==='D'?-1:p[1]==='U'?1.5:p[0].startsWith('euro/')?2:1)
  }
  const score=clamp(50+40*net/(sample+prior49),0,100);
  // A candidate may have worked in strong competitions without a strong
  // record, or have delivered excellent results in a lower division.
  v.records.set(id,{score,sample,reach:(opposition+prior49*55)/(sample+prior49)});return score
 }
 // A certificate can inform only the uncertain part of the assessment.
 // Both ledgers include club work. Never count the same games twice.
 function unfamiliarity49(w,b){
  track(w,b.id);
  const recent=snapshot(w).records.get(b.id).sample;
  const club=(b.record22||[]).reduce((n,x)=>n+x.w+x.d+x.l,0);
  return prior49/(prior49+Math.max(club,recent))
 }
 function reach(w,id){
  track(w,id);return snapshot(w).records.get(id).reach
 }
 function ranking(w){
  const v=snapshot(w);if(v.rows)return v.rows;
  const top=(id)=>{
   const a=v.honours.get(id)||[];
   const weight=([year,p])=>year*20+(p[1]==='C'?6:p[1]==='U'?4:p[1]==='D'?1:p[4]?2:3);
   return a.sort((a,b)=>weight(b)-weight(a))[0]
  };
  v.rows=[...hall32.live(w)].filter(([id,o])=>!w.coach||o.c!==w.coach||id==='me').map(([id,{b,c,t}])=>{
   const rep=b.reputation??w.hall32.people[id]?.r??50,form=track(w,id);
   return {id,b,c,t,national:id==='me'?w.coach:!t?c:null,rep:Math.round(rep),score:Math.round(.7*rep+.3*form),highlight:top(id)}
  }).sort((a,b)=>b.score-a.score||b.rep-a.rep||a.id.localeCompare(b.id));
  let rank;
  v.rows.forEach((r,i)=>{
   if(!i||r.score!==v.rows[i-1].score)rank=i+1;
   r.rank=rank;
   const prev=w.hall32.rank34?.[r.id];r.delta=prev?prev-rank:null;
  });
  return v.rows
 }
 function checkpoint(w){
  invalidate(w);
  w.hall32.rank34=Object.fromEntries(ranking(w).map(r=>[r.id,r.rank]));
  invalidate(w)
 }

 // Keep the most expensive completed purchase and sale per spell and
 // season, even when the rolling transfer feed later removes the deal.
 function saveFee(h,y,{id,c,start},p,direction,fee,day){
  const a=(y.fees34??={})[id]??=[];
  const index=a.findIndex(r=>r[0]===c&&r[1]===start&&r[2]===direction);
  if(index>=0&&a[index][3]>=fee)return;
  if(p.name)h.names[p.id]=p.name;
  a[index<0?a.length:index]=[c,start,direction,fee,p.id,day];
 }
 function recordFee(w,p,from,to,fee){
  if(!(fee>0))return;
  const h=w.hall32,y=hall32.current(w);
  for(const [direction,c] of [[0,to],[1,from]]){
   const id=w.teams[c]?.boss20?.id;if(!id)continue;
   const spell=h.spells.findLast(s=>s.id===id&&s.c===c&&!s.end);
   if(spell)saveFee(h,y,spell,p,direction,fee,w.day)
  }
 }
 // Promotion or relegation can be decided by the play-off, after a club
 // has changed coaches. Use that result for both the ledger and the profile.
 function eligible(k,type,competition){
  return competition===k||(['U','D'].includes(type)&&competition==='playoff/'+k.split('/')[1])
 }
 function friendly(w,f,teams){
  for(const s of [0,1]){
   const c=teams[s].id,b=w.teams[c]?.boss20;
   if(!b||f.human22===c&&b.id!=='me')continue;
   const rows=(hall32.current(w).friendly34??={})[b.id]??=[];
   rows.push([f.day,c,'friendly',f.sc[s],f.sc[1-s],null,null,null,null,teams[1-s].id,0,0,0,s])
  }
 }
 function tickets(w,y){
  // The field is now final after the sporting and licensing decisions.
  for(const [cup,ids] of (w.entries||[]).entries())for(const c of ids){
   const r=y.clubs[c];if(r)r[5]=cup
  }
 }
 // Keep the user's existing starting ability. Re-estimate only fields with
 // enough observations. No extra modifiers are passed to the match engine.
 const minimum={attack:6,defence:6,management:6,youth:3,social:4,market:3,finance:3,adapt:4};
 function young(w,t,rows){
  if(t?.boss20?.id!=='me')return;
  const y=hall32.current(w);
  for(const x of rows){
   const p=t.roster.find(p=>p.id===x.id);
   if(!x.minutes||!p||hall32.age(w,p)>22||p.coverSlot!=null)continue;
   const a=(y.young34??={})[p.id]??=[t.id,0];
   if(a[0]===t.id)a[1]+=x.minutes
  }
 }
 function social(w,id,p,score){
  if(id!=='me'||!score)return;
  const a=hall32.current(w).contacts34??={};
  a[p.id]=clamp((a[p.id]||0)+score,-8,8)
 }
 function evidence(y,by){
  const aggregate={};
  const mark=(key,x,n=1)=>{
   const a=aggregate[key]??=[0,0];a[0]+=n;a[1]+=clamp(x,-1,1)*n
  };
  if(!y)return aggregate;
  const measured=Object.values(y.form).flat().filter(r=>r[5]!=null);
  const pace=measured.reduce((s,r)=>s+r[3]+r[4],0)/Math.max(1,measured.length*2);
  for(const r of y.form.me||[]){
   if(r[5]==null)continue;
   const gap=Math.tanh((r[8]-r[6])/23-.04*r[7]);
   const scale=Math.sqrt(1+pace);
   mark('attack',(r[3]-pace*(1+gap))/scale);
   mark('defence',(pace*(1-gap)-r[4])/scale);
   mark('management',r[5]/100);
   if(r[7]>0||r[8]+4<r[6])mark('adapt',r[5]/100)
  }
  for(const [id,[c,minutes]] of Object.entries(y.young34||{})){
   const row=by?.get(c+'|'+id)?.development?.at(-1);
   if(row?.year!==y.y||minutes<270||minutes<row.minutes*.6)continue;
   mark('youth',(row.after-row.before-1)/2)
  }
  for(const n of Object.values(y.contacts34||{}))mark('social',n/8);
  const g=y.grade?.me;if(g?.[1])mark('market',g[0]/g[1],g[1]);
  for(const r of y.moves){
   if(r.id!=='me')continue;
   const out=hall32.outcome(r);
   if(!out.ready)continue;
   const price=(r.fee+(r.signing||0)+52*r.wage-(r.sale||0))/Math.max(1,modCorePlayers.valueFrom(r.level));
   const returnOnCost=(out.part-out.target)*.9+out.growth*.1+(r.marks?(r.sum/r.marks-61)/10:0);
   mark('finance',returnOnCost-.35*Math.tanh(price)*out.availability)
  }
  for(const a of Object.values(aggregate))a[1]=Math.round(a[1]*100)/100;
  return aggregate
 }
 function development(w,by){
  const y=w.track32,b=hall32.me(w);if(!y||y.skills34||b?.id!=='me'||!b.craft32)return;
  y.skills34=evidence(y,by);delete y.contacts34;delete y.young34;
  // Keep the observations for the manager's dossier. The annual review
  // has already updated professional skills, reputation and job history.
  // Refresh only the display records that survived a change of employer.
  const q=craft32.mean(b.craft32);
  if(w.unemployed20)w.unemployed20.rating=q;else w.teams[w.club].manager=q;
  const r=b.record22?.at(-1);if(r?.year===w.year)r.skillEnd25=q;
  if(y.progress?.me)y.progress.me[0]=q;
  if(w.hall32.people.me)Object.assign(w.hall32.people.me,{q,f:b.craft32})
 }
 function samples(w){
  // The number shown is the real number of observations. Qualification
  // reflects how recently those observations were made, not ability.
  const a={},all=hall32.years(w).filter(y=>y.skills34).slice(-4),last=all.at(-1)?.y;
  for(const y of all){
   for(const [k,[n]] of Object.entries(y.skills34)){
    const o=a[k]??={n:0,weighted:0};
    o.n+=n;o.weighted+=n*.75**(last-y.y);
    o.qualified=o.weighted>=minimum[k]
   }
  }
  return a
 }
// include coach-record/toepassing49.js
 return {study49,person,code,migrate,personalise,track,reach,ranking,checkpoint,invalidate,recordFee,eligible,friendly,tickets,young,social,development,evidence,samples,minimum,unfamiliarity49}
})();
