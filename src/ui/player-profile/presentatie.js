// Display only. The portrait uses an existing club palette and a stable visual
// variant per player. Never draw private attributes, or advance the game RNG.
function portrait49(p,number){
 let v=17;
 for(const c of String(p.id||p.name))v=(31*v+c.charCodeAt(0))>>>0;
 const skin=['#e4aa80','#b46d48','#89523d','#f2bf95','#673c31','#c5835a'][v%6];
 const hair=['#201e27','#30252a','#422d24','#29252c','#805236'][Math.floor(v/6)%5];
 const cut=[
  'M29 43l-2-15 4-9 10-7 12-1 14 2 6 9-4 19-4-10-6-4-12 2-11-2-3 5-1 10Z',
  'M30 43l-3-18 4-4-2-4q6 0 13-7l10 1 4-4q14 1 17 10l-3 5q4 6-2 20l-5-14-5-4q-9 6-20 3l-5 5-1 11Z',
  'M30 42q-6-3-4-10-6-6 0-13 0-6 6-6 1-7 9-5 5-6 11-2 7-5 12 3 8-2 8 6 8 3 3 10 5 7-6 17l-3-12-5-5-9 2-6-2-7 2-5 3Z',
  'M30 41Q20 11 49 11Q78 10 69 41l-4-12-5-5H40l-6 5Z'
 ][Math.floor(v/30)%4];
 return '<span class="portrait49" aria-hidden="true"><svg viewBox="0 0 100 100">'+
 '<path fill="var(--kit)" d="M4 100l4-16q2-9 26-15l16-5 16 5q24 6 26 15l4 16Z"/>'+
 '<path fill="var(--trim)" d="M10 80l22-10 3 4-25 12zm80 0L68 70l-3 4 25 12zM29 71l9-3 12 6 12-6 9 3-5 29H34Z"/>'+
 '<path fill="var(--kit)" d="M42 77h16l1 23H41Z"/>'+
 '<path fill="#091427" d="M30 70q20 25 40 0l-7-4H37Z"/>'+
 '<path fill="'+skin+'" d="M39 54l-1 12-4 3q16 17 32 0l-4-3-1-12Z"/>'+
 '<path fill="#491c23" opacity=".46" d="M39 55l-1 12 17 8 9-7-4-14Z"/>'+
 '<path fill="'+skin+'" d="M30 34q0-20 20-20t20 20v5q6-5 3 6l-3 5h-2l-2 6-11 9H45l-11-9-2-6h-2l-3-5q-3-11 3-6Z"/>'+
 '<path fill="#fff1d8" opacity=".18" d="M32 29l8-5h14l-8 9-4 20 4 10-11-8Z"/>'+
 '<path fill="#41282a" opacity=".2" d="M64 24l5 4-1 22-2 6-11 9H45l10-4 6-8 3-12Z"/>'+
 '<path fill="'+hair+'" d="'+cut+'"/>'+
 '<path fill="#021121" opacity=".36" d="M19 79l6 8 4 13H18Zm62 0-6 8-4 13h11Z"/></svg>'+
 (number?'<b>'+esc(number)+'</b>':'')+'</span>';
}
function identity49(w,p,t,{number,role,condition,own=false}={}){
 const label=t?.name||unattached49(w,p),country=modDataNations.byCode[p.nat]?.n||p.nat;
 const rating=own?overall(p):modUiTransferTerms.grade20(w,p,'rating');
 const color=t?modUiPrestige.color(t):'#177a91',trim=t?modUiPrestige.trim49(t):'#dbe7f0';
 return '<div class="identity344'+(own?' playerTop12':'')+'" style="--kit:'+color+';--trim:'+trim+';'+modUiPrestige.palette346(t)+'">'+
 portrait49(p,number)+'<div class="passport344"><b>'+esc(p.name)+'</b>'+
 '<span>'+flag(p.nat)+esc(country)+' · '+p.age+' jaar</span>'+
 '<span>'+(t&&!t.outside42&&w.teams?.[t.id]?modUiShared.btn('clubview:'+esc(t.id),modUiShared.crest(t)+esc(label),'inlineClub345'):esc(label))+'</span>'+
 '<span class="role344">'+(number?'Nr. '+esc(number)+' · ':'')+esc(role)+'</span></div>'+
 '<strong class="rating344 '+modUiShared.rating346(rating)+(own?'':' estimate344')+'"><small>'+(own?'Basisrating':'Rating')+'</small>'+esc(rating)+
 (!own?'<small>Geschat</small>':'')+'</strong></div>'+
 (condition?'<div class="condition344">'+esc(condition)+'</div>':'');
}
const paths344={
 power:'M14 2 4 14h7l-1 8 10-13h-7z',
 aim:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 9-9m-4 1v3h3',
 mass:'M9 8a3 3 0 1 1 6 0zm-3 0h12l3 13H3Z',
 stamina:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM5 11l2-3 5-1 4 5h4M12 7l-3 6 5 3v5M9 13l-2 4-5 1',
 games:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M8 16h2m4 0h2',
 minutes:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 13V8m-2-6h4m4 4 2-2',
 goals:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7l5 4-2 5H9l-2-5zM2 9l5 2m10 0 5-2M12 7V2M9 16l-3 4m9-4 3 4',
 grade:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
};
const glyph344=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths344[key]+'"/></svg>';
function observed344(w,p){
 const rows=fields.map(([key,label])=>{
  const [a,b]=modUiTransferTerms.guess20(w,p,key);
  return '<span>'+glyph344(key)+label+'</span><span class="track344" aria-hidden="true"><i style="width:'+a+'%"></i><i style="width:'+(b-a)+'%"></i></span><b>'+esc(a===b?a:a+'–'+b)+'</b>';
 }).join('');
 return '<div class="values344"><div class="cap344">Kwaliteiten <span>Scout · '+Math.round(modUiTransferTerms.scouting20(w,p))+'% bekend</span></div><div class="bands344">'+rows+'</div></div>';
}
function season344(w,t,p){
 if(!w.globe20||!p.id)return '';
 // A mobile summary uses the same graded appearances as Selectie. For free
 // agents and outside employers use registered club games across all clubs.
 const club=t&&!t.outside42?t:null;
 const all=modWorldCareer.usage14.report49(w,p,w.year,club?.id);
 const types=[...new Set((p.life20?.detail21||[]).filter(r=>r[0]===w.year&&(!club||r[1]===club.id)&&!r[2].startsWith('intl/')).map(r=>r[2]))];
 const choose=types.length?'<select aria-label="Competitie" data-scope344>'+['',...types].map((k,i)=>'<option value="'+i+'">'+(k?esc(modUiStatistics.compName21(k)):'Alle competities')+'</option>').join('')+'</select>':'';
 const scope=club?club.name:'Alle clubs';
 const summary=(key,i)=>{
  const a=squad14.perf(w,club,p,key),n=key?a.games:all.games;
  const min=key?a.minutes:all.minutes,grade=a.graded?a.grade.toFixed(2).replace('.',','):'–';
  const stats=[['games','Duels',n],['minutes','Minuten',min==null?'–':minuteText21(min)],['goals','Goals',modUiClubSquad.goals345(p,club?.id,w.year,n,a)??'–'],['grade','Gem. cijfer',grade]];
  return '<div class="totals344"'+(i?' hidden':'')+'>'+stats.map(([k,label,v])=>'<span>'+glyph344(k)+'<b'+(k==='grade'&&a.graded?' aria-label="'+grade+' uit '+a.graded+(a.graded===1?' beoordeling':' beoordelingen')+'"':'')+'>'+esc(v)+'</b>'+label+'</span>').join('')+'</div>';
 };
 return '<div class="season344"><div class="cap344"><div>Seizoen '+w.year+'<small>'+esc(scope)+'</small></div>'+choose+'</div>'+['',...types].map(summary).join('')+'</div>';
}
function bindSeason344(root){
 const choice=root.querySelector('[data-scope344]');
 if(choice)choice.onchange=()=>root.querySelectorAll('.totals344').forEach((el,i)=>el.hidden=i!==choice.selectedIndex);
}
