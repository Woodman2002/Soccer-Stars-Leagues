// node tools/koopruimte45.mjs [map met de afgesloten waarnemingen uit poging 11]
// Drie losse, alternatieve ramingstoetsen. Geen overdracht of doorspoelactie.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
const {world_deals:D,world_prices:P,world_recruitment:R,world_market:M,world_finance:F,world_loans:L,world_licence:V,core_players:A}=await engine();
const folder=process.argv[2]||'../Onderzoek-2.44/poging11/sim-23901-20';
const source='1254722231b76f74a792aa25481f7b659355ffb2b57a61ce94607b6df1a0b00e';
const result={source,site:createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex'),players:[]};
const versions={
 19:'55c08fad03119c9262275464b1c59678cf6d0285be51d80e98a04c6b2465833a',
 26:'136939b366654a8b80b2e38bc37fc92d612af1f9377aa82e1752204440f1548f',
 35:'f884e5a0336976f95df2f8c115185fbd9d723498c11bfa31edf5b6a2bc3c6018'
};
for(const day of [19,26,35]){
 const raw=file(folder+'/before-5-'+day+'.v8.gz');
 if(createHash('sha256').update(raw).digest('hex')!==versions[day])throw Error('Onverwachte voorstand S5 d'+day);
 const {build,w}=deserialize(gunzipSync(raw));
 if(build!==source||w.day!==day||w.year!==5)throw Error(build);
 const targets=[];
 for(const seller of Object.values(w.teams)){
  if(!seller.pending22||seller.insolvent22||w.registered42!==w.year)continue;
  const games=w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&(f.h===seller.id||f.a===seller.id));
  const liable=D.recoverySale11(w,seller);
  for(const p of seller.roster){
   const eligible=D.canRelease11(w,seller,p),gap=D.releaseRisk42(w,seller,p),open=D.sellerOpen11(w,seller,p),combined=D.combinedSale42(w,seller,p),closed=P.closed17(w,seller,p);
   const pos=P.position(w,seller,p),quote=P.terms28(w,seller,p),expires=P.clause28(p);
   const row={s:w.year,d:w.day,club:seller.id,naam:seller.name,speler:p.name,id:p.id,
    contract:p.contract,optie:!!p.terms20?.extend,duels:games.length,schuld:liable,achterstand:(seller.salaryDue22||0)+(seller.playerDue11||0),
    kas:seller.cash,aantal:seller.roster.length,niveau:A.overall(p),waarde:A.value(p),weekloon:p.week17,
    eerder:p.available20===w.year,publiek:pos.listed,actief:M.activeSale42(w,seller,p),afspraak:M.agreement14(w,p)?.to,
    ...gap,positie:pos.starter,vervang:quote.replace,vraag:quote.ask,bodem:quote.floor,
    afkoop:Number.isFinite(expires)?expires:0,recht:eligible,open,combined,closed};
   result.players.push(row);
   if(!['c164','c29'].includes(seller.id))continue;
   Object.assign(row,{bekend:0,overwogen:0,prijs:0,akkoord:0,begroting:0,voorbeelden:[]});targets.push({p,seller,row});
  }
 }
 // Elke mogelijkheid wordt los getoetst. Dit zijn geen uitgebrachte
 // biedingen. Ook een financieel haalbare optie kan sportief afvallen.
 for(const t of Object.values(w.teams)){
  if(!R.mandate14(w,t)||t.insolvent22||t.pending22||V.banned(t,w.year)||D.controls42(w,t)||L.availablePlaces(w,t)<=0)continue;
  const book=F.liveOffers44(w,t),d=w.day<=26?R.view14(w,t):R.opening14(w,t);
  const need=R.recruitmentNeed(t,d);
  for(const {p,seller:s,row}of targets){
   if(t===s||D.linked21(w,t.id,s.id)||!R.known42(w,t,p,s))continue;
   row.bekend++;
   if(P.closed17(w,s,p,t))continue;
   const report=R.report9(w,t,p),sport=R.recruitScore(t,report,0,need);
   if(!(sport>0))continue;
   row.overwogen++;
   const limit=P.ceiling28(w,t,report,d,need),ask=P.askingPrice(w,s,p,0,t);
   const first=P.openingFee42(w,t,p,s,report,d,ask,limit).fee;
   const best=R.payment42(w,t,s,p,{first,ask,limit,split:false,alternate:false},({fee,now},review)=>{
    row.prijs++;
    const deal=D.aiDeal(w,t,p,s,now,0,{},fee,report,review);
    if(!deal)return;
    const valid=M.tender28(w,{buyer:t.id,owner:s.id,id:p.id,fee,deal,year:w.year,due:w.day,until:w.day});
    if(!valid||!D.combinedSale42(w,s,p,new Map([[p.id,{buyer:t,best:{seller:s,p,fee,deal}}]])))return;
    row.akkoord++;
    const {score}=R.strategy42(w,t,report,need,sport,{...book,deal,fee,now,start:w.day<=26?w.day:164});
    if(!(score>0))return;
    return {id:t.id,club:t.name,kas:t.cash,schatting:A.overall(report),score,first,limit,ask,fee,loon:deal.weekly,tekenen:deal.fee,jaren:deal.years,rol:deal.role};
   });
   if(best){row.begroting++;row.voorbeelden.push(best)}
  }
 }
}
console.log(JSON.stringify(result))
