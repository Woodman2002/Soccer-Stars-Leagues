// Run after a completed or interrupted --audit. Read copies only.
// Example: node tools/trend-report.mjs dist/sim-24101-20 > dist/ontwikkeling.csv
import {readdirSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function* trendRows(dir){
  const read=name=>JSON.parse(gunzipSync(readFileSync(join(dir,name))));
  const files=readdirSync(dir).filter(name=>/^season-\d+-(opening|after-window)\.json\.gz$/.test(name))
    .sort((a,b)=>parseInt(a.slice(7))-parseInt(b.slice(7))||b.localeCompare(a));
  for(const name of files){
    const {seed,build,year,day,qualityTrends:q}=read(name);
    if(!q)continue;
    const stage=name.includes('after-window')?'after-window':'opening';
    const market=read('season-'+year+'-market-'+stage+'.json.gz');
    assert(market.seed===seed&&market.build===build&&market.year===year&&market.day===day&&market.stage===stage,
      'Meetpunten van verschillende werelden: '+name);
    const prefix=[seed,build,year,day,stage];
    for(const [group,clubs] of [['Alle clubs',q.overall],...Object.entries(q.byDivision).map(
        ([k,v])=>[k==='5'?'Wachtkamer':'Divisie '+k,v])]){
      for(const [label,key,change] of [['Beste vijf','topFive','quality'],['Selectie','squad','mean'],
        ['Bank','depth','bench'],['Spelers','players']]){
        const v=clubs[key],all=clubs===q.overall;
        const a=all?q.fromStart?.[change]:null,b=all?q.fromPrevious?.[change]:null;
        yield [...prefix,group,label,v.n,v.mean,v.sd,v.min,v.max,clubs.incomplete,
          a?.up,a?.same,a?.down,b?.up,b?.same,b?.down];
      }
    }
    for(const [label,v] of [['Alle profs inclusief vrije spelers',q.allProfessionals],['Jeugd',q.youth]])
      yield [...prefix,label,'Spelers',v.n,v.mean,v.sd,v.min,v.max];
    for(const [type,group] of [['Spelers',market.summary.players],['Trainers',market.summary.coaches]]){
      const f=group.free,c=group.changes?.counts,stay=group.changes?.continuousFree;
      yield [...prefix,'Zonder club',type,f.n,f.rating.mean,undefined,f.rating.min,f.rating.max,
        ...Array(7),f.age.mean,f.waiting.mean,f.reference.mean,f.lastPay.mean,
        c?c.workingToFree||0:null,c?c.newFree||0:null,c?c.freeToWorking||0:null,c?c.leftFree||0:null,
        stay?.up,stay?.same,stay?.down];
    }
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const dirs=process.argv.slice(2);
  assert(dirs.length,'Geef de map(pen) van de seizoensproef op');
  const columns=['Seed','Spelmotor','Jaar','Dag','Meetpunt','Groep','Maatstaf','Aantal','Gemiddelde','Spreiding',
    'Minimum','Maximum','Onvolledige clubs','Sterker sinds begin','Gelijk sinds begin','Zwakker sinds begin',
    'Sterker sinds vorig jaar','Gelijk sinds vorig jaar','Zwakker sinds vorig jaar',
    'Leeftijd','Zoekduur in jaren','Loonreferentie x € 1.000','Vorig jaarloon x € 1.000',
    'Van werk naar vrij','Nieuw vrij','Van vrij naar werk','Uit vrije groep verdwenen',
    'Doorlopend vrij en sterker','Doorlopend vrij en gelijk','Doorlopend vrij en zwakker'];
  console.log('\uFEFF'+columns.join(';'));
  for(const dir of dirs)for(const row of trendRows(dir)){
    assert(row.length<=columns.length);
    console.log(columns.map((_,i)=>typeof row[i]==='number'?String(row[i]).replace('.',','):row[i]).join(';'));
  }
}
