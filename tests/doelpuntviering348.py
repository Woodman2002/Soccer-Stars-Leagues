"""Onderzoek één live schot onder zes scherm- en tekstinstellingen in de offline Pages-ZIP."""
from pathlib import Path
import ast
from argparse import ArgumentParser
from hashlib import sha256
from shutil import which
from coach_upgrade import install
from mobile import act,seed_next_draw,pitch,Touch,match_record
from browser import ZIP
from playwright.sync_api import sync_playwright,expect
METER=next(ast.literal_eval(s.value) for s in ast.parse(Path('tests/geluidskeuze346.py').read_text()).body if isinstance(s,ast.Assign) and s.targets[0].id=='METER')

OBSERVE="""(()=>{
const obs={frames:[],score:[],start:null}
window.obs=obs
const canvas=document.querySelector('#board'),b=document.querySelector('#goalbanner')
function sample(t){
 if (!b.hidden){
   if(obs.start===null)obs.start=t
   const dt=Math.floor(t-obs.start)
   if(!obs.frames.length||dt-obs.frames.at(-1)[0]>=60){
     const c=canvas.getContext('2d')
     const portrait=document.querySelector('#arena22').dataset.dock==='portrait'
     const s=Math.min(canvas.width/(portrait?516:984),canvas.height/(portrait?984:516))
     const p=(x,y)=>portrait?[canvas.width/2+(y-240)*s,canvas.height/2+(420-x)*s]:[canvas.width/2+(x-420)*s,canvas.height/2+(y-240)*s]
     function checksum(x,y,w,h){
       const [a,b]=p(x,y),[r,k]=p(x+w,y+h)
       const pixels=c.getImageData(Math.floor(Math.min(a,r)),Math.floor(Math.min(b,k)),Math.ceil(Math.abs(r-a)),Math.ceil(Math.abs(k-b))).data
       let value=0; for(let i=0;i<pixels.length;i+=4)value=(value*31+pixels[i]+7*pixels[i+1]+11*pixels[i+2])|0
       return value
     }
     obs.frames.push([dt,checksum(-37,180,35,120),checksum(842,180,35,120),checksum(5,-16,830,14),checksum(5,483,830,14)])
     obs.score.push([document.querySelector('#score').innerText,document.querySelector('#clock').innerText])
   }
 }else if(obs.start!==null){obs.end=Math.floor(t-obs.start);return}
 requestAnimationFrame(sample)
}
requestAnimationFrame(sample)
})()"""
def run(b,w,h,away,quiet,scale,shots):
 tag=f'{scale}-{w}-{h}-{"uit" if away else "thuis"}-{"stil" if quiet else "gewoon"}'
 with install(b,ZIP,touch=True) as p:
  p.set_viewport_size(dict(width=w,height=h));p.emulate_media(reduced_motion='reduce' if quiet else 'no-preference')
  p.add_init_script(METER)
  assert p.reload().from_service_worker
  expect(p.locator('.landing31')).to_be_visible(timeout=5000)
  p.set_default_timeout(12000)
  seed_next_draw(p,0)
  act(p,'setup:local')
  p.select_option('#length','6')
  for side,name,club in [('homeclub','FC Volendam','c19'),('awayclub','ADO Den Haag','c16')]:
   box=p.locator('.picker[data-field="'+side+'"]')
   box.locator('[data-act=pickroot]').tap()
   box.locator('.findTeam49').fill(name)
   act(p,'pickteam:'+club)
  seed_next_draw(p,123)
  act(p,'newfree')
  expect(p.locator('#board')).to_be_visible()
  act(p,'pause');act(p,'exitlive')
  expect(p.locator('.landing31')).to_be_visible()
  old=match_record(p,'direct')
  # Directe vrije uitgangspositie in een tijdelijk profiel. Herstel de gekozen teams.
  assert old
  p.evaluate("""([away,teams])=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('soccer-stars-leagues-v1',1)
    req.onsuccess=()=>{
     const db=req.result,tx=db.transaction('records','readwrite'),st=tx.objectStore('records'),g=st.get('match/free')
     g.onsuccess=()=>{
      const save=g.result,m=save.m
      const old=m.board.map(({x,y})=>({x,y}))
      m.teams=teams;m.occasion=""
      if(away)old.forEach(({x,y},i)=>Object.assign(m.board[i<10?(i+5)%10:i],{x:840-x,y}))
      m.turn=Number(away);st.put(save,'match/free')
     }
     tx.oncomplete=()=>{db.close();resolve(true)}
     tx.onabort=()=>reject(tx.error)
    }
   })""",[away,old["teams"]])
  act(p,'resumefree');expect(p.locator('#board')).to_be_visible()
  if scale==200:p.evaluate("document.documentElement.style.fontSize='200%'")
  p.wait_for_timeout(270)
  xy=pitch(p)
  p.evaluate(OBSERVE)
  p.evaluate('probe.reset()')
  Touch(p).drag(xy(365 if away else 475,248),xy(545 if away else 295,248))
  banner=p.locator('#goalbanner')
  expect(banner).to_be_visible(timeout=5500)
  p.wait_for_timeout(460)
  card=p.evaluate("""()=>{
    const el=s=>document.querySelector(s)
    const b=el('#goalbanner'),c=el('.goalcard')
    const box=el('.boardbox').getBoundingClientRect(), controls=[c,...b.querySelectorAll('button:not([hidden])')]
    const cut=controls.map(el=>{const r=el.getBoundingClientRect();return Math.max(0,box.left-r.left,r.right-box.right,box.top-r.top,r.bottom-box.bottom)})
    return {cut,vert:el('.goalcard>div').scrollHeight-el('.goalcard>div').clientHeight,text:c.innerText,side:b.dataset.side,color:getComputedStyle(c).getPropertyValue('--winner'),home:getComputedStyle(c).getPropertyValue('--home-shirt346'),away:getComputedStyle(c).getPropertyValue('--away-shirt346'), animation:getComputedStyle(c).animationName,buttons:[...b.querySelectorAll('button:not([hidden])')].map(btn=>{const r=btn.getBoundingClientRect();return [btn.dataset.act,Math.round(r.width),Math.round(r.height),r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]}), overflow:[...b.querySelectorAll('span,b,button,small,.goalcard')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>1).map(e=>[e.id,e.tagName,e.scrollWidth-e.clientWidth])}
  }""")
  print(tag,card)
  if shots:p.screenshot(path=shots/(tag+'.jpg'),type='jpeg',quality=78)
  assert max(card['cut'])<=1 and card['vert']<=1,card
  p.wait_for_timeout(420)
  meter=p.evaluate('probe.read()')
  expect(banner).to_be_hidden(timeout=7500)
  p.wait_for_function('!!obs.end',timeout=2000)
  obs=p.evaluate('obs')
  after=[x for x in obs['frames'] if 410<x[0]<960]
  variation=[len({row[i] for row in after}) for i in [1,2,3,4]]
  expected='0 – 1' if away else '1 – 0'
  print(tag,dict(duree=obs['end'],frames=len(obs['frames']),samples=len(after),netten_en_tribunes=variation,score=set(s[0] for s in obs['score']),klok=set(s[1] for s in obs['score']),audio=meter))
  act(p,'pause');p.locator('#sheet [data-act=matchstats]').tap(timeout=2500)
  report=p.locator('#sheet');expect(report).to_be_visible()
  print('verslag',report.inner_text()[:255].replace('\n',' '))
  saved=match_record(p);print('goal',saved['goals'])

  assert (card['animation']=='none')==quiet
  assert card['side']==str(int(away)) and card['color']==card['away' if away else 'home']
  assert len(card['buttons'])==2 and all(r[3] and r[2]>=44 and r[1]>=44 for r in card['buttons']) and not card['overflow']
  assert saved['score']==[int(not away),int(away)] and len(saved['goals'])==1 and saved['goals'][0]['player'] in card['text']
  assert {x[0] for x in obs['score']}=={expected} and len({x[1] for x in obs['score']})==1
  assert obs['end']>=2900
  assert len(after)>=2 and variation[int(away)]==1 and ((variation[1-int(away)]>1 and variation[2]>1 and variation[3]>1) if not quiet else variation==[1,1,1,1])
  sounds=set(meter['totals'])
  assert {'MIX','shot','ball'}<=sounds and {'tribune','bed','fullBed','smallBed'}&sounds
  ambient={'stadiongoal','uitbarsting','lateGoal','localGoal','smallGoal'}
  assert (ambient|({'awayGoal','uit'} if away else {'goal','roar','thuis'})) & sounds
  goal=saved['goals'][0]
  assert goal['time'] in card['text'] and old['teams'][int(away)]['name'] in card['text']
  expected_stats='0\nPogingen\n1\n0\nOp doel\n1' if away else '1\nPogingen\n0\n1\nOp doel\n0'
  before=report.inner_text()
  assert expected_stats in before and goal['time'] in before and goal['player'] in before and expected in before
  numbers=report.locator('.ssl-x strong').all_inner_texts()
  print('xG',numbers,saved.get('expected'))
  assert saved['expected'][int(away)]==[1,1000] and numbers[int(away)]=='1,00'
  assert numbers[int(not away)]=='–' and saved['expected'][int(not away)]==[0,0]
  report.locator('.a21-film').tap()
  expect(report.locator('.reviewline')).to_contain_text(goal['player'])
  expect(report.locator('.reviewline')).to_contain_text(goal['time'])
  print('film',report.locator('.reviewline').inner_text()[:165].replace('\n',' '))
  slider=report.locator('#replaystep')
  slider.focus();slider.press('End')
  expect(slider).to_have_value(slider.get_attribute('max'))
  slider.press('Home');expect(slider).to_have_value('0')
  report.locator('header .filmBack49').tap()
  assert before==report.inner_text()
  following=match_record(p)
  for key in ('score','goals','clock','stats','turn','kick','expected','on'):
   assert following.get(key)==saved.get(key),key
  assert p.reload().from_service_worker
  act(p,'resumefree');expect(p.locator('#score')).to_have_text(expected)
  expect(p.locator('#goalbanner')).to_be_hidden()
  act(p,'pause')
  again=match_record(p)
  for key in ('score','goals','stats','expected','on'):
   assert again.get(key)==saved.get(key),key
  print(tag,'OK, doelpunt, tribune, nettoestand, geluid, klok, cijfers, film en hervatten')

if __name__=='__main__':
 parser=ArgumentParser(description=__doc__)
 parser.add_argument('--shots',type=Path)
 parser.add_argument('--case',type=int,choices=range(6))
 args=parser.parse_args()
 if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
 print(ZIP,sha256(ZIP.read_bytes()).hexdigest())
 cases=[(568,320,True,False,200),(320,568,False,False,200),
        (320,568,False,False,100),(568,320,True,False,100),
        (768,1024,False,True,100),(1180,820,True,True,100)]
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),args=['--mute-audio'])
  print('Chromium',b.version)
  try:
   for i,case in enumerate(cases):
    if args.case is None or i==args.case:run(b,*case,args.shots)
  finally:b.close()
