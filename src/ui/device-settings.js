// ui/device-settings.js
const modUiDeviceSettings=(()=>{
const {btn,toast,options}=modUiShared;
const sound=modUiAudio,shot=modUiShotInput,motion=modUiMotion;
const label=on=>on?'aan':'uit';
const chapters49=()=>[
  ['Richt met één vinger','<p>Tik op een eigen schijfje, trek terug en laat los. Verder trekken geeft meer kracht en een langere lijn. Schuif terug tot de pijl verdwijnt om te annuleren. De tijd loopt door. In het pauzemenu kun je de gevoeligheid instellen. Bij een hoge gevoeligheid trek je minder ver voor dezelfde kracht. De maximale kracht blijft gelijk.</p>'],
  ['Richten met twee vingers',''+modUiShotInput.aimHelp+'<p>Je kunt ook één vinger op de schijf houden en met de andere elders trekken. Til ook dan eerst de tweede vinger op om verder te richten en laat de eerste los om te schieten. Bij de boarding kun je na het selecteren ook ergens anders op het veld beginnen te slepen.</p>'],
  ['Lees de tweede bal',modUiShared.fieldKey49+'<p>De rechte streep geeft de richting van je schijfje aan. Hoe langer de streep, hoe hoger de startsnelheid. Kracht en fitheid bepalen het maximum. Precisie bepaalt hoe fijn je kunt richten. Bereik laat zien hoe ver je schijf zonder botsing zou glijden. 50% is een half veld. De vijf spelers op het veld bepalen samen je bedenktijd. De hoek na een botsing schat je zelf in. Tik op een tegenstander voor zijn kwaliteiten.</p><details class="fold12"><summary>Wanneer is wisselen zinvol?</summary><p>Een schot of een botsing kost fitheid. Conditie bepaalt hoe lang een speler dat volhoudt. Zonder inspanning blijft zijn fitheid gelijk. Bij vermoeidheid nemen zijn kracht, precisie en bijdrage aan de bedenktijd af. Zijn massa blijft gelijk.</p><p>Vergelijk in het wisselmenu wat je basisspeler nu kan met de kwaliteiten van een invaller. Een fitte reserve brengt direct zijn eigen kracht en precisie mee.</p></details><details class="fold12"><summary>Herstel en ontwikkeling</summary><p>Kijk in Selectie bij Fitheid voor het medisch advies en de recente belasting. Een speler kan alweer mogen spelen terwijl zijn conditie en fitheid nog achterblijven. Ook een invalbeurt bij de nationale ploeg telt mee.</p><p>Bij Groei kun je zijn ontwikkeling volgen en extra training plannen. Een individueel blok duurt vier weken. De staf kan sessies overslaan voor rust of herstel. De prognose van de scout kan veranderen, ook nadat de speler de schatting voorbij is.</p></details>'],
  ['Speel in twee helften','<p>De klok loopt tijdens het richten en tijdens elk schot. Standaard speel je twee helften van twee minuten. Bij 45:00, 90:00 en in de verlenging bij 105:00 en 120:00 wordt een lopend schot volledig uitgespeeld. Ook na meerdere kaatsen telt een doelpunt zodra de hele bal over de lijn is. De tijdbalk telt de seconden van je vijf veldspelers bij elkaar op. Als de balk leeg is, gaat de beurt over. Tik nogmaals op een speler om de selectie op te heffen. Gaat de bal vanuit de aftrap meteen in een van beide doelen, dan krijgt de tegenstander de aftrap bij dezelfde stand. Je kunt via je eigen net kaatsen. Alleen als het midden van de schijf na de zet achter je eigen doellijn ligt, komt de schijf terug op een vrije plek op de eigen helft.</p>'+modUiStatistics.goalHelp42+''],
  ['Bewaar je positie','<p>Bij een wissel komt de invaller op dezelfde plek. Je mag per team twee spelers wisselen in de hele wedstrijd, inclusief rust en verlenging. Tijdens je eigen beurt kan dit vóór je schot. De bedenktijd verandert pas bij je volgende beurt. Bij ernstige uitval telt een noodwissel mee. Zonder wissel speel je verder met minder spelers. In de rust kun je de posities van je spelers vrij aanpassen.</p>'],
  ['Opstellingen','<p>Maak je eigen opstelling bij Tactiek of direct voor een los duel. Stippellijnen tonen vrije routes tussen je eigen schijven naar de middenstip. Bereik, precisie, de tegenstander en de echte balpositie kunnen de zet veranderen. Sleep een schijf of tik twee spelers aan om ze van plek te laten ruilen. Bewaar een variant met of zonder voorkeursspelers. Kies Als startopstelling om met deze vijf te beginnen. Met de ster markeer je een favoriet.</p><p>Tik onder Tactiek op een opstelling om die klaar te zetten voor de volgende aftrap na een geldig doelpunt of bij een nieuwe helft. Je bedenktijd loopt door. Met Plan wissen trek je de keuze in. Na een doelpunt kun je via Opstelling voor aftrap direct nog een andere kiezen. Van formatie veranderen kost geen wissel.</p>'],
  ['Verlenging en strafschoppen','<p>Bij een gelijke totaalscore in een knock-outduel volgen twee extra helften van vijftien voetbalminuten. Kies je bij een los duel voor Golden Goal, dan beslist het eerste geldige doelpunt in de verlenging de wedstrijd. Blijft het na de verlenging gelijk, dan volgt bij beide spelvormen een strafschoppenserie. Je kunt bij Spelvorm ook direct voor strafschoppen kiezen.</p><p>Beide teams nemen maximaal vijf strafschoppen zolang de serie nog open is. Daarna beslist het eerste ongelijke paar. Pas als alle inzetbare veldspelers hebben geschoten begint hun volgorde opnieuw.</p>'],
  ['Spelen, kijken en simuleren','<p>In een carrière of eigen competitie kies je per wedstrijd. Wil je na een paar beurten de computer laten verder spelen? Kies in de pauze <b>Opslaan en naar club</b> en dan <b>Simuleren</b>. De stand en gespeelde zetten blijven staan. De computer speelt het duel uit. Je kunt het daarna niet meer overnemen.</p><p>Heeft een andere trainer de leiding bij je eigen club? Dan kun je live kijken of simuleren. De trainer kiest de spelers en de zetten. Ben je zelf de trainer, dan kun je zelf spelen.</p><p>In een landentoernooi kun je alleen vóór de aftrap simuleren. Na uitschakeling kun je de volgende ronden volgen. In een los duel en de Vriendenbeker speel je de partij zelf uit. Bij Samen spelen geef je het toestel door.</p>'],
 ];
function handbook(){
 return '<label>Kies een onderwerp<select id="helpTopic">'+options(chapters49().map(([title],i)=>[i,title]),0)+'</select></label><div id="helpBody" aria-live="polite"></div>';
}
function bindHandbook(){
 const picker=document.getElementById('helpTopic'),body=document.getElementById('helpBody');
 const sections=chapters49();
 picker.onchange=()=>{body.innerHTML=sections[picker.selectedIndex][1]};
 picker.onchange();
}
function status(){
 return (!sound.soundOn()?'Alle geluid is gedempt. Je volumes blijven bewaard. ':
   sound.crowdLabel()==='uit'?'Publiek uit dempt ook clubgeluid. ':'')+
  (!motion.forced()?'Je apparaat '+(motion.quietMotion()?'beperkt beweging.':'staat beweging toe.'):'Beweging is beperkt.');
}
motion.onSystemChange(()=>{
 const el=document.querySelector('#deviceSettings .deviceStatus');
 if(el)el.textContent=status();
});
function controls(input){
 return '<div class="deviceButtons">'+btn('sound','Geluid '+label(sound.soundOn()))+
  btn('effects','Effecten '+sound.effectsLabel())+btn('terrace','Publiek '+sound.crowdLabel())+
  (sound.songsAvailable()?btn('clubSongs','Clubgeluid '+label(sound.songsOn())):'')+
  btn('motion','Minder beweging · '+(motion.forced()?'altijd':'systeem'))+
  (input?shot.preferences():'')+'</div>'+
  '<p class="deviceStatus" role="status">'+status()+'</p>';
}
function panel(input=true){
 return '<section id="deviceSettings" data-input="'+Number(input)+'"><h3>Instellingen op dit apparaat</h3>'+
 '<div id="deviceValues">'+controls(input)+'</div><details><summary>Wat verandert er?</summary>'+
 '<p>Geluid dempt alles. Bij Effecten (fluit en botsingen) en Publiek wissel je tussen normaal, uit en zacht. Clubgeluid volgt het volume van het publiek.</p>'+
 '<p>Sommige clubs hebben eigen liederen. Bij wedstrijden met kaartverkoop kun je ook het uitvak horen. De goaltune hoort bij de thuisclub. Download of herstel ze via Clubliederen op het startscherm. Zonder die bestanden kun je gewoon spelen.</p>'+
 '<p>Minder beweging beperkt onder meer de animatie bij een doelpunt. Kies systeem om de voorkeur van je apparaat te volgen. De bal beweegt even snel.</p>'+
 (input?'<p>Bij hoge gevoeligheid trek je korter voor dezelfde kracht. Laag geeft meer ruimte om te doseren. De maximale kracht verandert niet. Houd tijdens het richten een tweede vinger op de schijf om de hoek fijner af te stellen.</p>'+
 (shot.canVibrate?'<p>Trillingen geven korte signalen bij je schot, botsingen en goals als je apparaat dit toestaat.</p>':'<p>Deze browser biedt geen trillingen aan.</p>'):'')+
 '</details><details id="deviceDefault"><summary>Standaardwaarden herstellen</summary>'+
 '<p>Geluid en clubgeluid aan, beide volumes normaal, beweging volgens het systeem, gevoeligheid normaal en trillingen uit. Je carrières, meldingen en opstellingen blijven bewaard.</p>'+
 btn('resetDevice','Herstel deze instellingen')+'</details></section>';
}
const actions={
 sound:sound.toggleSound,terrace:sound.cycleCrowd,effects:sound.cycleEffects,
 clubSongs:sound.toggleSongs,motion:()=>motion.toggleMotion(),
 sensitivity:()=>shot.changePreference('sensitivity'),haptics:()=>shot.changePreference('haptics'),
 resetDevice:()=>[sound.resetSound(),motion.toggleMotion(true),shot.resetControls()].every(Boolean)
};
function change(key,button){
 if(!Object.hasOwn(actions,key))return false;
 const el=button.closest('#deviceSettings');
 if(!el)return false;
 const saved=actions[key]();
 const area=el.querySelector('#deviceValues');
 area.innerHTML=controls(el.dataset.input==='1');
 if(key==='resetDevice'){
  const details=el.querySelector('#deviceDefault');
  details.open=false;
  details.querySelector('summary').focus();
  if(saved)toast('Instellingen hersteld');
 }else{
  area.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true});
 }
 if(!saved)toast('Niet alles kon worden opgeslagen. Controleer je keuzes bij het volgende bezoek.');
 return true;
}
return {panel,change,handbook,bindHandbook};
})();
