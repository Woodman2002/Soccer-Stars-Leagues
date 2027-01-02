"""Loopbaanrechten voor trainer, trainer-eigenaar en trainer zonder club.

Draai python3 tests/mandaat346.py [--archive spel.zip] [--images pad].
De offline telefoonproef leest het rekenmodel uit de opgegeven Pages-ZIP.
Teststanden variëren in club en startwaarde. De proef kent geen bestuursbesluit,
reactie of contract toe. De spelcode moet die eerst echt tot stand brengen.
"""
from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from os import environ
from pathlib import Path
import re
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, ZIP
from facilities import load
from mobile import act
from modusroutes import idle

METERS = ['ambition', 'patience', 'finance', 'risk', 'youth', 'investment', 'negotiation', 'debt']
LAYOUTS = [(320,568), (412,891)]


def prepare(archive, folder, cases):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    # The snapshots come from the same worker as the tested user interface.
    # No extra rule, random draw or expected UI on the page is injected.
    data = check_output(['node', '--input-type=module', '-e', r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_jobs:J,hall32:H,world_board:B,world_coach_talk:T,world_facilities:F}=await engine();
const folder=process.argv[1],wanted=process.argv.slice(2);
const save=(name,w)=>writeFileSync(folder+'/'+name+'.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w}),{level:1}));
const meta={};
const cases=[
 ['tegenbod','c0',23901,'Tegenvoorstel'],['direct','c1',1,'Akkoord'],
 ['ambitie','c4',3,'Afgewezen'],['uitstel','c4',7,'Uitgesteld'],
 ['wachtkamer','c32',23901,'Afgewezen'],['eigenaar','c0',23901,'']
];
for(const [key,id,n,result] of cases){
 if(!wanted.includes(key))continue;
 const w=C.createWorld(id,n),t=w.teams[id];
 if(key==='eigenaar'){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask,'Voorafgaand dienstverband',w.club);
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 const report=B.boardReport(w);
 const z=meta[key]={club:t.name,vision:D.vision20(t.board20),seats:F.seats(t),
  levels:['training','academy','medical'].map(k=>F.level(t,k)),
  goals:report.goals,position:report.plan.place,trust:report.trust,room:D.careerSupport21(w,t).room};
 if(key==='eigenaar'){
  const pool=D.ownerCandidates21(w,t).filter(c=>!c.reason);
  z.candidates=[2,1].map(freedom=>{
   const {id,name,pay,sign}=pool.find(c=>c.freedom===freedom);
   return {id,name,pay,sign,freedom};
  });
 }
 save(key,w);
 if(result){
  const decision=D.askChair21(w,'mandate');
  assert.equal(decision.answer,result);
  z.answer=decision.answer;z.reply=decision.text;
  if(result==='Tegenvoorstel')assert.equal(D.askChair21(w,'mandate','',true).answer,'Akkoord');
  z.changed=D.careerSupport21(w,t).room;
 }
}
if(wanted.includes('ontslag')){
 const w=C.createWorld('c0',23901);
 w.day=w.prepared=35;
 assert.ok(T.dismissNow(w,'Proef van het dossier na ontslag'));
 assert.ok(w.unemployed20);
 meta.ontslag={club:'Zonder club',after:C.dateLabel(w,w.private21.refusals[w.club].until)};
 save('ontslag',w);
}
if(wanted.includes('markt')){
 const w=C.createWorld('c0',23901);
 w.day=w.prepared=65;
 H.sync(w);
 const rows=J.openings15(w),direct=rows.find(x=>x.now),later=rows.find(x=>!x.now);
 assert.ok(direct&&later);
 meta.markt={club:w.teams[w.club].name,direct:direct.t.id,later:later.t.id,
  openings:rows.map(x=>[x.t.id,x.now,x.reason,D.vision20(x.t.board20)])};
 save('markt',w);
}
if(wanted.includes('voorcontract')){
 const w=C.createWorld(null,13);
 // One unanswered application really reaches its deadline. A second club
 // changes coach during recruitment. Neither transcript may become live.
 const apply=id=>assert.ok(T.apply(w,id,{freedom:1,policy:'evenwicht',style:'flexibel',plan:'balans',horizon:'ontwikkeling',target:'volgens plan'}));
 apply('c89');w.day=T.current(w,'c89').until+1;T.expire(w);
 assert.equal(w.applications[0].state,'Verlopen');
 apply('c203');w.day++;J.cover(w,w.teams.c203);H.sync(w);T.daily(w,[]);
 assert.equal(w.applications[0].state,'Ingetrokken');
 w.day=65;H.sync(w);
 for(const id of ['c122','c160','c198','c93'])apply(id);
 w.day=w.prepared=69;
 J.coachInterest(w,[]);
 assert.equal(w.applications.find(x=>x.id==='c198').state,'Afgewezen');
 for(const id of ['c122','c160']){
  const r=T.current(w,id);
  assert.ok(T.bargain(w,r));
  assert.equal(T.propose(w,r,{...r.terms,pay:Math.ceil(.78*r.terms.pay),sign:0}),'');
  assert.equal(r.state,'Aanbod');
 }
 assert.equal(T.current(w,'c122').terms.start,2);
 assert.equal(T.current(w,'c160').terms.start,1);
 assert.equal(T.current(w,'c93').state,'Uitnodiging');
 meta.voorcontract={club:'Zonder club'};
 save('voorcontract',w);
}
console.log(JSON.stringify(meta));
""", str(folder), *cases], env={**environ, 'SSL_SITE':str(folder)})
    return json.loads(data)


def tap(p, key, box=None):
    if box:
        box.locator('[data-act="'+key+'"]:visible').first.tap()
    else:
        act(p, key)
    idle(p)


def jump(p, area, page=None):
    tap(p,'tab:Menu')
    tap(p,'go15:'+area+':')
    if page:
        tap(p,'go15:'+area+':'+page,p.locator('.rail15'))


def shot(p, images, tag, center=None):
    if center:
        center.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    for width,height in reversed(LAYOUTS):
        p.set_viewport_size(dict(width=width,height=height))
        bad=p.evaluate("""async()=>{
         await document.fonts.ready;
         await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
         return [...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody,.board346,.goal15,.ctCompact,.coachVacancy49,.chairRequest,.coachDraft,.coachDialogue,.project37,.option37,.unit37,.policy20,.cmCompare22,.coachCandidate346,#coachOffer49')]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth]);
        }""")
        assert not bad,(tag,width,bad[:4])
    if images:
        expect(p.locator('#toast')).to_be_hidden()
        images.mkdir(parents=True,exist_ok=True)
        if center:
            center.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        p.screenshot(path=images/(tag+'.png'),animations='disabled')


def board(p,key,z,w,folder,images):
    t=w['teams'][w['club']]
    chair=t['board20']
    owner=key=='eigenaar'
    jump(p,'Bestuur')
    expect(p.locator('.board346')).to_contain_text(t['name'])
    expect(p.locator('.trust14 strong')).to_have_text(str(z['trust']))
    goals=p.locator('.goal15')
    expect(goals).to_have_count(len(z['goals']))
    main=z['goals'][0]
    expect(goals.first.locator('h3')).to_have_text(main['label'])
    expect(goals.first).to_contain_text('Hoofddoel')
    why=p.locator('.goalBasis49')
    why.locator('summary').tap()
    if key=='wachtkamer':
        expect(why).to_contain_text('doorstromen naar divisie 4')
        expect(p.locator('.boardLine21')).to_contain_text('Wachtkamer')
    else:
        expect(p.locator('.boardLine21')).to_contain_text(str(z['position'])+'e van 8')
        if key=='ambitie':
            assert main['type']=='rank' and main['target']==z['position']-1
            expect(why).to_contain_text('één plaats boven de raming')
            shot(p,images,'ambitie',why)
    tap(p,'go15:Bestuur:Directie',p.locator('.boardLinks346'))
    expect(p.locator('.hero20').first).to_contain_text(chair['name'])
    expect(p.locator('.hero20').first).to_contain_text(z['vision'])
    bars=p.locator('.policy20 meter')
    expect(bars).to_have_count(len(METERS))
    expected=[chair[k] for k in METERS]
    assert bars.evaluate_all('a=>a.map(el=>el.value)')==expected
    phrases=['Laag' if n<.3 else 'Hoog' if n>.68 else 'Gemiddeld' for n in expected]
    expect(p.locator('.policy20 b')).to_have_text(phrases)
    shot(p,images,'directie-'+key,p.locator('.policy20'))
    tap(p,'back15')
    links=p.locator('.boardSites346 .site346')
    expect(links).to_have_count(2)
    places=f"{z['seats']:,}".replace(',','.')+' plaatsen'
    expect(links.first).to_contain_text(places)
    assert links.last.locator('progress').evaluate_all('a=>a.map(el=>el.value)')==z['levels']
    for i in [0,1]:
        links.nth(i).tap()
        expect(p.locator('.unit37')).to_have_count(6)
        expect(p.locator('.unit37.stand')).to_contain_text(places)
        for k,n in zip(['training','academy','medical'],z['levels']):
            expect(p.locator('.unit37.'+k+' .title37 b')).to_have_text(str(n)+'/10' if n else '—')
        if i==0:
            tap(p,'site37:policy')
            policy=p.locator('.project37')
            expect(policy).to_contain_text('Eén wijziging per seizoen' if owner else 'Het bestuur bepaalt het onderhoudsbudget.')
            expect(policy.locator('[data-act^="site37:choose:"]')).to_have_count(2 if owner else 0)
            tap(p,'close')
        elif key in ('tegenbod','eigenaar'):
            tap(p,'site37:view:training')
            tap(p,'site37:quote:training:upgrade')
            proposal=p.locator('.project37')
            expect(proposal.locator('[data-act^="site37:build:"]')).to_have_count(1 if owner else 0)
            expect(proposal.locator('[data-act^="site37:ask:"]')).to_have_count(0 if owner else 2)
            shot(p,images,'bouw-'+key,proposal.locator('button.primary'))
            tap(p,'close')
        tap(p,'back15')
        expect(p.locator('.board346')).to_be_visible()
    tap(p,'go15:Bestuur:Overleg',p.locator('.boardLine21'))
    expect(p.locator('.chairIdentity')).to_contain_text(z['vision'])
    expect(p.locator('.chairIdentity')).to_contain_text(chair['name'])
    expect(p.locator('body')).to_contain_text(str(round(100*z['room']))+'% van de kas')
    if owner:
        expect(p.locator('.chairTopics')).to_have_count(0)
        expect(p.locator('body')).to_contain_text('Je bezit de meerderheid')
        jump(p,'Trainer','Contract')
        expect(p.locator('[data-act^="ct34:resign:"]')).to_have_count(0)
        tap(p,'go15:Trainer:Vacatures')
        expect(p.locator('.coachVacancy49')).to_have_count(0)
        expect(p.locator('.pages15')).to_contain_text('eigenaar en trainer van dezelfde club')
        staff=p.locator('.pages15 [data-act="go15:Eigendom:Staf"]')
        expect(staff).to_be_visible()
        shot(p,images,'dubbele-rol',staff)
        # A tap can first scroll a partially visible button into view. Capture
        # the actual departure position, with or without a centred screenshot.
        staff.evaluate("""e=>{
          window.staffScroll346=null;
          e.addEventListener('pointerdown',()=>{window.staffScroll346=scrollY},{once:true});
        }""")
        staff.tap()
        old=p.evaluate('window.staffScroll346')
        assert old is not None
        expect(p.locator('.cmHead22')).to_contain_text(t['boss20']['name'])
        expect(p.locator('.cmGrid22')).to_be_visible()
        expect(p.locator('[data-act="own21:hire"],[data-act="own21:selfok"]')).to_have_count(0)
        tap(p,'back15')
        expect(staff).to_be_visible()
        expect(p.locator('.pages15')).to_contain_text('eigenaar en trainer van dezelfde club')
        expect(p.locator('.cmGrid22,.coachVacancy49')).to_have_count(0)
        restored=p.evaluate('scrollY')
        print('Trainersmarkt · scroll bij aanraken en na terugkeer',old,restored,flush=True)
        assert restored==old,(old,restored)
        expect(p.locator('[data-act^="ct34:apply:"],[data-act^="ct34:interest:"]')).to_have_count(0)
    else:
        tap(p,'career21:ask:mandate')
        request=p.locator('.chairRequest')
        expect(request).to_contain_text('Belofte bij akkoord')
        expect(request).to_contain_text(chair['name'])
        tap(p,'career21:discuss:mandate')
        thread=p.locator('#sheet .thread31')
        expect(thread).to_contain_text(z['answer'])
        expect(thread).to_contain_text(z['reply'])
        shot(p,images,'mandaat-'+key,thread)
        tap(p,'career21:close:')
        if z['answer']=='Tegenvoorstel':
            tap(p,'career21:approve:mandate')
            expect(thread).to_contain_text('Akkoord')
            tap(p,'career21:close:')
            expect(p.locator('[data-act="career21:approve:mandate"]')).to_have_count(0)
        expect(p.locator('body')).to_contain_text(str(round(100*z['changed']))+'% van de kas')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'na.gz',download_timeout=90000)
    now=after['teams'][w['club']]
    a=after['private21']
    assert now['cash']==t['cash'] and now['site37']==t['site37']
    assert a['contract']==w['private21']['contract'] and now['assignment']['goals']==t['assignment']['goals']
    if owner:
        assert not a['talks'] and after['owner21']['active']==w['club']
        assert now['boss20']['id']==t['boss20']['id']=='me'
        assert now['policy21'].get('list22')==t['policy21'].get('list22')
        for field in ('cash','trust','available34','published34','next'):
            assert a.get(field)==w['private21'].get(field),field
        assert after.get('applications',[])==w.get('applications',[])
        print('Vacatures → Staf → terug. Geen wijziging in kas, coach, contract, vertrouwen of procedures.',flush=True)
        hire(p,z,after,folder,images)
    else:
        history=[x for x in a['talks'] if x['key']=='mandate']
        approved=z['answer'] in ['Akkoord','Tegenvoorstel']
        assert len(history)==1+(z['answer']=='Tegenvoorstel')
        assert history[-1]['answer']==z['answer'] and history[-1]['chair']==chair['name']
        if z['answer']=='Uitgesteld':
            assert history[0]['due']>w['day']
        assert bool(a.get('extra',{}).get('mandate'))==approved
        if approved:
            assert abs(z['changed']-z['room']-.072)<1e-8
            required='solvency' if z['answer']=='Tegenvoorstel' else 'target'
            assert [x['key'] for x in a['promises']].count(required)==1
        else:
            assert z['changed']==z['room'] and a['promises']==w['private21']['promises']
    if key in ['tegenbod','uitstel']:
        assert p.reload().from_service_worker
        tap(p,'load:'+after['id'])
        jump(p,'Bestuur','Overleg')
        expect(p.locator('body')).to_contain_text(str(round(100*z['changed']))+'% van de kas')
        if key=='tegenbod':
            expect(p.locator('[data-act="career21:approve:mandate"]')).to_have_count(0)
            expect(p.locator('#chairPledges49')).to_be_visible()
            expect(p.locator('.chairHistory').first).to_contain_text('Akkoord')
        else:
            expect(p.locator('.chairAnswer')).to_contain_text('bespreekt het bestuur je verzoek')
            expect(p.locator('[data-act="career21:approve:mandate"]')).to_have_count(0)
    print(key,t['name'],z['vision'],main['label'],z.get('answer','eigen beheer'),
          round(100*z['room']),'→',round(100*z.get('changed',z['room'])),flush=True)


def check(browser,archive,folder,images,cases):
    print(sha256(archive.read_bytes()).hexdigest(),flush=True)
    metadata=prepare(archive,folder,cases)
    for key in cases:
        z=metadata[key]
        backup=folder/(key+'.json.gz')
        w=json.loads(gzip.decompress(backup.read_bytes()))['w']
        with install(browser,archive,touch=True) as p:
            p.set_viewport_size(dict(width=320,height=568))
            p.emulate_media(reduced_motion='reduce')
            try:
                load(p,backup,z['club'])
                p.set_default_timeout(16000)
                fn={'ontslag':dismissed,'markt':market,'voorcontract':future}.get(key,board)
                fn(p,key,z,w,folder,images)
            except Exception:
                print(key,p.locator('body').inner_text()[:1000],flush=True)
                if images:
                    images.mkdir(parents=True,exist_ok=True)
                    p.screenshot(path=images/('fout-'+key+'.png'),animations='disabled')
                raise


def hire(p,z,w,folder,images):
    """As majority owner, hand the sporting job to an independent manager."""
    jump(p,'Eigendom')
    tap(p,'go15:Eigendom:Staf')
    expect(p.locator('.cmGrid22')).to_be_visible()
    candidates=z['candidates']
    for candidate in candidates:
        search=p.locator('.cmSearch22')
        if search.get_attribute('open') is None:
            search.locator('summary').tap()
        p.fill('#cm_name',candidate['name'])
        tap(p,'coach22:filter')
        cards=p.locator('.coachCandidate346')
        expect(cards).to_have_count(1)
        expect(cards).to_contain_text(candidate['name'])
        tap(p,'coach22:star:'+candidate['id'])
        tap(p,'coach22:compare:'+candidate['id'])
    table=p.locator('.cmCompare22')
    for candidate in candidates:
        expect(table).to_contain_text(candidate['name'])
    row=table.locator('div').filter(has_text='Gewenst mandaat')
    expect(row.locator('b')).to_have_text(['Ruim','Normaal'])
    tap(p,'coach22:stars')
    expect(p.locator('.coachCandidate346')).to_have_count(2)
    shot(p,images,'kandidaten',table)
    for i,candidate in enumerate(candidates):
        tap(p,'own21:invite:'+candidate['id'])
        expect(p.locator('#coachOffer49')).to_contain_text(candidate['name'])
        expect(p.locator('#ownFreedom21')).to_have_value(str(candidate['freedom']))
        assert int(p.locator('#ownSalary21').input_value())==candidate['pay']*1000
        if not i:
            # Even the requested wage cannot compensate for too little say.
            p.select_option('#ownFreedom21','1')
            tap(p,'coach22:ask:project')
            expect(p.locator('#coachOffer49')).to_contain_text('Mandaat van Ruim naar Normaal')
            expect(p.locator('#ownFreedom21')).to_have_value('1')
            shot(p,images,'minder-mandaat',p.locator('#coachOffer49'))
        tap(p,'own21:hire')
        note=p.locator('.ownNote21')
        if not i:
            expect(note).to_contain_text('Ik krijg te weinig ruimte')
            expect(p.locator('[data-act="own21:hire"]')).to_have_count(0)
            if p.locator('[data-act="own21:invite"]:visible').count():
                tap(p,'own21:invite')
            expect(p.locator('.cmHead22')).to_contain_text('Jij')
        else:
            expect(note).to_contain_text('Aangesteld')
            expect(p.locator('.cmHead22')).to_contain_text(candidate['name'])
            shot(p,images,'aangesteld',p.locator('.cmHead22'))
            p.locator('summary').filter(has_text='Profiel en contract').first.tap()
            tap(p,'own21:self')
            expect(p.locator('#sheet')).to_contain_text('Afrekening met '+candidate['name'])
            expect(p.locator('[data-act="own21:selfok"]')).to_be_visible()
            tap(p,'close')
            expect(p.locator('.cmHead22')).to_contain_text(candidate['name'])
    # A rejected offer must not be re-opened during this season.
    # The original candidate can remain on an owner's personal shortlist.
    declined=candidates[0]
    table=p.locator('.cmGrid22')
    shot(p,images,'shortlist-na-aanstelling',table)
    expect(p.locator('[data-act="coach22:stars"]')).to_have_text('Shortlist · 1')
    expect(table.locator('.coachCandidate346')).to_have_count(1)
    expect(table).to_contain_text(declined['name'])
    expect(table).to_contain_text(re.compile(r'gesloten|beëindigd|afgewezen|afgesloten',re.I))
    tap(p,'own21:invite:'+declined['id'])
    expect(p.locator('.cmWrap22').first).to_contain_text(re.compile(r'gesloten|beëindigd|afgewezen|afgesloten',re.I))
    expect(p.locator('[data-act="own21:hire"]')).to_have_count(0)
    shot(p,images,'gesloten-profiel',p.locator('.cmWrap22').first)
    tap(p,'coach22:star:'+declined['id'])
    tap(p,'own21:invite')
    expect(p.locator('[data-act="coach22:stars"]')).to_have_text('Shortlist · 0')
    expect(table.locator('.coachCandidate346')).to_have_count(0)
    tap(p,'coach22:all')
    for state,n in [('all',1),('keen',0)]:
        search=p.locator('.cmSearch22')
        if search.get_attribute('open') is None:
            search.locator('summary').tap()
        p.fill('#cm_name',declined['name'])
        p.select_option('#cm_state',state)
        tap(p,'coach22:filter')
        expect(table.locator('.coachCandidate346')).to_have_count(n)
    print('Gesloten kandidaat nog zichtbaar, geen nieuw aanbod mogelijk, verwijderen werkt.',flush=True)
    jump(p,'Trainer','Vacatures')
    openings=p.locator('.coachVacancy49')
    assert openings.count()>0
    expect(p.locator('[data-act="ct34:apply:'+w['club']+'"]')).to_have_count(0)
    tap(p,'tab:Menu')
    expect(p.locator('[data-act="go15:Bestuur:"]')).to_have_count(0)
    tap(p,'tab:Overzicht')
    after=export(p,folder/'overdracht.gz',download_timeout=90000)
    t=after['teams'][w['club']]
    no,yes=candidates
    assert after['unemployed20'] and after['owner21']['active']==w['club']
    assert after['private21']['cash']==w['private21']['cash'] and not after['private21'].get('contract')
    assert t['policy21']['closed'][no['id']]==w['year']
    assert not t['policy21']['list22']
    assert t['boss20']['id']==yes['id'] and t['boss20']['deal21']['freedom']==yes['freedom']
    assert abs(t['cash']+yes['sign']-w['teams'][w['club']]['cash'])<1e-8
    print('Eigenaar ·',no['name'],'weigert minder vrijheid.',yes['name'],'aangesteld.',
          'Eenmaal',yes['sign']*1000,'euro tekengeld. Vrij om elders te solliciteren.',flush=True)


def market(p,key,z,w,folder,images):
    """As an employee, publish once, explore, apply and withdraw."""
    employer=w['club']
    direct,later=z['direct'],z['later']
    jump(p,'Trainer','Vacatures')
    openings=p.locator('.coachVacancy49')
    rows=openings.evaluate_all("""list=>list.map(el=>[
        el.querySelector('.viewEmployer346').dataset.act.split(':')[1],
        el.querySelector('summary b').innerText,el.querySelector('summary small').innerText,
        el.querySelector('p').textContent,[...el.querySelectorAll('.ctButtons button')].map(b=>b.dataset.act)
    ])""")
    assert len(rows)==len(z['openings'])>2
    for (id,name,timing,info,buttons),(expected,now,reason,vision) in zip(rows,z['openings']):
        club=w['teams'][expected]
        assert id==expected and name==club['name'] and id!=employer
        assert timing==club['country']+' · '+('Direct' if now else 'Volgend seizoen')
        assert reason in info and vision in info
        assert buttons==['ct34:apply:'+id,'ct34:interest:'+id]
    expect(p.locator('[data-act^="own21:hire"]')).to_have_count(0)
    # A second publication in one season must not post another penalty.
    toggle='ct34:available:'+employer
    for public in (True,False,True):
        tap(p,toggle)
        expect(p.locator('body')).to_contain_text('Je staat open voor werk.' if public else 'Je sollicitaties blijven vertrouwelijk.')
    def card(id):
        return openings.filter(has=p.locator('[data-act="clubview:'+id+'"]'))
    target=card(later)
    target.locator('summary').tap()
    shot(p,images,'vacature-later',target)
    tap(p,'clubview:'+later)
    expect(p.locator('.dossier345')).to_have_attribute('data-club',later)
    expect(p.locator('#sheet [data-act^="site37:build:"],#sheet [data-act^="career21:ask:"]')).to_have_count(0)
    tap(p,'close')
    expect(target).to_have_attribute('open','')
    target.locator('summary').tap()
    target=card(direct)
    target.locator('summary').tap()
    tap(p,'ct34:interest:'+direct)
    state=p.locator('#sheet .ctStatus')
    expect(state).to_contain_text('Interesse')
    tap(p,'ct34:apply:'+direct)
    form=p.locator('#sheet .coachDraft')
    expect(form).to_contain_text(w['teams'][direct]['board20']['name'])
    p.select_option('#ct-freedom','2')
    p.select_option('#ct-plan','jeugd')
    p.select_option('#ct-policy','kas bewaken')
    expect(form.locator('.coachYouth49')).to_be_visible()
    expect(form.locator('.coachPledge')).to_be_visible()
    shot(p,images,'sollicitatie',form.locator('#ct-plan'))
    tap(p,'ct34:send:'+direct)
    expect(state).to_contain_text('In behandeling')
    expect(state).to_contain_text('Reactie verwacht op')
    expect(p.locator('#sheet [data-act^="ct34:sign:"]')).to_have_count(0)
    tap(p,'close')
    tap(p,'go15:Trainer:Vacatures')
    expect(card(direct)).to_have_count(0)
    active=p.locator('.ctCompact[data-act="ct34:open:'+direct+'"]')
    expect(active).to_have_count(1)
    expect(active).to_contain_text('In behandeling')
    tap(p,'ct34:open:'+direct)
    tap(p,'ct34:stop:'+direct)
    jump(p,'Trainer','Vacatures')
    expect(card(direct).locator('summary')).to_contain_text('Gesloten voor jou')
    card(direct).locator('summary').tap()
    expect(card(direct)).to_contain_text('Opnieuw contact na')
    expect(card(direct).locator('.ctButtons button')).to_have_count(0)
    shot(p,images,'gestopt',card(direct))
    tap(p,'go15:Trainer:Gesprekken',p.locator('.rail15'))
    expect(p.locator('.ctCompact')).to_have_count(0)
    expect(p.locator('body')).to_contain_text('Geen lopende gesprekken')
    expect(p.locator('summary').filter(has_text='Afgebroken')).to_have_count(1)
    tap(p,'tab:Overzicht')
    after=export(p,folder/'sollicitatie.gz',download_timeout=90000)
    a=after['private21']
    old=w['private21']
    penalty=int(1.5+3*w['teams'][employer]['board20']['tradition'])
    assert a['available34'] and a['published34']==w['year']
    assert a['trust'][employer]==old['trust'].get(employer,0)-penalty
    assert a['contract']==old['contract'] and after['club']==employer
    assert len(after['applications'])==1
    r=after['applications'][0]
    assert r['id']==direct and r['state']=='Afgebroken'
    assert r['vision21']['freedom']==2 and r['vision21']['plan']=='jeugd' and r['vision21']['policy']=='kas bewaken'
    assert a['refusals'][direct]['until']>w['day']
    assert p.reload().from_service_worker
    tap(p,'load:'+after['id'])
    jump(p,'Trainer','Vacatures')
    expect(card(direct).locator('summary')).to_contain_text('Gesloten voor jou')
    expect(card(later).locator('summary')).to_contain_text('Volgend seizoen')
    print('Markt ·',len(rows),'vacatures. Eén vertrouwenseffect van',penalty,'punten. Einde procedure en herladen bevestigd.',flush=True)


def dismissed(p,key,z,w,folder,images):
    """The navigation club after dismissal is not a second live office."""
    tap(p,'tab:Menu')
    for area in ['Bestuur','Transfers','Selectie','Geld','Tactiek']:
        expect(p.locator('[data-act="go15:'+area+':"]')).to_have_count(0)
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Contract',p.locator('.rail15'))
    expect(p.locator('body')).to_contain_text('Je hebt geen lopend clubcontract.')
    expect(p.locator('[data-act^="ct34:resign:"]')).to_have_count(0)
    tap(p,'go15:Trainer:Vacatures',p.locator('.rail15'))
    club=w['club']
    old=p.locator('.coachVacancy49').filter(has=p.locator('[data-act="clubview:'+club+'"]'))
    expect(old.locator('summary')).to_contain_text('Gesloten voor jou')
    old.locator('summary').tap()
    expect(old).to_contain_text('Na je ontslag')
    expect(old).to_contain_text(z['after'])
    expect(old.locator('.ctButtons button')).to_have_count(0)
    shot(p,images,'ontslag',old)
    assert p.locator('.coachVacancy49 [data-act^="ct34:apply:"]').count()>0
    tap(p,'clubview:'+club)
    tap(p,'clubpage:'+club+':squad')
    p.locator('#sheet .line345').first.tap()
    expect(p.locator('#part26')).to_be_visible()
    expect(p.locator('#sheet [data-act^="renew:"],#sheet [data-act^="train:"],#pos')).to_have_count(0)
    p.locator('.back26').tap()
    expect(p.locator('#sheet .line345').first).to_be_focused()
    tap(p,'close')
    expect(old).to_be_visible()
    print('Ontslag bij',w['teams'][club]['name'],'– oud kantoor alleen-lezen, andere sollicitaties mogelijk.',flush=True)


def future(p,key,z,w,folder,images):
    """Compare direct and next-year offers while retaining unemployment."""
    tap(p,'tab:Menu')
    for area in ['Bestuur','Transfers','Selectie','Geld','Tactiek']:
        expect(p.locator('[data-act="go15:'+area+':"]')).to_have_count(0)
    tap(p,'go15:Trainer:')
    rail=p.locator('.rail15')
    tap(p,'go15:Trainer:Gesprekken',rail)
    expect(p.locator('.ctCompact')).to_have_count(3)
    for r in w['applications']:
        name=w['teams'][r['id']]['name']
        if r['state'] in ['Verlopen','Ingetrokken','Afgewezen']:
            title=p.locator('summary').filter(has_text=name+' · '+r['state']).first
            title.tap()
            old=title.locator('..')
            expect(old.locator('[data-act^="ct34:"]')).to_have_count(0)
            expect(old).to_contain_text(r['message'])
            title.tap()
    tap(p,'ct34:open:c93')
    state=p.locator('.ctStatus')
    expect(state).to_contain_text('Uitnodiging')
    tap(p,'ct34:bargain:c93')
    expect(state).to_contain_text('Concept')
    tap(p,'ct34:edit:c93')
    expect(p.locator('#ct-start option')).to_have_text(['Direct','Volgend seizoen'])
    tap(p,'close')
    tap(p,'ct34:open:c93')
    expect(state).to_contain_text('Concept')
    tap(p,'ct34:decline:c93')
    jump(p,'Trainer','Aanbod')
    offers=p.locator('.ctCompact')
    expect(offers).to_have_count(2)
    tap(p,'ct34:open:c160')
    expect(p.locator('.coachOffer')).to_contain_text('Start op')
    tap(p,'ct34:time:c160')
    expect(p.locator('[data-act="ct34:time:c160"]')).to_have_count(0)
    tap(p,'ct34:pause:c160')
    expect(state).to_contain_text('Pauze')
    expect(p.locator('[data-act^="ct34:sign:"],[data-act^="ct34:accept:"]')).to_have_count(0)
    tap(p,'ct34:resume:c160')
    expect(state).to_contain_text('Aanbod')
    tap(p,'close')
    tap(p,'ct34:open:c122')
    expect(p.locator('.coachOffer')).to_contain_text('Vanaf volgend seizoen')
    tap(p,'ct34:accept:c122')
    expect(state).to_contain_text('Akkoord')
    shot(p,images,'voorcontract',state)
    tap(p,'ct34:sign:c122')
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    jump(p,'Trainer','Vacatures')
    expect(p.locator('body')).to_contain_text('Je hebt al een contract voor volgend seizoen.')
    expect(p.locator('.coachVacancy49,.ctCompact,[data-act^="ct34:available:"]')).to_have_count(0)
    shot(p,images,'vacatures-gesloten')
    tap(p,'go15:Trainer:Gesprekken',rail)
    expect(p.locator('.ctHeading')).to_contain_text(w['teams']['c122']['name'])
    expect(p.locator('.ctCompact')).to_have_count(0)
    tap(p,'tab:Overzicht')
    after=export(p,folder/'toekomst.gz',download_timeout=90000)
    a=after['private21']
    assert after['unemployed20'] and after['club']==w['club'] and not a.get('contract')
    assert a['next']['club']=='c122' and a['next']['start']==w['year']+1
    assert after['jobOffer']['signed'] and after['jobOffer']['id']=='c122'
    assert after['teams']['c122']['boss20']['id']==w['teams']['c122']['boss20']['id']!='me'
    expected={'c122':'Getekend','c160':'Teruggetrokken','c93':'Geweigerd','c198':'Afgewezen','c203':'Ingetrokken','c89':'Verlopen'}
    assert {r['id']:r['state'] for r in after['applications']}==expected
    print('Zonder club, voorcontract ·',expected,flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    args.add_argument('cases',nargs='*')
    opts=args.parse_args()
    fixture=opts.cases or ['markt','voorcontract','ontslag','tegenbod','direct','ambitie','uitstel','wachtkamer','eigenaar']
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            check(browser,opts.archive,Path(temp),opts.images,fixture)
        finally:
            browser.close()
