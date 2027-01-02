"""Controleer de weergave en bediening met de gewone selecties van Roda en Volendam.

tactiek345.py bestrijkt de profielroutes, speciale rugnummers en een drukke hoek.
Hier komen alle acht weergaven, de referentieclubs en de veldvergroting samen.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from mobile import Touch,center
from lezen import CHECK,LARGE,CONTRAST

FRAME="""async () => {await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}"""
PITCH=r"""root=>{
 const fail=[],board=root.querySelector('#formation'),list=[...root.querySelectorAll('#starter22 .candidate345')];
 const dots=[...board.querySelectorAll('.formdot')],picked=root.querySelector('#pick31 button');
 if(dots.length!==5||list.length!==5||!picked)return ['vijftal of spelerskaart ontbreekt'];
 if(board.innerText.replace(/\s/g,'')!==dots.map(d=>d.innerText).join('')||
    board.querySelector('.tag345,.metric345,.pointers345'))fail.push('extra tekst op het veld');
 const active=list.findIndex(e=>e.classList.contains('focus345'));
 if(active<0||root.querySelectorAll('.candidate345.focus345').length!==1)return ['selectie niet eenduidig'];
 if(board.contains(picked)||picked.getBoundingClientRect().height<40||picked.scrollWidth>picked.clientWidth+1)
   fail.push('spelerskaart');
 for(const disc of root.querySelectorAll('.switch345 b,.focusDisc345')){
   const {width,height}=disc.getBoundingClientRect();
   if(width&&Math.abs(width-height)>0.5)fail.push(['ovale spelersschijf',disc.innerText,width,height]);
 }
 const style=e=>{const s=getComputedStyle(e);return [s.background,s.boxShadow,s.border,s.outline].join(';')};
 if(style(list[active])===style(list[(active+1)%5]))fail.push('markering in selectie');
 const field=board.getBoundingClientRect();
 const numbers=dots.map(d=>{
   const range=document.createRange();range.selectNodeContents(d);return range.getBoundingClientRect();
 });
 dots.forEach((dot,i)=>{
   const row=list[i],shirt=row.querySelector('.switch345'),nr=shirt.querySelector('b').textContent;
   const person=row.querySelector('.person345'),name=person.querySelector('span').title;
   const value=person.querySelector('.metric345').textContent,label=dot.getAttribute('aria-label')||'';
   if(dot.dataset.slot!==String(i)||!/^\d{1,2}$/.test(nr)||dot.innerText!==nr||
      !label.startsWith(nr+' · '+name+' · ')||!label.endsWith(' '+value))fail.push(['rugnummer of omschrijving',i,nr,name,label]);
   // ::after vergroot het tikgebied buiten de schijf. Meet alleen de tekst.
   const r=numbers[i],circle=dot.getBoundingClientRect();
   if(r.left<circle.left-1||r.right>circle.right+1||r.top<circle.top-1||r.bottom>circle.bottom+1||
      getComputedStyle(dot).visibility!=='visible')fail.push(['nummer afgesneden',i]);
   if(r.width<1||r.left<field.left-1||r.top<field.top-1||r.right>field.right+1||r.bottom>field.bottom+1||
      numbers.some((q,j)=>j!==i&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top))
     fail.push(['nummer buiten het veld of overlapt',i]);
   if(dot.classList.contains('on')!==(i===active)||!['false','true'].includes(dot.ariaPressed)||
      dot.ariaPressed!==shirt.ariaPressed||
      (dot.ariaPressed==='true'&&i!==active))fail.push(['selectie en veld',i]);
   if(i===active){
     const rating=picked.querySelector('.focusRating345 strong'),number=picked.querySelector('.focusDisc345');
     if(picked.dataset.act!==person.dataset.act||!picked.innerText.replace(/\s+/g,' ').includes(name)||
        !number?.offsetWidth||number.innerText!==nr)fail.push(['gekozen speler',nr,name,picked.innerText]);
     if(!rating?.offsetWidth||!rating.classList.contains('ssl-rating346')||
        root.querySelector('#display345').value==='rating'&&rating.innerText!==value)
       fail.push(['rating',value,picked.innerText]);
   }
 });
 return fail;
}"""
RENDER="""root=>{
 const fail=("""+PITCH+""")(root),one=(n,s)=>n.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const box=e=>e.getBoundingClientRect(),center=r=>[r.x+r.width/2,r.y+r.height/2];
 const rows=all('.candidate345'),board=one(root,'#formation'),field=box(board),portrait=innerWidth<innerHeight;
 const where=all('.formdot'),dots=where.map(box),turf=box(one(board,'.turf345'));
 const status=one(root,'#display345').value,normal=status==='rating';
 const chip=n=>one(n,'.metric345'),bg=n=>getComputedStyle(chip(n)).backgroundColor;
 if(rows.length<7||!one(root,'#subs22').offsetHeight)fail.push('wisselbank');
 if(Math.abs(field.width/field.height-(portrait?8/7:7/8))>.002)fail.push('veldverhouding');
 where.forEach((dot,i)=>{
   if(dots[i].width<23.99||dots[i].height<23.99)fail.push(['tikgebied',i,dots[i].width,dots[i].height]);
   const u=parseFloat(where[i].style.left)/100,w=parseFloat(where[i].style.top)/100;
   const [x,y]=center(dots[i]);
   if(Math.abs((x-field.x)/field.width-(portrait?w:u))>.002||
      Math.abs((y-field.y)/field.height-(portrait?1-u:w))>.002)fail.push(['coördinaat',i]);
 });
 rows.forEach((row,i)=>{
  const label=one(row,'.person345 span'),n=box(one(row,'.switch345 b')),s=box(label),m=box(chip(row));
  if(Math.abs(box(row).height-box(rows[0]).height)>.1||box(row).height<43.9)fail.push(['rijhoogte',i,box(row).height]);
  if(s.x<n.right+2||m.x<s.right+1||Math.abs(center(s)[1]-center(m)[1])>1||
     Math.abs(m.right-box(chip(rows[0])).right)>1)fail.push(['kolom',i,label.textContent]);
  if(!label.title||label.textContent.length<1||label.scrollWidth>label.clientWidth+1)fail.push(['naam',i]);
  if(chip(row).classList.contains('ssl-rating346')!==normal)fail.push(['kleur',i]);
 });
 const actions=box(one(root,'.store345')),tools=box(one(root,'#editTools17'));
 // The desktop places fine tuning alongside the actions, to their right.
 if(actions.top<turf.bottom-1||!(actions.bottom<=tools.top||actions.right<=tools.left&&actions.top<=tools.top))fail.push('bewaarvolgorde');
 if(box(one(root,'.library345')).top<=box(one(root,'.work345')).bottom)fail.push('bibliotheek');
 return {fail,colors:normal?rows.map(r=>[chip(r).textContent,bg(r)]):[]};
}"""

def check_pick(p,index,pressed):
    p.evaluate(FRAME)
    failures=p.locator('#coach22').evaluate(PITCH)
    assert not failures,(p.viewport_size,index,failures)
    active=p.locator('.candidate345.focus345')
    expect(active).to_have_attribute('data-assignment',str(index))
    expect(active.locator('.switch345')).to_have_attribute('aria-pressed',str(pressed).lower())
    assert active.evaluate("""row=>{
       const a=row.getBoundingClientRect(),b=row.closest('.roll345').getBoundingClientRect();
       return a.top>=b.top-1&&a.bottom<=b.bottom+1;
    }"""),('gekozen speler buiten beeld',index,p.viewport_size)

def verify_layout(p,club,shots,colors):
    controls=p.locator('#display345')
    options=controls.locator('option').evaluate_all("xs=>xs.map(e=>e.value)")
    assert set(options)=={'rating','mark','fit','power','aim','mass','stamina','time'}
    for w,h in [(320,568),(360,740),(390,844),(412,915),(568,320),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate(FRAME)
        for key in options:
            controls.select_option(key)
            p.evaluate(FRAME)
            data=p.locator('#coach22').evaluate(RENDER)
            assert not data['fail'],(club,w,key,data['fail'])
            if w in (390,412) and key in ('time','rating'):
                expect(p.locator('.person345 [data-surname345="Hendriks"]')).to_have_text('Hendriks')
            for n,color in data['colors']:
                assert color==colors.setdefault(n,color),(club,n,color,colors[n])
            if key=='rating':
                p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                if shots:p.screenshot(path=shots/f'{club}-{w}.png')
                contrast=p.evaluate(CONTRAST)
                assert not [x for x in contrast['low'] if '345' in str(x)],contrast
            if key in ['rating','time']:
                p.evaluate(LARGE)
                issues=p.evaluate(CHECK)
                assert not any(issues.values()),(club,w,key,issues)
                p.evaluate('normal()')
        controls.select_option('rating')
        if w<h:
            p.locator('#zoom345').tap()
            p.evaluate(FRAME)
            data=p.locator('#coach22').evaluate(RENDER)
            assert not data['fail'],(club,w,'vergroot',data['fail'])
            p.locator('#zoom345').tap()

def verify_moves(p,width,height):
    p.set_viewport_size(dict(width=width,height=height))
    p.locator('.work345').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.locator('.roll345').evaluate('e=>e.scrollTop=0')
    p.evaluate(FRAME)
    touch=Touch(p)
    def row(i):
        return p.locator(f'[data-assignment="{i}"] .person345 span')
    def team():
        return p.locator('.person345 span').evaluate_all('xs=>xs.map(e=>e.title)')
    target=p.locator('#formation [data-slot="1"]')
    before=team()
    # Bij keuze op het veld moet een eerder uit beeld gescrolde speler
    # terugkomen in de lijst, zonder de opstelling te veranderen.
    roll=p.locator('.roll345')
    for i in [3,0,4,1,2]:
        bottom=roll.evaluate('e=>{e.scrollTop=e.scrollHeight;return e.scrollTop}')
        p.locator(f'#formation [data-slot="{i}"]').tap()
        check_pick(p,i,True)
        if i==0:
            print(width,'· lijst bij reserves',bottom,'px, na keuze vanaf het veld',roll.evaluate('e=>e.scrollTop'),'px',flush=True)
        p.locator(f'[data-assignment="{i}"] .switch345').tap()
        check_pick(p,i,False)
    target.press('Enter')
    check_pick(p,1,True)
    expect(target).to_be_focused()
    same=p.locator('[data-assignment="1"] .switch345')
    same.press('Space')
    check_pick(p,1,False)
    expect(same).to_be_focused()
    assert team()==before
    expect(p.locator('#cancel22')).to_be_disabled()
    p.locator('.work345').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.locator('.roll345').evaluate('e=>e.scrollTop=0')
    p.evaluate(FRAME)
    touch.drag(center(row(5)),center(target),'Cancel')
    assert team()==before
    touch.drag(center(row(5)),center(target))
    expect(p.locator('#hint22')).to_contain_text('op plek')
    check_pick(p,1,False)
    after=team()
    assert after[1]==before[5] and after[5]==before[1]
    row(1).tap()
    expect(p.locator('#sheetTitle49')).to_have_text(after[1])
    p.locator('.return345').tap()
    assert team()==after
    p.locator('#cancel22').tap()
    assert team()==before

def trial(browser,folder,archive,club,shots,colors):
    backup=folder/(club+'.json')
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w:C.createWorld(process.argv[2],23903)}));
""",str(backup),club],check=True)
    name=json.loads(backup.read_text())['w']['teams'][club]['name']
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        p.set_default_timeout(10000)
        p.set_viewport_size(dict(width=390,height=844))
        load(p,backup,name)
        tap(p,'tab:Menu')
        tap(p,'go15:Tactiek:')
        expect(p.locator('#toast')).not_to_be_visible()
        verify_layout(p,club,shots,colors)
        for width,height in [(320,568),(412,915)]:
            verify_moves(p,width,height)
        print(name,'· zes schermformaten, acht statistieken, nauwkeurige posities, namen en kleuren, vergroten en slepen')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            colors={}
            for club in ['c23','c19']:
                trial(browser,Path(temp),opt.archive,club,opt.shots,colors)
        finally:
            browser.close()
