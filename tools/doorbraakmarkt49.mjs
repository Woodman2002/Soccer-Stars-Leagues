// Hoe verandert het bereik wanneer alleen de publieksinformatie achterblijft?
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
const {world_recruitment:R,core_players:P}=await engine();
const folder=process.argv[2];
const load=(year,day)=>deserialize(gunzipSync(readFileSync(join(folder,'before-'+year+'-'+day+'.v8.gz'))));
for(const [id,year,first,office] of [['p19nxo09-3',2,'c123','c108'],['p1djptbq-2',1,'c98','c125'],['p239vpq-2',2,'c211','c185']]){
 const {build,w:opening}=load(year,27);
 const initial=opening.teams[first].roster.find(p=>p.id===id);
 assert.ok(initial&&initial.school29);
 const publicData=p=>({minutes:p.life20?.min||0,goals:p.life20?.goals||0,appearance:p.market28??null,usage:p.mood17?.recent||[],caps:p.caps15||0});
 for(const d of [164,172]){
  const {w,build:match}=load(year,d);
  assert.equal(build,match);
  const find=Object.values(w.teams).filter(t=>t.roster.some(x=>x.id===id));
  assert.equal(find.length,1);
  const team=find[0],player=team.roster.find(x=>x.id===id);
  const copy=structuredClone(player);
  for(const key of ['min','goals'])copy.life20[key]=initial.life20?.[key];
  copy.market28=initial.market28;copy.mood17.recent=initial.mood17?.recent;copy.caps15=initial.caps15;
  assert.equal(P.overall(player),P.overall(copy));
  assert.deepEqual(publicData(copy),publicData(initial));
  const buyers=Object.values(w.teams).filter(t=>t!==team);
  const visible=p=>buyers.filter(t=>R.known42(w,t,p,team)).map(t=>t.id);
  const old=visible(copy),actual=visible(player);
  const gained=actual.filter(x=>!old.includes(x)),lost=old.filter(x=>!actual.includes(x));
  console.log(JSON.stringify({build,id,name:player.name,year,day:d,team:team.id,loan:player.loan?.owner,
    office,old:publicData(copy),observed:publicData(player),buyers:buyers.length,prior:old.length,after:actual.length,
    previousClub:[old.includes(office),actual.includes(office)],gained,lost,
    strength:P.overall(player),formerSignal:R.signal42(w,copy,team),signal:R.signal42(w,player,team)}));
 }
}
