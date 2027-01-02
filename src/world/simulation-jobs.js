// world/simulation-jobs.js
const modWorldSimulationJobs=(()=>{
const {playDays}=modWorldBrowserPool;
const {simulateFixture,ownPending,newSeason,commitMatch}=modWorldCareer;
const {simulate}=modCoreAi;

// The caller owns the working copy. A failed job must never replace a save.
async function executeJob({job,w,saved,options},progress=()=>{},pause){
 if(job==='formation44'){
  const {team,rivals,seed,designs}=options;
  return {proposal:modWorldTactics.reviewFormation(team,rivals,seed,designs)};
 }
 if(job==='advance')await playDays(w,options,progress,pause);
 else if(job==='fixture'){
  const f=ownPending(w);
  if(f&&saved?.worldId===w.id&&saved.fid===f.id&&saved.year===w.year){
   if(saved.controls?.length)f.human22=saved.m.teams[saved.controls[0]].id;const finished=simulate(saved.m);commitMatch(w,f,finished.score,finished.winner,finished);
  }else if(f)simulateFixture(w,f,true);
 }else if(job==='season'){
  if(!newSeason(w,options?.destination,options?.quit===true))throw Error('De bestuursbeslissing is niet meer beschikbaar');
 }else throw Error('Onbekende spelopdracht');
 return w;
}
// Only the UI and season rollover need the full report of a completed
// match. All scores, tactical sheets, fitness and statistics stay in the
// job. Restore by fixture id because registration can change array order.
function dayRequest(data,reports){
 if(data.job!=='advance'||!data.w?.fixtures)return data;
 const fixtures=data.w.fixtures.map(f=>{
  if(!f.sc||typeof f.packed23!=='string')return f;
  if(reports.has(f.id))throw Error('Dubbele wedstrijdcode');
  reports.set(f.id,f.packed23);
  return {...f,packed23:null};
 });
 return reports.size?{...data,w:{...data.w,fixtures}}:data;
}
async function runJob(data,notify=()=>{},create=()=>new Worker(new URL('../world/game-worker.js',import.meta.url),{type:'module'}),signal){
 const reports=new Map(),request=dayRequest(data,reports);
 const checkDay=!!signal&&data.job==='advance';
 function complete(w){
  if(reports.size){
   for(const f of w.fixtures)if(reports.has(f.id)&&f.packed23===null){
    f.packed23=reports.get(f.id);reports.delete(f.id);
   }
   if(reports.size)throw Error('Wedstrijdverslag kon niet worden teruggezet');
  }
  return w;
 }
 // A fallback starts over with the untouched input. A click must not
 // rewind a previously acknowledged day or skip the requested boundary.
 let worker,timer,earliest=data.w?.day,acknowledged=-1,closed=false;
 const pause=day=>signal?.aborted&&day>=earliest;
 try{
  worker=create();
  const result=await new Promise((ok,fail)=>{
   function finish(result,error){
    if(closed)return;
    closed=true;clearTimeout(timer);
    if(error)fail(error);else ok(result);
   }
   const touch=()=>{clearTimeout(timer);timer=setTimeout(()=>finish(null),90000)};
   worker.onmessage=({data})=>{
    if(closed)return;
    if(data?.progress){
     if(data.progress.dayDone){
      // Do not acknowledge one day twice or extend the timeout on a
      // repeated completion. The next day may already be in progress.
      if(data.progress.day<=acknowledged)return;
      acknowledged=data.progress.day;
     }
     touch();notify(data.progress);
     if(checkDay&&data.progress.dayDone){
      const day=data.progress.day,pauseAfterDay=pause(day);
      earliest=pauseAfterDay?day:day+1;
      try{worker.postMessage({pauseAfterDay})}catch{finish(null)}
     }
     return
    }
    if(data?.error)finish(null,new Error(data.error));else finish(data?.w||null);
   };
   worker.onmessageerror=worker.onerror=e=>{e.preventDefault?.();finish(null)};
   touch();try{worker.postMessage(checkDay?{...request,checkDay}:request)}catch{finish(null)}
  });
  if(result)return complete(result);
 }catch(error){if(worker)throw error}
 finally{clearTimeout(timer);worker?.terminate()}
 notify({fallback:true});
 await new Promise(done=>setTimeout(done,0));
 return complete(await executeJob(structuredClone(request),notify,checkDay?pause:null));
}

return {executeJob,runJob};
})();
