const traits22=modCoreStrategy.traits22;
function summary22(b){
 const a=b?.record22||[];
 const total=k=>a.reduce((n,r)=>n+(r[k]||0),0);
 const games=total('w')+total('d')+total('l'),measured=total('measured'),owned=total('owner');
 return {games,measured,owned,years:new Set(a.map(r=>r.year)).size,w:total('w'),d:total('d'),l:total('l'),gf:total('gf'),ga:total('ga'),euro:total('euro'),young:total('young'),xgf:total('xgf')/1000,xga:total('xga')/1000,ppg:games?(3*total('w')+total('d'))/games:null};
}
function match22(w,t,opponent,f,s,played){
 const b=t.boss20;if(!b||f.type==='intl'||f.type==='friendly')return;
 const rec=b.record22??=[];
 let r=rec.at(-1);
 if(!r||r.year!==w.year||r.club!==t.id||r.end34!=null){
  const c=b.id==='me'?w.private21?.contract:b.deal21;
  r={year:w.year,club:t.id,name:t.name,tier:t.division,w:0,d:0,l:0,gf:0,ga:0,owner:0,euro:0,xgf:0,xga:0,measured:0,base:0,opposition:0,young:0,style:t.style,rep:Math.round(b.reputation??t.manager),pay:c?.pay,until:c?.until,form:modCoreFormations.label21(modCoreFormations.teamForm(t))};
  rec.push(r);
 }
 if(t.policy21){
  f.boss22=b.id;
  (f.trainers22??={})[t.id]=b.id;
 }
 if(f.human22===t.id&&b.id!=='me'){r.owner++;return}
 const a=f.sc[s],z=f.sc[1-s];
 r[a>z?'w':a<z||f.forfeit14?.double?'l':'d']++;r.gf+=a;r.ga+=z;
 r.base+=Math.round(quality(t)||0);r.opposition+=Math.round(quality(opponent)||0);
 if(f.type==='euro')r.euro++;
 if(played?.expected&&played.stats){
  r.xgf+=played.expected[s][1];r.xga+=played.expected[1-s][1];r.measured++;
 }
}
function year22(w,t,standing,titles,score){
 const b=t.boss20,r=b?.record22?.at(-1);
 if(!r||r.year!==w.year||r.club!==t.id)return b&&modWorldJobs.currentSpell(w,t)?{score:0,wins:0,awards:0}:{score,wins:w.globe20.clubs[t.id]?.w||0,awards:titles.length};
 const all=w.globe20.clubs[t.id]||{},games=r.w+r.d+r.l;
 const shared=!!r.owner||games!==(all.w||0)+(all.d||0)+(all.l||0);
 Object.assign(r,{place:standing.place,next:standing.next,goal:modWorldBoard.currentGoal45(w,t,standing.division)?.label||null,ownerGoal45:t.policy21?.goal||null,titles,shared});
 // In shared seasons only the coach's own games count. Relative strength
 // remains context for the result, never a multiplier on the pitch.
 const personal=shared?(games?((r.w-r.l)*2+(r.opposition-r.base)*.05)/games:0):score;
 return {score:personal,wins:r.w,awards:shared?0:titles.length}
}
