"""Verify a trusted career checkpoint with the built site's real storage in Chromium."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, ROOT, DIST, ZIP

# Use identical, sequential checks in Node and Chromium. Compare the source
# checkpoint as well as both conversions. The ID changes on import by design.
FINGERPRINT = """async world => {
  const hash=async data=>{
    const bytes=new TextEncoder().encode(JSON.stringify(data));
    const sum=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('');
  };
  const {id,history,teams,fixtures,free,globe20,...rest}=world;
  const {retired,awards,yearly,transfers=[],...globe}=globe20;
  const result=[];
  for(const [list,size] of [[history,1],[retired,128],[awards,4],[transfers,512],
                           [fixtures,8],[Object.entries(teams),4],[free,64],[yearly,32]]){
    const parts=[];
    for(let i=0;i<list.length;i+=size)parts.push(await hash(list.slice(i,i+size)));
    result.push(await hash([list.length,parts]));
  }
  result.push(await hash(rest),await hash(globe));
  return result;
}"""

PREPARE = """
import {deserialize} from 'node:v8';
import {readFileSync,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {engine} from './tests/bundle.mjs';
process.env.SSL_SITE=process.argv[2];
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const {w}=deserialize(readFileSync(process.argv[1]));
const fingerprint=""" + FINGERPRINT + """;
console.log(JSON.stringify(await fingerprint(w)));
const blob=await S.backupFile({format:'ssl-backup-1',w});
await pipeline(blob.stream(),createWriteStream(process.argv[2]+'/record.dat'));
"""

CHECK = """async original => {
  const S=window.storageForTest;
  const fingerprint=""" + FINGERPRINT + """;
  const same=async obj=>JSON.stringify(original)===JSON.stringify(await fingerprint(obj));
  let backup=await S.readBackupFile(await (await fetch('./record.dat')).blob());
  const overview=w=>[w.year,w.day,w.history.length,w.fixtures.length,w.free.length,
    w.globe20.retired.length,w.globe20.transfers?.length??0,w.globe20.awards.length,
    Object.values(w.teams).reduce((n,t)=>n+t.roster.length,0)];
  const summary=overview(backup.w),format=backup.format,id='ssl-3210-c0';
  if(!S.validWorld(backup.w)||!await same(backup.w))throw Error('Ongeldige of gewijzigde bron');
  const loaded=performance.now();
  await S.importBackup(backup,id);
  backup=null;
  const written=performance.now();
  let current=await S.read(id);
  const restored=performance.now();
  if(!S.validWorld(current)||current.id!==id||!(await S.read('meta/'+id)))throw Error('Herstel');
  if(!await same(current))throw Error('Verschil na herladen');
  const before=performance.now();
  let out=await S.backupFile({format,w:current});
  current=null;
  const exported=performance.now(),bytes=out.size;
  let reread=await S.readBackupFile(out);
  out=null;
  const end=performance.now();
  if(reread.format!==format||!S.validWorld(reread.w)||!await same(reread.w))throw Error('Verschil na export');
  const roster=Object.values(reread.w.teams).find(t=>t.roster.length).roster;
  roster.push(roster[0]);
  let rejected=false;
  try{await S.importBackup(reread,'ssl-3211-c0')}catch{rejected=true}
  reread=null;
  if(!rejected||await S.read('ssl-3211-c0'))throw Error('Foute import');
  const raw=await new Promise((ok,fail)=>{
    const db=indexedDB.open('soccer-stars-leagues-v1');
    db.onerror=()=>fail(db.error);
    db.onsuccess=()=>{
      const record=db.result.transaction('records').objectStore('records').get(id);
      record.onsuccess=()=>{ok(record.result.packed20?.blob?.size??0);db.result.close()};
      record.onerror=()=>fail(record.error);
    };
  });
  if(summary[2]>=4&&!raw)throw Error('Archief ontbreekt');
  if(!await same(await S.read(id)))throw Error('Origineel gewijzigd na mislukte import');
  return {summary,original,bytes,packedArchiveBytes:raw,importMs:written-loaded,
    readMs:restored-written,exportMs:exported-before,parseMs:end-exported,rejected};
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('checkpoint', type=Path)
    parser.add_argument('--export',type=Path,help='Save the exact backup verified by Chromium')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory = Path(temp)
        with ZipFile(ZIP) as archive:
            archive.extractall(directory)
        prepared = subprocess.run(
            ['node', '--input-type=module', '-e', PREPARE, args.checkpoint.resolve(), directory],
            cwd=ROOT, check=True, stdout=subprocess.PIPE, text=True)
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=directory))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        try:
            page = browser.new_page(locale='nl-NL', service_workers='block')
            modules = json.loads((ROOT / 'src/bundles.json').read_text())['ui/game.js']
            store = modules.index('world/storage.js')
            js = (directory / 'ui/game.js').read_text()
            page.route('**/ui/game.js', lambda route: route.fulfill(
                content_type='application/javascript',
                body=js+f'\nwindow.storageForTest=module{store};'))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            print(json.dumps(page.evaluate(CHECK, json.loads(prepared.stdout))))
            if args.export:
                shutil.copyfile(directory/'record.dat',args.export)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == '__main__':
    main()
