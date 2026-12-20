// ui/rivalry.js
const modUiRivalry=(()=>{
// Fixed local rivalries are only applied by the career controller. Never
// change either team's rating, attendance, fixture order or AI decisions.
const names=new Map([
 ['23/32','Limburgse derby'],['1/2','De Klassieker'],['34/40','Noord-Londense derby'],
 ['35/39','Derby van Manchester'],['36/45','Merseyside-derby'],['69/87','Revierderby'],
 ['103/104','Derby van Madrid'],['105/112','Derby van Sevilla'],['136/138','Derby van Milaan'],
 ['137/142','Derby van Rome'],['170/181','Derby van Parijs'],['170/171','Le Classique'],
 ['205/215','Brugse derby'],['238/239','Derby van Lissabon'],['238/240','O Clássico']
]);
function rivalry(a,b){
 if(![a,b].every(x=>/^c\d+$/.test(x)))return '';
 const ids=[a,b].map(x=>Number(x.slice(1))).sort((x,y)=>x-y);
 return names.get(ids.join('/'))||'';
}

return {rivalry};
})();
