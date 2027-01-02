// Compare a coaching career to leaving the sport. No minimum appearance
// count, target share or reserved appointment. The labour market decides hiring.
function afterPlaying26(w,p,t,l){
 // Actual seasons with an overseas employer can also inspire a coach.
 // Use the separate learning record, never opening estimates (exposure42)
 // or invented official appearances. A chosen career outside football stands.
 const abroad=Number.isFinite(l.outside42)&&l.outside42>0?l.outside42:0;
 if(l.outside||!(l.gp||l.caps||abroad))return;
 const q=persona20(p),lead=trait17(p,'leiden'),interest=1-trait17(p,'vak');
 const learning=trait17(p,'lesgeven'),experience=Math.log1p((l.min||0)+(l.countryMin21||0)+abroad)/10;
 const opportunity=(t?.academy||0)/10+(p.icon20?0.35:0);
 const attraction=1.6*interest+.75*learning+.62*lead+.46*q.ambition+.4*q.pro+.24*q.patience+.22*experience+.18*opportunity;
 const alternative=2.28+.58*q.security+.36*q.money+.28*trait17(p,'buiten voetbal');
 if(attraction<=alternative)return;
 const id='ex'+p.id,skill=modWorldCoachMarket.entrant25(w,id)+9*(learning-.5)+6*(lead-.5)+4*(q.pro-.5);
 return {id,name:p.name,age:p.age,style:trait17(p,'stijl'),jobs:[],year:w.year,
  rating:Math.round(bound20(skill,1,99)),origin22:modDataNations.byCode[p.nat]?.n};
}
function retire20(w,p,t){
 const g=w.globe20;if(!g||!p.life20)return;
 const l=p.life20;modWorldDeals.relations21.archive(p,w);
 modWorldMarket.retirePre42(w,p);
 if(p.development?.length)l.progress12=p.development.map(d=>[d.year,d.club,d.loan,d.attrs,d.delta,d.minutes,d.intl,...(d.outside42>0?[d.outside42]:[])]);
 const candidate=afterPlaying26(w,p,t,l);
 // The index already owns the counters. Keep the payload lazy and exclude
 // transient negotiation, form, injury and staff state.
 const archive={years:l.years,events:l.events,first:l.first,debut:l.debut,debutAge:l.debutAge,birth:p.birth,
  firstRating42:l.firstRating42,outside42:l.outside42,origin42:p.origin42,dual49:p.dual49,friend49:l.friend49,
  firstGame26:l.firstGame26,firstCap26:l.firstCap26,countryGoals:l.countryGoals,countryMin21:l.countryMin21,
  school29:p.school29,departure42:p.mood17?.departure42,outside:l.outside,job29:l.job29,detail21:l.detail21,progress12:l.progress12,min:l.min,end26:w.year,endDay44:w.day,aug16:w.aug16||undefined,
  character26:character20(p,w.day),role26:p.profile,coach26:candidate?1:undefined,pacts34:l.pacts34};
 if(!archive.progress12?.length)archive.final26=attributes12(p);
 g.retired.push([p.id,p.name,p.nat,p.age,l.peak,l.gp,l.goals,l.caps,t?.id||p.prior20?.club||l.first,JSON.stringify(archive)]);
 if(!l.outside&&(l.gp>=90||p.icon20))news20(w,'Loopbaan',p.name+' stopt na '+l.gp+' clubduels en '+l.caps+' interlands.',t?.id,p.id);
 if(candidate)g.coaches.push(candidate);
}
// Positional arrays keep the active set and the archive small.
// [name,team,id,goals,impact,age,minutes,games,sampled,marks,defence,attack,steady,assists,man,weighted,simGoals,sampledMinutes]
function accumulate21(a,minutes,x,v,goals,weight){
 a[3]+=goals;a[6]=addMinutes21(a[6],minutes);a[7]++;
 if(x){
  const pos=(k)=>v[k]||0,stop=pos('blocks')+.75*pos('saves21')+.45*pos('cuts21')-.3*pos('exposed21');
  if(x.grade!=null){a[8]++;a[9]+=x.grade}a[10]+=stop*weight;
  a[11]+=(pos('assists21')*.75+pos('created21')*.32+pos('target21')*.21)*weight;
  if(x.grade>=68)a[12]++;
  a[13]+=pos('assists21');if(x.motm)a[14]++;
  if(x.grade!=null)a[15]+=(x.grade-60)*weight/10;a[17]=addMinutes21(a[17],minutes);
 }else a[16]+=goals;
 a[11]+=goals*weight;
}
function seasonStats21(w,f,teams,played,report){
 const g=w.globe20;if(!g||f.type==='friendly'||!played||!report)return;
 const category=hall32.key(f);
 const comps=g.measure21??={};
 const board=comps[category]??={};
 for(let s=0;s<2;s++){
  const t=teams[s],opp=modCorePlayers.quality(teams[1-s]);
  const weight=bound20(1+(opp-70)*.009,.72,1.3)*(f.ko?1.12:1)*(f.type==='euro'||f.type==='intl'?1.06:1);
  for(const p of t.roster){
   if(p.coverSlot!=null)continue;
   const x=report.rows.find(r=>r.s===s&&r.id===p.id);
   if(!x)continue;
   const minutes=x.minutes,actor=played.teams[s].roster[x.i];
   if(!(minutes>0||actor?.effort21>0||actor?.absence21>0))continue;
   // This is a read of credited minutes, independent of permanent learning.
   // No appearance, no contribution to recorded domestic playing strength.
   if((f.type==='league'||f.type==='wait')&&minutes>0&&!f.forfeit14){
    const row=g.clubs[t.id],registered=w.teams[t.id]?.roster.find(a=>a.id===p.id);
    if(row&&registered){
     row.minutes42=(row.minutes42||0)+minutes;
     row.quality42=(row.quality42||0)+minutes*overall(registered);
    }
   }
   const v=x.v||{},goals=v.goals||0;
   const a=board[p.id]??=[p.name,t.id,p.id,0,0,hall32.age(w,p),...Array(12).fill(0)];
   a[1]=t.id;accumulate21(a,minutes,x,v,goals,weight);
   if(!p.life20)continue;
   modWorldPrices.measure28(w,t,p,f,x,weight);
   const l=p.life20,rows=l.detail21??=[];
   l.last21={year:w.year,day:w.day,grade:x.grade,motm:!!x.motm,ko:!!f.ko};
   if(Number.isFinite(x.grade)&&x.grade>0){
    const log=l.marks24??=[];log.push(f.ko?-x.grade:x.grade);
    if(log.length>16)log.shift();
   }
   let r=rows.findLast(z=>z[0]===w.year&&z[1]===t.id&&z[2]===category);
   if(!r){r=[w.year,t.id,category,...Array(20).fill(0)];rows.push(r)}
   // Retain the saved unit (tenths of a minute), including fractions of a tenth.
   r[5]=addMinutes21(r[5],minutes*10);
   const add=[1,+x.start,0,v.goals,v.assists21,v.xg21,v.xa21,v.fires,v.target21,v.bank,v.blocks,v.saves21,v.cuts21,v.error21,v.positive21,v.negative21,x.grade,+!!x.motm,x.load,v.created21];
   for(let j=0;j<add.length;j++)r[j+3]+=add[j]||0;
   // Count the appearances without xG separately (old rows have 23 fields).
   if(!played.expected)r[23]=(r[23]||0)+1;
   r[24]=(r[24]||0)+Number(x.grade==null);
   for(const [j,key] of ['ownGoals','big21','miss23','touch23','post23','gain23','loss23','board23','turns','open23','close23'].entries())r[25+j]=(r[25+j]||0)+(v[key]||0);
   r[36]=(r[36]||0)+Number(!!report.version23);
   if(v.assists21){l.assists21=(l.assists21||0)+v.assists21;best20(w,'Meeste gemeten assists',p,l.assists21,t)}
  }
 }
}
function awards21(w,a,trainers,records){
 const g=w.globe20,all={},groups={},clubGoals={};
 function score(q,board){
  // Separate measured and quick exposures. Quick games have no individual defensive tracking.
  const played=q[17]/90,virtual=Math.max(0,(q[6]-q[17])/90),sample=q[6]/90;
  const measured=played>0?(q[15]+q[12]*.18+q[14]*.22)/(played+3):0;
  const attack=(q[11]-q[16])/(played+3);
  const virtualForm=q[16]/(virtual+4);
  const row=board?.[q[2]];
  q[4]=+(row?hall32.playerScore(row):measured+.24*attack+virtualForm*.60+Math.log1p(sample)*.1).toFixed(4);
  return q
 }
 const byImpact=(u,v)=>v[4]-u[4]||v[12]-u[12]||v[6]-u[6];
 function ranked(table,board){
  // Pre-election observations and older saves have no closed board.
  // Preserve their measured contributions, without inventing prizes.
  if(!w.track32?.closed||!board)return Object.values(table).sort(byImpact);
  return hall32.nominees33(board).flatMap(([id,row])=>{
   const q=table[id];
   if(!q)return [];
   const nominee=q.slice();
   nominee[1]=row[0];
   return [nominee];
  });
 }
 const take=(x,limit=3)=>x.slice(0,limit).map(q=>q.slice(0,15).map((z,i)=>i!==6&&typeof z==='number'?Math.round(z*100)/100:z));
 const scorers=q=>{const max=Math.max(0,...q.map(r=>r[3]));return max?q.filter(r=>r[3]===max):[]};
 for(const [key,table] of Object.entries(g.measure21||{})){
  const board=w.track32?.table?.[key];
  const rows=Object.values(table).map(q=>score(q,board)).sort(byImpact);
  if(!rows.length)continue;
  const coaches=key.startsWith('league/')?trainers.filter(x=>w.teams[x[1]]?.country+'/'+records[x[1]]?.division===key.slice(7)):[];
  const nominees=ranked(table,board);
  groups[key]={top:take(nominees),young:take(nominees.filter(x=>x[5]<=20),1)[0],goals:take(scorers(rows),Infinity),coach:coaches[0]};
  for(const q of rows){
   const b=all[q[2]]??=[q[0],q[1],q[2],0,0,q[5],...Array(12).fill(0)];
   if(!key.startsWith('intl/')){
    b[1]=q[1];
    const c=clubGoals[q[2]]??=[q[0],q[1],q[2],0];c[1]=q[1];c[3]+=q[3];
   }
   for(let i=3;i<18;i++)if(i!==4&&i!==5)b[i]=i===6||i===17?addMinutes21(b[i],q[i]):b[i]+q[i];
  }
 }
 const world=w.track32?.world32;
 const list=Object.values(all).map(q=>score(q,world)).sort(byImpact);
 const nominees=ranked(all,world);
 delete w.track32.world32;
 if(!list.length)return;
 const defence=list.filter(x=>x[10]>0).sort((a,b)=>b[10]/(b[17]/90+4)-a[10]/(a[17]/90+4));
 const attack=list.filter(x=>x[11]>0).sort((a,b)=>b[11]/(b[6]/90+4)-a[11]/(a[6]/90+4));
 const five=[];
 if(nominees.length)for(const q of [nominees[0],defence[0],attack[0],...nominees])
  if(q&&!five.some(x=>x[2]===q[2])&&five.length<5)five.push(q);
 a.stars=take(five,5);a.nominees=take(nominees);a.talent=take(nominees.filter(q=>q[5]<=20),1)[0];
 a.defence=take(defence,1)[0];a.attack=take(attack,1)[0];a.groups21=groups;
 a.scorers21=scorers(Object.values(clubGoals));a.scorer=a.scorers21[0];
 hall32.align(w,a);
 const playerById=new Map(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,p])));
 function award(q,title){
  const pl=playerById.get(q?.[2]);if(!pl?.life20||pl.life20.award21?.year===w.year)return;
  pl.life20.award21={year:w.year,title};
  if(w.teams[w.club].roster.includes(pl))news20(w,'Loopbaan',pl.name+' · '+title,w.club,pl.id)
 }
 award(a.stars[0],'Wereldvoetballer van het jaar');award(a.talent,'Talent van het jaar');
 award(a.defence,'Beste verdediger');award(a.attack,'Beste aanvaller');
 for(const q of a.scorers21)award(q,'Topscorer van het jaar');
 for(const [key,r] of Object.entries(groups)){
  const [type,code,d]=key.split('/');
  const title=type==='league'?code+' D'+(+d+1):type==='euro'?['Champions League','Europa League','Conference League'][+code]:type==='cup'?'Beker '+code:code;
  award(r.top[0],'Speler van het seizoen · '+title);award(r.young,'Talent · '+title);
  for(const q of r.goals)award(q,'Topscorer · '+title);
 }
 delete g.measure21;
 if(a.stars[0])news20(w,'Loopbaan','Wereldvoetballer van het jaar · '+a.stars[0][0],a.stars[0][1],a.stars[0][2]);
}

