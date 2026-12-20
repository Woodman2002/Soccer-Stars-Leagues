// world/birthdays.js
const modWorldBirthdays=(()=>{
const {hash}=modCoreRandom;
function dateKey(date){
 return (date.getUTCMonth()+1)*100+date.getUTCDate();
}
function birthday(w,p){
 if(p.birth)return p.birth;
 const date=new Date(Date.UTC(2001,0,1+hash(p.id+'/verjaardag')%365));
 const now=new Date(epoch16(w)+w.day*86400000);
 const key=dateKey(date);
 return {key,year:now.getUTCFullYear()-p.age-Number(key>dateKey(now))};
}
function birthLabel(w,p){
 const {key,year}=birthday(w,p);
 return new Date(Date.UTC(year,Math.floor(key/100)-1,key%100)).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
}
function birthdays(w,initial=false){
 if(w.custom)return [];
 const date=new Date(epoch16(w)+w.day*86400000);
 const key=dateKey(date),year=date.getUTCFullYear(),messages=[];
 function update(p,own){
  p.birth??=birthday(w,p);
  if(!initial&&p.birth.key!==key)return;
  const age=year-p.birth.year-Number(key<p.birth.key);
  if(age>p.age&&own&&!initial)messages.push(p.name+' is vandaag '+age+' geworden.');
  p.age=age;
 }
 for(const t of Object.values(w.teams))for(const p of t.roster)update(p,t.id===w.club);
 for(const t of Object.values(w.teams))if(t.intake14?.year===w.year)for(const p of t.intake14.players)update(p,false);
 for(const p of w.free)update(p,false);
 for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])update(p,false);
 w.birthCalendar=true;
 return messages;
}

return {birthLabel,birthday,birthdays};
})();
