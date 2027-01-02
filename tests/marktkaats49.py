"""KV-09. Lees de aangeleverde 18.0 b2 alleen lokaal, in een leeg browserprofiel."""
from argparse import ArgumentParser
from json import dumps
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
import rollenvergelijking49 as rr


def compare(p):
    p.set_default_timeout(45000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    rr.folder=None
    rr.enter(p)
    rr.go(p,'transfers/market')
    data=p.evaluate("""()=>{
      const t=cmTeam(cm.my),players=k79Clubs().filter(r=>r.country===cm.country&&r.t!==t)
        .flatMap(r=>r.t.players.map((p,i)=>({r,p,i})));
      const {r,p,i}=players.find(({p,r})=>K13T.val(p)>85&&!K13T.canBuy(r,p));
      return {versie:KAATS_VERSION,build:KAATS_BUILD,club:t.name,kas:t.cash,speler:p.name,code:r.key+':'+i};
    }""")
    assert (data['versie'],data['build'],data['club'])==('18.0','2','ADO Den Haag')
    # A separate branch for the summer transition. Do not advance unrelated foreign leagues.
    data['voorcontract']=p.evaluate("""()=>{
      const original=cm;
      cm=structuredClone(original);K10Cal.setRoot(cm);
      const T=K13T,V=K17C,t=cmTeam(cm.my),x={voor:t.cash,ruimte:V.over().loon};
      const d=V.venster().van;
      try{
        self.K17namens={d};
        const targets=k79Clubs().filter(r=>r.country===cm.country&&r.t!==t)
          .flatMap(r=>r.t.players.map(p=>({r,p})))
          .filter(({r,p})=>!V.magIk(r,p)&&!V.zin(r,p).nee&&p.age<30)
          .sort((a,b)=>a.p.wage-b.p.wage);
        const history=[];
        for(const {r,p} of targets){
          const w=Math.round(130*V.vraagt(r,p,'Basis'))/100;
          const err=V.submit(p.id,{w,y:2,r:'Basis'});if(err)throw Error(err);
          const n=T.S().neg[0];self.K17namens.d=n.resp;V._t.antwoord(n,n.resp);
          history.push([p.name,n.st]);
          if(n.st!=='counter')continue;
          const reason=V.accept(n.id);if(reason)throw Error(reason);
          if(!r.t.players.includes(p)||t.players.includes(p))throw Error('Te vroeg overgestapt');
          Object.assign(x,{naam:p.name,club:r.t.name,bod:w,week:p.k17vc.w,jaar:p.k17vc.s,
            bonus:p.k17vc.f,na:t.cash,ruimteNa:V.over().loon,history});
          if(V.alle().some(v=>v.c!==cm))throw Error('Onverwacht buitenlands dossier in deze proef');
          self.K17namens.d=V.venster().tot;
          V.wissel();x.naAankomst=t.cash;V.wissel();
          if(t.cash!==x.naAankomst||!t.players.includes(p)||r.t.players.includes(p))throw Error('Overstap');
          // Compare the same player and promise with and without appearances.
          for(const [key,apps] of [['bank',false],['inzet',true]]){
            const team=structuredClone(t),q=team.players.find(v=>v.id===p.id);
            const ids=team.players.slice(0,apps?4:5).map(v=>v.id);
            if(apps)ids.push(q.id);
            for(let i=0;i<6;i++){k80Tick(team,ids)}
            x[key]=[q.k80Apps,q.k80Games,q.k80Reason,q.mood];
          }
          x.verwachting=K16P.need(p);
          return x;
        }
        throw Error(JSON.stringify(history));
      }finally{self.K17namens=null;cm=original;K10Cal.setRoot(cm)}
    }""")
    pre=data['voorcontract']
    assert pre['voor']==pre['na'] and pre['jaar']==2 and abs(pre['ruimte']-pre['ruimteNa']-52*pre['week'])<1e-6
    assert pre['naAankomst']==pre['voor']-pre['bonus']
    assert pre['bank'][:3]==[0,6,'Te weinig speeltijd'] and pre['inzet'][:2]==[6,6] and pre['bank'][3]<pre['inzet'][3]
    p.locator('[data-k80filter=q]:visible').fill(data['speler'])
    p.locator('[data-offer="'+data['code']+'"]:visible').tap()
    p.locator('#k13Bid').fill('1000')
    p.locator('[data-send]:visible').tap()
    expect(p.locator('#k13Bid')).to_be_hidden()
    data['afwijzing']=p.evaluate("""()=>{
      const n=K13T.S().neg[0];
      if(n.bid!==1||n.st!=='wait')throw Error('Geen bod van duizend euro');
      K121.setDay(n.resp);K13T._t.respondNeg(n.resp);
      return [n.st,n.hist.at(-1).t,cmTeam(cm.my).cash,K13T.canRebid(n)];
    }""")
    assert data['afwijzing'][0]=='rejected' and data['afwijzing'][2]==data['kas'],data
    # Two loan proposals to separate clubs. The first is allowed to expire.
    data['huur']=p.evaluate("""()=>{
      const T=K13T,t=cmTeam(cm.my),rows=[];
      const room=()=>{const b=k17Begroting(t);return (b.ruimte-b.jaar(0))/52};
      const players=k79Clubs().filter(r=>r.country===cm.country&&r.t!==t)
        .flatMap(r=>r.t.players.map(p=>({p,r})))
        .filter(({r,p})=>!T.canLoan(r,p)&&p.contract>1&&T.val(p)<110&&p.age>=22);
      for(const {p,r} of players){
        if(rows.some(x=>x.club===r.t.name))continue;
        const v=T.val(p),fee=Math.ceil(v*.20),opt=Math.ceil(v*1.5);
        const err=T.submitLoan(r.key,p.id,{fee,ws:100,opt});if(err)throw Error(err);
        const n=T.S().neg[0],x={club:r.t.name,naam:p.name,huur:fee,optie:opt,week:p.wage,begin:t.cash};
        K121.setDay(n.resp);T._t.respondNeg(n.resp);
        if(n.st!=='accepted')throw Error(n.st);
        x.uiterlijk=n.until;
        if(!rows.length){
          for(const d of [n.until-1,n.until,n.until+1]){
            K121.setDay(d);T._t.respondNeg(d);
            if(d<=n.until&&n.st!=='accepted')throw Error('Te vroeg verlopen');
          }
          x.melding=n.warned;x.status=n.st;x.reden=T.completeLoan(n.id);
        }else{
          x.loonVoor=k82Weekly(t);x.ruimteVoor=room();
          if(T.completeLoan(n.id))throw Error('Huur niet afgerond');
          x.loonNa=k82Weekly(t);x.ruimteNa=room();x.vroeg=T.exercise(p.id);
          x.vanaf=T.optWindow().from;
        }
        rows.push({...x,na:t.cash});
        if(rows.length===2)break;
      }
      return rows;
    }""")
    late,loan=data['huur']
    assert late['status']=='expired' and late['melding'] and late['reden'] and late['begin']==late['na']
    assert loan['na']==loan['begin']-loan['huur'] and loan['vroeg']
    assert abs(loan['ruimteVoor']-loan['ruimteNa']-loan['week'])<1e-8
    assert abs(loan['loonNa']-loan['loonVoor']-loan['week'])<1e-8
    data['betaling']=p.evaluate("""()=>{
      const original=cm;
      cm=structuredClone(original);K10Cal.setRoot(cm);
      try{
        const t=cmTeam(cm.my);
        const x={kas:t.cash};
        // Isolated first league instalment on the resulting roster.
        cm.phase='league';cm.round=0;
        const f=cmRoundFixtures().find(f=>[f.home,f.away].includes(cm.my));
        const salaries=()=>k81Ledger(t).flows.Salarissen||0,was=salaries();
        x.rondes=k82Games();x.week=k82Weekly(t);x.verwacht=k82SalaryAt(t,0);
        cmRecord(f,[0,0]);x.geboekt=was-salaries();
        cmRecord(f,[0,0]);x.herhaling=was-salaries();
        return {...x,kasNa:t.cash};
      }finally{cm=original;K10Cal.setRoot(cm)}
    }""")
    x=data['betaling']
    assert x['kas']==loan['na'] and abs(x['week']-loan['loonNa'])<1e-8
    assert x['geboekt']==x['verwacht']==x['herhaling'] and abs(52*x['week']/x['rondes']-x['geboekt'])<=.501
    rr.go(p,'transfers/loans')
    expect(p.locator('.k13loan:visible')).to_contain_text(loan['naam'])
    expect(p.locator('[data-ex]:visible')).to_have_count(0)
    # Use the game's proxy clock to isolate decision dates from the rest of the season.
    p.evaluate('(d)=>{self.K17namens={d}}',loan['vanaf'])
    rr.touch(p,'[data-lt=in]')
    rr.touch(p,'[data-ex]')
    expect(p.locator('dialog[open]')).to_contain_text('Koop definitief')
    p.wait_for_timeout(380)
    rr.touch(p,'dialog[open] [data-j]')
    print('Koopoptie bevestigd',flush=True)
    p.wait_for_function('()=>!cmTeam(cm.my).players.some(p=>p.loan)')
    print('Huur beëindigd',flush=True)
    data['naOptie']=p.evaluate('()=>{self.K17namens=null;return cmTeam(cm.my).cash}')
    assert data['naOptie']==loan['na']-loan['optie']
    assert not errors,errors
    return data


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--kaatsvoetbal',type=Path,required=True)
    arg=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with rr.local(browser,arg.kaatsvoetbal) as p:
                print(dumps(compare(p),ensure_ascii=False,indent=2))
        finally:browser.close()
