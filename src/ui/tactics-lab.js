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
  const rows=book.map(([name,p],i)=>'<button data-entry="'+i+'">'+preview(p)+'<span><b>'+esc(name)+'</b><small>'+esc(L.note(name,p)||'Bewerken, kopiëren of delen')+'</small></span></button>').join('');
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
   if(row){const [name,p]=book[+row.dataset.entry];editor(back,p,name,L.note(name,p))}
  };
 }
 function receive(back){
  modal('Opstelling invoeren','<div class="labRoom">'+field('Plak een code uit het Tactieklab','<textarea id="labCode" rows="4" maxlength="160" placeholder="SSL1.…"></textarea>')+
   '<p role="alert"></p><div class="labActions">'+button('labBack','Terug')+button('labOpen','Bekijk opstelling','primary')+'</div></div>');
  $('#labBack').onclick=back;
  $('#labOpen').onclick=()=>{
   const p=L.decode($('#labCode').value);
   if(p)editor(back,p);
   else $('.labRoom [role=alert]').textContent='Ongeldige of oude code. Kopieer de volledige SSL1-code. Er is niets opgeslagen.';
  };
 }
 function editor(back,initial,source='',memo=''){
  let points=structuredClone(initial),focus=0;
  modal(source||'Opstelling tekenen','<section class="labRoom"><div class="drawing33">'+
   '<p id="labStatus" role="status">Sleep een schijf of tik eerst op het nummer en dan op een vrije plek.</p>'+
   '<div class="formboard" id="labPitch"></div>'+S.tools17('labTools')+'</div>'+
   field('Naam','<input id="labTitle" maxlength="28" placeholder="Bijvoorbeeld Hoge druk links">')+
   field('Notitie voor jezelf','<textarea id="labNote" maxlength="200" rows="2" placeholder="Wanneer wil je zo spelen?"></textarea>')+
   '<div class="labActions">'+button('labSave',source?'Wijzigingen bewaren':'Bewaar','primary')+
   (source?button('labCopy','Kopie maken'):'')+button('labShare','Deel met code')+button('labBack','Terug')+'</div>'+
   '<div id="labSend" hidden>'+field('Deel alleen de vijf posities','<textarea id="labCode" rows="4" readonly></textarea>')+button('labClipboard','Kopieer code','wide')+'</div><p role="alert"></p></section>');
  for(const button of document.querySelectorAll('.labRoom .labActions button'))modUiShotInput.bindActionTap(button);
  const board=$('#labPitch'),name=$('#labTitle'),note=$('#labNote'),status=$('#labStatus');
  name.value=source;note.value=memo;
  const stack=S.history17($('#labTools'),()=>({points:structuredClone(points),focus}),old=>{
   points=old.points;focus=old.focus;draw();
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
   const key=name.value.trim(),msg=L.save(key,points,note.value.trim(),source===key);
   if(msg){$('.labRoom [role=alert]').textContent=msg;name.focus();return}
   back();toast('Opstelling bewaard op dit toestel.');
  };
  if(source)$('#labCopy').onclick=()=>{editor(back,points,'',note.value);$('#labTitle').focus()};
  $('#labShare').onclick=()=>{
   $('#labSend').hidden=false;$('#labCode').value=L.encode(points);$('#labCode').select();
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
  for(const row of rows){
   const p=L.decode(row.code);
   if(!choices.some(([,v])=>same18(v,p)))choices.push([row.name,p]);
  }
  for(const [name,p] of Object.entries(forms)){
   if(!choices.some(([,v])=>same18(v,p)))choices.push([name,p]);
  }
  const labels=choices.map(([name],i)=>[String(i),(i+1)+' · '+name]);
  const pick=['A','B'].map((k,i)=>field('Opstelling '+k,'<select id="lab'+k+'">'+options(labels,String(i))+'</select>')).join('');
  modal('Vergelijk je duels','<section class="labRoom"><div class="labActions">'+pick+'</div><div id="labResults"></div>'+
   '<p>Je laatste 250 uitgespeelde duels tegen de computer op dit toestel, vanaf deze versie. Per helft telt de beginopstelling. Helften met een andere opstelling na een goal staan apart ('+rows.filter(r=>r.mixed).length+'). Strafschoppen tellen niet mee.</p>'+
   button('labBack','Naar het Tactieklab','wide')+'</section>');
  function update(){
   const selected=[$('#labA'),$('#labB')].map(el=>choices[+el.value][1]);
   const totals=selected.map(p=>L.summary(rows,p));
   function line(title,values){return '<tr><th scope="row">'+title+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>'}
   const ratio=n=>n.halves?(n.scored/n.halves).toLocaleString('nl-NL',{maximumFractionDigits:2}):'–';
   const sample=totals.some(t=>t.games<5);
   $('#labResults').innerHTML='<div class="labActions">'+selected.map((points,i)=>'<div>'+preview(points)+'<small>'+esc(choices[+(i?$('#labB'):$('#labA')).value][0])+'</small></div>').join('')+'</div>'+
    '<table><thead><tr><th>Per opstelling</th><th>A</th><th>B</th></tr></thead><tbody>'+
    line('Duels',totals.map(t=>t.games))+line('Helften',totals.map(t=>t.halves))+
    line('Voor / tegen',totals.map(t=>t.scored+' / '+t.conceded))+line('Goals per helft',totals.map(ratio))+
    [1,2,3,4].map((half,i)=>{
     const h=selected.map(p=>L.summary(rows.filter(r=>r.half===half),p));
     return i>=2&&!h.some(t=>t.games)?'':line(['1e helft','2e helft','Verlenging 1','Verlenging 2'][i],h.map(t=>t.games?t.scored+'–'+t.conceded+'<small>'+quantity(t.games,'duel','duels')+'</small>':'–'));
    }).join('')+'</tbody></table><p role="status">'+
    (same18(...selected)?'Dit is dezelfde opstelling. ':'')+
    (sample?'Weinig gegevens. Voor minstens één opstelling heb je minder dan vijf duels. ':'')+
    'Tegenstand, fitheid en je keuzes verschillen per duel. Deze cijfers wijzen geen beste opstelling aan.</p>';
  }
  $('#labA').onchange=$('#labB').onchange=update;$('#labBack').onclick=back;update();
 }
 return {open};
})();
