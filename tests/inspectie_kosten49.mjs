import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
w.day=16;
const snapshot=JSON.stringify(w);
const N=100;
let sink=0;
const full=()=>R.registration43(w,t).available;
const forecast=()=>R.entryDay43(w,t)?full():C.entryOutlook49(w,t).low;
function measure(fn){
 const before=performance.now();
 for(let i=0;i<N;i++)sink+=fn();
 return (performance.now()-before)/N;
}
assert.equal(full(),forecast());
for(const fn of [full,forecast])measure(fn);
const before=[],after=[];
for(let i=0;i<11;i++){
 if(i%2){before.push(measure(full));after.push(measure(forecast))}
 else{after.push(measure(forecast));before.push(measure(full))}
}
const median=x=>x.sort((a,b)=>a-b)[5];
console.log({seed:w.seed,day:w.day,clubs:Object.keys(w.teams).length,N,medianFullMs:median(before),medianOutlookMs:median(after),sink});
assert.equal(JSON.stringify(w),snapshot);
