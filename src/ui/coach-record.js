// ui/coach-record.js
const modUiCoachRecord=(()=>{
 const R=modWorldCoachRecord,H=hall32;
 const {nations,byCode}=modDataNations;
 const {esc,btn,flag,quantity,options,byId}=modUiShared;
 const {cash}=modWorldMarket;
 const {compName21}=modUiStatistics;
 const {divName,euros}=modWorldCompetitions;
 const name=(w,c)=>w.teams[c]?.name||w.defunct22?.[c]?.name||byId[c]?.name||c;
 const note=s=>'<p class="caption32">'+esc(s)+'</p>';
 const unique=a=>[...new Set(a)];
 const date=n=>new Date(n*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 const pick=(key,hint,list,value='')=>'<label>'+esc(hint)+'<select data-q32="'+key+'">'+options(list,String(value))+'</select></label>';
 const escapeId=id=>esc(encodeURIComponent(id));
 function country(origin){
  const c=R.code(origin);
  return c?flag(c)+' '+esc(byCode[c].n):'Nationaliteit onbekend'
 }
 function editor(w){
  const me=H.me(w),list=nations.slice().sort((a,b)=>a.n.localeCompare(b.n,'nl'));
  return '<div class="staff32"><div class="filters32 editCoach34">'+
   '<label>Naam<input id="nameCoach34" maxlength="48" autocomplete="name" value="'+esc(me.name)+'"></label>'+
   '<label>Nationaliteit<select id="natCoach34">'+options([['','Kies een land'],...list.map(n=>[n.c,n.n])],R.code(me.origin22)||'')+'</select></label></div>'+
   note('Je houdt dezelfde loopbaan, contracten en relaties. Eerdere nieuwsberichten blijven bewaard.')+
   btn('profile34:save','Gegevens opslaan','primary')+'</div>'
 }
 function achievement([year,[k,type,,,month]]){
  const what=type==='C'?'Winnaar':type==='U'?'Promotie':type==='D'?'Degradatie':month?'Maandprijs':'Trainersprijs';
  const where=k==='@wereld'?'Wereldwijd':k.startsWith('@')?k.slice(1):compName21(k);
  return 'S'+year+' · '+what+' · '+where
 }
 function ranking(w,opts={},query=''){
  const all=R.ranking(w),mine=all.find(x=>x.id==='me');
  const role=r=>r.t?r.t.country:r.c?'nation':'open';
  const club=r=>(r.c?name(w,r.c):'Zonder club')+(r.national&&r.national!==r.c?' · '+name(w,r.national):'');
  const rows=all.filter(r=>(!opts.place||opts.place===role(r)||opts.place==='nation'&&r.national)&&(!opts.origin||opts.origin===r.b.origin22)&&
   (!query||[r.b.name,club(r),r.b.origin22].join(' ').toLowerCase().includes(query.toLowerCase())));
  const source=unique(all.map(r=>r.b.origin22).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'nl'));
  const places=unique(all.map(r=>r.t?.country).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'nl'));
  const page=Math.min(Math.max(0,Math.ceil(rows.length/20)-1),Number(opts.p)||0);
  const position=r=>r.delta?(r.delta>0?'↑ ':'↓ ')+Math.abs(r.delta):r.delta===0?'–':'';
  return '<section class="staff32 ranks34" data-rank34="'+esc(query)+'">'+
   (mine?btn('bio32:me:Profiel','<span>Mijn positie <b>#'+mine.rank+'</b></span><span>Reputatie <b>'+mine.rep+'</b></span><span>Score <b>'+mine.score+'</b></span>','standing34'):'')+
   note('De score combineert reputatie met prestaties ten opzichte van de verwachtingen in de laatste drie seizoenen. Pijlen tonen het verschil sinds de vorige maandafsluiting.')+
   '<div class="filters32">'+pick('place','Werkgever',[['','Alle werkgevers'],['open','Zonder club'],['nation','Bondscoaches'],...places.map(c=>[c,c])],opts.place)+
   pick('origin','Nationaliteit',[['','Alle landen'],...source.map(n=>[n,n])],opts.origin)+
   (rows.length>20?pick('p','Trainers',Array.from({length:Math.ceil(rows.length/20)},(_,i)=>[String(i),(i*20+1)+' – '+Math.min(rows.length,i*20+20)+' van '+rows.length]),page):'')+'</div>'+
   (rows.slice(page*20,page*20+20).map(r=>btn('bio32:'+escapeId(r.id)+':Profiel',
    '<span class="rankPosition34">#'+r.rank+'<small>'+position(r)+'</small></span><span><b>'+esc(r.b.name)+'</b><small>'+country(r.b.origin22)+' · '+esc(club(r))+'</small>'+
    (r.highlight?'<small>'+esc(achievement(r.highlight))+'</small>':'')+'</span><span class="rankPoints34">'+r.score+'<small>Rep. '+r.rep+'</small></span>','rankRow34'+(r.id==='me'?' me34':''))).join('')||note('Geen trainers met deze filters.'))+'</section>'
 }
 const basis={attack:'Goals voor, gecorrigeerd voor de sterkte van beide ploegen en afwezigen',defence:'Goals tegen in verhouding tot de beschikbare selecties en de gemiddelde score',
  management:'Resultaat tegenover verwachting, inclusief middelen en clubdoel',adapt:'Resultaat tegen sterkere teams of bij afwezigen',
  social:'Samenwerking en afspraken per speler',youth:'Groei van spelers tot en met 22 jaar met minstens 270 minuten en het merendeel van hun clubminuten onder jouw leiding',
  market:'Rendement van aanwinsten en doorverkoop',finance:'Bijdrage van aanwinsten afgezet tegen transfersom, tekengeld, loon en verkoop'};
 function skills(w,scores,labels){
  const counts=R.samples(w);
  return note('Je ziet de waarnemingen uit de laatste vier afgesloten seizoenen. Recente ervaringen wegen zwaarder. Een voorlopige inschatting blijft staan tot er voldoende gegevens zijn.')+
   '<div class="grade32 skillProfile34">'+Object.entries(labels).map(([k,label])=>{
    const n=counts[k]?.n||0,provisional=!counts[k]?.qualified;
    const unit=['market','finance'].includes(k)?'beoordeling':k==='social'||k==='youth'?'speler':'duel';
    return '<div><span>'+esc(label)+'</span><b>'+(provisional?'–':scores[k])+'</b>'+
     (provisional?'':'<i style="width:'+scores[k]+'%"></i>')+
     '<small>'+(provisional?'Voorlopig · ':'')+quantity(n,unit,unit==='beoordeling'?'beoordelingen':unit+'s')+'</small><small>'+esc(basis[k])+'</small></div>'
   }).join('')+'</div>'
 }
 // Older form rows did not record venue. Only enrich them if the saved
 // calendar confirms that fixture. Do not write reconstructed events back.
 function dossier(w,id){
  const entries=[],fees=[],byYear=H.years(w),spells=w.hall32.spells.filter(s=>s.id===id);
  const history=new Map((w.history||[]).map(h=>[h.year,h]));
  const spell=(c,stamp)=>spells.findLastIndex(s=>s.c===c&&s.start<=stamp&&(s.end??Infinity)>=stamp);
  for(const y of byYear){
   const start=H.stamp({year:y.y,aug16:y.aug},0),old=history.get(y.y);
   const forms=y.form[id]||[];
   const fixtures=()=>old?[...(old.reports||[]),...(old.scores||[]).map(modWorldSeasonRecord.scoreRecord)]:w.fixtures;
   let list;
   const add=row=>{
    const [day,c,k]=row;
    if(row[13]==null){
     list??=fixtures();
     const found=list.filter(f=>f.day===day&&H.key(f)===k&&
      (f.h===c&&f.a===row[9]||f.a===c&&f.h===row[9]));
     if(found.length===1)row=Object.assign([...row],{13:+(found[0].a===c),14:found[0].stage})
    }
    const at=start+day;
    entries.push({y,at,row,spell:spell(c,at)})
   };
   forms.forEach(add);
   (y.friendly34?.[id]||[]).forEach(add);
   if(y.y<=(w.hall32.recordFrom34??0)){
    for(const f of list??fixtures()){
     if(f.type!=='friendly'||!f.sc)continue;
     const s=f.summary23?.[0]?.findIndex(b=>b?.[0]===id);
     if(!(s>=0)||f.human22===(s?f.a:f.h)&&id!=='me')continue;
     if(y.friendly34?.[id]?.some(r=>r[0]===f.day&&r[1]===(s?f.a:f.h)))continue;
     add([f.day,s?f.a:f.h,'friendly',f.sc[s],f.sc[1-s],null,null,null,null,s?f.h:f.a,0,0,0,s])
    }
   }
   for(const [club,begin,side,fee,pid,day] of y.fees34?.[id]||[]){
    fees.push({year:y.y,club,side,fee,pid,at:start+day,spell:spells.findIndex(s=>s.c===club&&s.start===begin)})
   }
  }
  entries.sort((a,b)=>a.at-b.at);fees.sort((a,b)=>b.fee-a.fee);
  const awards=new Map();
  for(const y of byYear)for(const p of y.prizes){
   const [key,type,coach,club,month]=p;
   if(coach!==id)continue;
   const match=entries.findLast(v=>v.y===y&&v.row[1]===club&&v.row[2]!=='friendly'&&
    (!month||new Date(v.at*86400000).getUTCMonth()+1===month)&&
    (key.startsWith('@')||R.eligible(key,type,v.row[2])));
   if(match)awards.set(p,match)
  }
  return {entries,fees,spells,byYear,awards}
 }
 const totals=events=>H.totals(events.map(v=>v.row));
 const record=a=>[a.w,a.d,a.l].join(' – ');
 const competition=k=>k==='friendly'?'Oefenduels':k.startsWith('wait/')?'Wachtcompetitie · '+k.slice(5):compName21(k);
 const period=s=>date(s.start)+' – '+(s.end?date(s.end):'heden');
 const duration=(w,s)=>(s.end??H.stamp(w))-s.start+1;
 function filter(w,{spells,entries},opts,advanced){
  const {c='',s='',spell='',k=''}=opts;
  const clubs=unique([...spells.map(v=>v.c),...entries.map(v=>v.row[1])]);
  const years=unique(entries.map(v=>v.y.y)).reverse();
  const keys=unique(entries.map(v=>v.row[2]).filter(k=>k!=='friendly'));
  return '<div class="filters32">'+
   pick('c','Ploeg',[['','Alle ploegen'],...clubs.map(c=>[c,name(w,c)])],c)+
   pick('s','Seizoen',[['','Alle seizoenen'],...years.map(y=>[String(y),'S'+y])],s)+
   pick('spell','Dienstverband',[['','Hele loopbaan'],...spells.map((z,i)=>[String(i),name(w,z.c)+' · '+period(z)])],spell)+
   (advanced?pick('k','Competitie',[['','Alle officiële duels'],...keys.map(k=>[k,competition(k)])],k):'')+'</div>'
 }
 function selected(v,{c,s,spell}){
  return (!c||v.row[1]===c)&&(!s||v.y.y===+s)&&(!spell||v.spell===+spell)
 }
 function feeRows(w,fees,{line15}){
  return [0,1].map(side=>{
   const high=fees.find(f=>f.side===side);
   if(!high)return '';
   return line15('Duurste '+(side?'verkoop':'aankoop'),cash(high.fee),esc([w.hall32.names[high.pid],name(w,high.club),date(high.at)].join(' · ')),'story20:'+escapeId(high.pid))
  }).join('')
 }
 function statistics(w,id,opts,helpers){
  const {stat,line15,who,num}=helpers,book=dossier(w,id);
  const all=book.entries.filter(v=>selected(v,opts)),events=all.filter(v=>v.row[2]!=='friendly'&&(!opts.k||opts.k===v.row[2]));
  const a=totals(events),practice=totals(all.filter(v=>v.row[2]==='friendly'));
  const awards=[...book.awards].filter(([p,v])=>selected(v,opts)&&(!opts.k||p[0]===opts.k)).map(([p])=>p);
  const count=fn=>awards.filter(fn).length;
  function high(title,row){
   if(!row)return '';
   const v=events.find(x=>x.row===row);
   return line15(title+' · '+esc(name(w,row[9])),row[3]+'–'+row[4],esc(date(v.at)+' · '+competition(row[2])),who(row[9]))
  }
  function section(title,list){
   const x=totals(list);
   return line15(esc(title),record(x),quantity(x.games,'duel')+' · '+x.gf+'–'+x.ga+' goals'+(x.lg?' · '+quantity(x.pts,'punt','punten'):''))
  }
  return filter(w,book,opts,true)+
   (events.length?stat(['Officieel',a.games],['Winst',num(a.w*100/a.games)+'%'],['W / G / V',record(a)],['Voor / tegen',a.gf+' / '+a.ga],['Saldo',a.gf-a.ga],['Nul gehouden',a.cs],
    ['Competitiepunten',a.lg?a.pts:'–'],['Punten / competitieduel',a.lg?num(a.pts/a.lg):'–'],['Competitieduels',a.lg],['Zeges op rij',a.win],['Ongeslagen',a.run],['Series gewonnen',a.won+' / '+a.pens])+
    high('Grootste zege',a.best)+high('Grootste verlies',a.worst)+
    '<h3>Thuis en uit</h3>'+[0,1].map(s=>section(s?'Uit':'Thuis',events.filter(v=>v.row[13]===s))).join('')+
    (events.some(v=>v.row[13]==null)?note('Bij enkele oudere uitslagen is de speelplek onbekend.'):'')+
    '<h3>Per competitie</h3>'+unique(events.map(v=>v.row[2])).map(k=>section(competition(k),events.filter(v=>v.row[2]===k))).join('')+
    line15('Europa / interlands',a.euro+' / '+a.intl)+
    line15('Titels / bekers',count(x=>x[1]==='C'&&x[0].startsWith('league/'))+' / '+count(x=>x[1]==='C'&&x[0].startsWith('cup/')))+
    line15('Promoties / degradaties',count(x=>x[1]==='U')+' / '+count(x=>x[1]==='D'))+
    line15('Teamprijzen / individueel',count(x=>x[1]==='C')+' / '+count(x=>x[1]==='T')):
     note('Nog geen officiële duels voor deze selectie.'))+
   note('De uitslag na eventuele verlenging telt vóór de strafschoppen. Punten tellen alleen voor de competitie. Door de eigenaar overgenomen duels tellen apart.')+
   (!opts.k?'<h3>Oefenduels</h3>'+(practice.games?stat(['Duels',practice.games],['W / G / V',record(practice)],['Goals',practice.gf+'–'+practice.ga]):note('Geen geregistreerde oefenduels binnen deze periode.')):'')
 }
 function timeline(w,id,opts,helpers){
  const {line15,stat,who,label,prize}=helpers;
  const book=dossier(w,id),list=book.entries.filter(v=>selected(v,opts)&&v.row[2]!=='friendly');
  const spans=book.spells.map((s,i)=>({s,i})).filter(({s,i})=>(!opts.c||opts.c===s.c)&&
    (!opts.spell||i===+opts.spell)&&(!opts.s||list.some(v=>v.spell===i)));
  const longest=spans.reduce((best,{s})=>!best||duration(w,s)>duration(w,best)?s:best,null);
  const fees=book.fees.filter(f=>(!opts.c||opts.c===f.club)&&(!opts.s||+opts.s===f.year)&&(!opts.spell||f.spell===+opts.spell));
  const awards=[...book.awards].filter(([p,v])=>p[1]==='C'&&selected(v,opts)).map(([p])=>p);
  const eu=list.filter(v=>v.row[2].startsWith('euro/')).sort((a,b)=>a.row[2].localeCompare(b.row[2])||b.row[14]-a.row[14]);
  function stage(y,c,events){
   const key=events[0].row[2],round=Math.max(...events.map(v=>v.row[14]??-1));
   const won=round===5&&y.prizes.some(p=>p[0]===key&&p[1]==='C'&&p[3]===c&&events.includes(book.awards.get(p)));
   return label(key)+(won?' · winnaar':round===5?' · finale':round>=3?' · halve finale':round>=0?' · groepsfase':'')
  }
  function season(y,events,c){
   const a=totals(events),result=y.clubs[c],progress=y.progress?.[id];
   const prizes=y.prizes.filter(x=>events.includes(book.awards.get(x)));
   const count=prizes.filter(x=>x[1]==='T').length;
   const campaigns=events.filter(v=>v.row[2].startsWith('euro/'));
   const findings=[
    result?.[3]?'Eindstand club · plek '+result[3]:'',
    ...prizes.filter(x=>x[1]!=='T').map(x=>prize(x)+' · '+label(x[0])),
    count?quantity(count,'trainersprijs','trainersprijzen'):'',
    campaigns.length?stage(y,c,campaigns):'',
    result?.[5]!=null?'Clubticket · '+euros[result[5]]:'',
    progress?'Niveau '+progress[0]+' · reputatie '+progress[1]+' · vorm '+progress[2]:''
   ];
   return line15('S'+y.y+' · '+esc(result?result[0]+' · '+divName(result[1]):name(w,c)),record(a),esc(findings.filter(Boolean).join(' · ')))
  }
  const spansHtml=spans.reverse().map(({s,i})=>{
   const events=list.filter(v=>v.spell===i),a=totals(events),days=Math.max(1,duration(w,s));
   const seasons=unique(events.map(v=>v.y)).reverse();
   return '<div class="deal32">'+line15(esc(name(w,s.c)),quantity(a.games,'duel'),esc((s.partial?'Bekend vanaf ':'')+period(s)+' · '+quantity(days,'dag','dagen')),who(s.c))+
    note([a.w+' W',a.d+' G',a.l+' V',a.gf+'–'+a.ga+' goals',s.why].filter(Boolean).join(' · '))+
    seasons.map(y=>season(y,events.filter(v=>v.y===y),s.c)).join('')+'</div>'
  }).join('');
  const orphaned=list.filter(v=>v.spell<0);
  return filter(w,book,opts,false)+
   stat(['Duels',list.length],['Teamprijzen',awards.length],['Periodes',spans.length])+
   (longest?line15('Langste dienstverband',quantity(duration(w,longest),'dag','dagen'),esc(name(w,longest.c)+' · '+period(longest))):'')+
   (eu.length?line15('Europa',quantity(eu.length,'duel'),esc(unique(eu.map(v=>v.row[2])).map(k=>{
    const a=eu.filter(v=>v.row[2]===k),title=awards.some(x=>x[0]===k);
    return title?label(k)+' · winnaar':stage(a[0].y,a[0].row[1],a)
   }).join(' · '))):'')+
   (fees.length?'<h3>Transfers tijdens het dienstverband</h3>'+feeRows(w,fees,helpers)+note('Hoogste geregistreerde transfersommen vóór doorverkoop. De trainer van dat moment heeft de deal niet altijd zelf gesloten.'):note('Geen transfersommen geregistreerd in deze periode.'))+
   '<h3>Dienstverbanden</h3>'+note('Winst, gelijk en verlies onder deze trainer. De eindstand en Europese tickets gelden voor de hele club. Een titel hoort bij de trainer van het beslissende duel.')+
   (spansHtml||note('Geen dienstverband binnen deze selectie.'))+
   (orphaned.length?note(quantity(orphaned.length,'ouder duel','oudere duels')+' zonder betrouwbare begin- of einddatum. Deze uitslagen tellen mee in de totaalcijfers.'):'')
 }
 return {country,editor,ranking,skills,dossier,statistics,timeline}
})();
