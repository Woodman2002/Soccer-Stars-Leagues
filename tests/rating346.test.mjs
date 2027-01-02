import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_shared:{rating346}}=await engine('ui/game.js','ui/month.js');
test('Een cijfer krijgt één kleur, ongeacht club of de schrijfwijze van het cijfer',()=>{
 for(let n=0;n<100;n++){
  const band=n<55?'coral':n<65?'orange':n<73?'gold':n<83?'green':'mint';
  for(const s of [n,String(n),String(n)+'.0',String(n)+',0']){
   assert.equal(rating346(s),'ssl-rating346 ssl-'+band+'346');
  }
 }
 assert.equal(rating346('72,9'),rating346(72));
 assert.notEqual(rating346(72),rating346(73));
});
test('Een onbekende beoordeling of scoutingmarge blijft neutraal en onderscheidt zich van nul',()=>{
 for(const s of [null,undefined,false,{},NaN,Infinity,-1,100,'',' ','–','71–78','52 - 64','71+','~66','?','<55']){
  assert.equal(rating346(s),'ssl-rating346 ssl-unknown346');
 }
 assert.notEqual(rating346(0),rating346(null));
});
test('Contrast van de cijfers op elke badge en van gekleurde cijfers op het donkere SSL-paneel',()=>{
 const css=readFileSync(new URL('../public/ui/rating346.css',import.meta.url),'utf8');
 function value(cls,key){
  const block=css.split('.'+cls+'{')[1].split('}')[0];
  return block.match(new RegExp('--'+key+':(#[0-9a-f]{6})'))[1];
 }
 const luminance=hex=>hex.slice(1).match(/../g).reduce((sum,pair,i)=>{
  const channel=parseInt(pair,16)/255;
  return sum+[.2126,.7152,.0722][i]*(channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4);
 },0);
 const ink=value('ssl-rating346','ssl-rating-ink');
 const panel=readFileSync(new URL('../public/ui/ssl346.css',import.meta.url),'utf8').match(/--ssl-panel:(#[0-9a-f]{6})/)[1];
 for(const band of ['ssl-rating346','ssl-coral346','ssl-orange346','ssl-gold346','ssl-green346','ssl-mint346']){
  const color=value(band,'ssl-rating');
  for(const background of [ink,panel]){
   const ratio=(luminance(color)+.05)/(luminance(background)+.05);
   assert.ok(ratio>=4.5,band+' op '+background+' heeft contrast '+ratio);
  }
 }
});
