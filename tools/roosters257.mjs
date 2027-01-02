// Voer alleen met de vertrouwde lokale meetbestanden van proef 257 uit.
// De twee roosterstanden gaan vooraf aan de wedstrijden en aan de jaarafrekening.
import {readFileSync as file,writeFileSync as save,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack,gzipSync as pack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,books,out]=process.argv.slice(2);
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const matchBuild='bb327bc2c757cc5e596f633c904e774d376278c0eefdeb6523310bc153e8f9a6';
const hash=x=>createHash('sha256').update(x).digest('hex');
const sources=[];
function bytes(dir,path){
 const buffer=file(join(dir,path));
 sources.push({bron:path,bytes:buffer.length,sha256:hash(buffer)});
 return path.endsWith('.gz')?unpack(buffer):buffer;
}
function world(y,stage){
 const path=stage==='na'?'after-'+y+'.v8':'before-'+y+'-'+stage+'.v8.gz';
 const record=deserialize(bytes(base,path));
 const w=record.w;
 assert.equal(record.build,build,path);
 assert.equal(record.roundBuild,matchBuild,path);
 assert.equal(w.seed,23901,path);
 assert.equal(w.year,stage==='na'?y+1:y,path);
 assert.equal(w.day,stage==='na'?0:stage==='172-close'?172:stage,path);
 if(stage==='na')return Object.fromEntries(Object.entries(w.teams).map(([id,t])=>[id,t.crowds9?.find(row=>row[0]===y)??null]));
 const clubs=Object.fromEntries(Object.entries(w.teams).map(([id,t])=>{
  const c=t.commerce9?.year===y?t.commerce9:null;
  const last=w.history[0]?.clubs?.[id];
  return [id,{last:last?{division:last.division,place:last.place,uncontested:!!last.uncontested22,licence:last.licence?.action}:null,licence:t.licence?.action,name:t.name,country:t.country,division:t.division,pending:!!t.pending22,solvent:!t.insolvent22,gate:t.gateIncome||0,
   card:c&&{members:c.members,money:c.money,pass:c.pass,covered:c.covered,remaining:c.remaining,deferred:c.deferred,
   shirt:c.shirt,scarf:c.scarf,played:c.played,total:c.total,seats:c.seats,count:c.count,loose:c.loose,shop:c.shop,cost:c.cost,organisation:c.organisation,hospitality:c.hospitality}}];
 }));
 const fixtures=w.fixtures.filter(f=>f.type!=='intl').map(f=>({
  id:f.id,h:f.h,a:f.a,type:f.type,code:f.code,stage:f.stage,day:f.day,sc:f.sc,gate:f.gate,attendance:f.attendance,capacity:f.capacity,
  sales:f.sales9,forfeit:f.forfeit14,withdrawn:!!f.withdrawn22
 }));
 return {clubs,fixtures};
}


