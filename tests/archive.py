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

CHECK = """async data => {
  const S=window.storageForTest;
  const file=await (await fetch(data)).blob();
  const backup=await S.readBackupFile(file),w=backup.w;
  const overview=w=>[w.year,w.day,w.history.length,w.fixtures.length,w.free.length,
    w.globe20.retired.length,w.globe20.transfers?.length??0,w.globe20.awards.length,
    Object.values(w.teams).reduce((n,t)=>n+t.roster.length,0)];
  const hash=async data=>{
    const bytes=new TextEncoder().encode(JSON.stringify(data));
    const sum=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('');
  };
  const fingerprint=async world=>Promise.all([world.history,world.globe20.retired,world.globe20.awards,
    world.globe20.transfers,world.fixtures,Object.values(world.teams).map(t=>t.roster)].map(hash));
  const summary=overview(w),original=await fingerprint(w);
  const loaded=performance.now(),id='ssl-3210-c0';
  if(!S.validWorld(w))throw Error('Ongeldige bron');
  await S.importBackup(backup,id);
  const written=performance.now();
  const current=await S.read(id);
  const restored=performance.now();
  if(!S.validWorld(current)||current.id!==id||!(await S.read('meta/'+id)))throw Error('Herstel');
  const same=async obj=>JSON.stringify(original)===JSON.stringify(await fingerprint(obj));
  if(!await same(current))throw Error('Verschil na herladen');
  const raw=await new Promise((ok,fail)=>{
    const db=indexedDB.open('soccer-stars-leagues-v1');
    db.onerror=()=>fail(db.error);
    db.onsuccess=()=>{
      const record=db.result.transaction('records').objectStore('records').get(id);
      record.onsuccess=()=>{ok(record.result.packed20?.blob?.size??0);db.result.close()};
      record.onerror=()=>fail(record.error);
    };
  });
  if(current.history.length>=4&&!raw)throw Error('Archief ontbreekt');
  const before=performance.now();
  const out=await S.backupFile({format:backup.format,w:current});
  const exported=performance.now();
  const reread=await S.readBackupFile(out);
  const end=performance.now();
  if(!await same(reread.w))throw Error('Verschil na export');
  const t=reread.w.teams.c0;
  t.roster.push(t.roster[0]);
  let rejected=false;
  try{await S.importBackup(reread,'ssl-3211-c0')}catch{rejected=true}
  if(!rejected||await S.read('ssl-3211-c0')||!await same(await S.read(id)))throw Error('Foute import');
  return {summary,original,bytes:out.size,packedArchiveBytes:raw,importMs:written-loaded,
    readMs:restored-written,exportMs:exported-before,parseMs:end-exported,rejected};
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('checkpoint', type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory = Path(temp)
        with ZipFile(ZIP) as archive:
            archive.extractall(directory)
        subprocess.run(['node', '--input-type=module', '-e', """
            import {deserialize} from 'node:v8';
            import {gzipSync} from 'node:zlib';
            import {readFileSync,writeFileSync} from 'node:fs';
            const {w}=deserialize(readFileSync(process.argv[1]));
            writeFileSync(process.argv[2],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
            """, args.checkpoint, directory/'record.gz'], check=True)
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
            print(json.dumps(page.evaluate(CHECK, './record.gz')))
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == '__main__':
    main()
