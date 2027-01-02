// ui/motion.js
const modUiMotion=(()=>{
const query='(prefers-reduced-motion: reduce)';
// Chromium kan bij het uitlezen van matches een nog wachtende wijziging
// verwerken. Lees de huidige stand daarom via een andere MediaQueryList
// dan die voor de meldingen, ook vlak voor de eerste filmbeeldjes.
const state=matchMedia(query),events=matchMedia(query);
let preference;
try{preference=localStorage.getItem('ssl-motion')}catch{}
const quietMotion=()=>preference==='quiet'||state.matches;
function toggleMotion(reset=false){
 preference=reset||preference==='quiet'?'system':'quiet';
 refreshMotion();
 try{localStorage.setItem('ssl-motion',preference);return true}catch{return false}
}
function refreshMotion(){document.documentElement.classList.toggle('quiet-motion',quietMotion())}
events.addEventListener('change',refreshMotion);refreshMotion();

return {quietMotion,toggleMotion,onSystemChange:fn=>events.addEventListener('change',fn),forced:()=>preference==='quiet'};
})();
