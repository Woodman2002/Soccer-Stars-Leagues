function board20(w,t,reason){
 const id=w.seed+t.id+'/'+w.year+'/'+w.day+'/'+reason,b={year:w.year,day:w.day,aug16:!!w.aug16,name:name20(t,id),reason};
 for(const k of ['risk','patience','ambition','youth','finance','negotiation','growth','tradition','debt','skill','business','investment','europe','immediate'])b[k]=+(roll20(w,id+k)).toFixed(3);
 if(t.culture20){
  for(const k of ['youth','tradition','risk'])b[k]=.75*b[k]+.25*t.culture20[k];
 }
 if(t.board20){
  const prev=t.board20;
  (t.boards20??=[]).unshift([prev.year,prev.name,vision20(prev),w.year,reason,t.owner20]);
  const text=t.name+' · '+b.name+' volgt '+prev.name+' op. '+reason+' · '+vision20(b)+'.';
  news20(w,'Bestuur',text,t.id);
  if(controls42(w,t))modWorldMarket.note(w,'Bestuur · '+text+' De lopende afspraken blijven geldig.',t.id)
 }
 b.until=w.year+3+Math.floor(roll20(w,id+'term')*6);t.board20=b;return b
}
function vision20(b){
 return (b.youth>.64?'Jeugdopleiding':b.immediate>.67?'Direct resultaat':b.business>.65?'Commerciële groei':b.europe>.72?'Internationale groei':b.tradition>.6?'Clubtraditie':'Selectieopbouw')+' · '+(b.risk<.32?'voorzichtig':b.risk>.66?'ondernemend':'evenwichtig')
}
// One initial intake. A country supplies a recruitment area, never a
// previous employer. From here on only actual career events change the pool.
function initialCoaches(w){
 const pool=[];
 for(const country of Object.keys(w.strength)){
  const count=2+Math.floor(roll20(w,country+'/vrije trainers')*3);
  for(let i=0;i<count;i++){
   const id='F'+w.seed+'-'+modDataNations.LEAGUE[country]+'-'+i;
   pool.push({id,...modWorldCoachRecord.person(w,{country},id),year:w.year,jobs:[],
    age:31+Math.floor(roll20(w,id+'/leeftijd')*31),style:roll20(w,id+'/stijl'),rating:modWorldCoachMarket.entrant25(w,id)});
  }
 }
 return pool;
}
function openingBoard42(w,t){
 if(t.board20)return;
 const b=board20(w,t,'Aantreden');
 t.owner20=b.tradition>.45?'Ledenvereniging':'Lokale aandeelhouders';
 t.culture20={youth:b.youth,risk:b.risk,tradition:b.tradition};
 t.support20=50;t.rep20={history:t.prestige,sport:t.prestige,world:t.prestige,finance:t.prestige};
 t.boss20={id:'M'+w.seed+t.id,...(t.coachAppointment?.name?{name:t.coachAppointment.name}:modWorldCoachRecord.person(w,t,'M'+w.seed+t.id)),age:35+Math.floor(roll20(w,t.id+'leeftijd')*26),year:w.year,jobs:[]};
 if(t.id===w.club&&!w.unemployed20){t.boss20=modWorldCoachTalk.beginner();t.manager=craft32.mean(t.boss20.craft32)}
}
function init20(w,newCareer=false){
 if(w.custom)return;
 // Honour the running budget of pre-30 careers, including rights already
 // paid in instalments. Never reprice a season when reopening a save.
 w.rights41From??=w.year+Number(w.day>0);
 w.finance30From??=w.year+Number(w.day>0);
 const first=!w.globe20;
 w.globe20??={news:[],coaches:newCareer?initialCoaches(w):[],records:{},rivals:{},bills:[],active:[],retired:[],old:[],archive:[],nations:{},icons:{},freeDeals:[],awards:[],yearly:[]};
 const g=w.globe20;
 if(!w.clockMinutes32){
  if(!first){
   for(const t of Object.values(w.teams))for(const p of t.roster)usage14.reconcile(p);
   for(const p of w.free)usage14.reconcile(p);
   for(const n of Object.values(g.nations))for(const p of n.depth21||[])usage14.reconcile(p);
  }
  w.clockMinutes32=true;
 }
 for(const t of Object.values(w.teams)){
  openingBoard42(w,t);
  for(const p of t.roster){life20(p,t,w);relations21.ensure(w,t,p)}
 }
 if(first)for(const [a,b] of [...modDataClubs.openingRivals,...modDataClubs.formerRivals]){
  if(w.teams[a]&&w.teams[b])g.rivals[pair20(a,b)]={base:0,n:7}
 }
 if(g.year!==w.year){g.year=w.year;g.activity={looked:0,priced:0,wages:0,closed:0,unwilling:0,bids:0,loans:0,free:0,paid:0,terms:0,renew:0,out:0};g.shortlist={};g.clubs={};g.leaders={};delete g.measure21;g.user={w:0,d:0,l:0,intl:0,goals:0};g.notes={}}
 initCareer21(w);
}
// Keep the change at its source, never in the news feed. A short sequence
// explains today's mood. Older end-of-season levels already live in staff20.
// [season, day, reason, before, after, ...facts] · mood in hundredths.
function support49(w,t,value,kind,...facts){
 const before=t.support20??50;
 t.support20=value;
 if(!w.globe20||kind!=='match'&&before===value)return;
 const recent=t.pulse49??=[];
 recent.push([w.year,w.day,kind,Math.round(before*100),Math.round(value*100),...facts]);
 if(recent.length>10)recent.shift();
}
const pair20=(a,b)=>[a,b].sort().join('/');
function rivalry20(w,a,b){return w.globe20?.rivals?.[pair20(a,b)]?.n||0}
function rival20(w,a,b,n){
 if(!a||!b||a===b||!w.teams[a]||!w.teams[b])return;
 const rec=w.globe20.rivals[pair20(a,b)]??={base:0,n:0};
 const prev=rec.n;rec.n=Math.min(12,rec.n+n);if(prev<5&&rec.n>=5)news20(w,'Competitie',w.teams[a].name+' en '+w.teams[b].name+' zijn uitgegroeid tot sportieve rivalen.',a)
}
