"""Vergelijk de kassa en beslisregels van de aangeleverde versie van Kaatsvoetbal.
Voer uit met de officiële, door de eigenaar aangeleverde ZIP. Geen netwerkverkeer
buiten localhost en geen eigen uitzendingen, clubdata of audio in het verslag."""
from functools import partial
from hashlib import sha256
from math import floor
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
SOURCE='239728f41b2695570a53e410e7514c331853b497cd9e79fe0654a3e80c7aa14a'
MEASURE=r"""()=>{
 const clubs=cm.divs.flatMap((ids,d)=>ids.map(id=>{
  const t=cm.teams[id],rev=k82Turnover(t,d),st=k82Streams(t,d);
  if(cmDiv(t.id)!==d||rev!==k81Turnover(t,d))throw Error('Andere schaal');
  const normal=k82Upkeep(t,d,cm.format);
  const fiscal=[0,1,2,4,8].map(n=>{
   const was=t.cash;try{const copy=t;copy.cash=n*rev;
   const expense=k82Upkeep(copy,d,cm.format);
   return [n,expense,k10Budget(()=>k82Upkeep(copy,d,cm.format))(),k883ReserveCost(copy,d)];}finally{t.cash=was}
  });
  const monthly=Array.from({length:st.n},(_,i)=>k82SalaryAt(t,i,st.n));
  return {club:t.name,klasse:d+1,omzet:rev,spelers:t.players.length,kassa:t.cash,uitgaven:normal,loon:Math.round(52*1000*k82Weekly(t)),
   jaartermijnen:monthly.reduce((a,b)=>a+b,0),termijnen:st.n,tv:st.n*st.tv,sponsor:st.n*st.sponsor,fiscal,
   val:d<4?k82Parachute(t,d,d+1):null,grondslag:k82Anchor(t,d),volgend:d<4?k82Anchor(t,d+1):null};
 }));
 const backup=structuredClone(cm);
 const wait=[];
 try{
  for(const id of cm.divs[4]){
   const t=cm.teams[id];
   wait.push({id,club:t.name,vanaf:t.cash,salaris:Math.round(52*k82Weekly(t)),stappen:[]});
  }
  cm.phase='league';
  for(let i=0;i<k82Games();i++){
   cm.round=i;
   const views=wait.map(row=>{
    const t=cm.teams[row.id],cash=t.cash,ledger=k81Ledger(t);
    return {cash,spelers:t.players.length,week:k82Weekly(t),flows:structuredClone(ledger.flows),loon:k82SalaryAt(t,i)};
   });
   k82WaitlistRound();
   wait.forEach((row,j)=>{
    const t=cm.teams[row.id],prev=views[j],f=k81Ledger(t).flows;
    const diff=k=>(f[k]||0)-(prev.flows[k]||0);
    row.stappen.push({ronde:i+1,vanaf:prev.cash,slot:t.cash,verwacht:prev.loon,week:prev.week,spelers:prev.spelers,
      loon:-diff('Salarissen'),tv:diff('TV-gelden'),sponsor:diff('Sponsoring'),rente:-diff('Rente'),
      overig:Object.keys(f).filter(k=>!['TV-gelden','Sponsoring','Salarissen','Rente'].includes(k))
       .reduce((a,k)=>a+diff(k),0),wedstrijdloon:k82MatchSalary(t)});
   });
  }
 }finally{cm=backup}
 // De uitslagen hieronder zijn proefinvoer. De stand en indeling
 // komen uit de daadwerkelijk geladen promotieregels.
 const overgangen=[];
 try{
  for(const direct of backup.divs[4])for(const extra of [true,false]){
   cm=structuredClone(backup);
   cm.phase='qualifier';
   cmRoundFixtures();
   const q=cm.qualifier;
   if(!q.leg1)throw Error('Geen heenwedstrijd');
   q.leg1.score=q.leg1.home===direct?[2,0]:[0,2];
   q.score=q.home===direct?[0,1]:[1,0];
   q.winner=direct;
   const tabs=cm.divs.map((_,d)=>cmTable(d));
   const other=tabs[4][1].id;
   const home=tabs[3][6].id;
   const promotion={boundary:3,home,away:other,winner:extra?other:home};
   // In de echte kalender zijn alle grenzen in volgorde aanwezig.
   cm.playoffs=[0,1,2].map(d=>({boundary:d,home:tabs[d][6].id,away:tabs[d+1][1].id,winner:tabs[d][6].id})).concat(promotion);
   const next=k17Indeling(tabs);
   overgangen.push({direct,extra,andere:other,zevende:home,achtste:tabs[3][7].id,
    stand:tabs[4],vierde:next[3],wacht:next[4],clubs:new Set(next.flat()).size});
  }
 }finally{cm=backup}
 const schulden=[];
 for(const n of [1,2,4,8])for(const trend of [.5,1,2]){
  const t=structuredClone(cm.teams[cm.divs[0][0]]);
  const rev=k81Turnover(t,0);
  t.cash=-rev;
  const debt=k80DebtState(t);debt.sch=n===1?0:rev/trend;
  const zwaarte=k17Zwaarte(t,rev,n);
  let uitspraken=0;
  for(let i=0;i<10000;i++)
   if(k17Maatregel(zwaarte,(i+.5)/10000)?.[0]==='bankruptcy')uitspraken++;
  schulden.push({jaren:n,trend,zwaarte,uitspraken});
 }
 return {versie:KAATS_VERSION,build:KAATS_BUILD,club:cm.teams[cm.my].name,ronde:cm.round,
  seizoen:cm.season,nieuwe_schuld:k17SchuldNieuw(),clubs,wacht:wait,schulden,overgangen};
}"""

