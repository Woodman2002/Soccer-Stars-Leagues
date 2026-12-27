// Herlees uitsluitend twee bewaarde ochtenden uit de onderbroken zesde proef.
// Los de al ingediende keuze op in het geheugen. Geen kalender of nieuwe markt.
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_abroad:B,world_market:M,world_recruitment:R}=await engine();
const source=process.argv[2]||'../Onderzoek-2.44/poging6/sim-23901-20';
const worker='5eadd4c02d788bdf86a56567c440913684cc6cb67c364848944e209765497ad6';
for(const [d,club,id] of [[98,'c23','pgc49cr-3'],[105,'c23','pgc49cr-3'],[105,'c231','pgc49cr-3']]){
 const {build,w}=deserialize(gunzipSync(readFileSync(join(source,'before-1-'+d+'.v8.gz'))));
 assert.equal(build,worker);
 const old=w.preBids42.find(x=>x.to===club&&x.id===id);
 assert.equal(old.due,d);
 const s=w.teams[old.from],t=w.teams[club],p=s.roster.find(a=>a.id===id),cash=t.cash;
 const outcome=M.resolvePre42(w).get(p.id);
 assert.equal(outcome.choice,'wait');
 // De volgende ochtend is geen nieuwe simulatie. De lonen en selectie
 // zijn dezelfde als bij deze uitspraak. Alleen de dagindex verschuift.
 w.day++;
 const candidate=()=>R.preCandidate42(w,t,s,p,R.report9(w,t,p),R.recruitmentNeed(t,R.view14(w,t)))?.bid;
 const memory=t.preReply44,retry=candidate(),prior=M.preReply44?.(w,t,s,p,old);
 delete t.preReply44;
 const withoutMemory=candidate();
 if(memory)t.preReply44=memory;
 assert.equal(t.cash,cash);
 assert.equal(M.agreement14(w,p),null);
 assert.ok(withoutMemory);
 const review=M.preReply44?.(w,t,s,p,withoutMemory);
 if(review)assert.equal(!!retry,review.improved);
 console.log(JSON.stringify({d,club:t.name,player:p.name,answer:outcome.reason,old,prior,withoutMemory,review,retry:retry||null}));
}
