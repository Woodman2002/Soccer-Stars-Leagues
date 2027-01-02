const {clamp,random,hash}=modCoreRandom;
const {nameFor,pickNat}=modDataNations;
const attributes={power:'Schotkracht',aim:'Precisie',mass:'Massa',stamina:'Conditie'};
// Four independent inclinations with common variation in specialisation.
// A label describes the resulting shape. It never sets an attribute.
function shape24(p){
 const {power,aim,mass,stamina}=p;
 const first=Math.max(power,aim),last=Math.max(mass,stamina);
 if(Math.max(first,last)-Math.min(power,aim,mass,stamina)<8)return 'Allrounder';
 // A specialist must lead all three other attributes by at least three.
 if(power-Math.max(aim,last)>=3)return 'Afmaker';
 if(aim-Math.max(power,last)>=3)return 'Regisseur';
 if(mass-Math.max(first,stamina)>=3)return 'Anker';
 if(stamina-Math.max(first,mass)>=3)return 'Loper';
 return 'Veelzijdig';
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
