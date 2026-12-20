// world/worker.js
const modWorldWorker=(()=>{
const {chooseShot}=modCoreAi;
const {executeJob}=modWorldSimulationJobs;
self.onmessage=async e=>{
 const {job,m,level}=e.data;
 try{
  if(job==='shot')return self.postMessage({id:e.data.id,shot:chooseShot(m,level)});
  const w=await executeJob(e.data,progress=>self.postMessage({progress}));
  self.postMessage({w});
 }catch(err){self.postMessage({id:e.data.id,error:err.message})}
};

return {};
})();
