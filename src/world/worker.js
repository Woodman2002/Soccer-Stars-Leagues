// world/worker.js
const modWorldWorker=(()=>{
const {chooseShot,computerShot}=modCoreAi;
const {executeJob}=modWorldSimulationJobs;
let answer;
self.onmessage=async e=>{
 if(typeof e.data.pauseAfterDay==='boolean'){
  answer?.(e.data.pauseAfterDay);answer=null;return;
 }
 const {job,m,level}=e.data;
 try{
  if(job==='shot')return self.postMessage({id:e.data.id,shot:e.data.planOnly?chooseShot(m,level):computerShot(m,level)});
  const pause=e.data.checkDay?()=>new Promise(resolve=>{answer=resolve}):null;
  const w=await executeJob(e.data,progress=>self.postMessage({progress}),pause);
  self.postMessage({w});
 }catch(err){self.postMessage({id:e.data.id,error:err.message})}
};

return {};
})();
