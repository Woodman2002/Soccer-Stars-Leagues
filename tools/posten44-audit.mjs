// Observer for the shipped calendar. Copy amounts at the actual posting.
// Never touch a simulation field, commit a quote or ask the random stream.
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function journal44({finance:F,deals:D,licence:V,loans:L},w,dir){
 const rows=new Map();
 let phase='',bills='';
 function log(event,values){
  if(!rows.has(w.year))rows.set(w.year,[]);
  rows.get(w.year).push(JSON.stringify({year:w.year,day:w.day,event,phase,...values}));
 }
 function positions(reason,always=false){
  const next=JSON.stringify(w.globe20?.bills||[]);
  if(always||bills!==next)log('outstanding',{phase:reason,bills:w.globe20?.bills||[]});
  bills=next;
 }
 function snapshot(reason){
  if(reason==='before-close'||reason==='opening'){
   const clubs=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,{cash:t.cash,debt:t.debt20||0,flows:t.flows||{},bank10:t.bank10}]));
   log('accounts',{phase:reason,clubs});
   positions(reason,true);
  }else positions(reason);
 }
 function bank(t){
  if(t.bank10?.year===w.year&&t.bank10.closed)return;
  const last=t.bank10?.year===w.year?t.bank10:null;
  const debt=t.debt20||0,days=Math.max(0,w.day-(last?.day??0));
  const borrowed=(last?.borrowed||0)+Math.round(debt*1000)*days;
  const negative=(last?.negative||0)+(last?Math.round(Math.max(0,-t.cash)*1000)*days:0);
  log('bank',{id:t.id,balance:t.cash,debt,length:w.long16?320:172,borrowed,negative,charges:F.charges10(w,t)});
 }
 const flow=F.flow;
 F.flow=function(t,key,amount){
  const result=flow.apply(this,arguments);
  if(amount&&w.teams[t.id]===t&&['term20','principal20','finance20'].includes(key))
   log('flow',{id:t.id,key,amount,balance:t.cash,accumulated:t.flows?.[key],debt:t.debt20||0});
  return result;
 };
 for(const [object,key] of [[D,'day20'],[D,'spread20'],[F,'agree11'],[F,'financeYear10'],[F,'endSales9'],[V,'restart22'],[V,'collectEstate11'],[F,'borrow9'],[L,'buyLoan'],[L,'end27'],[L,'deposit28']]){
  const original=object?.[key];
  if(typeof original!=='function')continue;
  object[key]=function(world,t,...other){
   if(world!==w||key==='agree11'&&!other[0])return original.apply(this,arguments);
   const previous=phase;
   try{
    phase=key;
    if((key==='financeYear10'||key==='endSales9')&&w.teams[t.id]===t)bank(t);
    if(key==='day20'){
     positions('new');
     for(const bill of w.globe20?.bills||[])if(bill.year<w.year||bill.year===w.year&&(bill.day??1)<=w.day)
      log('invoice',{bill,isDue:!!F.billDue29(w,bill),division:w.teams[bill.to]?.division});
    }
    const previousPrincipal=key==='borrow9'&&t?.flows?.principal20||0;
    const result=original.apply(this,arguments);
    if(key==='borrow9'&&t&&w.teams[t.id]===t&&t.flows?.principal20!==previousPrincipal){
     const amount=(t.flows?.principal20||0)-previousPrincipal;
     if(amount)log('flow',{id:t.id,key:'principal20',amount,balance:t.cash,accumulated:t.flows.principal20,debt:t.debt20||0});
    }
    if(key==='day20'||key==='spread20'||key==='restart22')positions(key);
    return result;
   }finally{phase=previous}
  };
 }
 function flush(){
  for(const [year,lines] of rows)
   appendFileSync(dir+'/journaal-'+year+'.jsonl.gz',gzipSync(lines.join('\n')+'\n',{level:1}));
  rows.clear();
 }
 return {snapshot,flush};
}
