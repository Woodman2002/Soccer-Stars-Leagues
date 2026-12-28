"""Check the sole offline file with Chromium on mobile and desktop."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from shutil import which
from sys import argv
import csv, tempfile

path=Path(argv[1]).resolve()
draft='--oefen' in argv
with sync_playwright() as pw,tempfile.TemporaryDirectory() as temp:
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 for width,height in [(320,568),(360,800),(390,844),(1366,768)]:
  c=b.new_context(viewport={'width':width,'height':height},locale='nl-NL',is_mobile=width<600,has_touch=width<600,accept_downloads=True,offline=True)
  p=c.new_page()
  errors=[];web=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  url='http://127.0.0.1/verslag.html'
  p.route(url,lambda route:route.fulfill(path=path,content_type='text/html; charset=utf-8'))
  p.on('request',lambda r:web.append(r.url) if r.url!=url and not r.url.startswith(('file:','blob:','data:')) else None)
  p.set_default_timeout(30000)
  p.goto(url)
  assert not errors,errors
  loc=p.locator
  def click(css):
   if width<600:loc(css).tap()
   else:loc(css).click()
  def check():
   assert not errors,errors
   result=p.evaluate("""()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('main>section:not([hidden]) :is(input,button,select,.wrap,article p,summary)')].filter(e=>e.getClientRects().length&&!e.closest('td,th')&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1)).map(e=>e.outerHTML.slice(0,100))]""")
   assert result==[0],(width,p.url,result[:4])
  def tab(id):
   link='#nav [href="#'+id+'"]'
   if not loc(link).is_visible():click('#browse44')
   click(link)
   expect(loc('#sections44')).to_be_hidden()
   expect(loc('#'+id)).to_be_visible()
   check()
  def export(button,number,expected):
   with p.expect_download() as grab:click(button)
   file=Path(temp)/grab.value.suggested_filename
   grab.value.save_as(file)
   with file.open(encoding='utf-8-sig',newline='') as f:raw=list(csv.reader(f,delimiter=';'))
   assert len(raw)==number+1 and all(len(r)==len(raw[0]) for r in raw)
   assert expected in str(raw[1:]),(button,expected)
  click('#browse44');expect(loc('#sections44')).to_be_visible()
  assert loc('#sections44').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
  p.keyboard.press('Escape');expect(loc('#sections44')).to_be_hidden()
  assert loc('#nav').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
  for key in loc('#nav a').evaluate_all("aa=>aa.map(a=>a.hash.slice(1))"):tab(key)
  tab('controles')
  expect(loc('#checkList details:not([hidden])')).to_have_count(223)
  loc('#checkG').select_option('F')
  expect(loc('#checkList details:not([hidden])')).to_have_count(17)
  loc('#checkV').select_option('open')
  assert all(t!='Goed' for t in loc('#checkList details:not([hidden]) .badge').all_text_contents())
  click('#checkReset');loc('#checkQ').fill('Roeselare')
  assert loc('#checkList details:not([hidden])').count()>0
  click('#checkReset');loc('#checkG').select_option('T')
  export('#checkCsv',12,'T12');check()
  tab('prioriteiten')
  expect(loc('#priorityList details:not([hidden])')).to_have_count(72)
  loc('#priorityG').select_option('7');expect(loc('#priorityList details:not([hidden])')).to_have_count(9)
  click('#punt-7\\.06 summary')
  check();export('#priorityCsv',9,'7.06')
  tab('zoeken');loc('#global').fill('F01')
  click('#results a[href="#punt-F01"]')
  expect(loc('#punt-F01 dd').first).to_be_visible()
  check()
  tab('clubs')
  expect(loc('#clubTable tbody tr')).to_have_count(40)
  click('#clubNext');expect(loc('#clubTable .pager span')).to_contain_text('Pagina 2 ')
  loc('#clubFocus').select_option('c0')
  loc('#clubOne').check()
  expect(loc('#clubTable tbody tr')).to_have_count(1 if draft else 10)
  graph=loc('#chart').inner_text();assert 'PSV' in graph
  loc('#clubS').select_option('1')
  expect(loc('#clubTable tbody tr')).to_have_count(1);assert graph==loc('#chart').inner_text()
  assert loc('#chart svg').count()==2
  check();export('#clubCsv',1,'PSV')
  if not draft:
   expect(loc('#decide section')).to_have_count(1)
   loc('#policyOther').select_option('c1')
   expect(loc('#decide section')).to_have_count(2)
   assert 'PSV' in loc('#decide h3').first.inner_text()
   strength=loc('#decide .statline').filter(has_text='Gemiddelde sterkte bij aftrap').locator('b')
   assert all(' tegen ' in v and '—' not in v for v in strength.all_inner_texts()) and strength.count()==2
   original=loc('#decide').inner_text()
   loc('#policyYear').select_option('10')
   expect(loc('#decide section')).to_have_count(2)
   assert 'Jaarresultaat' in loc('#decide').inner_text() and original!=loc('#decide').inner_text()
   for label in ('Verhuur aan scholen','Mediarechten','Bruto · netto dit seizoen'):
    assert loc('#decide').inner_text().count(label)==2, label
   assert graph==loc('#chart').inner_text()
   check()
  tab('tabellen')
  loc('#dataName').select_option('verstek44')
  expect(loc('#tableNote')).to_contain_text('verstek44.csv')
  loc('#dataCol').select_option('herkomst')
  loc('#dataVal').fill('2.43 · opdracht');expect(loc('#dataTable tbody tr')).to_have_count(11)
  click('#dataTable th:nth-child(2)');check()
  export('#dataCsv',11,'Roeselare')
  loc('#dataQ').fill('Roeselare');expect(loc('#dataTable tbody tr')).to_have_count(1)
  loc('#dataQ').fill('xxyyzz456');expect(loc('#dataCsv')).to_be_disabled()
  click('#dataReset');check()
  if not draft:
   loc('#dataName').select_option('basis44')
   expect(loc('#tableNote')).to_contain_text('basis44.csv',timeout=90000)
   loc('#dataQ').fill('PSV');expect(loc('#dataTable tbody tr').first).to_contain_text('PSV')
   assert loc('#dataTable .wrap').evaluate("e=>{e.scrollLeft=e.scrollWidth;return e.scrollLeft>0}")
   check()
   if width==1366:
    names=loc('#dataName option').evaluate_all("a=>a.map(x=>x.value)")
    for name in names:
     loc('#dataName').select_option(name)
     expect(loc('#tableNote')).to_contain_text(name+'.csv',timeout=90000)
     check()
  assert not errors and not web,(errors,web)
  print(width,'navigatie, tellers, zoeken, gefilterde CSV, openen en schuiven, vaste grafieken, 11 oude uitslagen, offline',flush=True)
  c.close()
 b.close()
