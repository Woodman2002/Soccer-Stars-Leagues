// ui/navigation.js
const modUiNavigation=(()=>{
const paths={
 Overzicht:'M3 11 12 3l9 8 M5 10v11h5v-6h4v6h5V10',
 Selectie:'M3 21v-2a6 6 0 0 1 12 0v2 M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M16 6a4 4 0 0 1 0 7 M17 15a5 5 0 0 1 4 5',
 Kalender:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18 M7 15h3 M13 15h3',
 Transfers:'M3 7h17l-4-4 M20 17H3l4 4 M20 7l-4 4 M3 17l4-4',
 Competities:'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v3a4 4 0 0 0 5 4 M17 5h4v3a4 4 0 0 1-5 4 M12 14v5 M7 21h10',
 Bestuur:'M3 9l9-6 9 6z M5 12v6 M10 12v6 M15 12v6 M20 12v6 M3 21h18'
};
function icon(name){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}

return {icon};
})();