// Compare the pre-match resources actually observed. A missing match
// in a partial save cannot be reconstructed from today's transfer market.
// An opponent without evidence contributes no surprise to the table.
function expected25(w,t,order,place=order.indexOf(t.id)+1){
 function sample(a){
  const r=w.globe20?.clubs?.[a.id];
  if(r?.samples25>0&&Number.isFinite(r.level25))return r.level25/r.samples25;
  if(r?.minutes42>0&&Number.isFinite(r.quality42))return r.quality42/r.minutes42;
  return w.finished?null:modCorePlayers.quality(a);
 }
 const q=sample(t);
 if(q==null)return Math.max(1,place);
 let expected=1;
 for(let i=0;i<order.length;i++){
  const id=order[i];if(id===t.id||!w.teams[id])continue;
  const other=sample(w.teams[id]);
  expected+=other==null?Number(i<place-1):other>q?1:other===q?.5:0;
 }
 return expected;
}
// Credit a title only in the competition and team in which a player appeared.
// This also covers a player sold or released before the award ceremony.
function honours26(w,records){
 const clubs=new Map();
 for(const f of w.fixtures)if(f.type==='supercup'&&f.winner){
  if(!clubs.has(f.winner))clubs.set(f.winner,new Map());
  clubs.get(f.winner).set('supercup/'+f.code,f.code);
 }
 for(const [id,r] of Object.entries(records)){
  const t=w.teams[id];if(!t)continue;
  const titles=clubs.get(id)||new Map();
  if(r.place===1&&r.division<4)titles.set('league/'+t.country+'/'+r.division,r.division?'Divisie '+(r.division+1):'Landskampioen');
  if(r.place===1&&r.division===4&&w.pyramid[t.country]?.[4]?.length>=2)titles.set('wait/'+t.country,'Wachtcompetitie');
  if(w.winners[t.country]===id)titles.set('cup/'+t.country,'Beker '+t.country);
  modWorldCompetitions.euros.forEach((name,i)=>{if(w.winners[name]===id)titles.set('euro/'+i,name)});
  if(titles.size)clubs.set(id,titles);
 }
 for(const t of [...Object.values(w.teams),{roster:w.free}])for(const p of t.roster){
  const l=p.life20,rows=l?.detail21;if(!rows)continue;
  for(let i=rows.length-1;i>=0&&rows[i][0]===w.year;i--){
   const [,id,key,games]=rows[i],award=clubs.get(id)?.get(key);
   if(games&&award&&!l.events.some(e=>e[0]===w.year&&e[2]==='Prijs'&&e[3]===id&&e[5]===award))
    log20(w,p,'Prijs',id,0,award);
  }
 }
}
