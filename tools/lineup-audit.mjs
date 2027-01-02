// Test-worker observer only. Read both actual starting fives before any
// substitution, transfer or training. Never replay a decision to infer it.
import assert from 'node:assert/strict';
import {writeFileSync,renameSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const round=n=>Math.round(n*1000)/1000;

export function observeLineups({players,tactics,deals,duty,depth331=false},rows=new Map(),absences=new Map()){
  // Both sequential and pooled matches pass through this method on the
  // calendar thread. Save scalar observations outside the game object.
  const opening=tactics.opening18;
  // Count every contracted professional once at the owner and once at
  // the current employer. Reading raw rosters avoids building the live
  // loan cache or attaching an employer record during a match.
  function depth(w,t){
    if(!depth331)return {};
    const away=[];
    function borrowed(a,id){
      for(const p of a)if(p.loan?.owner===t.id){
        assert(p.contract>0&&p.coverSlot==null&&t.id!==id);
        away.push({id:p.id,at:id,rating:players.overall(p)});
      }
    }
    for(const club of Object.values(w.teams))borrowed(club.roster,club.id);
    for(const n of Object.values(w.globe20?.nations||{}))if(n.employer42)borrowed(n.depth21||[],n.employer42.id);
    const present=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
    const own=present.filter(p=>!p.loan).map(p=>players.overall(p)).concat(away.map(p=>p.rating));
    return {away,owned:own.length,ownedFive:own.length<5?null:mean(own.sort((a,b)=>b-a).slice(0,5))};
  }
  if(deals?.match20){
    const commit=deals.match20;
    deals.match20=function(w,f,teams,played){
      if(f.forfeit14)absences.set(f.id,teams.map(t=>{
        const club=w.teams[t.id],who=club||t;
        return {id:t.id,name:t.name,cash:club?.cash,...(club?depth(w,club):{}),roster:who.roster.map(p=>({
          id:p.id,name:p.name,contract:p.contract,owner:p.loan?.owner,...(depth331?{rating:players.overall(p)}:{}),
          injury:p.injuredUntil,suspension:p.suspended20,duty:!!club&&!!duty?.awayOnDuty(w,p),
          fit:p.fit,available:t.roster.some(r=>r.id===p.id)
        }))};
      }));
      return commit.apply(this,arguments);
    };
  }
  function lineup(w,m,s){
    const t=m.teams[s],club=w.teams[t.id],on=m.on[s];
    const entries=t.roster.map((p,i)=>({
      id:p.id,name:p.name,age:p.age,rating:players.overall(p),fit:round(p.fit),owner:p.loan?.owner||t.id,minutes:0,
      effective:players.overall(players.effective12(p)),start:on.includes(i),
      rested:t.line14?.rest?.includes(p.id)||false
    }));
    const first=entries.filter(p=>p.start);
    assert.equal(first.length,5);
    const unavailable=club.roster.filter(p=>!entries.some(e=>e.id===p.id)).map(p=>({
      id:p.id,name:p.name,age:p.age,rating:players.overall(p),...(depth331?{owner:p.loan?.owner||t.id}:{}),injured:p.injuredUntil>w.day,suspended:p.suspended20>w.day,duty:!!duty?.awayOnDuty(w,p)
    }));
    return {
      club:club.id,name:club.name,division:club.division+1,coach:t.boss20?.id,coachName:t.boss20?.name,manager:t.manager,
      opening:m.open18?.[s]?.name,registered:club.roster.length,
      ...depth(w,club),top:players.quality(club),available:players.quality(t),
      starting:mean(first.map(p=>p.rating)),effective:mean(first.map(p=>p.effective)),
      fit:round(mean(first.map(p=>p.fit))),bench:entries.length-first.length,entries,unavailable
    };
  }
  tactics.opening18=function(w,f,m){
    const match=opening(w,f,m);
    if(f.type!=='intl'){
      rows.set(f.id,{year:w.year,teams:[lineup(w,match,0),lineup(w,match,1)]});
    }
    return match;
  };
  if(deals){
    const record=deals.record20;
    deals.record20=function(w,t,p,f,m,s,i,minutes){
      const team=rows.get(f.id)?.teams[s];
      const entry=team?.entries.find(x=>x.id===p.id);
      if(!entry)return record.apply(this,arguments);
      entry.minutes=minutes;
      entry.goals49=m?.playerEvents?.[s]?.[i]?.goals||0;
      // Track the actual bonus entry at its payer, including a parent
      // club during a loan. An external book is outside this sample.
      const owner=w.teams[p.loan?.owner||t.id],before=owner?.flows?.bonus||0;
      const result=record.apply(this,arguments);
      entry.bonus49=owner?round(before-(owner.flows?.bonus||0)):null;
      return result;
    };
  }
  function finish(w,dir,build){
    const games=[],results=[];
    for(const f of w.fixtures)if(f.sc){
      results.push({id:f.id,day:f.day,h:f.h,a:f.a,type:f.type,code:f.code,stage:f.stage,sc:f.sc,
        withdrawn:f.withdrawn22,forfeit:f.forfeit14,winner:f.winner,prizes:f.prizes,gate:f.gate,attendance:f.attendance,
        absence:absences.get(f.id),sales:f.sales9,injuries:f.injuries21,capacity:f.capacity,stats:!!f.stats,shots:f.stats?.map(s=>s[2]),xg:f.expected,goals:f.goals?.length,
        tie:f.tie21,changes:f.changes});
    }
    writeFileSync(dir+'/duels-'+w.year+'.json.gz',gzipSync(JSON.stringify({year:w.year,build,results})));
    let missing=0,forfeits=0;
    for(const f of w.fixtures){
      if(f.type==='intl'||!f.sc)continue;
      if(f.forfeit14){forfeits++;continue}
      const record=rows.get(f.id);
      // A run resumed with --audit may have started without diagnostics.
      if(!record){missing++;continue}
      assert.equal(record.year,w.year);
      assert.deepEqual(record.teams.map(t=>t.club),[f.h,f.a]);
      games.push({id:f.id,day:f.day,type:f.type,score:f.sc,quick:!!f.quick13,teams:record.teams});
    }
    const summary={recorded:games.length,missing,forfeits};
    const report={build,seed:w.seed,year:w.year,perHalf:w.perHalf,...summary,games};
    const path=dir+'/season-'+w.year+'-lineups.json.gz',tmp=path+'.'+process.pid;
    writeFileSync(tmp,gzipSync(JSON.stringify(report)),{flag:'wx'});
    renameSync(tmp,path);
    rows.clear();absences.clear();
    return summary;
  }
  return {rows,absences,finish};
}