const euros=x=>Math.round((x??0)*1000);
const sorted=xs=>[...xs].sort();
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0);
const covered=f=>['league','wait'].includes(f.type);
const regular=fs=>fs.filter(covered);
const league=fs=>fs.filter(f=>f.type==='league');
function index(rows,key=x=>x.id){
 const m=new Map(rows.map(x=>[key(x),x]));
 assert.equal(m.size,rows.length,'dubbele sleutel');
 return m;
}
function csv(path,key){
 const [head,...lines]=bytes(books,path+'.csv').toString('utf8').trim().split(/\r?\n/);
 const fields=head.replace(/^\uFEFF/,'').split(';');
 return index(lines.map(line=>{
  const v=line.split(';');
  assert.equal(v.length,fields.length);
  return Object.fromEntries(fields.map((f,i)=>[f,v[i]]));
 }),key);
}
function match(table,k,expected){
 const row=table.get(k);
 assert(row,k);
 for(const [field,value] of Object.entries(expected))assert.equal(row[field],String(value),k+' '+field+' '+row[field]+' ≠ '+value);
 table.delete(k);
}
function write(path,rows){
 const fields=Object.keys(rows[0]);
 const lines=rows.map(row=>{
  assert.deepEqual(Object.keys(row),fields);
  const values=Object.values(row);
  for(const v of values)assert(v!=null&&!/[;\r\n"]/.test(v)&&!Number.isNaN(v),String(v));
  return values.join(';');
 });
 const text=[fields.join(';'),...lines,''].join('\n');
 save(join(out,path),path.endsWith('.gz')?pack(text,{level:9}):text);
}
// Ook de compacte tabellen zijn los van de ruwe bestanden na te rekenen.
function verify(dir){
 function records(path){
  const buffer=file(join(dir,path));
  const [head,...lines]=(path.endsWith('.gz')?unpack(buffer):buffer).toString().trim().split('\n');
  const fields=head.split(';');
  return lines.map(line=>{
   const values=line.split(';');
   assert.equal(values.length,fields.length);
   return Object.fromEntries(fields.map((f,i)=>[f,/^-?\d+$/.test(values[i])?Number(values[i]):values[i]]));
  });
 }
 const games=records('duels.csv.gz'),clubs=records('clubs.csv.gz'),years=records('jaren.csv');
 assert.deepEqual([games.length,clubs.length,years.length],[21445,2720,10]);
 for(const year of years){
  const annual=xs=>xs.filter(r=>r.jaar===year.jaar);
  const matches=annual(games),teams=annual(clubs),table=index(teams);
  const domestic=xs=>xs.filter(f=>f.soort==='league'||f.soort==='wait');
  const ls=matches.filter(f=>f.soort==='league');
  const total=(xs,key)=>sum(xs,x=>x[key]);
  assert.equal(teams.length,272);
  assert.equal(index(matches).size,matches.length);
  assert.deepEqual([ls.length,total(ls,'basis'),total(ls,'aanwezig'),total(ls,'netto'),total(teams,'terug')],
   [year.gepland,year.basis,year.aanwezig,year.netto,year.terug]);
  assert.equal(year.minder_basis,17920-year.basis);
  assert.equal(year.minder_basis,year.minder_rooster+year.minder_verstek);
  assert.equal(ls.filter(f=>f.verstek).length,year.verstek);
  assert.equal(ls.filter(f=>f.dag!==f.gepland).length,year.verplaatst);
  assert.equal(matches.filter(f=>f.basis).length,year.alle_aftrappen);
  for(const f of matches){
   assert(table.has(f.thuis)&&table.has(f.uit));
   assert.equal(f.basis,f.verstek?0:10);
   assert.equal(f.aanwezig,f.los+f.opgekomen);
   assert.equal(f.losse_omzet,f.los*f.prijs);
   assert.equal(f.handel,f.horeca+f.winkels-f.inkoop);
   assert.equal(f.netto,f.losse_omzet+f.vrijval+f.handel-f.organisatie);
   assert(f.opgekomen<=f.houders&&f.los+f.houders<=f.open&&f.uitvak<=f.los);
   if(f.verstek)assert.deepEqual([f.thuis,f.score,f.netto,f.aanwezig],[f.verstek,'0-3',0,0]);
  }
  for(const c of teams){
   const own=matches.filter(f=>f.thuis===c.id||f.uit===c.id);
   const regular=domestic(own),played=own.filter(f=>f.basis),home=played.filter(f=>f.thuis===c.id),reg=domestic(home);
   const opponents=teams.filter(x=>x.land===c.land&&x.klasse===c.klasse&&x.soort===c.soort&&x.id!==c.id&&c.soort!=='geen');
   assert.equal(c.fit17<5,c.soort==='geen');
   assert.deepEqual(sorted(regular.filter(f=>f.thuis===c.id).map(f=>f.uit)),sorted(opponents.map(x=>x.id)));
   const free=Array.from({length:c.ronden},(_,i)=>i+1).filter(k=>!regular.some(f=>f.ronde===k));
   assert.equal(free.join(','),String(c.vrije_ronden));
   assert.equal(c.ontvangen,c.leden*c.prijs);
   assert.equal(c.ontvangen,c.vrijval+c.terug);
   assert.equal(c.poort_voor,c.alle_los+c.ontvangen);
   assert.equal(c.poort_jaar,c.alle_los+c.vrijval);
   assert.deepEqual([regular.length,domestic(played).length,total(regular,'basis')/2,reg.length,total(reg,'aanwezig'),total(reg,'losse_omzet'),total(reg,'vrijval'),total(reg,'handel'),total(reg,'organisatie'),total(reg,'netto')],
    [c.gepland,c.aftrap,c.basis,c.thuis,c.aanwezig,c.los,c.vrijval,c.handel,c.organisatie,c.netto]);
   assert.deepEqual([played.length,home.length,total(home,'aanwezig'),total(home,'losse_omzet'),total(home,'horeca'),total(home,'winkels'),total(home,'inkoop'),total(home,'organisatie'),total(home,'netto')],
    [c.alle_duels,c.alle_thuis,c.alle_aanwezig,c.alle_los,c.alle_horeca,c.alle_winkels,c.alle_inkoop,c.alle_organisatie,c.alle_netto]);
  }
 }
 console.log('De uitslagen sluiten aan op de clubjaren en de jaartotalen.');
}
if(base==='--controle'){verify(books);process.exit(0)}
assert(base&&books&&out,'Geef de proefmap, map met jaarboeken en uitvoermap op.');
const publicRows=csv('publiek49',x=>x.jaar+'/'+x.duel);
const bookRows=csv('clubs49',x=>x.jaar+'/'+x.id);
const clubRows=csv('clubjaren44',x=>x.S+'/'+x.id);
const years=[],clubs=[],games=[],groups=[];
for(let y=1;y<=10;y++){
 const pre=world(y,17),registered=world(y,19);
 const a=world(y,27),z=world(y,'172-close'),after=world(y,'na');
 const load=name=>JSON.parse(bytes(base,name+'.json.gz'));
 const d=load('duels-'+y),l=load('season-'+y+'-lineups'),b=load('season-'+y+'-cash');
 for(const record of [d,l,b]){
  assert.equal(record.build,build);
  assert.equal(record.year,y);
 }
 assert.equal(l.seed,23901);
 assert.equal(b.seed,23901);
 assert.equal(l.perHalf,20);
 assert.equal(l.missing,0);
 assert.equal(l.recorded,l.games.length);
 const fs=d.results.filter(f=>f.type!=='intl'),all=index(fs),lineup=index(l.games);
 const ids=Object.keys(a.clubs),schedule=index(regular(a.fixtures));
 assert.equal(ids.length,272);
 assert.equal(b.checked,272);
 assert.deepEqual(b.issues,[]);
 const first=index(regular(registered.fixtures));
 assert.deepEqual(sorted(first.keys()),sorted(schedule.keys()));
 for(const [id,m] of first){
  const n=schedule.get(id);
  for(const key of ['day','h','a','code','stage','type'])assert.equal(m[key],n[key]);
  assert(!m.sc&&!m.forfeit&&!m.withdrawn);
 }
 for(const teams of [pre.clubs,registered.clubs,z.clubs,after,b.clubs])assert.deepEqual(sorted(Object.keys(teams)),sorted(ids));
 assert.deepEqual(sorted(index(z.fixtures).keys()),sorted(all.keys()));
 assert.deepEqual(sorted(schedule.keys()),sorted(index(regular(fs)).keys()));
 assert.equal(l.forfeits,fs.filter(f=>f.forfeit).length);
 for(const r of z.fixtures){
  const f=all.get(r.id);
  for(const k of ['h','a','type','day','stage','code','sc','sales','gate','attendance','capacity','forfeit'])assert.deepEqual(r[k],f[k],r.id+' '+k);
  assert(!r.withdrawn);
  assert(f.h!==f.a&&a.clubs[f.h]&&a.clubs[f.a]);
  if(covered(f)){
   const p=schedule.get(f.id);
   for(const k of ['h','a','type','stage','code'])assert.deepEqual(p[k],f[k],f.id+' '+k);
   assert(!p.sc&&!p.forfeit&&!p.withdrawn);
  }
  if(f.forfeit){
   assert(!lineup.has(f.id)&&!f.sales&&!f.gate&&!f.attendance&&!f.stats);
   assert.deepEqual(f.sc,f.forfeit.score);
   assert.deepEqual(f.forfeit.absent,[true,false]);
   assert.deepEqual(f.sc,[0,3]);
   assert.equal(f.winner,f.a);
   const absent=f.absence.find(t=>t.id===f.h).roster;
   assert.equal(absent.length,5);
   assert.equal(absent.filter(p=>p.available).length,f.forfeit.available[0]);
   assert.deepEqual(absent.filter(p=>!p.available).map(p=>p.injury>f.day),[true]);
   f.basis=0;
   continue;
  }
  const game=lineup.get(f.id);
  assert(game&&!game.quick&&f.stats);
  assert.deepEqual([game.day,game.type,game.score,game.teams.map(t=>t.club)],[f.day,f.type,f.sc,[f.h,f.a]]);
  const players=new Set();
  for(const side of game.teams){
   const starters=side.entries.filter(p=>p.start);
   assert.equal(starters.length,5);
   for(const p of starters){
    assert(p.id&&p.minutes>0&&!players.has(p.id));
    players.add(p.id);
   }
  }
  f.basis=players.size;
  lineup.delete(f.id);
  const s=f.sales,c=a.clubs[f.h].card;
  assert.equal(s.single+s.served,f.attendance);
  assert(s.served<=s.holders&&s.away<=s.single&&s.away>=0&&s.single+s.holders<=f.capacity);
  assert.equal(s.price*s.single,euros(f.gate));
  assert.equal(euros(s.net),euros(f.gate));
  assert.equal(euros(s.cost),23*s.shirts+6*s.scarves);
  assert.equal(euros(s.revenue),c.shirt*s.shirts+c.scarf*s.scarves);
  f.trade=euros(s.hospitality)+euros(s.revenue)-euros(s.cost);
  f.net=euros(s.net)+euros(s.released)+f.trade-euros(s.organisation);
  match(publicRows,y+'/'+f.id,{id:f.h,dag:f.day,soort:f.type,tegen:f.a,open:f.capacity,gesloten:s.closed,
   aanwezig:f.attendance,thuispubliek:f.attendance-s.away,uit:s.away,los:s.single,gereserveerd:s.holders,opgekomen:s.served,
   onverkocht:f.capacity-s.holders-s.single,prijs:s.price,omzet:euros(s.net),vrijval:euros(s.released),handel:f.trade,organisatie:euros(s.organisation),netto:f.net});
 }
 assert.equal(lineup.size,0);
 const teamGroups=Object.groupBy(ids.filter(id=>!a.clubs[id].pending),id=>{
  const c=a.clubs[id];
  return c.country+'/'+c.division;
 });
 const details={};
 for(const [key,members] of Object.entries(teamGroups)){
  const [land,division]=key.split('/'),type=division==='4'?'wait':'league';
  const n=members.length,rounds=n<=1?0:2*(n-1+n%2);
  const matches=regular(fs).filter(f=>members.includes(f.h));
  assert.equal(matches.length,n*(n-1));
  assert(matches.every(f=>members.includes(f.a)&&f.type===type&&f.code===(type==='wait'?land:key)));
  const byes=Object.fromEntries(members.map(id=>[id,[]]));
  for(let stage=0;stage<rounds;stage++){
   const round=matches.filter(f=>f.stage===stage);
   const playing=round.flatMap(f=>[f.h,f.a]);
   assert.equal(playing.length,2*Math.floor(n/2));
   assert.equal(new Set(playing).size,playing.length);
   for(const id of members)if(!playing.includes(id))byes[id].push(stage+1);
  }
  for(const id of members){
   assert.deepEqual(sorted(matches.filter(f=>f.h===id).map(f=>f.a)),sorted(members.filter(k=>k!==id)));
   assert.equal(byes[id].length,rounds-2*(n-1));
   details[id]={n,rounds,free:byes[id].join(',')};
  }
  groups.push({jaar:y,land,klasse:+division+1,soort:type,clubs:n,ronden:rounds,vrij:sum(members,id=>byes[id].length),
   gepland:matches.length,aftrap:matches.filter(f=>!f.forfeit).length,verstek:matches.filter(f=>f.forfeit).length,
   basis:sum(matches,f=>f.basis),verplaatst:matches.filter(f=>schedule.get(f.id).day!==f.day).length,
   aanwezig:sum(matches,f=>f.attendance||0),netto:sum(matches,f=>f.net||0)});
 }

 for(const id of ids){
  const c=a.clubs[id],o=c.card,closing=z.clubs[id],r=closing.card,t=after[id],ledger=b.clubs[id].ledger;
  const before=pre.clubs[id],inschrijving=registered.clubs[id],fit=Number(clubRows.get(y+'/'+id).fit17);
  assert.deepEqual([inschrijving.division,inschrijving.pending,inschrijving.country],[c.division,c.pending,c.country]);
  assert.equal(fit<5,c.pending);
  assert.equal(b.clubs[id].difference,0);
  assert.equal(euros(ledger.closing)-euros(ledger.opening),euros(ledger.net));
  const own=fs.filter(f=>f.h===id||f.a===id),reg=regular(own),real=own.filter(f=>!f.forfeit);
  const home=real.filter(f=>f.h===id).sort((a,b)=>a.day-b.day),dates=regular(home);
  assert.equal(!!o,!c.pending);
  assert.equal(!!r,!c.pending);
  assert.equal(!!t,!c.pending);
  if(c.pending)assert.equal(own.length,0);
  assert.equal(new Set(own.map(f=>f.day)).size,own.length,y+'/'+id);
  const money=euros(o?.money),sales=k=>sum(home,f=>euros(f.sales[k])),att=sum(home,f=>f.attendance);
  const loose=sales('net'),passes=sales('released'),cafe=sales('hospitality'),shop=sales('revenue'),cost=sales('cost'),org=sales('organisation');
  const net=sum(home,f=>f.net),trade=sum(dates,f=>f.trade),netReg=sum(dates,f=>f.net);
  let balance=money,remaining=o?.covered.length??0;
  if(o){
   const list=reg.filter(f=>f.h===id).map(f=>f.id);
   assert.deepEqual(sorted(o.covered),sorted(list));
   assert.deepEqual(sorted(r.covered),sorted(list));
   assert.deepEqual([o.members*o.pass,euros(o.deferred),o.remaining],[money,money,list.length]);
   assert.deepEqual([r.members,r.pass,euros(r.money)],[o.members,o.pass,money]);
   assert.deepEqual(sorted(Object.keys(r.played)),sorted(home.map(f=>'duel:'+f.id)));
   assert.deepEqual(sorted(Object.keys(o.played)),sorted(home.filter(f=>f.day<27).map(f=>'duel:'+f.id)));
   for(const f of home){
    const released=covered(f)?euros(balance/1000/remaining):0;
    assert.equal(euros(f.sales.released),released);
    if(covered(f))remaining--;
    balance-=released;
   }
   assert.deepEqual([r.remaining,euros(r.deferred),r.total,r.seats,r.count,euros(r.loose),euros(r.shop),euros(r.cost),euros(r.organisation),euros(r.hospitality)],
    [remaining,balance,att,sum(home,f=>f.capacity),home.length,loose,shop,cost,org,cafe]);
   assert.deepEqual([t[0],t[1],t[2],t[3],t[4],euros(t[5]),euros(t[6]),euros(t[8]),euros(t[9]),euros(t[10]),euros(t[12])],
    [y,o.members,att,r.seats,home.length,passes,loose,shop,cost,org,cafe]);
  }
  assert.equal(euros(c.gate),money+sum(home.filter(f=>f.day<27),f=>euros(f.gate)));
  assert.equal(euros(closing.gate),money+loose);
  assert.equal(euros(closing.gate)-euros(ledger.gate),balance);
  assert.equal(money,passes+balance);
  assert.deepEqual([euros(ledger.gate),euros(ledger.catering37),euros(ledger.merch9),-euros(ledger.goods9)||0,-euros(ledger.event9)||0,euros(ledger.leagueNet41),ledger.leagueDates41||0,euros(ledger.leagueTrade42)],
   [loose+passes,cafe,shop,cost,org,netReg,dates.length,trade]);
  const missing=own.length-real.length,fail=own.filter(f=>f.forfeit?.absent[+(f.a===id)]).length;
  match(bookRows,y+'/'+id,{club:c.name,land:c.country,klasse:c.division+1,ingeroosterd:own.length,gespeeld:real.length,reglementair:missing,
   eigen_verstek:fail,competitie:reg.length,thuis:home.length,regulier_thuis:dates.length,aanwezig:att,losse_omzet:loose,passen:passes,
   horeca:cafe,winkels:shop,inkoop:cost,organisatie:org,netto:net,regulier:netReg,toegelaten:+!c.pending});
  const div=c=>c.division===4?'W':'D'+(c.division+1);
  match(clubRows,y+'/'+id,{club:c.name,land:c.country,opening:div(before),groep:c.pending?'Geen':div(c),duels:real.length,thuis:home.length,reglementair:missing,deelname:+!c.pending});
  const g=details[id],basis=sum(reg,f=>f.basis/2);
  // Toets de overgebleven wachtclubs bij een open plek aan completeField11 van proef 257.
  const prior=before.last,blocked=decision=>['drop','bankrupt','refuse'].includes(decision);
  const gap=c.division===4&&!c.pending&&(teamGroups[c.country+'/3']?.length??0)<8;
  const reason=!gap?'':!prior?'geen eindrecord':prior.uncontested?'zonder tegenstander':blocked(before.licence)?'licentie '+before.licence:
   blocked(prior.licence)?'vorige licentie '+prior.licence:'nader bekijken';
  clubs.push({jaar:y,id,naam:c.name,land:c.country,klasse17:before.division+1,fit17:fit,klasse:c.division+1,soort:c.pending?'geen':c.division===4?'wait':'league',
   vacature:reason,clubs:g?.n??0,ronden:g?.rounds??0,vrije_ronden:g?.free??'',gepland:reg.length,aftrap:regular(real).length,basis,
   thuis:dates.length,eigen_verstek:fail,reglementair:reg.length-regular(real).length,
   aanwezig:sum(dates,f=>f.attendance),los:sum(dates,f=>euros(f.gate)),leden:o?.members??0,prijs:o?.pass??0,ontvangen:money,
   vrijval:passes,terug:balance,handel:trade,organisatie:sum(dates,f=>euros(f.sales.organisation)),netto:netReg,
   alle_duels:real.length,alle_thuis:home.length,alle_aanwezig:att,alle_los:loose,poort_voor:euros(closing.gate),poort_jaar:euros(ledger.gate),
   alle_horeca:cafe,alle_winkels:shop,alle_inkoop:cost,alle_organisatie:org,alle_netto:net});
 }
 for(const f of fs){
  const s=f.sales??{},absence=f.absence?.find(t=>t.id===f.h)?.roster.find(p=>!p.available);
  games.push({jaar:y,id:f.id,soort:f.type,ronde:f.stage+1,gepland:schedule.get(f.id)?.day??'',dag:f.day,thuis:f.h,uit:f.a,score:f.sc.join('-'),
   basis:f.basis,verstek:f.forfeit?f.h:'',beschikbaar:f.forfeit?.available.join('-')??'',geblesseerd:absence?.name??'',blessuredag:absence?.injury??'',
   open:f.capacity||0,aanwezig:f.attendance||0,los:s.single||0,houders:s.holders||0,opgekomen:s.served||0,uitvak:s.away||0,prijs:s.price||0,
   losse_omzet:euros(f.gate),vrijval:euros(s.released),horeca:euros(s.hospitality),winkels:euros(s.revenue),inkoop:euros(s.cost),handel:f.trade||0,organisatie:euros(s.organisation),netto:f.net||0});
 }
 const part=groups.filter(g=>g.jaar===y&&g.soort==='league'),rows=clubs.filter(c=>c.jaar===y),competition=league(fs);
 const planned=competition.length,played=competition.filter(f=>!f.forfeit).length,wait=regular(fs).length-planned;
 assert.equal(part.length,32);
 assert.equal(sum(part,g=>g.gepland),planned);
 assert.equal(sum(rows,c=>c.gepland),2*(planned+wait));
 assert.equal(sum(rows,c=>c.basis),sum(regular(fs),f=>f.basis));
 years.push({jaar:y,gepland17:league(pre.fixtures).length,clubs:sum(part,g=>g.clubs),groepen8:part.filter(g=>g.clubs===8).length,groepen7:part.filter(g=>g.clubs===7).length,groepen6:part.filter(g=>g.clubs===6).length,
  vrije_clubronden:sum(part,g=>g.vrij),gepland:planned,verplaatst:sum(part,g=>g.verplaatst),verstek:planned-played,aftrap:played,basis:sum(competition,f=>f.basis),
  minder_rooster:10*(1792-planned),minder_verstek:10*(planned-played),minder_basis:17920-sum(competition,f=>f.basis),
  aanwezig:sum(part,g=>g.aanwezig),netto:sum(part,g=>g.netto),terug:sum(rows,c=>c.terug),
  wachtclubs:rows.filter(c=>c.soort==='wait').length,wachtduels:wait,geen:rows.filter(c=>c.soort==='geen').length,alle_aftrappen:l.games.length});
}
for(const table of [publicRows,clubRows,bookRows])assert.equal(table.size,0);
mkdirSync(out,{recursive:true});
write('jaren.csv',years);
write('groepen.csv',groups);
write('clubs.csv.gz',clubs);
write('duels.csv.gz',games);
write('bronnen.csv',sources);
console.log(years.length,'jaren',clubs.length,'clubjaren',games.length,'clubuitslagen');