def check(data):
    assert (data['versie'],data['build'])==('18.0','2')
    assert data['nieuwe_schuld'] and data['ronde']==0 and data['seizoen']==1
    assert len(data['clubs'])==34 and len(data['wacht'])==2
    for club in data['clubs']:
        assert club['termijnen']==14
        assert abs(1000*club['jaartermijnen']-club['loon'])<=500
        if club['volgend']is not None:
            assert abs(club['val']-max(0,club['grondslag']-club['volgend'])*.2)<=.5001
        assert all(cost==club['uitgaven'] and levy==0 for n,cost,quoted,levy in club['fiscal'])
    for row in data['wacht']:
        assert len(row['stappen'])==14
        for x in row['stappen']:
            assert x['wedstrijdloon']==0 and x['loon']==x['verwacht']
            # Deze ronde kan ook werving starten. Het nieuwe loon komt
            # pas in de volgende ronde terug. Herleid het termijnbedrag
            # met het loon van de werkelijke selectie aan het begin.
            annual=x['week']*52
            instalment=lambda n:floor(annual*n/14+.5)
            assert x['loon']==instalment(x['ronde'])-instalment(x['ronde']-1)
            assert x['tv']>0 and x['sponsor']>=0
            assert abs(x['vanaf']+x['tv']+x['sponsor']+x['overig']-x['rente']-x['loon']-x['slot'])<1e-6
        rates={x['week'] for x in row['stappen']}
        if len(rates)==1:assert sum(x['loon'] for x in row['stappen'])==row['salaris']
        else:assert any(x['week']!=row['stappen'][0]['week']for x in row['stappen'][1:])
    assert len(data['overgangen'])==4
    for case in data['overgangen']:
        assert case['clubs']==34 and len(case['vierde'])==8 and len(case['wacht'])==2
        winner,other=case['stand']
        assert winner['id']==case['direct'] and winner['gp']==other['gp']==2
        assert winner['gf']==2 and winner['ga']==1
        assert winner['id']in case['vierde'] and case['achtste']in case['wacht']
        assert (case['andere']in case['vierde'])==case['extra']
        assert (case['zevende']in case['wacht'])==case['extra']
    assert all(0<=x['uitspraken']<=10000 for x in data['schulden'])
    counts={(x['jaren'],x['trend']):x['uitspraken']for x in data['schulden']}
    for years in (2,4,8):
        assert counts[years,.5]<=counts[years,1]<=counts[years,2]
    assert counts[4,1]>counts[2,1] and counts[8,1]>counts[4,1]

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass

def measure(archive):
    from playwright.sync_api import sync_playwright
    assert sha256(archive.read_bytes()).hexdigest()==SOURCE
    with TemporaryDirectory() as tmp,ZipFile(archive)as z,sync_playwright()as api:
        assert not z.testzip()
        z.extractall(tmp)
        http=ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=tmp))
        Thread(target=http.serve_forever,daemon=True).start()
        try:
            url=f'http://127.0.0.1:{http.server_port}/'
            browser=api.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
            try:
                page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,service_workers='block')
                page.route('**/*',lambda req:req.continue_()if req.request.url.startswith(url)else req.abort())
                page.goto(url)
                for key in ('k75NewCareer','mStartFixed','cmNew'):
                    page.locator('#'+key).first.tap()
                page.locator('[data-k13nav=menu]').first.wait_for(timeout=60000)
                page.context.set_offline(True)
                data=page.evaluate(MEASURE)
            finally:browser.close()
        finally:
            http.shutdown()
            http.server_close()
        return dict(bron=SOURCE,**data)

if __name__=='__main__':
    data=measure(Path(sys.argv[1]))
    path=Path(sys.argv[2])
    path.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
    check(data)
    print(data['versie'],data['build'],data['club'],len(data['clubs']),len(data['wacht']))
