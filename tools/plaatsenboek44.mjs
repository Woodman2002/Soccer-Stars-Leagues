// Independent three-season check. No career functions, fixtures or RNG calls.
// Read only finished years. S11 registration is outside the observation period.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
const build=createHash('sha256').update(readFileSync('dist/site/world/game-worker.js')).digest('hex');
const years=[];
const name=y=>(2025+y)+'/'+String(2026+y).slice(-2);
const labels=['CL','EL','CC'];
const rates=i=>[i<2?3:i<6?2:1,1,1];
const bySet=a=>a.slice().sort();
function read(file,y,d){
 const raw=readFileSync(dir+'/'+file);
 const item=deserialize(file.endsWith('gz')?gunzipSync(raw):raw);
 assert.equal(item.build,build);
 assert.equal(item.seed,23901);
 assert.equal(item.w.year,y);
 assert.equal(item.w.day,d);
 return item.w;
}
function audit(w,countries,stage){
 const record=w.history[0],clubs=record.clubs;
 const country=id=>w.teams[id].country;
 const teams=c=>Object.keys(clubs).filter(id=>country(id)===c);
 const barred=q=>q&&['bankrupt','drop','refuse'].includes(q.action)&&(q.year==null||q.year===w.year);
 const allowed=id=>{
  const t=w.teams[id],r=clubs[id];
  return !t.pending22&&!t.insolvent22&&!barred(t.licence)&&!barred(r?.licence)&&
   !r?.withdrawn11&&r?.place!==null&&r?.admitted42!==false&&t.licence?.restarted43!==w.year;
 };
 const expected=[[],[],[]],spare=[],seats=new Map();
 for(const [rank,c] of countries.entries()){
  const cup=record.winners[c];
  const order=teams(c).filter(id=>allowed(id)&&!clubs[id].uncontested22)
   .sort((a,b)=>clubs[a].division-clubs[b].division||clubs[a].place-clubs[b].place);
  const cl=order.splice(0,rates(rank)[0]);
  const cupEl=!!(cup&&allowed(cup)&&!cl.includes(cup));
  const el=cupEl?cup:order[0];
  const rest=order.filter(x=>x!==el);
  const cc=rest.shift();
  spare.push(rest);
  const groups=[cl,el?[el]:[],cc?[cc]:[]];
  groups.forEach((g,k)=>expected[k].push(...g));
  const why=!cup?'geen bekerwinnaar':cl.includes(cup)?'bekerwinnaar al CL':cupEl?'bekerwinnaar EL':'bekerwinnaar uitgesloten';
  const position=id=>clubs[id]?(clubs[id].division===4?'W':'D'+(clubs[id].division+1))+' '+(clubs[id].uncontested22?'zonder rang':clubs[id].place??'zonder plaats'):'';
  const display=id=>id?w.teams[id].name:'';
  const field=w.entries.map(g=>g.filter(id=>country(id)===c));
  seats.set(c,{beker:display(cup),bekerpositie:cup?position(cup):'',route:why,
   ...Object.fromEntries(field.map((g,k)=>[labels[k],g.map(display).join(', ')])),
   clubs:field.flat().length,ids:field.map(g=>g.join(' ')).join(' / ')});
 }
 for(const [i,n] of [16,8,8].entries()){
  const g=expected[i];
  while(g.length<n&&spare.some(q=>q.length))
   for(const q of spare)if(q.length&&g.length<n)g.push(q.shift());
  assert.deepEqual(bySet(g),bySet(w.entries[i]),'S'+w.year+' '+stage+' '+labels[i]);
  if(stage==='dag 26')assert.deepEqual(bySet(g),bySet(w.euroGroups[i].flat()));
 }
 assert.equal(new Set(w.entries.flat()).size,w.entries.flat().length);
 return seats;
}
for(let y=1;y<=10&&existsSync(dir+'/after-'+y+'.v8');y++){
 const w=read('after-'+y+'.v8',y+1,0),rank=w.euOrder11;
 assert.equal(new Set(rank).size,8);
 if(y>1)assert.deepEqual(rank,w.history[1].countries44.map(r=>r[0]));
 assert.equal(w.history[0].year,y);
 const winter=audit(w,rank,'opening');
 const reg='before-'+(y+1)+'-26.v8.gz';
 // Wait for the next progress message so the file is fully written.
 const later=existsSync(dir+'/after-'+(y+1)+'.v8')?read(reg,y+1,26):null;
 if(later)assert.deepEqual(later.euOrder11,rank);
 const field=later&&audit(later,rank,'dag 26');
 for(const [i,c] of rank.entries()){
  const initial=winter.get(c),final=field?.get(c);
  const row={S:y,land:c,stand_na:y===1?'Startlijst':name(y-1),plaats:i+1,
   verdienen:name(y),deelname:name(y+1),recht:rates(i).map((n,k)=>n+' '+labels[k]).join(' · '),
   beker:initial.beker,bekerpositie:initial.bekerpositie,besluit:initial.route,CL:initial.CL,EL:initial.EL,CC:initial.CC,voor:initial.ids,
   bij_inschrijving:final?.route,ingeschreven_CL:final?.CL,ingeschreven_EL:final?.EL,ingeschreven_CC:final?.CC,
   na:final?.ids,wijziging:final?(initial.ids!==final.ids?'ja':'nee'):'buiten meting'};
  years.push(row);
 }
}
assert(years.length);
const csv=s=>'"'+String(s??'').replaceAll('"','""')+'"';
writeFileSync(out+'/plaatsenboek44.csv','\ufeff'+[Object.keys(years[0]),...years.map(Object.values)].map(cols=>cols.map(csv).join(';')).join('\n')+'\n');
const ins=years.filter(r=>r.na),moved=ins.filter(r=>r.wijziging==='ja'),n=years.length/8;
const lines=['## Welke landenlijst bepaalt mijn plaats?',
 'In elk jaar liggen de te verdienen plaatsen vast vóór de eerste wedstrijd. Het jaar daarop spelen de geplaatste clubs Europees. De eerste twee kwalificatiejaren gebruiken dezelfde startwaarden, want in 2026/27 is er nog geen Europees toernooi.',
 'Voor '+years.length+' landseizoenen zijn de clubs bij de opening opnieuw bepaald uit de sportieve eindstand, de bekerwinnaar en de licentiebeslissingen. De herberekening is ook uitgevoerd bij de '+ins.length+' afgesloten inschrijvingen. In '+moved.length+' gevallen verschilde de deelnemerslijst van de eerdere toewijzing. De inschrijving van S'+(n+1)+' valt na de laatste meting. In de tabel staan de toewijzingen bij de opening.',
 '### Nederland','| Lijst | Rang | Verdienen | Spelen | CL | EL | CC | Beker |','|---|---:|---|---|---|---|---|---|'];
