"""Measure installation and first offline landing under the same local setup."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from time import perf_counter
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tests'))
from browser import Handler,DIST,ZIP
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 for run in range(3):
  items=[('2.43',Path(sys.argv[1])),(Path('VERSION').read_text().strip(),ZIP)]
  for label,archive in (items[::-1] if run%2 else items):
   with TemporaryDirectory(dir=DIST) as temp:
    with ZipFile(archive) as z:
     names=z.namelist()
     assert 'index.html' in names and not z.testzip()
     z.extractall(temp)
     raw=sum(i.file_size for i in z.infolist())
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp))
    Thread(target=server.serve_forever,daemon=True).start()
    ctx=b.new_context(locale='nl-NL',viewport=dict(width=360,height=800),has_touch=True,is_mobile=True)
    try:
     p=ctx.new_page()
     errors=[]
     p.on('pageerror',lambda e:errors.append(str(e)))
     start=perf_counter()
     p.goto('http://127.0.0.1:%s/'%server.server_port,wait_until='domcontentloaded')
     expect(p.locator('.landing31')).to_be_visible(timeout=60000)
     visible=perf_counter()
     expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
     ready=perf_counter()
     ctx.set_offline(True)
     t=perf_counter()
     assert p.reload().from_service_worker
     expect(p.locator('.landing31')).to_be_visible(timeout=60000)
     offline=perf_counter()
     usage=p.evaluate("async()=>{const r=await navigator.storage.estimate();return [r.usage,performance.memory?.usedJSHeapSize]}")
     assert not errors,errors
     print(json.dumps(dict(versie=label,reeks=run+1,browser=b.version,pagina_ms=round((visible-start)*1000),gereed_ms=round((ready-start)*1000),
      offline_ms=round((offline-t)*1000),bytes=archive.stat().st_size,ruw=raw,opslag=usage[0],heap=usage[1],bestanden=len(names))),flush=True)
    finally:
     ctx.close()
     server.shutdown();server.server_close()
 b.close()
