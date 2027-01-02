// ui/career.js
// The view only sorts projections. A position in t.roster is never a player's identity.
// Changes go through careerAction, the same write lock and save flow as transfers.
// include career/selectie.js
const modUiCareer=(()=>{
const {quantity,readEuros49}=modUiShared;
let coachView22={};
const traitsLabel22={ambition:'Ambitie',loyalty:'Loyaliteit',discipline:'Professionaliteit',stubborn:'Eigenzinnigheid',pressure:'Omgaan met druk',leadership:'Leiderschap',risk:'Risico',direct:'Direct spel',security:'Zekerheid',academy:'Jeugdvertrouwen',experienced:'Ervaring waarderen',patience:'Geduld',thrift:'Spaarzaamheid',learning:'Leervermogen'};
const skillLabel22={attack:'Aanval',defence:'Verdediging',management:'Tactisch inzicht',youth:'Spelersontwikkeling',market:'Transferkennis',adapt:'Aanpassingsvermogen',social:'Spelersmanagement',finance:'Financiële kennis'};
const fixedCoach22=x=>x==null?'—':x.toFixed(2).replace('.',',');
// Scouting shows played formations only. Untried designs and the next
// kickoff decision stay private to the coach.
function repertoire18(b){
 if(!b?.id||b.id==='me')return '';
 const used=modCoreFormations.layouts18(b).filter(v=>v.uses>0).sort((a,b)=>b.uses-a.uses||b.turns-a.turns);
 const rows=used.map(v=>'<li>'+modUiSubstitutions.miniature21(v.points)+'<div><b>'+esc(v.name)+'</b>'+
  '<span>'+v.uses+'× ingezet · '+v.turns+(v.turns===1?' beurt':' beurten')+'</span>'+
  '<small>Goals '+v.gf+'–'+v.ga+' · Op doel '+v.on+'–'+v.against+'</small></div></li>').join('');
 return '<details class="book18"><summary>Gespeelde opstellingen · '+used.length+'</summary>'+
  (rows?'<small>Huidige varianten van deze trainer, ook bij vorige clubs. Cijfers voor en tegen tellen alleen zolang die vorm in gebruik was.</small><ol>'+rows+'</ol>':
  '<small>Nog geen opstellingen geregistreerd in gespeelde wedstrijden.</small>')+'</details>';
}
// Local profile navigation. Filtering the ledger never mutates the career.
// include career/prijzen.js
// include career/trainersprofielen.js
// include career/aandelen.js
// include career/toezicht.js
// include career/inschrijving.js
// include career/planning.js
// include career/clubkantoor.js
// include career/besluiten.js
// include career/overzicht.js
// include career/wedstrijdgroep.js
// include career/agenda.js
// include career/oefenduels.js
// include career/biedingen.js
// include career/spelersbod.js
// include career/voorcontracten.js
// include career/transfermarkt.js
// include career/competitie.js
// include career/loopbanen.js
// include career/jaarboek.js
// include career/records.js
// include career/scoutarchief.js
// include career/scouting.js
// include career/eigendom.js
// include career/favorieten.js
// include career/navigatie.js
// include career/financien.js
// include career/toernooien.js
// include career/trainerscontract.js
// include career/opleidingen.js
// include career/weergave.js
// include career/verwerken.js
// include career/kleedkamer.js
// include career/huur.js
// include career/clubrelaties.js
// include career/trainschema.js
// include career/ontbinding.js
// include career/acties.js
return {careerAction,getW,openCareer,resumeWorldMatch};
})();
