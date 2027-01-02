"""Controleer kolomkeuze, dekking, terugkeer en eigen toernooi in de offline Pages-ZIP."""
import gzip
import json
from pathlib import Path
from sys import argv
from historie49 import open_file
from shutil import which
from playwright.sync_api import sync_playwright,expect
from facilities import install,ZIP,load,tap
from spelerskennis49 import example
from profielcijfers344 import LEAGUE,CUP,set_records
from identiteit49 import chart
from lezen import LARGE

def pick(p,key):
    return p.locator('.roster345 [data-pick345="'+key+'"]')

def pair(p,a,b):
    pick(p,'first').select_option(a)
    pick(p,'second').select_option(b)
    expect(pick(p,'first')).to_have_value(a)
    expect(pick(p,'second')).to_have_value(b)

def settle(p):
    p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')

def widths(p):
    for w,h in [(320,568),(360,780),(390,844),(412,915),(430,932),(844,390),(768,1024)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        for large in [False,True]:
            if large:p.evaluate(LARGE.replace('#app *','.roster345 *'))
            try:
                settle(p)
                overflow=p.locator('.roster345,.roster345 *:not(svg,svg *,select)').evaluate_all("""els=>els
                  .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
                  .map(e=>[e.className,e.innerText?.slice(0,20),e.clientWidth,e.scrollWidth])""")
                assert not overflow,(w,large,overflow[:5])
                broken=p.locator('.stat345 strong').evaluate_all("""els=>els.flatMap(e=>{
                  const box=e.getBoundingClientRect(),cell=e.parentElement.getBoundingClientRect();
                  const range=document.createRange();range.selectNodeContents(e);
                  return range.getClientRects().length>1||box.left<cell.left-1||box.right>cell.right+1?[e.innerText]:[];
                })""")
                assert not broken,(w,large,broken)
                # A long euro value may move under the name. On two-column
                # rows it still belongs under the correct heading.
                misaligned=p.locator('.list345:not(.wide345)[data-columns="2"] .line345:first-of-type .stat345').evaluate_all("""cells=>cells.flatMap(c=>{
                  const box=c.getBoundingClientRect(),th=document.querySelector('[data-sort345='+c.dataset.value345+']').getBoundingClientRect();
                  return Math.abs(box.left-th.left)>2||Math.abs(box.right-th.right)>2?[c.innerText]:[];
                })""")
                assert not misaligned,(w,large,misaligned)
            finally:
                if large:p.evaluate('window.normal()')
    p.set_viewport_size(dict(width=360,height=780))

def exercise_columns(p):
    # Exercise every option in both positions and both sort directions,
    # including replacement by the already selected second column.
    result=p.locator('.roster345').evaluate("""root=>{
      const pick=k=>root.querySelector('[data-pick345='+k+']');
      const set=(k,v)=>{const el=pick(k);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))};
      const cols=[...pick('first').options].map(o=>o.value);
      const n=root.querySelectorAll('.line345').length;
      const issues=[];
      for(const field of ['first','second'])for(const col of cols){
        if(pick('second').value==='')set('second',pick('first').value==='age'?'rating':'age');
        set(field,col);
        const selector='[data-sort345='+col+']';
        const cells=root.querySelectorAll('.line345 [data-value345='+col+'] strong');
        if(pick(field).value!==col||cells.length!==n||[...cells].some(c=>!c.textContent||/NaN|undefined|null/.test(c.textContent)))issues.push([field,col,'waarden']);
        for(let i=0;i<2;i++){
          root.querySelector(selector).click();
          if(root.querySelector(selector).getAttribute('aria-pressed')!=='true')issues.push([field,col,'sortering']);
        }
      }
      return {total:cols.length,issues}
    }""")
    assert result['total']>30 and not result['issues'],result
    print(result['total'],'statistieken in beide kolommen en beide sorteerrichtingen',flush=True)

def career(p):
    backup=example()
    data=json.loads(backup['buffer'])
    w=data['w']
    own=w['teams']['c0']
    cases=['mixed','sub','empty','legacy','partial','long']
    for i,kind in enumerate(cases):set_records(own['roster'][i],'c0','c1',kind)
    own['roster'][3]['week17']=83.727
    backup['buffer']=json.dumps(data).encode()
    load(p,backup)
    p.emulate_media(reduced_motion='reduce')
    tap(p,'tab:Selectie')
    # The normal selection is the actual table. Exercise it inside the
    # career page before separately opening the inline club dossier.
    expect(p.locator('#app .own345 .roster345')).to_be_visible()
    expect(p.locator('.own345 .line345')).to_have_count(len(own['roster']))
    assert p.locator('.line345').evaluate_all("els=>els.map(e=>e.dataset.person345)")==[x['id'] for x in own['roster']]
    pair(p,'assists','xa')
    expect(p.locator('[data-sort345=assists]')).to_be_visible()
    expect(p.locator('[data-sort345=xa]')).to_be_visible()
    widths(p)
    exercise_columns(p)
    pair(p,'worth','salary')
    widths(p)
    pair(p,'games','grade')
    pick(p,'comp').select_option(LEAGUE)
    p.locator('[data-toggle345]').tap()
    pick(p,'filter').select_option('Inzetbaar')
    p.locator('[data-sort345=grade]').tap()
    p.set_viewport_size(dict(width=320,height=568))
    last=p.locator('.line345').last
    last.evaluate("e=>e.scrollIntoView({block:'center'})")
    settle(p)
    scroll=p.evaluate('scrollY')
    assert scroll>150
    pid=last.get_attribute('data-person345')
    name=next(x['name'] for x in own['roster'] if x['id']==pid)
    for back in ['Escape','close','link']:
        last.tap()
        expect(p.locator('.identity344')).to_contain_text(name)
        if back=='Escape':p.keyboard.press('Escape')
        elif back=='link':p.locator('.return345').tap()
        else:tap(p,'close')
        expect(p.locator('#sheet')).to_be_hidden()
        expect(last).to_be_focused()
        assert last.get_attribute('data-person345')==pid
        assert abs(p.evaluate('scrollY')-scroll)<3
        expect(pick(p,'first')).to_have_value('games')
        expect(pick(p,'second')).to_have_value('grade')
        expect(pick(p,'comp')).to_have_value(LEAGUE)
        expect(pick(p,'filter')).to_have_value('Inzetbaar')
        expect(p.locator('[data-toggle345]')).to_have_attribute('aria-expanded','true')
        expect(p.locator('[data-sort345=grade]')).to_have_attribute('aria-pressed','true')
    # Open a second view of the same squad without overwriting the first.
    tap(p,'clubpage:c0')
    tap(p,'clubpage:c0:squad')
    expect(p.locator('#sheet [data-pick345=first]')).to_have_value('rating')
    expect(p.locator('#sheet [data-pick345=second]')).to_have_value('fit')
    expect(p.locator('#sheet .sqActions345')).to_have_count(0)
    tap(p,'close')
    expect(p.locator('#app [data-pick345=first]')).to_have_value('games')
    expect(p.locator('#app [data-pick345=comp]')).to_have_value(LEAGUE)
    print('Eigen selectie direct in carrière, drie terugroutes, filters, positie en los clubdossier',flush=True)
    chart(p)
    p.locator('.prRow[data-team=c0]').tap()
    tap(p,'clubpage:c0:squad')
    expect(p.locator('.prTabs .sel')).to_have_text('Selectie')
    widths(p)
    exercise_columns(p)
    pair(p,'salary','worth')
    if p.locator('[data-sort345=salary]').get_attribute('aria-pressed')!='true':p.locator('[data-sort345=salary]').tap()
    expect(p.locator('.line345').first).to_contain_text('83.727')
    widths(p)
    pair(p,'rating','')
    pick(p,'second').select_option('rating')
    expect(pick(p,'first')).to_have_value('rating')
    expect(pick(p,'second')).to_have_value('')
    expect(p.locator('.line345').first.locator('.stat345')).to_have_count(1)
    pair(p,'games','grade')
    expect(pick(p,'year').locator('option')).to_have_count(1)
    expect(pick(p,'comp').locator('option')).to_have_count(4)
    first,sub,empty,legacy,partial,long=[p.locator('[data-person345="'+pl['id']+'"]') for pl in own['roster'][:6]]
    values=lambda row:row.locator('.stat345 strong').all_inner_texts()
    assert values(first)==['4','7,57'] and values(sub)==['1','–']
    assert values(legacy)==['1','–'] and values(empty)==['0','–']
    assert values(partial)==['3','7,90'] and values(long)==['14','7,25']
    pick(p,'comp').select_option(LEAGUE)
    assert values(first)==['3','6,90'] and values(partial)==['1','7,90']
    pair(p,'starts','subs')
    assert values(first)==['2','1']
    pick(p,'comp').select_option(CUP)
    assert values(first)==['1','0'] and values(sub)==['0','1']
    pair(p,'minutes','goals')
    assert values(sub)==['bijna 30','1']
    widths(p)
    pick(p,'comp').select_option('')
    assert values(legacy)==['bijna 30','–'] and values(partial)==['121,8','–']
    if p.locator('[data-sort345=goals]').get_attribute('aria-pressed')!='true':p.locator('[data-sort345=goals]').tap()
    assert p.locator('.line345').first.get_attribute('data-person345')==own['roster'][5]['id']
    p.locator('[data-sort345=goals]').tap()
    assert values(p.locator('.line345').first)[1]=='0'
    assert values(p.locator('.line345').last)[1]=='–'
    find=p.locator('[data-find345]')
    find.fill('#1')
    expect(p.locator('.line345')).to_have_count(1)
    expect(first).to_be_visible()
    find.clear()
    more=p.locator('[data-toggle345]')
    more.tap()
    pick(p,'filter').select_option('base')
    expect(p.locator('.line345')).to_have_count(5)
    pick(p,'filter').select_option('bench')
    expect(p.locator('.line345')).to_have_count(len(own['roster'])-5)
    pick(p,'filter').select_option('')
    role=pick(p,'role').locator('option').nth(1).get_attribute('value')
    pick(p,'role').select_option(role)
    expect(p.locator('.line345')).to_have_count(sum(pl['profile']==role for pl in own['roster']))
    expect(pick(p,'role').locator('xpath=../span')).to_have_text(role)
    p.locator('[data-reset345]:visible').tap()
    expect(pick(p,'role').locator('xpath=../span')).to_have_text('Alle profielen')
    pick(p,'comp').select_option(CUP)
    p.set_viewport_size(dict(width=320,height=568))
    pane=p.locator('#sheet .sheetbody')
    last=p.locator('.line345').last
    last.evaluate("e=>e.scrollIntoView({block:'center'})")
    settle(p)
    # The compact club title and pinned tabs must not cover the sort bar.
    tabs=p.locator('.prTabs').bounding_box()
    header=p.locator('.sort345').bounding_box()
    assert header['y']>=tabs['y']+tabs['height']-1,(tabs,header)
    scroll=pane.evaluate('e=>e.scrollTop')
    assert scroll>150
    pid=last.get_attribute('data-person345')
    last.tap()
    expect(p.locator('.identity344')).to_be_visible()
    p.keyboard.press('Escape')
    expect(last).to_be_focused()
    assert last.get_attribute('data-person345')==pid
    assert abs(pane.evaluate('e=>e.scrollTop')-scroll)<3
    expect(pick(p,'first')).to_have_value('minutes')
    expect(pick(p,'second')).to_have_value('goals')
    expect(pick(p,'comp')).to_have_value(CUP)
    expect(more).to_have_attribute('aria-expanded','true')
    tap(p,'clubpage:c0:identity')
    tap(p,'clubpage:c0:squad')
    expect(pick(p,'comp')).to_have_value(CUP)
    tap(p,'close')
    chart(p)
    p.locator('.prRow[data-team=c16]').tap()
    tap(p,'clubpage:c16:squad')
    widths(p)
    exercise_columns(p)
    print('Eigen club, ADO, gemengde registraties, filters, terugkeer en breedten met dubbele tekstgrootte gecontroleerd',flush=True)

def custom(p):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=360,height=780))
    for k in ['setup:custom','newcustom','rulesworld']:tap(p,k)
    p.select_option('#careerlength','6')
    tap(p,'setworld')
    tap(p,'advance')
    expect(p.locator('[data-act="cplay"]').first).to_be_visible(timeout=30000)
    tap(p,'csim')
    expect(p.locator('#sheet')).to_contain_text('Wedstrijduitslag',timeout=60000)
    tap(p,'close')
    p.locator('#app [data-act^="clubview:"]:visible').first.tap()
    p.locator('.prTabs [data-key=squad]').tap()
    pair(p,'games','goals')
    expect(pick(p,'first').locator('option[value=salary]')).to_have_count(0)
    expect(p.locator('.line345[data-act]')).to_have_count(0)
    row=p.locator('.line345').first
    name=row.locator('.name345 b').inner_text()
    row.tap()
    expect(p.locator('.identity344')).to_contain_text(name)
    expect(p.locator('.totals344')).to_be_visible()
    expect(p.locator('#sheet [data-act^="bid:"],#sheet [data-act^="player:"]')).to_have_count(0)
    p.keyboard.press('Escape')
    expect(row).to_be_focused()
    print('Eigen competitie met gespeeld duel en alleen-lezenprofiel',flush=True)

