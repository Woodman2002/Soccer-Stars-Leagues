// The round worker preserves its historical growth estimate. Both targets share all other player logic.
// core/players.js
const modCorePlayers=(()=>{
// include players/aanleg.js
function estimate12(p,t){
 const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 const current=overall(p),recent=p.development?.slice(-3)||[],history=recent.length?mean(recent.map(x=>x.after-x.before)):0;
 // Strong skills leave less room for growth. Match each aptitude with its
 // own attribute so a weaker skill can still be a route to improvement.
 const prior=mean(Object.keys(attributes).map(key=>(4+12*ability12(p,key))*(1-(p[key]/99)**2)));
 const hours=recent.length?mean(recent.map(x=>(x.minutes||0)+(x.intl||0))):p.mood17?.minutes||0;
 const access=(t?.facilities?.training||0)/10+(t?.manager||0)/100;
 const runway=1/(1+Math.exp((p.age-23)/3.2));
 const evidence=Math.min(1,hours/1200)+clamp(history,-3,3)*.65+access*.7;
 const absences=Math.min(4,(p.life20?.inj||0)*.36+(p.life20?.lost||0)/54);
 const upside=(prior+evidence-absences)*runway+.65*Math.max(0,history);
 return clamp(current+Math.round(Math.max(0,upside)),1,99)
}
// include players/vaardigheden.js
return {shotLimit,shape24,offerYouth14,ability12,projection49,estimate12,assess12,injuryLoad12,exert12,kickCost12,pause12,capacity12,precision12,effective12,scale11,aimRange,angleIncrement,attributes,bodyMass,insight,overall,player,powerLimit,quality,releaseAngle,teamFrom,timeContribution,value,valueFrom,wage,weeklyStep49,weeklyOffer49};
})();
