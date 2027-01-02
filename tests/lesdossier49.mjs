import assert from 'node:assert/strict';
// Exportable fixtures must contain the lessons and receipts as well as
// the knowledge acquired. Isolate other practice tests at the skill API.
export function studyAll(w,E,D,H,ids=['me']){
 for(const id of ids){
  if(id==='me')assert.ok(D.payPrivate21(w,10,'Spaargeld voor de proef'));
  else H.live(w).get(id).b.earned21=10;
  for(const key of Object.keys(E.courses)){
   const quote=E.offer(w,id,key);
   assert.ok(quote.ok,quote.reason);
   assert.ok(E.enrol(w,quote).ok);
  }
 }
 while(ids.some(id=>E.available(w,id).length+E.current(w,id).length)){
  const plans=ids.flatMap(id=>E.current(w,id));
  for(const p of plans)if(p.state==='resit')assert.ok(E.action(w,p.id,p.key,'resit').ok);
  const day=Math.min(...plans.filter(p=>p.state==='active').map(p=>p.due));
  assert.ok(day>w.day&&day<110);
  w.day=day;E.day(w);E.closeDay(w);
 }
 for(const id of ids)assert.deepEqual(E.diplomas(w,id),Object.keys(E.courses));
 assert.ok(E.valid(w));
}