def history(p,backup):
    """Compare real older backups to the original appearances for ADO."""
    raw=Path(backup).read_bytes()
    w=json.loads(gzip.decompress(raw) if raw[:2]==bytes((31,139)) else raw)['w']
    assert w['year']>1
    t=w['teams']['c16']
    p.set_viewport_size(dict(width=320,height=660))
    p.emulate_media(reduced_motion='reduce')
    open_file(p,backup)
    chart(p)
    p.locator('.prRow[data-team=c16]').tap()
    tap(p,'clubpage:c16:squad')
    pair(p,'games','goals')
    observed=0
    years=set()
    for year in range(1,w['year']):
        records=[(pl['id'],r) for pl in t['roster'] for r in pl.get('life20',{}).get('detail21',[])
                 if r[:2]==[year,t['id']] and not r[2].startswith('intl/')]
        if not records:continue
        years.add(year)
        pick(p,'year').select_option(str(year))
        for comp in sorted({r[2] for _,r in records}):
            pick(p,'comp').select_option(comp)
            for pid,r in records:
                if r[2]!=comp:continue
                row=p.locator('[data-person345="'+pid+'"]')
                values=row.locator('.stat345 strong').all_inner_texts()
                assert values==[str(r[3]),str(r[6])],(year,comp,pid,values,r[:7])
                observed+=1
    assert years and observed
    pick(p,'year').select_option('')
    assert pick(p,'year').input_value()==''
    print('Geïmporteerde carrière seizoen',w['year'],'·',observed,'eerdere speler-competitieregistraties over',len(years),'seizoenen',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            if argv[1:]:
                for backup in argv[1:]:
                    with install(browser,ZIP,touch=True) as page:history(page,backup)
            else:
                for test in (career,custom):
                    with install(browser,ZIP,touch=True) as page:test(page)
        finally:browser.close()
