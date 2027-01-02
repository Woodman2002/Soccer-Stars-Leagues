"""Controleer alle zes tabbladen op 320 px in een oudere carrière zonder werkgever."""
from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
import re
from tempfile import TemporaryDirectory
from subprocess import run
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from historie49 import open_file
from identiteit49 import chart

def inspect(p,file,*,fresh=False,players=False):
    raw=file.read_bytes()
    world=json.loads(gzip.decompress(raw) if raw[0]==31 else raw)['w']
    assert world['unemployed20'] and (world['year']==1 if fresh else world['history'])
    src=Path(__file__).resolve().parents[1]/'src'
    source=(src/'data/identity.js').read_text().split('const modDataIdentity=')[1]
    atlas=json.loads(source.strip().rstrip(';'))
    clubs={**atlas['former'],**atlas['clubs']}
    palette=(src/'ui/prestige.js').read_text().split('const trims49=new Map();')[1].split('function trim49')[0]
    trims={'c'+n:ink for ink,ids in re.findall(r"'(#[0-9a-f]{6})',\[([0-9,]+)\]",palette)
           for n in ids.split(',')}
    assert trims['c16']=='#faca13' and trims['c23']=='#11151b'
    assert trims['c167']==trims['c217']=='#d62436'
    if fresh:assert set(world['teams'])==set(atlas['clubs'])
    teams={k:dict(name=t['name'],colour=clubs[k][2],trim=trims.get(k,'#ffffff'),logo=t['logo'],country=t['country'],players=sorted(v['id'] for v in t['roster']))
           for k,t in world['teams'].items()}
    if players:
        for k,t in world['teams'].items():
            teams[k]['names']={v['id']:v['name'] for v in t['roster']}
    print('Seizoen',world['year'],'·',len(teams),'clubs · ZIP',sha256(ZIP.read_bytes()).hexdigest())
    p.set_viewport_size(dict(width=320,height=660))
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(120000)
    open_file(p,file)
    expect(p.locator('#toast')).to_be_hidden(timeout=30000)
    rows=chart(p)
    expect(rows).to_have_count(len(teams))
    p.evaluate('document.fonts.ready')
    data=p.evaluate(r"""async ({teams,players})=>{
      const $=s=>document.querySelector(s),bad=[],seen=new Set(),sizes=[];
      const tabs=['identity','squad','schedule','honours','prestige','money'];
      async function click(e){
        e.click();await Promise.resolve();
        const limit=performance.now()+15000;
        while(document.body.getAttribute('aria-busy')==='true'){
          if(performance.now()>limit)throw Error('Geen antwoord '+e.dataset.act);
          await new Promise(r=>setTimeout(r,5));
        }
      }
      // Chromium serialises gradients with either rgb(a) or color(srgb …).
      // Read the resolved stops, including opacity, not just CSS variable names.
      const brush=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),cache=new Map();
      function pixel(value){
        if(!cache.has(value)){
          if(!CSS.supports('color',value))throw Error('Kleur onbekend '+value);
          brush.clearRect(0,0,1,1);brush.fillStyle=value;brush.fillRect(0,0,1,1);
          cache.set(value,[...brush.getImageData(0,0,1,1).data]);
        }
        return cache.get(value);
      }
      const rgb=value=>pixel(value).slice(0,3);
      function tint(style,expected,minAlpha){
        const image=style.backgroundImage,goal=rgb(expected);
        if(!image.includes('gradient('))return false;
        return (image.match(/(?:rgba?|color)\([^()]+\)/g)||[]).some(c=>{
          const p=pixel(c);
          // Canvas rounds premultiplied components at low opacities.
          return p[3]>=minAlpha*255&&goal.every((v,i)=>Math.abs(p[i]-v)*p[3]/255<=1);
        });
      }
      const elapsed=[],backgrounds=new Set(),profiles=new Set(),sections=new Set();
      for(const row of document.querySelectorAll('.prRow')){
        const id=row.dataset.team, expected=teams[id];
        const start=performance.now();
        await click(row);
        let g=$('.dossier345');
        if(!g||g.dataset.club!==id||g.querySelector('.clubName345 strong').textContent!==expected.name)throw Error(id);
        const head=g.querySelector('.prHead');
        const crest=head.querySelector('.club-emblem');
        await crest.decode();
        if(!crest.naturalWidth||!crest.clientWidth||!crest.clientHeight||new URL(expected.logo,document.baseURI).href!==crest.src)throw Error(id+' logo '+crest.src);
        if(!head.querySelector('.stand345')?.getBoundingClientRect().width||!head.innerText.includes(expected.country))throw Error(id+' kop');
        const css=getComputedStyle(g);
        if(css.getPropertyValue('--club').trim().toLowerCase()!==expected.colour.toLowerCase())throw Error(id+' kleur');
        const sheet=$('#sheet'),outer=getComputedStyle(sheet),primary=expected.colour.toLowerCase();
        const value=(style,key)=>style.getPropertyValue('--'+key).trim().toLowerCase();
        if(value(css,'trim')!==expected.trim)throw Error(id+' tweede kleur');
        const shade=value(css,'shade');
        if(![expected.colour.toLowerCase(),expected.trim,'#354861'].includes(shade))throw Error(id+' schaduwkleur '+shade);
        function luminance(key){
          const c=css.getPropertyValue(key).trim();
          return [1,3,5].reduce((a,n,i)=>{
            const v=parseInt(c.slice(n,n+2),16)/255;
            return a+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
          },0);
        }
        for(const key of ['--on-accent','--panel-hi'])if((luminance('--accent')+.05)/(luminance(key)+.05)<4.5)throw Error(id+' contrast '+key);
        const theme=style=>value(style,'ssl-club')===primary&&value(style,'ssl-trim')===expected.trim&&value(style,'ssl-shade')===shade;
        function background(fail){
          const pane=sheet.querySelector('.sheetbody'),css=getComputedStyle(g);
          if(!sheet.open||!pane.clientHeight||!pane.clientWidth||!g.isConnected||
             g.clientHeight+1<pane.clientHeight||g.clientWidth+1<pane.clientWidth)fail('vlak',g.clientHeight,pane.clientHeight);
          if(!theme(outer))fail('clubkleuren dialoog',value(outer,'ssl-club'),value(outer,'ssl-trim'),value(outer,'ssl-shade'));
          if(!tint(outer,primary,.15))fail('kleurverloop dialoog',outer.backgroundImage);
          const base=value(css,'base'),mix='color-mix(in srgb,'+shade+' 14%,'+base+')';
          if(value(css,'club')!==primary||value(css,'trim')!==expected.trim||value(css,'shade')!==shade||
             !tint(css,mix,.95)||!tint(css,base,.95))fail('kleurverloop dossier',css.backgroundImage);
        }
        async function biography(fail){
          const rows=()=>[...g.querySelectorAll('[data-person345]')].map(e=>e.dataset.person345);
          const order=rows(),first=g.querySelector('[data-person345]');
          if(!order.length){
            if(expected.players.length||!g.querySelector('.count345')?.innerText.includes('Nog geen spelers'))fail('lege selectie');
            return;
          }
          const pid=order[0],name=expected.names[pid];
          if(!name||first.dataset.act!=='story20:'+pid||first.querySelector('.name345>b')?.textContent!==name)
            throw Error(id+' onjuiste speler '+pid);
          await click(first);
          const story=sheet.querySelector('.story26'),bio=story?.querySelector('.bio26'),bar=sheet.querySelector(':scope > header');
          if(!sheet.open||!bio?.clientWidth||!bar?.clientWidth)throw Error(id+' speler ontbreekt '+pid);
          const labels=['Cijfers','Groei','Clubs','Prijzen'];
          const parts=[...story.querySelectorAll('.tabs26 [data-part26]')];
          if(parts.map(b=>b.textContent).join('/')!==labels.join('/')||parts[0]?.getAttribute('aria-pressed')!=='true'||
             !story.querySelector('#season26')||!story.querySelector('#figures26')?.innerText.trim())throw Error(id+' tabs '+pid);
          if(sheet.querySelector('.openProfile344,[data-act^="bid:"],[data-act^="player:"]'))fail('beheer profiel',pid);
          const visited=new Set();
          // Eerste opening toont Cijfers. Kies die knop ook echt na de andere drie.
          for(const i of [1,2,3,0]){
            const button=parts[i],part=labels[i];
            if(button.disabled||!button.offsetWidth||button.dataset.part26!==String(i))throw Error(id+' onbruikbare knop '+part);
            await click(button);
            const view=story.querySelector('#part26'),text=view?.innerText.trim();
            if(!text||/\b(?:undefined|null|NaN|Infinity)\b/.test(text)||visited.has(text)||
               button.getAttribute('aria-pressed')!=='true'||parts.filter(b=>b.getAttribute('aria-pressed')==='true').length!==1)
              fail('spelertab',pid,part,text?.slice(0,40));
            visited.add(text);
            if(bio.querySelector(':scope > div > b')?.textContent!==name||bio.querySelector(':scope > div > small')?.textContent!==expected.name)
              fail('naam of club',pid,part,bio.innerText);
            if(!theme(outer)||!tint(outer,primary,.15))fail('spelerdialoog',pid,part,outer.backgroundImage);
            for(const [el,colour,second] of [[bar,'36%,#091727','#091727'],[bio,'42%,#04121f','#071827']]){
              const skin=getComputedStyle(el);
              if(!theme(skin)||!tint(skin,'color-mix(in srgb,'+primary+' '+colour+')',.95)||
                 !tint(skin,'color-mix(in srgb,'+expected.trim+' 16%,'+second+')',.95))
                fail('spelerskleur',pid,part,el.className||el.tagName,skin.backgroundImage);
            }
            for(const el of [bio,bar,view])if(el&&(!el.clientWidth||el.scrollWidth>el.clientWidth+1))fail('breedte profiel',pid,part,el.className,el.scrollWidth,el.clientWidth);
            sections.add(id+'/'+part);
          }
          const back=story.querySelector('.back26');
          if(!back?.offsetWidth)throw Error(id+' geen terugknop '+pid);
          await click(back);
          g=sheet.querySelector('.dossier345');
          if(!sheet.open||g?.dataset.club!==id||g.dataset.tab!=='squad'||g.querySelector('.prTabs .sel')?.dataset.key!=='squad'||
             g.querySelector('.clubName345 strong')?.textContent!==expected.name||rows().join('/')!==order.join('/'))
            throw Error(id+' niet terug bij selectie '+pid);
          background(fail);
          profiles.add(id);
        }
        seen.add(id);
        for (const key of tabs){
          if(key!=='identity')await click(g.querySelector('.prTabs [data-key='+key+']'));
          const panel=g.querySelector('.tabBody345'),text=panel.innerText;
          const fail=(why,...args)=>bad.push([id,key,why,...args]);
          if(!text.trim()||g.dataset.tab!==key||g.querySelector('.prTabs .sel').dataset.key!==key)fail('tab');
          const before=bad.length;
          background(fail);
          if(bad.length===before)backgrounds.add(id+'/'+key);
          const invalid=text.match(/.{0,30}\b(?:undefined|null|NaN|Infinity)\b.{0,30}/);
          if(invalid)fail('getal',invalid[0]);
          if(g.querySelector('.board11,[data-act^="pairact49:"],[data-act^="bid:"],[data-act^="player:"]')||
             text.includes('Begroting bij huidige selectie')||text.includes('Begrote ruimte voor loon'))fail('beheer');
          if(key==='squad'){
            const ids=[...g.querySelectorAll('[data-person345]')].map(e=>e.dataset.person345).sort();
            sizes.push(ids.length);
            if(ids.join('/')!==expected.players.join('/'))fail('spelers',ids.length,expected.players.length);
            if(g.querySelector('.roster345 option:is([value="salary"],[value="share"],[value="fit"])'))fail('privé');
          }
          const check=[g,panel,...panel.querySelectorAll('.fact345,.form345,.coach345,.summary345,.rank345,.line345,.stat345,.metrics,.prBody,.gameGroup345,.balance345,.prTrack')];
          for (const e of check)if(e.clientWidth>0&&e.scrollWidth-e.clientWidth>1)fail('breedte',e.className,e.scrollWidth,e.clientWidth);
          if(players&&key==='squad')await biography(fail);
        }
        // Club was already checked on entry. Revisit it after the profile
        // too, so no tab can retain a previous profile's colours.
        if(profiles.has(id)){
          await click(g.querySelector('.prTabs [data-key=identity]'));
          if(g.dataset.tab!=='identity'||g.querySelector('.prTabs .sel')?.dataset.key!=='identity')throw Error(id+' clubtab na speler');
          background((why,...args)=>bad.push([id,'identity na speler',why,...args]));
        }
        await click($('#sheet .close'));
        // Laat de browser het gesloten venster verwerken. Zonder een
        // tekenmoment blijven duizenden vensters in één taak hangen.
        await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
        elapsed.push(performance.now()-start);
      }
      return {clubs:seen.size,profiles:profiles.size,sections:sections.size,tabs:elapsed.length*tabs.length,backgrounds:backgrounds.size,min:Math.min(...sizes),max:Math.max(...sizes),errors:bad.length,first:bad.slice(0,12)};
    }""",dict(teams=teams,players=players))
    print(data)
    assert data['clubs']==len(teams) and data['backgrounds']==data['tabs']==len(teams)*6 and not data['errors']
    if players:
        assert data['profiles']==sum(bool(t['players']) for t in teams.values())
        assert data['sections']==4*data['profiles']
    assert raw==file.read_bytes()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('backup',type=Path)
    args.add_argument('--ook-nieuw',action='store_true')
    args.add_argument('--spelers',action='store_true',help='Open per niet-lege selectie de eerste speler en alle vier loopbaantabs')
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:inspect(page,opt.backup,players=opt.spelers)
            if opt.ook_nieuw:
                with TemporaryDirectory() as temp:
                    career=Path(temp)/'nieuw.json.gz'
                    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {world_career:C}=await engine();
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w:C.createWorld(null,23901)})));
                    """,str(career)],check=True)
                    with install(browser,ZIP,touch=True) as page:inspect(page,career,fresh=True,players=opt.spelers)
        finally:browser.close()
