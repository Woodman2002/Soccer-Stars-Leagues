# Kan een AI-club zelf een huurclub benaderen?

**Op rekenkern `dc51b0a8` ontbreekt de gerichte eerste stap van de verhuurder.** Als trainer kun je één speler rechtstreeks bij een geschikte club plaatsen, ook zonder advertentie, partner of eerdere waarneming door de huurder. De computer kan die huur als kandidaat-huurder beoordelen. Als verhuurder kan hij zelf adverteren, wachten op een aanvraag, een koop- of huurvoorstel afwegen en een antwoord uitstellen. Hij zoekt in deze versie zelf geen afzonderlijke huurder voor die speler. Dit is een concreet verschil voor [12-03](../../../werkopdracht.md#L1451), [H-M15](../../../werkopdracht.md#L1601) en [40-03](../../../werkopdracht.md#L4442). Laat deze deelvraag open.

## Wat je zelf kunt proberen

Open **Selectie → speler → Huurclubs zoeken**. Laat *Aanbieden voor verhuur* ongemoeid. Kies het loonaandeel, de koopvorm en een club onder *Geïnteresseerde clubs*. Bekijk de verwachte plek en de afspraken. Bij *Verhuur bevestigen* volgt een nieuwe beoordeling. Bij akkoord gaat de huur meteen in. De bestemming is een keuze uit clubs met voorlopige belangstelling. Je kunt geen willekeurige club dwingen of via deze knop een voorstel dagenlang bij haar laten liggen.

In een nieuwe carrière bij Manchester City met startwaarde 23901 geeft Jarell Cooper op dag 0 bij 50% loon en zonder koopoptie 25 mogelijke clubs. Real Betis accepteert in deze proef € 1.631.000 huursom en een speelafspraak van 64%. Een andere trainer of carrière kan andere voorwaarden geven. De proef gebruikte de spelfuncties. De bediening is nagelezen in de [trainerroute](../../../../src/ui/career/acties.js#L943) en het [eigenaarskantoor](../../../../src/ui/career/inschrijving.js#L258).

## Dezelfde speler en staf aan beide kanten

Voor de rolvergelijking begint een afzonderlijke wereld zonder werkgever met dezelfde startwaarde. In kopieën wisselt alleen wie het kantoor bestuurt. Daardoor blijft de werkelijke staf gelijk. City heeft negen spelers, Betis acht. De verwachting voor Cooper is ongeveer 338 minuten bij City en 1.259 van 1.260 mogelijke minuten bij Betis. Dit is een sportieve reden om contact te overwegen. De gerealiseerde speeltijd is onbekend.

| Proef op de openingsdag | Uitkomst |
|---|---|
| City kiest als verhuurder, 50% loon, geen koopoptie | 24 voorlopige bestemmingen, waarvan 11 de speler nog niet kennen volgens `known42`. Betis staat ertussen. |
| City kiest Betis en bevestigt de voorgestelde afspraken | Cooper verhuist meteen. City ontvangt € 1.863.000, Betis betaalt dat bedrag en draagt € 14.250 van het weekloon van € 28.500. Het speeldoel is 65%. Een tweede bevestiging mislukt. |
| Alleen de beschikbare kas van Betis op nul | Dezelfde verhuur mislukt. |
| Betis vraagt als huurder precies dit pakket aan | Dezelfde afspraken en kassen. Hier is rechtstreeks de huurfunctie aangeroepen. Het [huurfilter](../../../../src/ui/market-filters.js#L58) toont een onbekende speler zonder advertentie niet vanzelf. |
| Beide clubs handelen zelf, eerst zonder contact en daarna met alleen Coopers naam | Beide keren nul voorstellen. City adverteert hem niet, Betis kent hem niet en er is geen tip. De speler en beide clubs zouden de voorwaarden van de gerichte verhuur aanvaarden. |
| Betis volgt hem via de bestaande waarnemingsfunctie | Zonder contact nog steeds nul voorstellen. Met alleen Cooper als contact kiest Betis nu zelf € 1.492.000 huursom, 75% loon en 65% speeltijd. Dit is een kandidaat voor een bod, geen getekend contract. |

Als controle liep ook één gewone dag met alle clubs zelfstandig en zonder opgegeven contact. Cooper bleef bij City. Tussen speelbare clubs liep toen één huur. Eén dag bewijst geen structurele frequentie. De ontbrekende zoekroute volgt uit de aanroepen hieronder. Het gekozen paar bewijst ook geen financieel nadeel of gemiste zekere transfer in een vrije loopbaan.

## Wie neemt het initiatief?

- **Rechtstreeks aanbieden.** [Huurclubs zoeken](../../../../src/world/loans.js#L444) bekijkt alle clubs en controleert onder meer speelkalender, toestemming van de speler, sportieve interesse en betaalbaarheid. [Bevestigen](../../../../src/world/loans.js#L469) toetst de gekozen club en de definitieve voorwaarden. De menselijke route vraagt geen eerdere waarneming. De computer maakt als verhuurder nergens zelf zo’n bestemmingskeuze.
- **Openbare lijst en bekende spelers.** De [AI-verhuurder](../../../../src/world/deals/verhuur.js#L18) weegt onder meer herstel, een eerdere verhuurbelofte en verwachte minuten. De [zoekende huurder](../../../../src/world/recruitment.js#L2666) verdeelt zijn contacten. Op de [gesprekslijst](../../../../src/world/deals/verhuur.js#L71) komen advertenties, bekende spelers en een geldige introductie. De huurder vergelijkt ook koop en andere mogelijkheden. De [eerdere tien directe benaderingen](../huurlijst/README.md) en de [proef met PSV en Oliveira](../../../../tests/huurinitiatief49.test.mjs#L38) gaan over dit initiatief van de huurder.
- **Reactie en bedenktijd.** Een [aanvraag](../../../../src/world/loans/aanvragen.js#L181) aan de gebruiker komt van de huurder. Het aanvaarden roept óók `lend` aan. De vermelding *Verhuur* in het transactielog bewijst daarom niet wie het contact begon. Bij [bedenktijd](../reactie/bedenktijd.md) wacht de verhuurder met een antwoord op een bestaand verzoek.
- **Andere kanalen.** Een [partnertip](../../../../src/world/market/partners.js#L205) kan een onbekende jonge speler introduceren. De [verwachte kans op latere verhuur](../../../../src/world/recruitment.js#L1566) bij de aankoop van een talent levert op zichzelf geen contact op. Bij de [Belgische aanvraag voor Inter](marktkeuzes334.md#buitenlandse-verhuur) zocht de buitenlandse huurder. De omgekeerde route [naar een externe werkgever](../../../../src/world/abroad.js#L836) vereist een kantoor onder eigen beheer. Ook in dat voorbeeld ontbreekt bewijs van zelfstandig uitgaand initiatief door Inter.

## Advies voor een gerichte verbetering

De meerwaarde is het grootst bij een concrete ontwikkelkans, een eerder uitgesproken verhuurwens of reële loondruk. Het verschil is belangrijk voor gelijke toegang. Er is geen bewijs dat meer verhuur op zichzelf nodig is.

1. Laat een verhuurder bij zo’n aanleiding zelf een mogelijke bestemming overwegen op basis van openbare minuten, bezetting en eigen kennis. Laat hem ook kunnen afzien van contact. Vermijd een dagelijkse volledige doorrekening van elke speler bij alle clubs. Gebruik dezelfde beoordeling van een gekozen bestemming als bij *Huurclubs zoeken*.
2. Geef de benaderde club het voorstel van die verhuurder voor die ene speler. Een privéaanbod mag de onbekende naam voor dat gesprek ontsluiten. Het geeft geen openbare vermelding, voorkeurspositie of inzage in interne gegevens. Laat de huurder het voorstel in zijn bestaande afweging met alternatieven meenemen. Een automatische aanroep van `lend` namens de gebruiker zou zijn beslisrecht passeren.
3. Bewaak dezelfde ruimte voor overleg en dezelfde beslismomenten bij beide rollen. De huidige handmatige bestemmingslijst beoordeelt veel clubs tegelijk. Een tijdslimiet alleen voor AI-clubs zou dat informatieverschil vergroten. Maak de snelle interessepeiling en de bespreking van concrete voorwaarden onderscheidbaar. Toets een eventueel antwoordmoment voor beide richtingen, inclusief weigering, verloop, eerder verkocht, wisseling van kantoor en opnieuw laden.
4. Toets eerst bij één vast paar de speler, het geld en de rechten na omkering van de rol. Laat daarna de verhuurder zonder opgegeven speler of bestemming zelf kiezen. Registreer vóór de reactie wie het initiatief nam, welke aanleiding bestond en welke alternatieven vervielen. Kijk ook naar afwijzingen, herhalingen, de eigen bank en werkelijk gespeelde minuten. Een doelpercentage voor verhuur is hiervoor overbodig.

<details>
<summary>Herhaal de korte controle vanuit de projectmap</summary>

De meting gebruikt de bestaande bundel zonder bestanden te schrijven. Bedragen in de uitvoer zijn in duizenden euro’s. Alleen voor de gecontroleerde vergelijking wordt de daglijst leeg of met één naam gevuld. De laatste regel doorloopt één gewone dag in een verse kopie.

```sh
SSL_SITE=../scratch/controle327/zeker335/dist/site node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
const name='world/game-worker.js',site=process.env.SSL_SITE;
const worker=file(site+'/'+name);
assert.equal(createHash('sha256').update(worker).digest('hex'),
 'dc51b0a8fe78963fa1510424fb2ef1d75de035af49df4d80fd7a4ab0fe04a5bc');
const keys=JSON.parse(file(site+'/../../src/bundles.json'))[name];
const names=keys.map((f,i)=>'module'+i+' as '+f.split('.')[0].replace(/[/-]/g,'_'));
globalThis.self={};
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_prices:P,world_market:M,core_players:Q}=await import(
 'data:text/javascript;base64,'+Buffer.from(worker+'\nexport {'+names.join(',')+'};\n//# sourceURL=toets335.js').toString('base64'));
const start=C.createWorld(null,23901);
const parent='c35',receiver='c105',id='peaxsjl-6',share=.5;
function desks(club=null){
 const w=structuredClone(start);
 if(club){ w.club=club;w.unemployed20=false; }
 const s=w.teams[parent],b=w.teams[receiver],p=s.roster.find(a=>a.id===id);
 assert(!D.listedLoan49(w,s,p)&&!R.known42(w,b,p,s)&&!M.partners49.mutual49(w,b,s));
 return {w,s,b,p};
}
function ask({w,s,b,p},contact){
 const depth=R.bidDepth44(w,b,R.view14(w,b)),need=R.recruitmentNeed(b,depth);
 const options={seen:new Set(contact?[id]:[]),choices:[],pledged:new Set(),held:0,heldPay:0};
 return D.loanSearch42(w).shortlist(b,depth,need,options);
}
const {w,s,b,p}=desks(parent);
const {proposed}=L.offer27(w,s,b,p,share,false,null,1);
const list=L.loanDestinations(w,id,share,false);
console.log(s.name,p.name,b.name,list.length,list.filter(x=>!R.known42(w,x.t,p,s)).length,Q.wage(p));
const before=[s.cash,b.cash];
assert.equal(list.find(x=>x.t===b).fee,1863);
assert.ok(L.lend(w,id,b.id,share,false,proposed));
assert.ok(!L.lend(w,id,b.id,share,false,proposed));
console.log('Verhuur',p.loan.fee,p.loan.share,p.loan.pact27.goal,s.cash-before[0],b.cash-before[1]);
const poor=desks(parent);
poor.b.cash=0;
console.log('Kas op nul',L.lend(poor.w,id,receiver,share,false,proposed));
const a=desks(),x=desks(receiver);
assert.ok(L.offer27(a.w,a.s,a.b,a.p,share,false,proposed,0).ok);
console.log('Geen contact, wel naam',ask(a,false).length,ask(a,true).length);
assert.ok(L.borrow(x.w,parent,id,share,false,proposed));
assert.deepEqual(x.p.loan.pact27,p.loan.pact27);
assert.deepEqual([x.s.cash,x.b.cash,x.p.loan.fee],[s.cash,b.cash,p.loan.fee]);
const depth=R.view14(a.w,a.b),need=R.recruitmentNeed(a.b,depth);
P.follow28(a.w,a.b,a.p,depth.plan,R.recruitScore(a.b,R.report9(a.w,a.b,a.p),0,need),need.attr);
assert.ok(R.known42(a.w,a.b,a.p,a.s));
console.log('Na volgen',ask(a,false).length,ask(a,true).map(m=>[m.fee,m.share,m.pact.goal]));
const v=L.review42(start,start.teams[parent],start.teams[receiver],start.teams[parent].roster.find(a=>a.id===id)).pathway;
console.log('Minuten',Math.round(v.minutesHome),Math.round(v.minutesAway),v.possible);
const own=C.createWorld(parent,23901),city=own.teams[parent],betis=own.teams[receiver];
const q=city.roster.find(a=>a.id===id);
const clubs=L.loanDestinations(own,id,share,false);
console.log('Eigen start',D.controls42(own,city),L.advertised49(own,city,q),R.known42(own,betis,q,city),
 clubs.length,clubs.find(x=>x.t===betis)?.fee,L.lend(own,id,receiver,share,false),q.loan?.pact27.goal);
const open=desks();
C.advance(open.w,{until:0,stop:false});
console.log('Dag',open.w.day,'nog bij',open.s.name,open.s.roster.includes(open.p),
 'huur',open.p.loan?.owner,'aanvragen',(open.w.rentRequests49||[]).length,
 'binnenlandse huur',Object.values(open.w.teams).flatMap(t=>t.roster.filter(p=>p.loan&&open.w.teams[p.loan.owner])).length);
JS
```

</details>
