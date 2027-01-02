"""Controle in een tijdelijk lokaal profiel. Gebruik nooit een bestaande browser of spelerstand."""
from opslag49 import Handler,RAW,ROOT,DIST,ZIP,ThreadingHTTPServer,partial,Thread,TemporaryDirectory,Path,ZipFile,sync_playwright,which,json,expect,click,export,install
from owner_office import fixtures,import_fixture,tap

def damage(browser,root):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    context=browser.new_context(service_workers='block',locale='nl-NL')
    try:
        modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
        script=(root/'ui/game.js').read_text()
        script+='\nwindow.S=module%d;window.C=module%d;window.raw=%s;' % (
            modules.index('world/storage.js'),modules.index('world/career.js'),RAW)
        context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
        a=context.new_page()
        a.goto(url)
        result=a.evaluate("""async()=>{
          const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
          C.advance(w,{until:5,stop:false});
          const {id}=w;
          await S.saveWorld(w);
          const days=async()=>(await S.keys()).filter(k=>Array.isArray(k)&&k[0]===id);
          const keys=await days(),key=keys[0];
          if (keys.length<2)throw Error('Geen dagen');
          const origin=await raw(id,s=>s.get(key)),bytes=new Uint8Array(await origin.arrayBuffer());
          const result={aantalDagen:keys.length,bytes:bytes.length,id};
          const index=await raw(id,s=>s.get('meta/'+id));
          const entry=index.reports[key[1]];
          if(!entry.compressed46)throw Error('Geen integriteitscontrole op gecomprimeerd verslag');
          const decompress=window.DecompressionStream;
          let reads=0;
          window.DecompressionStream=class extends decompress{constructor(...args){super(...args);reads++}};
          try{
            await S.saveWorld(w);
            if(reads!==0)throw Error('Ongewijzigde verslagen onnodig uitgepakt');
            // A 2.48 entry has only the original size and checksum.
            const legacy=await raw(id,s=>s.get('meta/'+id));
            delete legacy.reports[key[1]].compressed46;
            await raw(id,s=>s.put(legacy,'meta/'+id));
            await S.saveWorld(w);
            if(reads!==1)throw Error('Oud verslag niet afzonderlijk getoetst');
            await S.saveWorld(w);
            if(reads!==1)throw Error('Oud verslag niet gemigreerd');
            result.oudeVerslagen=reads;
          }finally{window.DecompressionStream=decompress}
          bytes[0]^=1;
          const bad=new Blob([bytes]);
          await raw(id,s=>s.put(bad,key));
          const status=async()=>{
            try{return JSON.stringify(await S.read(id))===JSON.stringify(w)?'intact':'verschillend'}
            catch(e){return e.message}
          };
          result.voor=await status();
          try{await S.saveWorld(w);result.opgeslagen=true}catch(e){result.opgeslagen=e.message}
          result.na=await status();
          await raw(id,s=>s.put(origin,key));
          result.hersteld=await status();
          await raw(id,s=>s.delete(key));
          result.volledigWeg=await status();
          return result
        }""")
        print(result,flush=True)
        a.reload()
        hero=a.locator('.hero31 [data-act^="load:"]')
        expect(hero).to_have_attribute('data-act','load:'+result['id'])
        hero.click()
        expect(a.locator('#sheet[open]')).to_contain_text('wedstrijdverslagen')
        expect(a.locator('#sheet[open] [data-act=import]')).to_be_visible()
        a.locator('#sheet[open] [data-act=close]').last.click()
        expect(hero).to_be_visible()
        print('Ontbrekend verslag geblokkeerd en menu nog bruikbaar',flush=True)
        return result['na']=='intact' and result['hersteld']=='intact' and 'ontbreekt' in result['voor']
    finally:
        context.close()
        server.shutdown()
        server.server_close()

