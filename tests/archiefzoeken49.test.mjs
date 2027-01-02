import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';

const {talent29:{searchKey49:key,playerSearch49:find}}=await engine();

test('Eén zoeksleutel voor spellingen uit oude en nieuwe loopbanen',()=>{
 for(const [name,query] of [
  ['Preußen Münster',' PREUẞEN MÜNSTER '],['Preußen Münster','preussen munster'],
  ['Groß','GROSS'],['Moritz Schröder','moritz schroder'],['Schröder','Schro\u0308der'],
  ['Álvaro Núñez','ALVARO NUNEZ'],['Sékou','Se\u0301kou']
 ])assert.equal(key(name),key(query),query);
 assert.equal(key(null),'');
 assert.notEqual(key('Pérez'),key('Peres'));
 assert.notEqual(key('Münster'),key('München'));
 assert.notEqual(key('Schröder'),key('Schörder'));
});

test('Zoeken op speler en club houdt verschillende namen en clubspelling intact',()=>{
 const p={name:'Moritz Schröder',nat:'DE'},club={name:'Preußen Münster',country:'Duitsland'};
 for(const q of ['PREUẞEN schröder','MUNSTER MORITZ','schroder preussen'])assert.ok(find({},p,club,q),q);
 assert.equal(find({},p,club,'Moritz München'),false);
 assert.equal(p.name,'Moritz Schröder');
 assert.equal(club.name,'Preußen Münster');
});
