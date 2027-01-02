"""Herstel een lokale bron zonder meta/ via de offline interface. Gebruik een leeg proefprofiel."""
from gzip import decompress
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import ROOT,ZIP,DIST
from coach_upgrade import install,click
from opslag49 import RAW

MAKE="""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
C.advance(w,{until:5,stop:false});
const f=w.fixtures.find(f=>!f.sc&&[f.h,f.a].includes(w.club));
const match={m:C.matchFor(w,f),worldId:w.id,year:w.year,fid:f.id,controls:[f.h===w.club?0:1]};
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w,match}));
"""
CORRUPT="""async id=>{
 const tx="""+RAW+""";
 const days=(await tx(id,s=>s.getAllKeys())).filter(k=>Array.isArray(k)&&k[0]===id);
 const first=days[0],blob=await tx(id,s=>s.get(first)),bytes=new Uint8Array(await blob.arrayBuffer());
 bytes[0]^=1;
 await tx(id,s=>s.put(new Blob([bytes]),first));
 return days.length;
}"""
SUMMARY="""async id=>{
 const tx="""+RAW+""";
 const keys=await tx(id,s=>s.getAllKeys());
 const rows=keys.filter(k=>k===id||k==='meta/'+id||k==='match/'+id||Array.isArray(k)&&k[0]===id);
 const digests=[];
 for(const k of rows){
  const value=await tx(id,s=>s.get(k));
  const bytes=value instanceof Blob?await value.arrayBuffer():new TextEncoder().encode(JSON.stringify(value));
  digests.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))));
 }
 return {rows,digests};
}"""


def read_export(p,root,name):
    click(p,'rulesworld')
    with p.expect_download() as save:
        click(p,'exportworld')
    save.value.save_as(root/name)
    click(p,'close')
    raw=(root/name).read_bytes()
    return json.loads(decompress(raw) if raw[:2]==bytes.fromhex('1f8b') else raw)


def check(browser,root):
    source=root/'bron.json'
    with ZipFile(ZIP) as archive:archive.extract('world/game-worker.js',root)
    run(['node','--input-type=module','-e',MAKE,str(source)],cwd=ROOT,check=True,env={**environ,'SSL_SITE':str(root)})
    source_hash=sha256(source.read_bytes()).hexdigest()
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(10000)
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(source)
        hero=p.locator('.hero31 [data-act^="load:"]')
        def active():return hero.first.get_attribute('data-act').split(':')[1]
        key=active()
        click(p,'load:'+key)
        before=read_export(p,root,'eerste.json')
        assert before['match']['worldId']==key and len(before['match']['m']['board'])==11
        def tx(op,value=None):
            return p.evaluate('([id,v])=>('+RAW+')(id,'+op+')',[key,value])
        def snapshot():return p.evaluate(SUMMARY,key)
        meta=tx('(s,id)=>s.get("meta/"+id)')
        assert meta['id']==key and len(meta['reports'])==2
        # Damage unrelated summaries too. They must never block the career menu.
        tx('s=>{for(const k of ["match/free","cup16","friends-cup","meta/ssl-onleesbaar"])s.put({},k)}')
        tx('(s,id)=>s.delete("meta/"+id)')
        original=snapshot()
        assert len(original['rows'])==4
        recovery='recoverCareer:'+key
        action=p.locator('[data-act="'+recovery+'"]')
        def reload():
            assert p.reload().from_service_worker
            expect(action).to_be_visible()
            assert p.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1')
            expect(p.locator('#saves [role=status]')).to_contain_text('Los duel')
        p.set_viewport_size({'width':320,'height':568})
        reload()
        expect(hero).to_have_count(0)
        def rejected():
            click(p,recovery)
            expect(p.locator('#sheet[open] [data-act=import]')).to_be_visible()
            p.locator('#sheet[open] [data-act=close]').last.click()
            assert tx('s=>s.getAllKeys()')==initial
        tx('(s,id)=>s.put(v,"meta/"+id)',meta)
        initial=tx('s=>s.getAllKeys()')
        rejected()
        assert tx('(s,id)=>s.get("meta/"+id)')==meta
        tx('(s,id)=>s.delete("meta/"+id)')
        initial=tx('s=>s.getAllKeys()')
        assert p.evaluate(CORRUPT,key)==2
        rejected()
        assert p.evaluate(CORRUPT,key)==2
        board=tx('(s,id)=>s.get("match/"+id)')
        tx('(s,id)=>s.put({...v,worldId:"ssl-verkeerd"},"match/"+id)',board)
        rejected()
        tx('(s,id)=>s.put(v,"match/"+id)',board)
        assert snapshot()==original
        print('Geen kopie bij herstel in ander venster, beschadigde speeldag of vreemd duel. Bron en sleutels intact.',flush=True)
        # If only the menu summary is damaged, a surviving report index
        # must still be checked in full, even through the recovery action.
        broken={**meta,'year':None}
        first=next(iter(meta['reports']))
        wrong={**meta['reports'][first],'hash':'0'*64}
        bad={**broken,'reports':{**meta['reports'],first:wrong}}
        tx('(s,id)=>s.put(v,"meta/"+id)',bad)
        initial=tx('s=>s.getAllKeys()')
        reload()
        rejected()
        assert tx('(s,id)=>s.get("meta/"+id)')==bad
        tx('(s,id)=>s.put(v,"meta/"+id)',broken)
        reload()
        click(p,recovery)
        indexed=active()
        assert indexed!=key and tx('(s,id)=>s.get("meta/"+id)')==broken
        click(p,'load:'+indexed)
        indexed_copy=read_export(p,root,'overzicht.json')
        indexed_copy['w']['id']=indexed_copy['match']['worldId']=key
        assert indexed_copy==before
        tx('(s,id)=>s.delete("meta/"+id)')
        reload()
        assert snapshot()==original
        print('Beschadigd overzicht, onjuiste hash geweigerd. Met geldige controlewaarden aparte kopie hersteld.',flush=True)
        click(p,recovery)
        recovered=active()
        assert recovered!=indexed
        assert recovered!=key and snapshot()==original
        current=p.evaluate(SUMMARY,recovered)
        assert len(current['rows'])==5
        assert tx('(s,id)=>s.get("meta/"+id)') is None
        p.set_viewport_size({'width':844,'height':390})
        reload()
        assert active()==recovered and snapshot()==original
        click(p,'load:'+recovered)
        after=read_export(p,root,'terug.json')
        assert after['w']['id']==after['match']['worldId']==recovered
        after['w']['id']=after['match']['worldId']=key
        assert after==before and source_hash==sha256(source.read_bytes()).hexdigest()
        assert snapshot()==original, 'Bron veranderd'
        print('Offline kopie met beide speeldagen, hele wereld en alle elf objecten van het duel exact teruggelezen.',key,recovered,flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            print(ZIP,sha256(ZIP.read_bytes()).hexdigest(),browser.version,flush=True)
            check(browser,Path(temp))
        finally:browser.close()