def offices(browser,root):
    fixtures(ZIP,root)
    with install(browser,ZIP,touch=True) as p:
        import_fixture(p,root,'office',320)
        p.set_default_timeout(10000)
        def back():
            p.evaluate('history.back()')
            p.wait_for_function('history.state?.ssl16')
        def check(id):
            expect(p.locator('.bar15')).to_contain_text(id)
            assert p.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1")
        def active():
            return p.locator('.hero31 [data-act^="load:"]').first.get_attribute('data-act').split(':')[1]
        def home():
            p.locator('header.mast [data-act=home]').click()
            expect(p.locator('#saves summary')).to_be_visible()
        def firstOffer():
            p.locator('.turnDesk [data-act^="ownerOffer49:"]').first.tap()
            check('Magdeburg')
            expect(p.locator('.bar15')).to_contain_text('Eigenaar')
            expect(p.locator('.nav15 [data-act="tab:Tactiek"]')).to_have_count(0)
        tap(p,'office42:Transfers:Markt')
        check('Magdeburg')
        p.locator('#marketfilter').select_option('free')
        p.locator('#markettext').fill('eigenaar')
        p.locator('#markettext').press('Enter')
        back()
        expect(p.locator('.oaBanner42')).to_contain_text('Magdeburg')
        tap(p,'tab:Transfers')
        check('PSV')
        expect(p.locator('#markettext')).to_have_value('')
        expect(p.locator('#marketfilter')).to_have_value('all')
        tap(p,'tab:Overzicht')
        firstOffer()
        tap(p,'acceptincoming')
        expect(p.locator('.reviewSale49')).to_contain_text('Magdeburg')
        tap(p,'close')
        back()
        check('PSV')
        export1=export(p,root/'trainer.json.gz')
        assert export1['club']=='c0' and export1['owner21']['active']=='c95'
        assert export1['teams']['c95']['desk42']['incoming']
        firstOffer()
        home()
        id1=active()
        assert id1==export1['id']
        click(p,'setup:custom')
        click(p,'newcustom')
        home()
        id2=active()
        assert id2!=id1
        p.locator('#saves summary').click()
        click(p,'load:'+id1)
        check('PSV')
        firstOffer()
        home()
        assert p.reload().from_service_worker and active()==id1
        click(p,'load:'+id1)
        check('PSV')
        tap(p,'tab:Menu')
        tap(p,'go15:Eigendom:')
        tap(p,'office42:Selectie:Contracten')
        check('Magdeburg')
        tap(p,'player:0:Beheer')
        expect(p.locator('#sheet [data-act^="train:"],#sheet [data-act^="reorder:"]')).to_have_count(0)
        tap(p,'close')
        back()
        expect(p.locator('.oaBanner42')).to_contain_text('Magdeburg')
        tap(p,'tab:Overzicht')
        check('PSV')
        export2=export(p,root/'trainer2.json.gz')
        for field in ('club','owner21','day','year','incoming','offers','moves','private21'):
            assert export1.get(field)==export2.get(field),field
        for id in ('c0','c95'):
            for field in ('cash','roster','desk42','boss20'):
                assert export1['teams'][id].get(field)==export2['teams'][id].get(field),(id,field)
        print('Offline hervatten met twee carrières, PSV en Magdeburg · filters, rollen, geld en bod behouden',flush=True)
        home()
        p.locator('#saves summary').click()
        click(p,'load:'+id2)
        assert export(p,root/'eigen.json.gz')['id']==id2

def shortage(browser,root):
    fixtures(ZIP,root)
    data=json.loads((root/'office.json').read_text())
    w=data['w']
    w['day']=w['prepared']=17
    t=w['teams']['c95']
    t['roster']=t['roster'][-4:]
    (root/'short.json').write_text(json.dumps(data))
    with install(browser,ZIP,touch=True) as p:
        import_fixture(p,root,'short',320)
        p.set_default_timeout(10000)
        alert=p.locator('.turnDesk [data-act="office42:Selectie:Planning"]')
        expect(alert).to_contain_text('Inschrijving S1')
        expect(alert).to_contain_text(t['name'])
        alert.tap()
        expect(p.locator('.bar15')).to_contain_text(t['name'])
        print('Route van waarschuwing opent',p.locator('.pages15').inner_text()[:100],flush=True)
        expect(p.locator('.plView')).to_be_visible(timeout=2000)
        expect(p.locator('.entry43 summary').first).to_contain_text('4 inzetbaar')
        expect(p.locator('button[data-act^=train],button[data-act^=reorder]')).to_have_count(0)
        tap(p,'go15:Transfers:Markt')
        expect(p.locator('.bar15')).to_contain_text(t['name'])
        tap(p,'back15')
        expect(p.locator('.plView')).to_be_visible()
        tap(p,'back15')
        expect(p.locator('.bar15')).to_contain_text('PSV')
        tap(p,'nextday')
        expect(p.locator('#sheet')).to_contain_text('Deelname in gevaar')
        tap(p,'office42:Selectie:Planning')
        expect(p.locator('.plView')).to_be_visible()
        expect(p.locator('.bar15')).to_contain_text(t['name'])
        print('Dag 17 · eigenaarsplanning via waarschuwing en dagovergang, markt en terug',flush=True)

