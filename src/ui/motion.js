// ui/motion.js
const modUiMotion=(()=>{
const system=matchMedia('(prefers-reduced-motion: reduce)');
let preference;
try{preference=localStorage.getItem('ssl-motion')}catch{}
const quietMotion=()=>preference==='quiet'||system.matches;
function toggleMotion(){
 preference=preference==='quiet'?'system':'quiet';
 try{localStorage.setItem('ssl-motion',preference)}catch{}
 refreshMotion();
}
function refreshMotion(){document.documentElement.classList.toggle('quiet-motion',quietMotion())}
system.addEventListener('change',refreshMotion);refreshMotion();

return {quietMotion,toggleMotion};
})();
