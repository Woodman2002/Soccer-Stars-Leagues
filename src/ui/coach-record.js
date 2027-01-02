// ui/coach-record.js
const modUiCoachRecord=(()=>{
 const R=modWorldCoachRecord,H=hall32;
 const {nations,byCode}=modDataNations;
 const {esc,btn,flag,quantity,options,byId}=modUiShared;
 const {cash}=modUiShared;
 const {compName21}=modUiStatistics;
 const {divName,euros}=modWorldCompetitions;
 const name=(w,c)=>w.teams[c]?.name||w.defunct22?.[c]?.name||byId[c]?.name||byCode[c?.slice(1)]?.n||c;
 const note=s=>'<p class="caption32">'+esc(s)+'</p>';
 const unique=a=>[...new Set(a)];
 const date=n=>new Date(n*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 const pick=(key,hint,list,value='')=>'<label>'+esc(hint)+'<select data-q32="'+key+'">'+options(list,String(value))+'</select></label>';
 const escapeId=id=>esc(encodeURIComponent(id));
 function portrait346(){
  // A generic tracksuit. No photograph, age, club or personal details are
  // inferred for coaches in older saves.
  return '<svg class="portrait346" viewBox="0 0 96 114" aria-hidden="true">'+
   '<path fill="currentColor" opacity=".14" d="M22 0h62L50 114H0V70z"/>'+
   '<path fill="currentColor" opacity=".46" d="M90 0h6L62 114h-6zM10 0h4L0 43V31z"/>'+
   '<path fill="#03121d" stroke="currentColor" stroke-width="1.5" d="M8 116V98q1-12 11-16l12-5-3-7 7-5v-6q-4-4-6-13-5-1-5-10l2-2q-3-16 5-23l-2-2q16-10 30-3 15 4 11 28l2 2q-1 9-5 10-2 9-6 13v6l7 5-3 7 12 5q10 4 11 16v18z"/>'+
   '<path d="M29 33q-1-16 12-19 9 2 17 1 8 4 9 19v9Q62 65 48 65T29 42Z" fill="#152d40"/>'+
   '<path d="m35 65 13 13 13-13 6 6-16 16v27h-6V87L29 71z" fill="#233e52"/>'+
   '<path d="m29 71 19 16 19-16M48 87v27" stroke="currentColor" stroke-width="2.2" fill="none"/>'+
   '<path d="m13 91 17-11m-20 18 18-12m55 5L66 80m20 18L68 86" stroke="currentColor" stroke-width="3"/>'+
   '<path d="M60 94h10v6l-5 4-5-4Z" fill="currentColor"/></svg>';
 }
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
 // Reuse the compact match and prize ledger for historic comparisons.
 // The appointment and match workers never load or sort this table.
 const measures49={
  score:'Actuele score',w:'Gewonnen duels',games:'Officiële duels',balance:'Doelsaldo',ppg:'Punten per competitieduel',
  over:'Boven verwachting',prizes:'Teamprijzen',titles:'Landstitels en divisietitels',up:'Promoties',awards:'Trainersprijzen',
  win:'Zeges op rij',run:'Ongeslagen reeks'
 };
 const rounded49=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:2});
 const withSign49=n=>(n>0?'+':'')+rounded49(n);
 const nation49=(w,c,y)=>y?.clubs?.[c]?.[0]||w.teams[c]?.country||w.defunct22?.[c]?.country||(c?.startsWith('n')?'nation':'');
 function comparisons49(w,data,{k='',c='',nation=''}={}){
  const pool=new Map();
  const match=(y,team,key)=>!!team&&(!c||c===team)&&(!k||k===key)&&(!nation||nation===nation49(w,team,y));
  function get(id){
   if(!pool.has(id))pool.set(id,{id,a:[],titles:0,prizes:0,up:0,awards:0,long:0});
   return pool.get(id)
  }
  for(const y of data){
   for(const [id,form] of Object.entries(y.form||{})){
    for(const row of form)if(row[2]!=='friendly'&&match(y,row[1],row[2]))get(id).a.push(row)
   }
   for(const [key,type,id,team] of y.prizes||[]){
    if(!['T','C','U'].includes(type)||!match(y,team,key))continue;
    const r=get(id);
    if(type==='T')r.awards++;
    if(type==='U')r.up++;
    if(type==='C'){r.prizes++;if(key.startsWith('league/'))r.titles++}
   }
  }
  if(!k)for(const z of w.hall32.spells){
   const r=pool.get(z.id);
   if(!r||z.c.startsWith('n')||!match(null,z.c,''))continue;
   r.long=Math.max(r.long,duration(w,z))
  }
  return [...pool.values()].map(({a,...r})=>{
   const t=H.totals(a),marks=a.filter(v=>Number.isFinite(v[5])),better=marks.filter(v=>v[5]>0).length;
   return {...r,games:t.games,w:t.w,d:t.d,l:t.l,balance:t.gf-t.ga,win:t.win,run:t.run,lg:t.lg,pts:t.pts,
    ppg:t.lg?t.pts/t.lg:null,measured:marks.length,better,over:marks.length?100*better/marks.length:null}
  })
 }
 function ranking(w,opts={},query='',live=null){
  const all=R.ranking(w),mine=all.find(x=>x.id==='me');
  const role=r=>r.t?r.t.country:r.c?'nation':'open';
  const club=r=>{
   const country=r.national||(!r.t&&r.c);
   const role=country?'Bondscoach '+name(w,country):'';
   return r.t?[r.t.name,role].filter(Boolean).join(' · '):role||'Zonder club';
  };
  const source=unique(all.map(r=>r.b.origin22).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'nl'));
  const places=unique(all.map(r=>r.t?.country).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'nl'));
  const metric=Object.hasOwn(measures49,opts.metric)?opts.metric:'score',history=metric!=='score';
  const data=H.years(w),cut=opts.season&&history?data.filter(y=>y.y===+opts.season):data;
  const field=live?.querySelector('[data-q32="minimum"]');
  const minimum=Number(opts.minimum??0);
  const invalid=history&&(field?.validity.badInput||!Number.isSafeInteger(minimum)||minimum<0);
  const place=history&&opts.place==='open'?'':opts.place||'';
  const roster=new Map(all.map(r=>[r.id,r]));
  const clubs=new Map();
  if(history){
   for(const y of cut)for(const [id,t] of Object.entries(y.clubs||{}))if(!place||place===t[0])clubs.set(id,t[2]||name(w,id))
  }
  for(const r of all)if(r.t&&(!place||place===role(r)))clubs.set(r.c,r.t.name);
  const c=clubs.has(opts.club)?opts.club:'';
  const sameRole=r=>!place||place===role(r)||place==='nation'&&r.national;
  const search=talent29.searchKey49(query);
  const matches=r=>(!opts.origin||opts.origin===r.b.origin22)&&(!search||talent29.searchKey49([r.b.name,club(r),r.b.origin22].join(' ')).includes(search));
  let rows;
  if(invalid)rows=[];
  else if(history){
   const scores=comparisons49(w,cut,{c,nation:place});
   const sample=s=>metric==='over'?s.measured:metric==='ppg'?s.lg:s.games;
   rows=scores.filter(s=>s[metric]!=null&&s.games&&sample(s)>=minimum).map(s=>{
    const z=w.hall32.people[s.id],b={name:w.hall32.names[s.id]||'Onbekend',origin22:z?.o};
    return {...(roster.get(s.id)||{id:s.id,b,past:true}),stats:s,value:s[metric]}
   }).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id));
   let rank;
   rows.forEach((r,i)=>{
    if(!i||r.value!==rows[i-1].value)rank=i+1;
    r.rank=rank;r.delta=null
   });
   rows=rows.filter(matches)
  }else rows=all.filter(r=>sameRole(r)&&(!c||r.c===c)&&matches(r));
  const page=Math.min(Math.max(0,Math.ceil(rows.length/20)-1),Math.max(0,Number(opts.p)||0));
  const position=r=>r.delta?(r.delta>0?'↑ ':'↓ ')+Math.abs(r.delta):r.delta===0?'–':'';
  const explanation=metric==='over'?'Aandeel duels waarin de trainer beter presteerde dan vooraf verwacht. Alleen duels met een meting tellen mee. De verwachting houdt rekening met tegenstand, afwezigen, middelen en clubdoel.':
   metric==='ppg'?'Alleen competitieduels met punten. Beslissingsduels en strafschoppen leveren hier geen extra punten op.':
   metric==='balance'?'Gemaakte min geïncasseerde goals in officiële duels.':
   'Officiële duels tellen vóór strafschoppen. Prijzen horen bij de trainer van het beslissende duel.';
  const metricOpt=Object.entries(measures49);
  if(history)for(const z of Object.values(w.hall32.people))if(z.o&&!source.includes(z.o))source.push(z.o);
  const info=r=>!history?r.highlight?achievement(r.highlight):'':metric==='over'?r.stats.better+' van '+quantity(r.stats.measured,'gemeten duel','gemeten duels'):
   metric==='ppg'?quantity(r.stats.pts,'punt','punten')+' uit '+quantity(r.stats.lg,'duel'):quantity(r.stats.games,'duel')+' · '+record(r.stats)+' (W/G/V)';
  const pager=(rows.length>20?pick('p','Trainers',Array.from({length:Math.ceil(rows.length/20)},(_,i)=>[String(i),(i*20+1)+' – '+Math.min(rows.length,i*20+20)+' van '+rows.length]),page):'');
  const results=invalid?'<p role="status" class="caption32">Vul bij Min. duels een heel getal van 0 of hoger in.</p>':(rows.slice(page*20,page*20+20).map(r=>btn('bio32:'+escapeId(r.id)+':Profiel',
    '<span class="rankPosition34">#'+r.rank+'<small>'+position(r)+'</small></span><span><b>'+esc(r.b.name)+'</b><small>'+country(r.b.origin22)+' · '+esc(r.past?'Eerdere trainer':(history&&(r.c||r.national)?'Nu bij ':'')+club(r))+'</small>'+
    (info(r)?'<small>'+esc(info(r))+'</small>':'')+'</span><span class="rankPoints34">'+
    (history?(metric==='over'?Math.round(r.value)+'%':metric==='balance'?withSign49(r.value):rounded49(r.value)):r.score+'<small>Rep. '+r.rep+'</small>')+
    '</span>','rankRow34'+(r.id==='me'?' me34':''))).join('')||note(history?'Geen gemeten resultaten met deze filters.':'Geen trainers met deze filters.'));
  // The keyboard must keep focus as the minimum changes. Replacing the
  // whole ranking on blur would also swallow the first tap on a result.
  if(live){
   const filters=live.querySelector('.filters32');
   field.setAttribute('aria-invalid',String(invalid));
   filters.querySelector('[data-q32="p"]')?.closest('label').remove();
   if(pager)filters.insertAdjacentHTML('beforeend',pager);
   live.querySelector('.rankResults346').innerHTML=results;
   return;
  }
  return '<section class="staff32 ranks34" data-rank34="'+esc(query)+'">'+
   (!history&&mine?btn('bio32:me:Profiel','<span>Mijn positie <b>#'+mine.rank+'</b></span><span>Reputatie <b>'+mine.rep+'</b></span><span>Score <b>'+mine.score+'</b></span>','standing34'):'')+
   '<div class="filters32">'+pick('metric','Rangschik op',metricOpt,metric)+
   (history?pick('season','Periode',[['','Hele loopbaan'],...data.slice().reverse().map(y=>[''+y.y,'Seizoen '+y.y])],opts.season):'')+
   pick('place',history?'Land van de ploeg':'Werkgever',[['',history?'Alle ploegen':'Alle werkgevers'],...(history?[]:[['open','Zonder club']]),['nation','Bondscoaches'],...places.map(c=>[c,c])],place)+
   (place==='nation'||place==='open'?'':pick('club',history?'Bij deze club':'Huidige club',[['','Alle clubs'],...[...clubs].sort((a,b)=>a[1].localeCompare(b[1],'nl'))],c))+
   pick('origin','Nationaliteit',[['','Alle landen'],...source.sort((a,b)=>a.localeCompare(b,'nl')).map(n=>[n,n])],opts.origin)+
   (history?'<label>Min. duels<input type="number" min="0" max="'+Number.MAX_SAFE_INTEGER+'" inputmode="numeric" placeholder="Alle" data-q32="minimum" aria-invalid="'+invalid+'" value="'+esc(opts.minimum??'')+'"></label>':'')+
   pager+'</div>'+
   '<details class="rankHelp49"><summary>Hoe telt deze ranglijst?</summary>'+note(history?explanation+' Rang binnen de gekozen periode en ploegen, ook voor gestopte trainers. Vergelijk ook het aantal duels. Naam en nationaliteit beperken de weergave.':
    'Wereldpositie op basis van reputatie (70%) en prestaties tegenover verwachting in de laatste drie seizoenen (30%). Alleen een eerdere maandafsluiting levert een vergelijking op. Filters veranderen de wereldpositie niet.')+
   note('De rang zelf geeft geen voordeel bij aanstelling of op het veld.')+'</details>'+
   '<div class="rankResults346">'+results+'</div></section>'
 }
 const basis={attack:'Goals voor, gecorrigeerd voor de sterkte van beide ploegen en afwezigen',defence:'Goals tegen in verhouding tot de beschikbare selecties en de gemiddelde score',
  management:'Resultaat tegenover verwachting, inclusief middelen en clubdoel',adapt:'Resultaat tegen sterkere teams of bij afwezigen',
  social:'Samenwerking en afspraken per speler',youth:'Groei van spelers tot en met 22 jaar met minstens 270 minuten en het merendeel van hun clubminuten onder jouw leiding',
  market:'Rendement van aanwinsten en doorverkoop',finance:'Bijdrage van aanwinsten afgezet tegen transfersom, tekengeld, loon en verkoop'};
 function studies49(w,y){
  const courses=R.study49,recap=y?courses.yearly(y):courses.previous(w,'me');
  const current=y||recap[0]?.year===w.year?[]:courses.summary(w,'me');
  const block=(title,list)=>{
   if(!list.length)return '';
   const idle=list.filter(row=>!row.count).map(row=>row.title);
   return '<div class="deal32" data-praktijk49><b>'+esc(title)+'</b>'+
    list.filter(row=>row.count).map(row=>note(row.text)).join('')+
    (idle.length?note('Geen toepassing in dit seizoen · '+idle.join(', ')+'.'):'')+'</div>'
  };
  if(!current.length&&!recap.length)return '';
  const method={
   tactics:'In gemeten officiële duels tellen pogingen op doel, de dekking van je doel, balcontact en wissels mee. Bekijk bij zelf spelen het wedstrijdplan in het Analysecentrum.',
   youth:'Je leert van geslaagde trainingen en van speeltijd die je spelers tot en met 22 jaar geeft. Betere begeleiding kan hen meer uit hun oefentijd laten halen.',
   social:'Positieve reacties en nagekomen afspraken helpen. Onvrede kan dat afremmen. Als je gericht antwoordt, kan de speler meer vertrouwen in je krijgen.',
   market:'Je leert van afgeronde zoekopdrachten met resultaat. De kosten van een aankoop wegen mee zodra de speler lang genoeg beoordeeld kon worden.'
  };
  const relevant=current.length?current:recap;
  const explanation='<details data-uitleg49><summary>Hoe telt de praktijk mee?</summary>'+
   relevant.map(r=>note(r.title+' · '+method[r.key])).join('')+
   note('Je leert minder van herhaling. Groei uit de gewone beoordeling telt maar één keer. Een diploma verandert de kracht of precisie van je schijven niet.')+'</details>';
  return block('Toepassing dit seizoen',current)+
   (recap.length?block('Wat je opleiding opleverde · seizoen '+recap[0].year,recap):'')+explanation
 }
 function skills(w,scores,labels){
  const counts=R.samples(w);
  return studies49(w)+note('Je ziet een cijfer zodra er genoeg waarnemingen zijn. De laatste vier seizoenen tellen mee, recente ervaringen het zwaarst.')+
   '<details><summary>Hoe ontwikkel ik me?</summary>'+
   note('Je leert in je werk, net als andere trainers. Hoeveel je leert hangt onder meer af van je ervaring dit seizoen, je leergierigheid en je huidige niveau. Ook terugval is mogelijk.')+
   note('Bij transferkennis en financieel inzicht telt het rendement van aanwinsten mee. Wedstrijdresultaten bepalen mede hoe het bestuur je beoordeelt en hoe je reputatie verandert.')+'</details>'+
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
 const duration=(w,s)=>Math.max(1,(s.end??H.stamp(w))-s.start+1);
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
 // Older coach rows carry no fixture id. Resolve a link only when day,
 // competition, participants, score and any recorded venue agree uniquely.
 function resultAction346(w,year,row){
  const [day,club,key,goals,against]=row,opponent=row[9],hits=[];
  const match=(f,route)=>{
   if(!f.sc||f.withdrawn22||f.day!==day||H.key(f)!==key)return;
   const side=f.h===club?0:f.a===club?1:-1;
   if(side<0||(row[13]!=null&&side!==row[13])||(side?f.h:f.a)!==opponent)return;
   if(f.sc[side]===goals&&f.sc[1-side]===against)hits.push(route);
  };
  if(year===w.year){
   for(const f of w.fixtures)if(f.day===day&&f.id!=null)match(f,'report:'+f.id);
  }else{
   const archive=w.history.find(h=>h.year===year);
   archive?.reports?.forEach((f,i)=>match(f,'oldreport:'+year+':'+i));
   archive?.scores?.forEach((r,i)=>{
    if(r[4]===day)match(modWorldSeasonRecord.scoreRecord(r),'archscore:'+year+':'+i);
   });
  }
  return hits.length===1?hits[0]:'';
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
   return line15(title+' · '+esc(name(w,row[9])),row[3]+'–'+row[4],esc(date(v.at)+' · '+competition(row[2])),resultAction346(w,v.y.y,row)||who(row[9]))
  }
  function section(title,list){
   const x=totals(list);
   return line15(esc(title),record(x),quantity(x.games,'duel')+' · '+x.gf+'–'+x.ga+' goals'+(x.lg?' · '+quantity(x.pts,'punt','punten'):''))
  }
  function result(v){
   const r=v.row,side=r[13]===0?'Thuis':r[13]===1?'Uit':'Speelplek onbekend';
   const extra=r[10]?'Beide ploegen reglementair verloren':r[11]>0?'Strafschoppen gewonnen':r[11]<0?'Strafschoppen verloren':'';
   const expectation=Number.isFinite(r[5])?(r[5]>0?'Boven verwachting':r[5]<0?'Onder verwachting':'Volgens verwachting'):'';
   return line15(esc(name(w,r[1])+' – '+name(w,r[9])),r[3]+'–'+r[4],esc([date(v.at),competition(r[2]),side,extra,expectation].filter(Boolean).join(' · ')),resultAction346(w,v.y.y,r))
  }
  // Limit a long career to pages of the saved results. Reading this list
  // never requests a film or assumes a fixture id for older results.
  const ordered=events.slice().reverse(),pages=Math.ceil(ordered.length/20),page=Math.max(0,Math.min(pages-1,+opts.p||0));
  const results='<h3>Uitslagen · '+ordered.length+'</h3>'+note('Vanuit de ploeg van deze trainer. De vergelijking met de verwachting ontbreekt bij oudere duels zonder meting.')+
   (pages>1?'<div class="filters32">'+pick('p','Duels',Array.from({length:pages},(_,i)=>[''+i,(20*i+1)+' – '+Math.min(20*i+20,ordered.length)]),page)+'</div>':'')+
   '<div class="results49">'+ordered.slice(20*page,20*page+20).map(result).join('')+'</div>';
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
   (events.length?results:'')+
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
   const tally=[...book.awards].filter(([,v])=>v.spell===i&&selected(v,opts)).map(([p])=>p[1]);
   const honours=tally.length?note(['Teamprijzen '+tally.filter(k=>k==='C').length,'Promoties '+tally.filter(k=>k==='U').length,'Degradaties '+tally.filter(k=>k==='D').length,'Trainersprijzen '+tally.filter(k=>k==='T').length].join(' · ')):'';
   const costly=fees.find(f=>f.spell===i&&!f.side);
   const deal=costly?line15('Duurste aankoop',cash(costly.fee),esc([w.hall32.names[costly.pid]||'Naam onbekend',date(costly.at)].join(' · ')),'story20:'+escapeId(costly.pid)):'';
   return '<div class="deal32">'+line15((w.teams[s.c]?modUiShared.crest(w.teams[s.c]):'')+esc(name(w,s.c)),quantity(a.games,'duel'),esc((s.partial?'Bekend vanaf ':'')+period(s)+' · '+quantity(days,'dag','dagen')),who(s.c))+
    note([a.w+' W',a.d+' G',a.l+' V',a.gf+'–'+a.ga+' goals','Saldo '+withSign49(a.gf-a.ga),s.why].filter(Boolean).join(' · '))+honours+deal+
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
 return {portrait346,resultAction346,country,editor,ranking,comparisons49,studies49,skills,dossier,statistics,timeline}
})();
