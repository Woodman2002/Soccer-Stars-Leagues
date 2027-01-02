"""Verify create-only import and rollback in the Pages ZIP's own IndexedDB.

Pass --checkpoint for each trusted, local V8 snapshot. The additional
checks close the tab after the last IndexedDB success, before commit.
Only the known 2.45.1 queue issue may change any stored career data.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from argparse import ArgumentParser
import hashlib
import subprocess
from time import monotonic
from archive import PREPARE, FINGERPRINT
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from browser import Handler, ROOT, DIST, ZIP

CHECK = """async () => {
 const {S,C,L,F}=window.importTest;
 const w=C.createWorld('c0',9300,['c0','c1','c2','c3']);
 L.saveShape(w,'Laag<Hoog',F.forms.Compact,w.teams.c0.roster.slice(0,5));
 const f=w.fixtures.find(g=>g.h===w.club||g.a===w.club);
 const match={m:C.matchFor(w,f),controls:[f.h===w.club?0:1],worldId:w.id,fid:f.id,year:w.year};
 await S.saveWorld(w,false,match);
 const state=async()=>JSON.stringify([await S.keys(),await S.read(w.id),await S.read('meta/'+w.id),await S.read('match/'+w.id)]);
 const start=await state();
 const backup=async()=>{
  const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w,match}));
  data.w.teams.c0.name='FC Van ’t Hoff & Zoë < 21';
  return data;
 };
 const reject=async(data,id)=>{
  let message;
  try{await S.importBackup(data,id)}catch(e){message=e.message}
  if(!message)throw Error('Toch opgeslagen bij '+id);
  if(await state()!==start)throw Error('Bestaande carrière, wedstrijd of index gewijzigd');
  return message;
 };
 const invalid=await backup();
 invalid.match.m.board.pop();
 const wrongMatch=await reject(invalid,'ssl-9301-c0');
 const conflict=await reject(await backup(),w.id);
 // Force an error at the final write, after world and match were queued.
 const put=IDBObjectStore.prototype.put,broken='ssl-9302-c0';
 const writes=[];
 let last;
 try{
  IDBObjectStore.prototype.put=function(value,key){
   writes.push(key);
   if(key==='meta/'+broken)throw Error('Afgebroken opslag');
   return put.call(this,value,key);
  };
  last=await reject(await backup(),broken);
 }finally{IDBObjectStore.prototype.put=put}
 if(![broken,'match/'+broken,'meta/'+broken].every(k=>writes.includes(k)))throw Error('Afbreekpunt niet bereikt');
 const id='ssl-9303-c0',copy=await backup();
 await S.importBackup(copy,id);
 const world=await S.read(id),saved=await S.read('match/'+id);
 if(world.id!==id||saved.worldId!==id||saved.fid!==f.id||!S.validWorld(world)||
   !L.ownShapes(world)['Laag<Hoog']||world.teams.c0.name!==copy.w.teams.c0.name||copy.w.id!==w.id||copy.match.worldId!==w.id)
  throw Error('Onvolledige nieuwe carrière');
 const old=JSON.parse(start),now=JSON.parse(await state());
 if(now[0].length!==old[0].length+3||JSON.stringify(old.slice(1))!==JSON.stringify(now.slice(1)))
  throw Error('Bron niet behouden');
 return {wrongMatch,conflict,last,writes,behouden:w.id,nieuw:id};
}"""


# The real S3 opening on 2.45.1. The archived job was already cancelled
# and paid. Its redundant queue reference is the sole allowed migration.
CANCELLED_JOB = '333cb5f176f67e836169167c4bbe09bc4a8f4233ba1e01e83b83d84580825eb1'
PROBE = """async ({stage,source,migrate,expected,state})=>{
 const {S}=window.importTest;
 const fingerprint=""" + FINGERPRINT + """;
 const id=source.id,target='ssl-9304-import';
 const snapshot=async()=>JSON.stringify([await S.keys(),await S.read('meta/'+id),await S.read('meta/'+target)]);
 const backup=async()=>S.readBackupFile(await (await fetch('./record.dat',{cache:'no-store'})).blob());
 const verify=async (w,key,hashes)=>{
  if(w?.id!==key||JSON.stringify(await fingerprint(w))!==JSON.stringify(hashes))throw Error('Gewijzigde gegevens bij '+stage+' voor '+key);
 };
 const raw=async()=>new Promise((resolve,reject)=>{
  const db=indexedDB.open('soccer-stars-leagues-v1');
  db.onerror=()=>reject(db.error);
  db.onsuccess=()=>{
   const r=db.result.transaction('records').objectStore('records').get(id);
   r.onsuccess=()=>{db.result.close();resolve(r.result)};
   r.onerror=()=>reject(r.error);
  };
 });
 if(stage==='seed'){
  const {w}=await backup();
  await verify(w,id,source.hashes);
  if(S.validWorld(w)===migrate)throw Error('Onverwachte uitgangstoestand');
  if(migrate&&w.buildQueue.join()!=='c37,c40,c43,c242')throw Error('Onbekende wachtrij');
  const expected=migrate?await fingerprint({...w,buildQueue:['c37','c40','c43']}):source.hashes;
  // Install the exact trusted source, without passing it through import
  // or automatic on-load migration first. Record the original revision.
  await S.saveWorld(w);
  const bytes=(await raw()).packed20?.blob?.size??0;
  if(w.history.length>=4&&!bytes)throw Error('Lokaal archief ontbreekt');
  return {expected,state:await snapshot(),bytes};
 }
 if(await snapshot()!==state)throw Error('Onverwachte sleutel of wijziging van metadata bij '+stage);
 if(stage==='import'||stage==='migration'){
  const key=stage==='migration'?id:target;
  const put=IDBObjectStore.prototype.put;
  let announce;
  const waiting=new Promise((ok,no)=>{
   announce=ok;
   setTimeout(()=>no(Error('Niet bij commit gekomen')),90000);
  });
  // Keep the actual transaction alive after the last IndexedDB request.
  // The tab will close here. Do not call abort or simulate an error.
  IDBObjectStore.prototype.put=function(value,k){
   const r=put.call(this,value,k);
   if(k==='meta/'+key)r.addEventListener('success',()=>{
    const wait=()=>{this.getKey(k).onsuccess=wait};
    wait();announce({key,revision:value.revision44});
   });
   return r;
  };
  const write=stage==='migration'?S.saveWorld(await S.read(id)):S.importBackup(await backup(),target);
  write.then(()=>window.completed=true,error=>window.writeError=error.message);
  return Promise.race([waiting,write]);
 }
 // Read the original record before the loader can repair the queue in RAM.
 if(migrate)await verify(await raw(),id,stage==='done'?expected:source.hashes);
 const loaded=await S.read(id);
 await verify(loaded,id,expected);
 if(!S.validWorld(loaded))throw Error('Niet hervatbaar');
 if(stage==='retryImport'){
  if(await S.read(target))throw Error('Gedeeltelijk geïmporteerd');
  await S.importBackup(await backup(),target);
 }else{
  const result=await S.read(target);
  await verify(result,target,expected);
  if(!S.validWorld(result))throw Error('Import niet hervatbaar');
  if(stage==='retryMigration')await S.saveWorld(loaded);
 }
 const old=await S.read('meta/'+id),copy=await S.read('meta/'+target);
 if(old.revision44!==(migrate&&stage!=='retryImport'?2:1)||copy.revision44!==1)throw Error('Onverwachte revisie');
 return {state:await snapshot(),revisions:[old.revision44,copy.revision44]};
}"""


def checkpoint_test(browser, url, code, directory, checkpoint):
    start = monotonic()
    digest = hashlib.sha256(checkpoint.read_bytes()).hexdigest()
    prepare = PREPARE.replace('const {w}=deserialize', 'const {w,build,half}=deserialize') + """