def fastForward(browser,root):
    import gzip
    data=json.loads(gzip.decompress((ROOT/'tests/beginstanden/23901.json.gz').read_bytes()))
    w=data['w']
    w['day']=w['prepared']=15
    w['teams']['c0']['roster']=w['teams']['c0']['roster'][:4]
    (root/'entry.json').write_text(json.dumps(data))
    with install(browser,ZIP,touch=True) as p:
        import_fixture(p,root,'entry',320)
        p.set_default_timeout(90000)
        click(p,'tab:Kalender')
        click(p,'advance')
        a=export(p,root/'voor-controle.gz')
        print('Na doorspoelen van dag 15',a['day'],a.get('registered42'),flush=True)
        assert a['day']==a['prepared']==16 and a.get('registered42')!=a['year']
        expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S1 in gevaar')
        click(p,'tab:Kalender')
        click(p,'advance')
        expect(p.locator('#sheet')).to_contain_text('Deelname in gevaar')
        tap(p,'close')
        click(p,'tab:Overzicht')
        click(p,'nextday')
        a=export(p,root/'dag17.gz')
        assert a['day']==17 and a.get('registered42')!=a['year']
        assert p.reload().from_service_worker
        click(p,'load:'+a['id'])
        expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S1 in gevaar')
        click(p,'nextday')
        expect(p.locator('#sheet')).to_contain_text('Deelname in gevaar')
        click(p,'expire21:nextday')
        a=export(p,root/'na-controle.gz')
        assert a['registered42']==a['year'] and a['teams']['c0']['pending22']
        expect(p.locator('.turnDesk')).not_to_contain_text('Inschrijving S1')
        print('Dag 16 annuleren, dag 17 hervatten, doorgaan en echte gemiste inschrijving',flush=True)

def medical(browser,root):
    import gzip
    data=json.loads(gzip.decompress((ROOT/'tests/beginstanden/23901.json.gz').read_bytes()))
    w=data['w']
    w['day']=w['prepared']=16
    t=w['teams']['c0']
    t['roster']=t['roster'][:5]
    t['roster'][-1]['injuredUntil']=17
    (root/'medical.json').write_text(json.dumps(data))
    with install(browser,ZIP,touch=True) as p:
        import_fixture(p,root,'medical',320)
        p.set_default_timeout(12000)
        alert=p.locator('.turnDesk [data-act="go15:Selectie:Planning"]')
        expect(alert).to_contain_text('4–5')
        expect(alert).to_contain_text('Deelname hangt af van blessureherstel')
        alert.tap()
        summary=p.locator('.entry43 summary').first
        expect(summary).to_contain_text('4–5 inzetbaar')
        expect(summary).to_contain_text('Herstel onzeker')
        summary.tap()
        expect(p.locator('.entry43')).to_contain_text('medische zorg')
        for width in [320,390,844]:
            p.set_viewport_size(dict(width=width,height=568))
            assert p.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1")
            assert summary.evaluate("s=>s.clientWidth>=s.scrollWidth-1")
        tap(p,'go15:Scout:Jeugd')
        expect(p.locator('.rail15 .on')).to_contain_text('Jeugd')
        tap(p,'back15')
        expect(summary).to_contain_text('Herstel onzeker')
        assert summary.evaluate('s=>s.parentElement.open')
        print('4–5 inzetbaar · herstel onzeker · planning, jeugd en terug',flush=True)

if __name__=='__main__':
    import sys
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        root=Path(temp)
        with ZipFile(ZIP) as archive:archive.extractall(root)
        ok=True
        if len(sys.argv)==1 or 'only-damage' in sys.argv:ok=damage(browser,root)
        if len(sys.argv)==1 or 'only-office' in sys.argv:offices(browser,root)
        if len(sys.argv)==1 or 'only-day' in sys.argv:shortage(browser,root)
        if len(sys.argv)==1 or 'only-fast' in sys.argv:fastForward(browser,root)
        if len(sys.argv)==1 or 'only-medical' in sys.argv:medical(browser,root)
        browser.close()
        assert ok,'Verslag met gelijke omvang niet hersteld'
