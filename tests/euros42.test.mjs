import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {ui_shared:UI}=await engine('ui/game.js','ui/install.js');
test('Een Nederlands bod houdt hetzelfde bedrag bij invoer, weergave en heropening',()=>{
 const {cash,amountText42:fmt,readAmount42:read}=UI;
 assert.equal(cash(32.318).replace(/\s/g,' '),'€ 32.318');
 assert.equal(fmt(42677),'42.677.000');
 for(const n of [0,.001,1,32.318,42677,500000,1e9]){
  assert.equal(read(fmt(n)),n);
  assert.equal(read(cash(n)),n);
  assert.equal(read(String(Math.round(n*1000))),n);
 }
 assert.equal(read('1.000,00',1000),1);
 assert.equal(read('12345,0'),12.345);
 assert.equal(cash(-.004).endsWith('4'),true);
 assert.equal(cash(.4225).endsWith('422,50'),true);
 assert.equal(fmt(.42275),'422,75');
 assert.equal(cash(.42275).endsWith('422,75'),true);
});
test('Geen stille afronding of extra nullen voor een onregelmatig bod',()=>{
 const read=UI.readAmount42;
 for(const invalid of ['','3.14','1,01','3,','1.2.3','2e6','-500','1.000,10','1 000','1.000.000.000.001','€.000','€ € 2','0,000']){
  assert.ok(Number.isNaN(read(invalid)),invalid);
 }
 assert.ok(Number.isNaN(read('2.001,00',1000)));
 assert.equal(read('2.001,00'),2.001);
});
test('De editor leest hele euro’s zonder een bedrag bij te sturen',()=>{
 const read=(value,euros='1',min='0')=>UI.readEuros49({value,dataset:{euros,min}});
 for(const raw of ['900719','900.719','€ 900.719,00'])assert.equal(read(raw),900719);
 assert.equal(read('0','1000'),0);
 assert.equal(read('1.234.000','1000'),1234000);
 assert.equal(read('1.000.000.000.000','1000'),1e12);
 for(const value of ['','-1','1e3','1.23','20.001,01','1.000.000.000.001']){
  assert.ok(Number.isNaN(read(value)),value);
 }
 assert.ok(Number.isNaN(read('2.001','1000')));
 assert.ok(Number.isNaN(read('0','1','1')));
 assert.ok(Number.isNaN(read('123.000','1000','124000')));
});
