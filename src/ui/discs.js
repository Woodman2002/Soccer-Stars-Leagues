// ui/discs.js
const modUiDiscs=(()=>{
const {byId}=modUiShared;
const images=new Map(),skins=new Map();
const metal=[['#c5f8e5','#679990','#244d4e'],['#ffe9d0','#bb7953','#573c37']];
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
globalThis.window?.addEventListener?.('online',()=>{
 for(const [path,im] of images)modUiShared.reconnectCrest49(im,()=>images.get(path)===im);
});
function crest(t){
 // The same team id can identify a different founding club in another save.
 const custom=typeof t.logo==='string'&&/^data:image\/svg\+xml(?:,|;)/i.test(t.logo)?t.logo:null;
 const path=custom||byId[t.id]?.logo;if(!path)return null;
 if(images.size>128&&!images.has(path))images.clear();
 if(!images.has(path)){
  const im=new Image();
  if(!custom)modUiShared.retryCrest(im,()=>images.get(path)===im);
  im.src=path;images.set(path,im);
 }
 return images.get(path);
}
function enamel(im,defaultColor){
 if(!im)return defaultColor;
 const sample=document.createElement('canvas');sample.width=sample.height=20;
 const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,20,20);
 const pixels=ctx.getImageData(0,0,20,20).data,groups=new Map();
 for(let i=0;i<pixels.length;i+=4){
  const [r,g,b,a]=pixels.subarray(i,i+4),hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  if(a<200||hi<60||hi-lo<48)continue;
  const key=[r>>6,g>>6,b>>6].join('/'),acc=groups.get(key)||[0,0,0,0];
  acc[0]++;acc[1]+=r;acc[2]+=g;acc[3]+=b;groups.set(key,acc);
 }
 const top=[...groups.values()].sort((a,b)=>b[0]-a[0])[0];
 return top?'rgb('+top.slice(1).map(x=>Math.round(x/top[0])).join(',')+')':defaultColor;
}
function apparel42(t,s){
 const f=t.founded21;
 if(!f)return null;
 const shirt=s?f.away:f.colour,accent=s?f.awayTrim42||f.colour:f.trim;
 const design=s?f.awayPattern42||f.pattern:f.pattern;
 if(![shirt,accent].every(c=>/^#[0-9a-f]{6}$/i.test(c)))return null;
 return {shirt,accent,design};
}
function kitFace42(c,kit,r){
 c.save();circle(c,0,-1,r-4.1);c.clip();c.translate(0,-1);
 c.fillStyle=kit.shirt;c.fillRect(-r,-r,r*2,r*2);
 c.fillStyle=kit.accent;c.globalAlpha=.85;
 if(kit.design==='Helften')c.fillRect(-r,-r,r,r*2);
 if(kit.design==='Diagonaal'){
  c.rotate(Math.PI/4);c.fillRect(-r*.15,-r,r*.3,r*2);
 }
 if(kit.design==='Banen'||kit.design==='Dwars'){
  if(kit.design==='Dwars')c.rotate(Math.PI/2);
  const stripes=kit.design==='Banen'?[-.56,0,.56]:[-.34,.34];
  for(const x of stripes)c.fillRect((x-.12)*r,-r,r*.24,r*2);
 }
 c.restore();
}
const clubPalette=new Map();
function supporterColor(t,s){
 const kit=apparel42(t,s);if(kit)return kit.shirt;
 // Use the registered colour even before a crest arrives. A tournament
 // or national side without a club identity still uses its own badge.
 if(modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id])return modUiPrestige.color(t);
 const im=crest(t),ready=!!(im?.complete&&im.naturalWidth),key=(im?.src||t.id||t.name)+'/'+s+'/'+ready;
 if(clubPalette.size>192)clubPalette.clear();
 if(!clubPalette.has(key))clubPalette.set(key,enamel(ready?im:null,metal[s][1]));
 return clubPalette.get(key);
}
function stripe346(t,s){
 const strip=apparel42(t,s);
 return {shirt:strip?.shirt||supporterColor(t,s),accent:strip?.accent||modUiPrestige.trim49(t)};
}
function skin(t,s,r,im,numbered=false){
 const size=r*2+16,scale=3,canvas=document.createElement('canvas');
 canvas.width=canvas.height=Math.ceil(size*scale);
 const c=canvas.getContext('2d');c.scale(scale,scale);c.translate(size/2,size/2);
 const kit=apparel42(t,s),{shirt,accent}=stripe346(t,s);
 c.shadowColor='#06181c99';c.shadowBlur=3*scale;c.shadowOffsetY=2*scale;
 circle(c,0,1.8,r);c.fillStyle='#13292b';c.fill();c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0;
 const ring=c.createLinearGradient(-r,-r,r*.55,r);ring.addColorStop(0,'#dae9ec');ring.addColorStop(.21,'#385566');ring.addColorStop(.47,'#122733');ring.addColorStop(.62,'#72939e');ring.addColorStop(1,'#0a1d2b');
 circle(c,0,0,r-.5);c.fillStyle=ring;c.fill();
 circle(c,0,0,r-3.7);c.fillStyle=shirt;c.fill();
 c.lineWidth=2; c.strokeStyle=accent;
 for(const a of [-.35,Math.PI-.35]){
  c.beginPath();c.arc(0,0,r-5.8,a,a+.70);c.stroke();
 }
 circle(c,0,0,r-7.5);const face=c.createLinearGradient(0,-r,0,r);
 face.addColorStop(0,'#fffdf4');face.addColorStop(.62,'#f1efe1');face.addColorStop(1,'#c7cbbd');c.fillStyle=face;c.fill();
 if(numbered){
  // The formation uses the actual match rim and strip. Keep the centre
  // free for a high-contrast shirt number, including on patterned kits.
  const plate=c.createLinearGradient(0,-r,0,r);
  plate.addColorStop(0,'#274458');plate.addColorStop(.58,'#07131f');plate.addColorStop(1,'#020a11');
  c.fillStyle=plate;c.fill();
 }else if(kit)kitFace42(c,kit,r);
 if(im){
  const w=(kit?r*1.26:2*r-15.5)/Math.max(im.naturalWidth,im.naturalHeight);
  c.save();circle(c,0,0,r-6.8);c.clip();c.drawImage(im,-im.naturalWidth*w/2,-im.naturalHeight*w/2,im.naturalWidth*w,im.naturalHeight*w);c.restore();
 }else if(!numbered){
  c.fillStyle='#1b3035';c.textAlign='center';c.font='bold '+r*.6+'px sans-serif';c.fillText(t.name.slice(0,2).toUpperCase(),0,r*.18);
 }
 // The away side keeps one light rim, even when both kits match.
 // The inner edge stays outside the badge and the outer one inside the disc.
 if(s){
  circle(c,0,0,r-4.35);c.lineWidth=.6;c.strokeStyle='#49372c';c.stroke();
  circle(c,0,0,r-2.3);c.lineWidth=3.9;c.strokeStyle='#fff8e6';c.stroke();
 }else{
  c.beginPath();c.arc(0,-1,r-1.6,3.55,5.25);c.strokeStyle='#ffffffdb';c.lineWidth=1.1;c.stroke();
 }
 return canvas;
}
function drawDisc(c,p,t,s,selected,turn,rotate){
 const im=crest(t),ready=im?.complete&&im.naturalWidth,kit=apparel42(t,s);
 const key=[t.id,im?.src||t.name,s,p.r,ready?1:0,kit?.shirt,kit?.accent,kit?.design].join('/');
 if(!skins.has(key)){
  if(skins.size>96)skins.clear();
  const layer=skin(t,s,p.r,ready?im:null);
  layer.addEventListener('contextlost',()=>{
   if(skins.get(key)===layer)skins.delete(key);
  },{once:true});
  skins.set(key,layer);
 }
 const size=p.r*2+16;c.save();c.translate(p.x,p.y);if(rotate)c.rotate(rotate*Math.PI/2);
 if(selected){circle(c,0,0,p.r+4.5);c.strokeStyle=turn?'#fff08c':'#f3f8f2';c.lineWidth=turn?3.8:2.6;c.stroke()}
 c.drawImage(skins.get(key),-size/2,-size/2,size,size);c.restore();
}

// A resting practice board does not have a frame timer.
function watchCrests(teams,paint){
 const pictures=teams.map(crest).filter(im=>im&&!im.naturalWidth);
 for(const im of pictures)im.addEventListener('load',paint,{once:true});
 return ()=>{for(const im of pictures)im.removeEventListener('load',paint)};
}
// Render once per editor. Crop the shadow margin so the face still spans
// the exact physical diameter. Text stays in the accessible HTML button.
function numberedFace(t){
 const r=28,face=skin(t,0,r,null,true);
 const canvas=document.createElement('canvas'),margin=8*face.width/(2*r+16);
 canvas.width=canvas.height=face.width-2*margin;
 canvas.getContext('2d').drawImage(face,-margin,-margin);
 return 'url("'+canvas.toDataURL()+'")';
}
return {drawDisc,supporterColor,stripe346,watchCrests,numberedFace};
})();
