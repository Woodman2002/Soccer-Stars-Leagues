// Herhaal per aanroep één volledige jaarovergang op een oude stand.
// Laat de uitkomst van de ene proef de volgende invoer nooit overschrijven.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,site,season]=process.argv.slice(2);
const year=Number(season);
const input={
 8:'b639e8c9ff94b39c0f9e749c684bbcd37cc2edb5adc953781a8f183554be6a9e',
 9:'ff8e5edc8c989fefaa4e0b7c6236ae701024a15296247d33980d6f679bb9ac3f'
};
assert.ok(src&&site&&input[year],'Geef proefmap, site en jaar 8 of 9.');
const hash=x=>createHash('sha256').update(x).digest('hex');
const name='before-'+year+'-172-close.v8.gz',bytes=file(join(src,name));
assert.equal(hash(bytes),input[year]);
const {w,build}=deserialize(unpack(bytes));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
assert.deepEqual([w.seed,w.perHalf,w.year,w.day,w.finished,w.teams.c28.name],[23901,20,year,172,true,'VVV-Venlo']);
process.env.SSL_SITE=resolve(site);
const worker=hash(file(join(site,'world/game-worker.js')));
const {world_career:C,world_competitions:K}=await engine();
const euro=x=>Math.round(x*1000);
const before=w.teams.c28.roster.map(p=>p.id);
assert.ok(w.teams.c28.pending22);
assert.ok(C.newSeason(w));
const t=w.teams.c28;
const estate=w.estates22?.find(e=>e.id===t.id&&e.year===year);
const ruling=estate?.review43??t.licence?.review43;
assert.ok(ruling&&Number.isFinite(ruling.shortfall)&&Number.isFinite(ruling.players));
assert.deepEqual([w.year,w.day],[year+1,0]);
const row={bron:name,sha:hash(bytes),historisch:build,motor:worker,jaar:year,club:t.name,
 uitspraak:estate?'bankrupt':t.licence.action,tekort:euro(ruling.shortfall),rechten:euro(ruling.players),
 boedel:!!estate,oud_open_loon:estate?euro(estate.unpaidPlayers11+estate.unpaidCoach):null,
 openingskas:euro(t.cash),schuld:euro(t.debt20||0),open_loon:euro((t.salaryDue22||0)+(t.playerDue11||0)),
 spelers:t.roster.length,behouden:t.roster.filter(p=>before.includes(p.id)).length,
 nog_nodig:K.registrationGap42(w,t),wacht:!!t.pending22,inschrijving_gesloten:w.registered42===w.year};
console.log(JSON.stringify(row));
