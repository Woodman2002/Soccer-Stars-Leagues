// Some contract and loan cases replay specific named employees from
// before demand was modelled at creation. Keep exactly their old roster,
// then run all decisions using the actual current rules.
export function originalApplicants(C,I,seed=23901){
 const select=I.priorJobs42;
 I.priorJobs42=(_t,group)=>group;
 try{return C.createWorld('c0',seed)}
 finally{I.priorJobs42=select}
}
