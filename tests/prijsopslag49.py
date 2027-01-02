"""Formeel bod uit een bestaande loopbaan en na herstel van een back-up.
Gebruik optioneel oudere dist/site-mappen met de bijbehorende src/bundles.json.
"""
from pathlib import Path
from hashlib import sha256
from os import environ
from shutil import which
from sys import argv
from json import loads
from playwright.sync_api import sync_playwright

def script(site,current=False):
    script=(site/'ui/game.js').read_text()
    manifest=site.parent.parent/'src/bundles.json'
    if current and not manifest.exists():
        manifest=Path(__file__).resolve().parents[1]/'src/bundles.json'
    files=loads(manifest.read_text())['ui/game.js']
    script=script.split('const module'+str(files.index('ui/app.js'))+'=')[0]
    for name,file in {'S':'storage','P':'prices','M':'market','D':'deals','C':'career','T':'training'}.items():
        script+=f"\nwindow.{name}=module{files.index('world/'+file+'.js')};"
    return script

def visit(context,source):
    tab=context.new_page()
    tab.goto('https://ssl.localhost/')
    tab.add_script_tag(type='module',content=source)
    tab.wait_for_function('()=>!!window.T')
    return tab

def check(browser,old,current,low):
    context=browser.new_context(service_workers='block',locale='nl-NL')
    context.route('**/*',lambda r:r.fulfill(body='<!doctype html><title>Opslag</title>',content_type='text/html'))
    context.set_offline(True)
    try:
        tab=visit(context,old)
        slot=tab.evaluate("""async low=>{
          const w=C.createWorld('c8',23901),t=w.teams.c8,s=w.teams.c21,p=s.roster.find(a=>a.id==='p18rug6r-3');
          const price=low?1:P.terms28(w,s,p,0,t).ask;
          const q=D.aiDeal(w,t,p,s,price,0,{},price);
          if(!q||!M.offer(w,s.id,p.id,price,q.years,0,q.role,q.weekly,
             {...q.options20,sign28:q.fee},['c8','c5','c9']))throw Error('Geen bod');
          await S.saveWorld(w);
          return w.id;
        }""",low)
        tab.close()
        tab=visit(context,current)
        results=tab.evaluate("""async slot=>{
          const w=await S.read(slot),copy='ssl-opslag-307';
          await S.importBackup(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w})),copy);
          for(const id of [slot,copy]){
            const a=await S.read(id);
            if(id===copy)T.health21.injury(a,a.teams.c21.roster.find(x=>x.id==='p191u1vq-0'),{days:35},a.teams.c21,'Training');
            a.day=a.offers[0].due;
            M.settleOffers(a,true);await S.saveWorld(a);
          }
          return [slot,copy]
        }""",slot)
        tab.close()
        tab=visit(context,current)
        outcome=tab.evaluate("""async ids=>Promise.all(ids.map(async id=>{
          const w=await S.read(id),a=w.bidLog[0],t=w.teams.c8,s=w.teams.c21;
          M.settleOffers(w,true);
          return [a.state,a.amount,w.offers.length,t.trades28?.[s.id]?.[1]??0,s.trades28?.[t.id]?.[1]??0]
        }))""",results)
        print(sha256(old.encode()).hexdigest()[:10],outcome,flush=True)
        if low:
            assert outcome==[['Afgewezen',1,0,-.12,-.12]]*2
        else:
            assert outcome==[['Afgerond',307,0,.22,.22],['Afgewezen',307,0,0,0]]
    finally:context.close()

if __name__=='__main__':
    current=script(Path(environ.get('SSL_SITE','dist/site')).resolve(),current=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for path in argv[1:]:
                check(browser,script(Path(path).resolve()),current,False)
            for low in [False,True]:
                check(browser,current,current,low)
        finally:browser.close()