for(const a of years.filter(x=>x.land==='Nederland'))lines.push('| '+[a.stand_na,a.plaats,a.verdienen,a.deelname,a.CL,a.EL,a.CC,a.beker+' ('+a.bekerpositie+')'].join(' | ')+' |');
lines.push('### Eén Europa League-plaats per land',
 'De bekerwinnaar kreeg in '+years.filter(x=>x.besluit==='bekerwinnaar EL').length+' gevallen rechtstreeks de Europa League-plaats. In '+years.filter(x=>x.besluit==='bekerwinnaar al CL').length+' gevallen was de winnaar al geplaatst voor de Champions League. Bij '+years.filter(x=>x.besluit==='bekerwinnaar uitgesloten').length+' uitsluitingen gold de volgende toegelaten club in de stand. Het clubregister per land maakt toewijzing en inschrijving afzonderlijk controleerbaar.');
for(const a of moved)lines.push('- '+a.land+', '+a.deelname+'. Voor de inschrijving speelden '+a.CL+' (CL), '+a.EL+' (EL) en '+a.CC+' (CC) om deelname. Na de inschrijving zijn het '+a.ingeschreven_CL+' (CL), '+a.ingeschreven_EL+' (EL) en '+a.ingeschreven_CC+' (CC).');
writeFileSync(out+'/plaatsenboek44.md',lines.join('\n\n').replace(/\|\n\n\|/g,'|\n|')+'\n');
console.log({allocations:years.length,registrations:ins.length,changed:moved.length});
