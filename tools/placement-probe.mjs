import {engine} from '../tests/bundle.mjs';
const {core_players:P,world_deals:D,world_recruitment:R,world_career:C}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
const player=(id,r,age=25)=>({...t.roster[0],id,age,aim:r,mass:r,power:r,stamina:r,profile:'Allrounder',potential:r,fit:100,contract:3,mood17:undefined});
console.log('Leeg',P.quality({...t,roster:[]}));
for(const r of [66,67,80]){
 const p=player('kandidaat',66,19);
 t.roster=[r,r,r,r,r,60,60,60,60].map((x,i)=>player('c'+i,x));
 const o=R.minutes42?.(w,t,p);
 console.log({concurrent:r,role:o?.role??D.fitRole(t,p),route:o?.share??1/(1+Math.exp((t.roster.filter(x=>P.overall(x)>66).length-5)*.81))});
}
for(const diff of [0,-18]){
 t.roster=[92,86,83,72,72,70,69,67,64].map((r,i)=>player('r'+i,r+diff));
 const p=player('kandidaat',80+diff),need=R.recruitmentNeed(t,R.depth12(w,t));
 console.log({rating:P.overall(p),score:R.recruitScore(t,p,0,need),winst:R.impact42?.(w,t,p).gain,velden:Object.keys(R.report9(w,t,p))});
}
