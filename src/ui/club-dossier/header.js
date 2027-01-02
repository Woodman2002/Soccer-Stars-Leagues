// The stand is original, offline artwork, not a purported photograph. Keep
// shirt colours in the seats even when the controls need a lighter accent.
const art={
 identity:'M3 9 12 3l9 6v11H3zM9 20v-7h6v7M2 10l10-7 10 7',
 squad:'M15 20v-2a6 6 0 0 0-12 0v2m10-13a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-4a4 4 0 0 1 0 8m1 3q4 1 4 6',
 schedule:'M4 20V10h3v10zm7 0V4h3v16zm7 0v-7h3v7z',
 honours:'M7 3h10v6a5 5 0 0 1-10 0zm0 2H3q0 7 6 7m8-7h4q0 7-6 7m-3 2v5m-4 2h8',
 prestige:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 money:'M20 5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16V8H5m16 4h-6v4h6m-4-2h.1',
 staff:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0M9 14l3 4 3-4m-3 4v3',
 ground:'M2 10q0-6 10-6t10 6q0 4-10 4T2 10zm0 0 2 8q8 4 16 0l2-8M8 14l1 5m7-5-1 5M6 11q6-3 12 0',
 seats:'M4 14V5q0-2 3-2h10q3 0 3 2v9M2 11v6h20v-6M6 17v4m12-4v4M5 13h14',
 calendar:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M8 16h2m4 0h2',
 work:'M4 20V9l8-5 8 5v11zm5 0v-6h6v6M2 20h20',
 book:'M4 4q4-2 8 1 4-3 8-1v15q-4-2-8 1-4-3-8-1zm8 1v15',
 transfers:'M3 7h17l-4-4M21 17H4l4 4',
 whistle:'M9 11h12v4h-6a6 6 0 1 1-6-4M8 15a2 2 0 1 1-1 0M9 7 7 4m7 3 2-3',
 next:'M9 5l7 7-7 7',
 badge:'M4 4l8-2 8 2v7q0 6-8 11-8-5-8-11zM8 11l3 3 5-6',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 2 4 0'
};
const icon=k=>'<svg class="symbol345" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[k]+'"/></svg>';
function stand345(t){
 const mark=esc(modUiShared.short49(t));
 return `<svg viewBox="0 0 330 155" preserveAspectRatio="xMaxYMid slice" class="stand345" aria-hidden="true" focusable="false">
 <defs>
 <linearGradient id="sky345" x2="0" y2="1"><stop stop-color="#124569"/><stop offset=".62" stop-color="#94d4ed"/><stop offset="1" stop-color="#ffe4ae"/></linearGradient>
 <linearGradient id="shade345" x2="0" y2="1"><stop stop-color="#000915" stop-opacity=".93"/><stop offset=".44" stop-color="#001120" stop-opacity=".36"/><stop offset="1" stop-color="#001120" stop-opacity=".07"/></linearGradient>
 <radialGradient id="lamp345"><stop stop-color="white"/><stop offset=".22" stop-color="white" stop-opacity=".75"/><stop offset="1" stop-color="#87dfff" stop-opacity="0"/></radialGradient>
 <pattern id="seats345" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h4v4H0Z" fill="#020914" opacity=".45"/><path d="M0 1h3v2H0z" fill="#fff" opacity=".15"/><path d="M0 3h4" stroke="#010d18" stroke-width="1"/></pattern>
 <pattern id="truss345" width="18" height="9" patternUnits="userSpaceOnUse"><path d="M0 0l9 9 9-9H0v9h18" stroke="#afc7c7" stroke-width="1.4" fill="none"/></pattern>
 <pattern id="bulb345" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="white"/></pattern>
 </defs>
 <path fill="url(#sky345)" d="M0 0h330v155H0z"/>
 <path fill="#fff" opacity=".24" d="M28 52Q110 36 141 51q25-13 43-7 38-23 89-11l57-8v13L175 58z"/>
 <g transform="translate(172 18)"><path d="M-1 0h3l2 105h-8z" fill="#42596b"/><path d="M1 0v106" stroke="#d7f0ff"/><path fill="#41556b" d="M-13 0h26v17h-26z"/><circle cy="8" r="42" fill="url(#lamp345)"/><path fill="url(#bulb345)" d="M-12 0h24v16h-24z"/></g>
 <path d="M0 88 330 14v125L0 128Z" fill="#081512"/>
 <path d="M0 85 330 11" stroke="#edf9fe" stroke-width="3"/>
 <path d="M0 89 330 15" stroke="#607076" stroke-width="4"/>
 <path d="M0 95 330 22" stroke="white" stroke-width="1.6" stroke-dasharray="14 2 4 4"/>
 <g transform="matrix(1 -.21 0 1 0 95)"><path d="M40 0h290v9H40z" fill="url(#truss345)"/><path d="M30 12h300" stroke="#456375" stroke-width="4"/></g>
 <path d="M0 111 330 40v94L0 127Z" fill="var(--club)"/>
 <g transform="matrix(1 -.116 -.28 1 0 11)"><path fill="var(--trim)" opacity=".8" d="M165 106h5v37h-5zM338 86h6v78h-6zM108 113h3v21h-3z"/><text x="188" y="139" textLength="130" lengthAdjust="spacingAndGlyphs" font-family="Barlow,sans-serif" font-size="48" font-weight="800" fill="var(--trim)">${mark}</text></g>
 <path d="M0 111 330 40v94L0 127Z" fill="url(#seats345)"/><path d="M0 89 330 26v114L0 127Z" fill="url(#shade345)"/>
 <path d="M20 121 330 124" stroke="#c3d7dd" stroke-dasharray="22 2" stroke-width="5"/><path d="M0 125 330 128v27H0Z" fill="#368245"/>
 <path d="M0 125 330 128v27H0z" fill="url(#shade345)"/><path d="M110 128 330 132m-210 14 112-16" stroke="#bce3bf" opacity=".72"/>
 <path d="M170 127v-12l36 1v12m-36-13-3 12m39-11-3 12" fill="none" stroke="white" opacity=".78"/>
 </svg>`;
}
function hero345(w,t){
 const P=modUiPrestige,info=modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id];
 const where=[P.place(t),info?.[1]].filter(Boolean).join(' · ');
 const available=t.roster?.length>=5,estimate=!w.custom&&(w.unemployed20||w.club!==t.id);
 const rating=available?modUiDesk.squadEstimate49(w,t):null;
 const value=Number.isFinite(rating)?(estimate?'≈ ':'')+fmt(rating):'–';
 const num=estimate?'Geschatte basisrating':'Basisrating';
 return '<div class="prHead">'+stand345(t)+crest(t,'club-emblem')+
  '<div class="clubName345"><strong>'+esc(t.name)+'</strong>'+
  (where?'<small>'+esc(where)+'</small>':'')+'<small>'+modUiShared.flag(modDataNations.LEAGUE[t.country])+esc(t.country)+' · '+esc(w.custom?'Eigen competitie':divName(t.division))+'</small></div>'+
  '<div class="headRating345" title="'+num+' van de beste vijf"><small>Basisrating beste vijf</small><b class="'+modUiShared.rating346(Number.isFinite(rating)?fmt(rating):null)+'" aria-label="'+num+' '+esc(value)+'">'+esc(value)+'</b></div></div>';
}
