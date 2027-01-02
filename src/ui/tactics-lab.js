// ui/tactics-lab.js
const modUiTacticsLab=(()=>{
 const {$,esc,modal,toast,options,quantity}=modUiShared;
 const L=modUiTacticLibrary,S=modUiSubstitutions,D=modUiDrag;
 const {forms,legal,same18}=modCoreFormations;
 const button=(id,text,style='')=>'<button type="button" class="'+style+'" id="'+id+'">'+text+'</button>';
 function preview(p){
  const pitch='<rect width="480" height="420" rx="18" fill="#115849"/><path d="M0 4H480 M162 4a78 78 0 0 0 156 0 M116 420V309H364V420" stroke="#99e0c378" stroke-width="7" fill="none"/>';
  return '<svg class="labMini" aria-hidden="true" viewBox="0 0 480 420">'+pitch+
   p.map(([x,y])=>'<circle cx="'+480*y+'" cy="'+(420-x*840)+'" r="26" fill="#eafff8" stroke="#10332e" stroke-width="5"/>').join('')+'</svg>';
 }
 const field=(title,body)=>'<label>'+title+body+'</label>';
 function open(current=null){
  const book=Object.entries(S.library21());
  const back=()=>open(current);
  const own=legal(current);
  const rows=book.map(([name,p],i)=>{const entry=L.memo(name,p);return '<button data-entry="'+i+'">'+preview(p)+'<span><b>'+esc(name)+'</b><small>'+esc([entry.target&&'Tegen '+entry.target,L.ideas[entry.idea],entry.text].filter(Boolean).join(' · ')||'Bewerken, kopiëren of delen')+'</small></span></button>'}).join('');
  modal('Tactieklab','<section class="labRoom"><div class="labLead">'+preview(own?current:forms.Balans)+
   '<div><b>'+(own?'Je clubopstelling':'Je eigen opstelling')+'</b><p>Ontwerp je vijftal en probeer het in een los duel. Je club blijft ongewijzigd.</p></div></div>'+
   '<div class="labActions">'+button('labNew',own?'Maak een kopie':'Nieuwe opstelling','primary')+button('labRead','Code invoeren')+'</div>'+
   button('labCompare','Vergelijk je duels','wide')+
   '<h3>Bewaard op dit toestel · '+book.length+'</h3><div class="labList">'+(rows||'<p>Hier komen je bewaarde opstellingen.</p>')+'</div></section>');
  $('#labNew').onclick=()=>editor(back,own?current:forms.Balans);
  $('#labRead').onclick=()=>receive(back);
  $('#labCompare').onclick=()=>compare(back,book);
  $('.labList').onclick=e=>{
   const row=e.target.closest('[data-entry]');
   if(row){const [name,p]=book[+row.dataset.entry];editor(back,p,name,L.memo(name,p))}
  };
 }
 function receive(back){
  modal('Opstelling invoeren','<div class="labRoom">'+field('Plak een code uit het Tactieklab','<textarea id="labCode" rows="4" maxlength="160" placeholder="SSL1.…"></textarea>')+
   '<p role="alert"></p><div class="labActions">'+button('labBack','Terug')+button('labOpen','Bekijk opstelling','primary')+'</div></div>');
  $('#labBack').onclick=back;
  $('#labOpen').onclick=()=>{
   const input=$('#labCode'),data=L.readCode(input.value),message=$('.labRoom [role=alert]');
   if(data)return editor(back,data.points,'',{idea:data.idea});
   const draft=L.repair(input.value);
   if(!draft){
    message.textContent='Ongeldige of oude code. Kopieer de volledige SSL1- of SSL2-code. Er is niets opgeslagen.';
    return;
   }
   const places=draft.moved.map(i=>i+1).join(', ');
   message.innerHTML='Schijven overlappen of staan buiten de speelruimte. Voorstel voor plek '+places+'. De overige plekken blijven gelijk. Er is nog niets bewaard.'+
    preview(draft.points)+button('labRepair','Voorstel bijstellen','wide');
   input.oninput=()=>{message.textContent=''};
   $('#labRepair').onclick=()=>editor(back,draft.points,'',{idea:draft.idea,repair:places});
  };
 }
 function editor(back,initial,source='',memo={}){
  const archive=L.history().filter(r=>r.half===1&&typeof r.opponent==='string');
  const rivals=[...new Set(archive.map(r=>r.opponent))].sort((a,b)=>a.localeCompare(b,'nl'));
  let points=structuredClone(initial),focus=0;
  modal(source||'Opstelling tekenen','<section class="labRoom"><div class="drawing33">'+
   '<p id="labStatus" role="status">Sleep een schijf of tik eerst op het nummer en dan op een vrije plek. Blijf op je helft en houd de hoeken bij de middenlijn vrij.</p>'+
   '<div class="formboard" id="labPitch"></div>'+S.tools17('labTools')+'</div>'+
   field('Naam','<input id="labTitle" maxlength="28" placeholder="Bijvoorbeeld Hoge druk links">')+
   field('Bedoeling voor je medespeler','<select id="labIdea">'+options([['','Alleen de opstelling'],...Object.entries(L.ideas)],memo.idea||'')+'</select>')+
   field('Tegenstander · privé','<input id="labTarget" list="labOpponents" maxlength="70" placeholder="Kies een club of vul een naam in">')+
   '<datalist id="labOpponents">'+rivals.map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist><div id="labPast"></div>'+
   field('Notitie voor jezelf','<textarea id="labNote" maxlength="200" rows="2" placeholder="Wanneer wil je zo spelen?"></textarea>')+
   '<div class="labActions">'+button('labSave',source?'Wijzigingen bewaren':'Bewaar','primary')+
   (source?button('labCopy','Kopie maken'):'')+button('labShare','Deel met code')+button('labBack','Terug')+'</div>'+
   (source?'<details><summary>Opstelling verwijderen</summary><p>Dit verwijdert het plan en je privénotitie op dit toestel. Gespeelde duels blijven bewaard.</p>'+button('labDelete','Definitief verwijderen','wide')+'</details>':'')+
   '<div id="labSend" hidden><p>De code bevat de vijf posities en eventueel de gekozen bedoeling. De naam, tegenstander, spelers en notitie blijven privé.</p>'+field('Opstellingscode','<textarea id="labCode" rows="4" readonly></textarea>')+button('labClipboard','Kopieer code','wide')+'</div><p role="alert"></p></section>');
  for(const button of document.querySelectorAll('.labRoom .labActions button'))modUiShotInput.bindActionTap(button);
  const board=$('#labPitch'),name=$('#labTitle'),note=$('#labNote'),status=$('#labStatus');
  if(memo.repair)status.textContent='Controleer plek '+memo.repair+'. Sleep om verder bij te stellen en kies daarna Bewaar.';
  const target=$('#labTarget'),idea=$('#labIdea');
  const details=()=>({text:note.value.trim(),idea:idea.value,target:target.value.trim()});
  name.value=source;note.value=memo.text||'';target.value=memo.target||'';
  idea.onchange=()=>{$('#labSend').hidden=true};
  function openings(){
   const key=target.value.trim().toLocaleLowerCase('nl');
   const found=key&&archive.filter(row=>row.opponent.toLocaleLowerCase('nl')===key&&L.decode(row.opposition));
   $('#labPast').innerHTML=!key?'':found.length?
    '<details><summary>'+quantity(found.length,'eerdere opening','eerdere openingen')+' bekijken</summary>'+
    '<p>Aanval naar boven. Dit zijn eerdere aftrappen op dit toestel. De volgende opstelling kan anders zijn.</p><div class="labActions">'+
    found.map(r=>'<div>'+preview(L.decode(r.opposition))+'<small>'+esc(r.opponent)+(r.side?' thuis tegen ':' uit tegen ')+esc(r.club)+'</small></div>').join('')+'</div></details>':
    '<small>Geen eerdere opening van deze tegenstander op dit toestel.</small>';
  }
  target.oninput=openings;openings();
  if(source)$('#labDelete').onclick=()=>{
   if(!L.erase(source,initial)){$('.labRoom [role=alert]').textContent='Verwijderen lukt niet. Open de opstelling opnieuw.';return}
   back();toast('Opstelling verwijderd.');
  };
  const stack=S.history17($('#labTools'),()=>({points:structuredClone(points),focus}),(old,key)=>{
   points=old.points;focus=old.focus;draw();
   status.textContent=key==='step'?'Plek '+(focus+1)+' bijgesteld.':key==='reset'?'Beginpositie hersteld.':key==='mirror'?'Flanken gespiegeld.':'Wijziging ongedaan gemaakt.';
  });
  function draw(){
   $('#labSend').hidden=true;
   board.innerHTML=points.map(([x,y],i)=>'<button type="button" class="formdot '+(i===focus?'on':'')+'" aria-label="Schijf '+(i+1)+'" aria-pressed="'+(i===focus)+'" data-slot="'+i+'" style="'+D.position(x,y)+'">'+(i+1)+'</button>').join('');
   S.showLanes(board,points);
  }
  function move(i,trial,bad){
   if(trial){stack.remember();points=trial}
   status.textContent=bad?'Te dicht bij een andere schijf. Kies een vrije plek.':'Schijf '+(i+1)+' gekozen. Tik op een vrije plek of sleep.';
   focus=i;draw();
  }
  D.dragLineup(board,()=>points,move,trial=>S.showLanes(board,trial));
  board.onclick=e=>{
   const slot=e.target.closest('[data-slot]');
   if(slot){move(+slot.dataset.slot);return}
   const trial=structuredClone(points);trial[focus]=D.point(board.getBoundingClientRect(),e);
   const ok=legal(trial);move(focus,ok?trial:null,!ok);
  };
  $('#labBack').onclick=back;
  $('#labSave').onclick=()=>{
   const key=name.value.trim(),msg=L.save(key,points,note.value.trim(),source===key,{...details(),source,original:initial});
   if(msg){$('.labRoom [role=alert]').textContent=msg;name.focus();return}
   back();toast('Opstelling bewaard op dit toestel.');
  };
  if(source)$('#labCopy').onclick=()=>{editor(back,points,'',details());$('#labTitle').focus()};
  $('#labShare').onclick=()=>{
   $('#labSend').hidden=false;$('#labCode').value=L.share(points,idea.value);$('#labCode').select();
   $('#labSend').scrollIntoView({block:'nearest'});
  };
  $('#labClipboard').onclick=async()=>{
   try{await navigator.clipboard.writeText($('#labCode').value);toast('Code gekopieerd.')}
   catch{$('#labCode').select();toast('Selecteer de code en kies Kopiëren.')}
  };
  draw();
 }
 function compare(back,book){
  const rows=L.history();
  const choices=[...book];
  const include=(name,p)=>{
   if(typeof name==='string'&&p&&!choices.some(([,v])=>same18(v,p)))choices.push([name,p]);
  };
  for(const row of rows){
   include(row.name,L.decode(row.code));
   if(Array.isArray(row.spells))for(const t of row.spells)include(t?.name,L.decode(t?.code));
  }
  for(const [name,p] of Object.entries(forms))include(name,p);
  const seen=new Map();
  const labels=choices.map(([name],i)=>{
   const count=1+(seen.get(name)||0);
   seen.set(name,count);
   return [String(i),count===1?name:name+' · variant '+count];
  });
  const pick=['A','B'].map((k,i)=>field('Opstelling '+k,'<select id="lab'+k+'">'+options(labels,String(i))+'</select>')).join('');
  const mode=rows.some(r=>r.mode==='watch')?field('Soort duel','<select id="labMode">'+options([
   ['play','Zelf gespeeld'],['watch','Bekeken als eigenaar'],['all','Beide samen']],'play')+'</select>'):'';
  modal('Vergelijk je duels','<section class="labRoom">'+mode+'<div class="labActions">'+pick+'</div><div id="labResults"></div>'+
   '<details><summary>Wat telt mee?</summary><p>De laatste 250 uitgespeelde duels op dit toestel, met één trainer tegen de computer of bekeken als eigenaar. Een wissel telt vanaf het moment dat de speler op het veld komt. De klok rekent met 45 minuten per helft en 15 per verlengingshelft. Eén helft kan bij twee vormen meetellen. Beurten zijn van beide ploegen samen. Een oefenvoorbeeld, een simulatie op de achtergrond en een strafserie tellen niet mee.</p></details>'+
   button('labBack','Naar het Tactieklab','wide')+'</section>');
  const minutes=n=>n>0&&n<.05?'&lt; 0,1':n.toLocaleString('nl-NL',{maximumFractionDigits:1});
  const time=n=>Math.floor(n)+':'+String(Math.floor(60*n)%60).padStart(2,'0');
  function spells(t,i){
   if(!t.games)return '';
   return '<details class="labLog"><summary>'+(i?'B':'A')+' · '+quantity(t.games,'duel','duels')+' bekijken</summary>'+
    '<small>De eigen ploeg staat steeds voorop. Tik een periode aan voor de spelers en de eindstand.</small>'+
    t.spells.map(v=>'<details><summary><b>'+(v.side?'Uit':'Thuis')+' tegen '+esc(v.opponent)+'</b>'+
     '<small>'+time(v.start)+' – '+time(v.stop)+' · bij ingang '+v.score.join('–')+' · in deze periode '+v.goals.join('–')+'</small></summary>'+
     '<p>'+esc(v.name)+' · '+esc(v.club)+' · '+(v.mode==='watch'?'gekeken':'zelf gespeeld')+'</p>'+
     '<p>'+v.five.map(esc).join(' · ')+'</p><small>'+quantity(v.turns,'beurt','beurten')+
     ' · pogingen '+v.shots.join(' / ')+' · op doel '+v.on.join(' / ')+'</small>'+
     '<small>Eindstand '+esc(v.club)+' '+v.result.join('–')+' '+esc(v.opponent)+'</small></details>').join('')+'</details>';
  }
  function update(){
   const selected=[$('#labA'),$('#labB')].map(el=>choices[+el.value][1]);
   const totals=selected.map(p=>L.usage(rows,p,$('#labMode')?.value||'play'));
   function line(title,values){return '<tr><th scope="row">'+title+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>'}
   const old=rows.filter(r=>!r.spells);
   const sample=totals.some(t=>t.games<5);
   const stat=(label,key)=>line(label,totals.map(t=>t.games?key(t):'–'));
   const paired=(a,b)=>t=>t[a]+' / '+t[b];
   $('#labResults').innerHTML='<div class="labActions">'+selected.map((points,i)=>'<div>'+preview(points)+'<small>'+(i?'B':'A')+' · '+esc(labels[+(i?$('#labB'):$('#labA')).value][1])+'</small></div>').join('')+'</div>'+
    '<table><thead><tr><th>Per opstelling</th><th>A</th><th>B</th></tr></thead><tbody>'+
    line('Duels',totals.map(t=>t.games))+line('Helften',totals.map(t=>t.halves))+
    stat('Minuten',t=>minutes(t.minutes))+stat('Beurten',t=>t.turns)+stat('Doelpunten',paired('scored','conceded'))+
    stat('Pogingen',paired('attempts','against'))+stat('Op doel',paired('on','faced'))+
    '</tbody></table><small>Bij twee getallen zie je eerst jouw ploeg en dan de tegenstander.</small><p role="status">'+
    (same18(...selected)?'Dit is dezelfde opstelling. ':'')+
    (sample?'Weinig gegevens. Voor minstens één opstelling heb je minder dan vijf duels. ':'')+
    'Tegenstand, fitheid en je keuzes verschillen per duel. Deze cijfers wijzen geen beste opstelling aan.</p>'+
    totals.map(spells).join('')+
    (old.length?'<details><summary>Eerdere duels zonder tijdmeting</summary><p>Alleen volledige helften in één vorm. Deze staan los van de cijfers hierboven.</p>'+
     selected.map((p,i)=>{
      const h=L.summary(old,p);
      return '<p>'+(i?'B':'A')+' · '+quantity(h.games,'duel','duels')+' · '+quantity(h.halves,'helft','helften')+' · '+h.scored+' voor, '+h.conceded+' tegen</p>';
     }).join('')+'</details>':'');
  }
  $('#labA').onchange=$('#labB').onchange=update;
  if($('#labMode'))$('#labMode').onchange=update;
  $('#labBack').onclick=back;update();
 }
 return {open};
})();