console.log(JSON.stringify({id:w.id,seed:w.seed,year:w.year,day:w.day,build,half,
  fixtures:w.fixtures.length,reports:w.history.reduce((n,h)=>n+(h.reports?.length||0),0),
  retired:w.globe20.retired.length,history:w.history.length,bytes:blob.size}));"""
    proc = subprocess.run(['node', '--input-type=module', '-e', prepare,
                           checkpoint.resolve(), directory], cwd=ROOT, check=True,
                          stdout=subprocess.PIPE, text=True)
    hashes, source = map(json.loads, proc.stdout.splitlines())
    print(checkpoint.name, digest, source, flush=True)
    context = browser.new_context(locale='nl-NL', service_workers='block')
    context.route('**/ui/game.js', lambda route: route.fulfill(
        content_type='application/javascript', body=code))
    migrate = digest == CANCELLED_JOB
    args = {'source': dict(source, hashes=hashes), 'migrate': migrate}
    try:
        # A fresh document for every read. No JS objects survive across tabs.
        stages = ['seed', 'import', 'retryImport']
        if migrate:
            stages.extend(['migration', 'retryMigration'])
        for stage in [*stages, 'done']:
            p = context.new_page()
            p.goto(url)
            result = p.evaluate(PROBE, dict(args, stage=stage))
            if stage in ('import', 'migration'):
                assert result and not p.evaluate('() => window.completed||window.writeError')
                print('Tab sluiten vóór commit', stage, result, flush=True)
            else:
                args.update(result)
                if stage == 'seed':
                    print('Intern seizoenarchief in bytes', result['bytes'], flush=True)
                else:
                    print(stage, 'revisies voor bron en import', result['revisions'], flush=True)
            p.close(run_before_unload=False)
        assert hashlib.sha256(checkpoint.read_bytes()).hexdigest() == digest
        print('Volledige vingerafdrukken gelijk. Geen wedstrijden gespeeld.',
              round(monotonic() - start, 2), 's', flush=True)
    finally:
        context.close()


def import_formation(browser, directory, source, target):
    """No fixtures or turns advanced. Use normal controls in two installations."""
    from oud_duel import installation, act, seed_next_draw
    import gzip

    title = '<b>test</b>'
    backup = directory / 'formatie.gz'

    def editor(page):
        act(page, 'tab:Menu')
        act(page, 'go15:Tactiek:')
        expect(page.locator('#formname')).to_have_attribute('maxlength', '28')

    def check_card(page):
        expect(page.locator('#current31')).to_have_text(title)
        if page.locator('.library345').count():
            card = page.locator('#choices22 .tpl345').filter(has_text=title)
        else:
            page.locator('.layouts31 summary').tap()
            card = page.locator('#choices22 .preset21').filter(has_text=title)
        expect(card).to_have_count(1)
        expect(card).to_have_attribute('data-layout', title)
        expect(card.locator('span')).to_have_text(title)
        expect(card.locator('b')).to_have_count(0)
        print('Opstelling', card.locator('span').evaluate('n=>n.outerHTML'), flush=True)

    with installation(browser, directory, source, 'oud') as page:
        page.set_default_timeout(45000)
        act(page, 'setup:career')
        page.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
        page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
        act(page, 'pickteam:c0')
        seed_next_draw(page, 123)
        act(page, 'newcareer')
        act(page, 'ct34:sign:c0')
        editor(page)
        page.fill('#formname', title)
        page.locator('#save22').tap()
        check_card(page)
        page.locator('#star17').tap()
        expect(page.locator('#star17')).to_have_attribute('aria-pressed', 'true')
        page.locator('#apply22').tap()
        expect(page.locator('#toast')).to_contain_text('Basisopstelling ingesteld')
        act(page, 'tab:Overzicht')
        act(page, 'rulesworld')
        with page.expect_download() as save:
            act(page, 'exportworld')
        save.value.save_as(backup)
        world = json.loads(gzip.decompress(backup.read_bytes()))['w']
        assert world['seed'] == 123 and world['day'] == 0 and not any(f.get('sc') for f in world['fixtures'])
        assert title in world['formationBook'] and title in world['formationPlayers22']
        assert title in world['stars17'] and world['teams']['c0']['shapeName22'] == title
    with installation(browser, directory, target, 'nieuw') as page:
        with page.expect_file_chooser() as picker:
            act(page, 'import')
        picker.value.set_files(backup)
        expect(page.locator('#saves summary')).to_contain_text('1 carrière', timeout=45000)
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        editor(page)
        check_card(page)
        expect(page.locator('#star17')).to_have_attribute('aria-pressed', 'true')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path, default=ZIP)
    parser.add_argument("--checkpoint", type=Path, action="append", default=[],
                        help="Trusted local after-Y.v8 from an earlier career, repeatable")
    parser.add_argument("--old", type=Path, help="2.46.1 or 2.47 Pages ZIP for literal formation names")
    args = parser.parse_args()
    archive = args.archive
    print(archive.name, hashlib.sha256(archive.read_bytes()).hexdigest(), flush=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory = Path(temp)
        with ZipFile(archive) as source:
            source.extractall(directory)
        modules = json.loads((ROOT / 'src/bundles.json').read_text())['ui/game.js']
        code = (directory / 'ui/game.js').read_text()
        # Test-only access. No test hooks in the deployed site.
        code += '\nwindow.importTest={S:module%d,C:module%d,L:module%d,F:module%d};' % (
            modules.index('world/storage.js'), modules.index('world/career.js'),
            modules.index('world/lineups.js'), modules.index('core/formations.js'))
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=directory))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            page = browser.new_page(locale='nl-NL', service_workers='block')
            page.route('**/ui/game.js', lambda route: route.fulfill(
                content_type='application/javascript', body=code))
            url = f'http://127.0.0.1:{server.server_port}/'
            page.goto(url)
            page.context.set_offline(True)
            print(json.dumps(page.evaluate(CHECK), ensure_ascii=False), flush=True)
            page.context.close()
            if args.old:
                import_formation(browser, directory, args.old, archive)
            for checkpoint in args.checkpoint:
                checkpoint_test(browser, url, code, directory, checkpoint)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == '__main__':
    main()
