const {clamp,random,hash}=modCoreRandom;
const {nameFor,pickNat}=modDataNations;
const attributes={power:'Schotkracht',aim:'Precisie',mass:'Massa',stamina:'Conditie'};
// Four independent inclinations with common variation in specialisation.
// A label describes the resulting shape. It never sets an attribute.
function shape24(p){
 const keys=Object.keys(attributes),sorted=keys.slice().sort((a,b)=>p[b]-p[a]);
 const [a,b]=sorted;
 if(p[a]-p[sorted[3]]<8)return 'Allrounder';
 if(p[a]-p[b]<3)return 'Veelzijdig';
 return {power:'Afmaker',aim:'Regisseur',mass:'Anker',stamina:'Loper'}[a];
}
function skills24(p,base,r){
 const scale=6+14*r();
 const v=Object.keys(attributes).map(()=>scale*(r()+r()-1));
 const average=v.reduce((s,n)=>s+n,0)/4;
 Object.keys(attributes).forEach((a,i)=>p[a]=clamp(Math.round(base+v[i]-average),1,99));
 p.profile=shape24(p);
}
function overall(p){return Math.round((p.power+p.aim+p.mass+p.stamina)/4)}
// Aptitude is a predisposition to learn, never a ceiling. This module
// also runs on its own for matches, so it must not depend on career state.
function ability12(p,key){
 const trait=k=>hash(p.id+'/17/'+k)/4294967296;
 return .62*trait('aanleg')+.38*trait('aanleg-'+key)
}
