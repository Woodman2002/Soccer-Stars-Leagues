// world/simulation-jobs.js
const modWorldSimulationJobs=(()=>{
const {playDays}=modWorldBrowserPool;
const {simulateFixture,ownPending,newSeason,commitMatch}=modWorldCareer;
const {simulate}=modCoreAi;

// The caller owns the working copy. A failed job must never replace a save.
async function executeJob({job,w,saved,options},progress=()=>{}){
 if(job==='formation44'){
  const {team,rivals,seed,designs}=options;
  return {proposal:modWorldTactics.reviewFormation(team,rivals,seed,designs)};
 }
 if(job==='advance')await playDays(w,options,progress);
 else if(job==='fixture'){
  const f=ownPending(w);
  if(f&&saved?.worldId===w.id&&saved.fid===f.id&&saved.year===w.year){
   if(saved.controls?.length)f.human22=saved.m.teams[saved.controls[0]].id;const finished=simulate(saved.m);commitMatch(w,f,finished.score,finished.winner,finished);
  }else if(f)simulateFixture(w,f,true);
 }else if(job==='season'){
  if(!newSeason(w,options?.destination))throw Error('De bestuursbeslissing is niet meer beschikbaar');
 }else throw Error('Onbekende spelopdracht');
 return w;
}
async function runJob(data,notify=()=>{},create=()=>new Worker(new URL('../world/game-worker.js',import.meta.url),{type:'module'})){
 let worker,timer;
 try{
  worker=create();
  const result=await new Promise((ok,fail)=>{
   const touch=()=>{clearTimeout(timer);timer=setTimeout(()=>ok(null),90000)};
   worker.onmessage=({data})=>{
    if(data.progress){touch();notify(data.progress);return}
    if(data.error)fail(new Error(data.error));else ok(data.w||null);
   };
   worker.onmessageerror=worker.onerror=e=>{e.preventDefault?.();ok(null)};
   touch();try{worker.postMessage(data)}catch{ok(null)}
  });
  if(result)return result;
 }catch(error){if(worker)throw error}
 finally{clearTimeout(timer);worker?.terminate()}
 notify({fallback:true});
 await new Promise(done=>setTimeout(done,0));
 return executeJob(structuredClone(data),notify);
}

return {executeJob,runJob};
})();
