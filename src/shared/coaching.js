// Build 32. The same coaching model is embedded in the desk, the calendar and the match worker.
const craft32=(()=>{
 const fields=['attack','defence','management','youth','social','market','finance','adapt'];
 const bound=(x,min=1,max=99)=>Math.max(min,Math.min(max,x));
 function scores(id,level=60){
  const tags=['aanval','verdediging','tijd','jeugd','groep','markt','financiën','lezen'];
  const offsets=tags.map(k=>modCoreRandom.hash(id+k)%31-15),avg=offsets.reduce((x,y)=>x+y)/fields.length;
  const values=offsets.map(d=>bound(Math.round(level+d-avg)));
  // Centre only the initial draw. Subsequent changes are independent.
  let left=Math.round(level)*fields.length-values.reduce((a,b)=>a+b);
  for(let i=0;left&&i<200;i++){
   const k=i%fields.length,inc=Math.sign(left);
   if(bound(values[k]+inc)===values[k]+inc){values[k]+=inc;left-=inc}
  }
  return Object.fromEntries(fields.map((k,i)=>[k,values[i]]));
 }
 const mean=a=>Math.round(fields.reduce((s,k)=>s+a[k],0)/fields.length);
 function identity(b,level,style){
  b.craft32??=scores(b.id,level);b.style??=style??.5;
  b.reputation??=bound(Math.round(.72*level+8+(modCoreRandom.hash(b.id+'/bekend')%21)-10));
  return mean(b.craft32)
 }
 return {fields,scores,mean,bound,identity}
})();

