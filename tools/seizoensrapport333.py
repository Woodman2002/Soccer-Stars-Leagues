"""Eén plaatselijk leesbaar spelverslag met clubgegevens uit dezelfde loopbaan."""
import csv
from collections import Counter
import html
import json
from pathlib import Path
import re
import subprocess
import sys
import uitslagen333
import banden334


BASE=Path(__file__).resolve().parents[1]
DOS=BASE/'docs/meting-3.0/duur327'


def read(path,key,sep=';'):
    with (path/(key+'.csv')).open() as f:
        return list(csv.DictReader(f,delimiter=sep))


def number(v,dec=0):
    if v in ('',None):return '–'
    return f'{float(v):,.{dec}f}'.translate(str.maketrans(',.','.,')).replace('-','−')


def euro(v):
    return '€\xa0'+number(v)


def esc(x):
    return html.escape(str(x),quote=True)


def table(headers,rows,tags=None):
    if tags is None:tags=['']*len(rows)
    out=['<div class="scroll" tabindex="0"><table><thead><tr>']
    out.extend(f'<th scope="col">{esc(key)}</th>' for key in headers)
    out.append('</tr></thead><tbody>')
    for tag,row in zip(tags,rows,strict=True):
        assert len(row)==len(headers)
        out.append(f'<tr{tag}>'+''.join('<td>'+esc(s)+'</td>' for s in row)+'</tr>')
    out.append('</tbody></table></div>')
    return ''.join(out)


def evidence(title,path):
    text=(DOS/path).read_text()
    text=re.sub(r'^# .*?\n','',text)
    text=re.sub(r'\[([^\]]+)\]\([^\n]*?\)',r'\1',text)
    text=re.sub(r'^## .*(herhalen|narekenen|reproduceren|reproduceerbaarheid).*', '',text,flags=re.I|re.M)
    text=re.sub(r'```.*?```','',text,flags=re.S)
    code=subprocess.run(['pandoc','-f','gfm-raw_html-autolink_bare_uris','--shift-heading-level-by=1',
                         '-t','html5','--wrap=none','--strip-comments'],text=True,input=text,
                         capture_output=True,check=True).stdout
    code=re.sub(r' id="[^"]+"','',code).replace('<table>','<div class="scroll" tabindex="0"><table>').replace('</table>','</table></div>')
    code=re.sub('<colgroup>.*?</colgroup>','',code,flags=re.S)
    assert not re.search('<(iframe|script|img)\\b| href=',code),path
    return '<details><summary>'+esc(title)+'</summary>'+code+'</details>'


def assess(root,output):
    current=root.name in ('slot339','slot340','slot341','slot342','slot343')
    folder='eind'+root.name[4:] if current else 'selectie'
    MAIN=DOS/folder
    TOP=DOS/'sterkte'/folder
    control='zonder'+root.name[4:] if current else 'zonder337'
    if not __debug__:raise ValueError('Gebruik geen -O')
    hist=json.loads((root/'jaren.json').read_text())
    marker=json.loads((MAIN/'controle.json').read_text())
    y=marker['jaren']
    assert y==hist['year']-1 and marker['build']==hist['build']
    assert hist['seed']==23901 and not hist.get('ingreep')
    annual=read(MAIN,'jaren',',')
    books=read(MAIN,'kasjaren')
    market=read(MAIN,'markt')
    squad=read(MAIN,'invallers')
    groups=read(MAIN,'wedstrijdgroep')
    period=read(MAIN,'seizoenen')
    partners=read(MAIN,'partners',',')
    for data in [annual,books,market,squad,period,groups,partners]:
        assert [int(r['jaar']) for r in data]==list(range(1,y+1))
    clubs=read(TOP,'clubontwikkeling')
    assert len(clubs)==272*y
    names={q['id']:q['naam'] for q in clubs}
    assert len(names)==272
    hires=read(MAIN,'huurinzet')
    def total(data,k):
        return sum(float(a[k]) for a in data)
    def count(data,k):
        return number(total(data,k))
    def pct(data):
        return number(total(data,'huurminuten')*100/total(data,'minuten'),2)+'%'
    assert len(hires)==total(annual,'huur')
    assert sum(r['gemist']=='1' for r in hires)==total(annual,'gemist')
    assert sum(r['gemist']!='' for r in hires)==total(annual,'doel_met_kans')
    assert not read(MAIN,'kasverschillen')
    def no(v):return number(v,1)
    def stat(n,label):return f'<div><b>{esc(n)}</b>{esc(label)}</div>'
    chapters={}
    def add(key,link,title,text):
        chapters[key]=(link,'<section id="'+key+'"><h2>'+esc(title)+'</h2>'+text+'</section>')
    info=[stat(count(period,'uitslagen'),'uitslagen'),stat(count(books,'boeken'),'clubjaarrekeningen'),
          stat(pct(market),'minuten door huurspelers'),stat(count(period,'failliet'),'faillissementen')]
    msg=f'Van de start tot de opening van seizoen {y+1}. De 272 clubs namen hun eigen besluiten. De gebruiker bleef zonder baan.'
    if y<10:msg+=' Dit is een tussenstand.'
    distribution=read(MAIN,'huurspreiding')
    hires_by_team=read(MAIN,'huurclubs')
    assert len(hires_by_team)==len(clubs)
    closing,yearly=[],[]
    for a,m,row in zip(annual,market,distribution,strict=True):
        year=a['jaar']
        assert row['jaar']==year
        period_clubs={t['id']:t for t in hires_by_team if t['jaar']==year}
        assert set(period_clubs)==names.keys()
        at_close=Counter(min(4,int(t['huur'])) for t in period_clubs.values())
        whole=Counter(min(4,int(t['hele_jaar_in'])) for t in period_clubs.values())
        by_size=[int(row[k]) for k in ('zonder','een','twee','drie','vier_plus')]
        assert by_size==[at_close[i] for i in range(5)]
        assert int(a['een_tot_drie'])==sum(by_size[1:4]) and int(a['huurvrij'])==by_size[0] and int(a['vier_of_meer'])==by_size[4]
        assert int(a['huur'])==sum(int(t['huur']) for t in period_clubs.values())
        assert all(int(t['huur'])<=int(t['hele_jaar_in']) for t in period_clubs.values())
        closing.append([year,*by_size,a['hoogste'],a['huur'],a['partners'],number(m['huur_pct'],2)+'%'])
        yearly.append([year,*[whole[i] for i in range(5)],sum(int(t['hele_jaar_in']) for t in period_clubs.values()),by_size[0]-whole[0]])
    headings=['Seizoen','Geen','Eén','Twee','Drie','Vier of meer']
    last=closing[-1]
    add('huur','Huur','Wie huurt er spelers?',
        f'<p>Bij de zomersluiting van seizoen {last[0]} hadden {last[1]} clubs geen huurspeler. Bij {last[2]} clubs speelde er één. De overige {sum(last[3:6])} clubs hadden er twee of meer tegelijk.</p>'+
        table(headings+['Meeste tegelijk','Huurspelers','Van partner','Deel van minuten'],closing)+
        '<p class="muted">De aantallen horen bij de ochtend van dag 27. Het aandeel in de speeltijd telt het hele seizoen, inclusief vroege terugkeer. De kolom Van partner telt actieve samenwerkingen op de meetdag. Een onderlinge huur kan ook zonder tip zijn ontstaan.</p>'+
        '<h3>Hoeveel keer huurde een club in het hele seizoen?</h3>'+
        table(headings+['Huurcontracten','Alleen buiten meetdag'],yearly)+
        '<p class="muted">Elke nieuwe huur telt mee, ook na een eerdere terugkeer. De laatste kolom telt clubs die op dag 27 niemand huurden en in hetzelfde seizoen wel een speler huurden. Deze clubs staan ook in de verdeling.</p>'+
        '<h3>Wat gebeurde er met de speelafspraken?</h3>'+
        f'<p>{count(annual,"gemist")} van {count(annual,"doel_met_kans")} beoordeelbare doelen werden gemist. In {number(sum(c["doel_percentage"]=="0" for c in hires))} gevallen was er geen doel afgesproken. Een speler die nooit inzetbaar was telt niet als mislukte afspraak.</p>'+
        table(['Seizoen','Partners bij start','Nieuwe paren','Verlengd','Verdwenen','Eindstand','Doelen gemist'],
          [[a['jaar'],b['begin'],b['nieuwe_paren'],b['voortgezet'],b['verdwenen'],b['einde'],a['gemist']+' / '+a['doel_met_kans']] for a,b in zip(annual,partners)])+
        '<p class="notes">Voor een basisplaats en voor een percentage speeltijd gelden verschillende afspraken. Iemand die telkens start en vaak vroeg wordt gewisseld, kan onder zijn doel uitkomen. Bij uitval tijdens een wedstrijd tellen alleen de minuten tot de gedwongen wissel mee.</p>')
    bands,large,changed,per_team=banden334.main(root,MAIN,write=False)
    add('banden','Clubrelaties','Wat levert een samenwerking op?',
        '<p>Beide clubs kunnen het contact gebruiken of beëindigen. Pas als clubs én speler instemmen gaat de huur door. Ook zonder vaste samenwerking kan een eerdere huur meetellen.</p>'+
        table(['Seizoen','Partnerschappen','Nationaal','Internationaal','Tot 3 punten verschil','Vanaf 10 punten','Clubs zonder partner','Met één','Met meer'],
          [[b['jaar'],b['paren'],b['nationaal'],b['over_de_grens'],b['tot_drie_punten'],b['vanaf_tien_punten'],b['zonder'],b['een'],b['meerdere']] for b in bands])+
        '<p class="muted">Lopende afspraken aan het einde van het seizoen. Het verschil in rating is bij de start gemeten. De twee groepen laten kleine en grote verschillen zien. Ze bepalen niet wie mag samenwerken.</p>'+
        table(['Seizoen','Paren op dag 27','Ook huur op dag 27','Verlengd','Voor volgende start gestopt','Van negatief naar positief','Van positief naar negatief'],
          [[b['jaar'],b['partners_dag27'],b['met_huur_dag27'],b['verlengd'],b['gestopt'],b['hersteld'],b['verslechterd']] for b in bands])+
        '<p class="muted">Een paar kan meer dan één speler uitwisselen. Een huur bij een partner bewijst niet dat de samenwerking doorslaggevend was. De laatste twee kolommen tellen omslagen in de ervaringen van de verhuurder, ook zonder samenwerking. Voor een omslag zijn minstens twee ervaringen nodig.</p>'+
        ('<h3>Veranderde ervaringen</h3>'+table(['Seizoen','Verhuurder','Huurder','Omslag','Spelers bij zomersluiting'],
          [[c['jaar'],c['van'],c['naar'],'Herstel' if c['na']>0 else 'Terugval',c['spelers_dag27'] or 'Geen'] for c in changed]) if changed else '')+
        '<h3>Hoe vaak huurt dezelfde club veel spelers?</h3>'+
        f'<p>Bij {sum(max(v)==0 for v in per_team.values())} van de 272 clubs stond op geen enkele gemeten zomersluiting een huurspeler op de lijst. Bij {sum(sum(k>=4 for k in v)>=2 for v in per_team.values())} clubs waren er in minstens twee seizoenen vier of meer.</p>'+
        (table(['Seizoen','Club','Eigen aanwezig','Huur','Van partner','Huursommen','Minuten benut','Doel gemist','Volgende start'],
          [[a['jaar'],a['naam'],a['eigen'],a['huur'],a['partnerhuur'],euro(a['huursommen']),number(float(a['minuten'])*100/float(a['kans']),1)+'%' if float(a['kans']) else '–',a['gemist'],a['volgende']] for a in large])+
        '<p class="muted">De tabel toont clubs met vier huurlingen of meer, of met minstens de helft gehuurd. Huursommen zijn de bedragen bij het sluiten van de contracten, vóór eventuele terugbetaling. De minuten zijn het aandeel van de inzetbare minuten van deze spelers. De laatste kolom telt alle eigen spelers bij de volgende opening.</p>' if large else '<p>Geen club had er vier of meer of huurde minstens de helft van de selectie.</p>'))
    add('bezetting','Bezetting','Hoe vaak bleef de bank leeg?',
        f'<p>Bij {count(squad,"geen_wissels")} van de {count(squad,"ploegduels")} opstellingen had de trainer bij de aftrap geen reserve. Bij {count(squad,"een_wissel")} was er één. Iedere gespeelde clubwedstrijd levert twee opstellingen op.</p>'+
        table(['Seizoen','Onder 5','5–6','7','8 of meer','Lege bank','Eén reserve','Met invalbeurt','Met tweede invalbeurt'],
          [[m['jaar'],m['onder_vijf'],m['vijf_zes'],m['zeven'],m['acht_of_meer'],v['geen_wissels'],v['een_wissel'],number(v['een_inval']),number(v['tweede_inval'])] for m,v in zip(market,squad)])+
        '<p class="muted">De eerste vier aantallen zijn de selecties bij zomersluiting. De overige kolommen beschrijven opstellingen gedurende het jaar. Een brede selectie kan door blessures of interlands toch krap zijn.</p>'+
        table(['Seizoen','Vijf in eigendom','Aanwezig','Inzetbaar','Na fitheid','Basis na fitheid','Beste reserve','Tweede reserve'],
          [[a['jaar']]+[no(a[k]) for k in ('eigendom5','aanwezig5','inzetbaar5','fit5','basis_fit','wissel1','wissel2')] for a in groups])+
        '<p class="muted">Gemiddelde rating per ploegduel. De eerste kolom telt uitgeleende spelers bij hun eigenaar. Aanwezig telt gehuurde spelers bij de huurder. De laatste twee kolommen beschrijven de beschikbare bank. De trainer mag een andere invaller kiezen.</p>')
    per_club=Counter((a['club'],a['jaar']) for a in hires)
    missed=Counter((a['club'],a['jaar']) for a in hires if a['gemist']=='1')
    opts=''.join(f'<option value="{esc(k)}">{esc(names[k])}</option>' for k in sorted(names,key=lambda k:names[k].casefold()))
    lines=[];tags=[]
    for q in clubs:
        k=q['id']
        assert per_club[k,q['jaar']]==int(q['huur'])
        place='Geen klassering' if not q['plaats'] else ('Wachtcompetitie' if q['divisie']=='5' else 'D'+q['divisie'])+' · '+q['plaats']+'e'
        lines.append([q['jaar'],q['land'],place,euro(q['kas']),euro(q['loon']),q['na'],q['huur'],missed[k,q['jaar']],
                      no(q['basis']),no(q['markt']),no(q['slot']),q['volgende'],'Ja' if q['failliet']=='1' else 'Nee'])
        tags.append(f' data-team="{esc(k)}" hidden')
    add('loopbaan','Clubs','Volg een club',
        '<p>Vergelijk de inkomsten niet rechtstreeks met de kas. De kas is het saldo op de eerste ochtend. Het spelersloon geldt voor het hele jaar.</p>'+
        '<label>Club<select id="clubkeus">'+opts+'</select></label><h3 id="clubnaam"></h3>'+
        table(['Seizoen','Land','Plaats','Beginkas','Spelersloon','Selectie zomer','Gehuurd','Doelen gemist','Rating start','Rating zomer','Rating volgende start','Spelers volgende start','Failliet'],lines,tags)+
        '<p class="muted">De rating is het gemiddelde van de beste vijf. Bij minder dan vijf spelers staat er een streep. De zomermeting is op dag 27. Bij de volgende start zijn de afgelopen huurovereenkomsten verwerkt. Een doorstart onder dezelfde naam kan de vergelijking veranderen.</p>')
    add('geld','Geld','Sluiten de clubboeken aan?',
        f'<p>{count(books,"boeken")} clubboeken en {count(books,"extern")} boeken van externe werkgevers zijn gecontroleerd. De stand van de schuld gaat over geleend geld. Een open transfertermijn of onbetaald loon is een andere verplichting.</p>'+
        table(['Seizoen','Geleend','Afgelost','Schuld bij afsluiting','Rente','Open facturen','Waarvan voorwaardelijk','Failliet'],
          [[b['jaar'],euro(b['opgenomen']),euro(b['afgelost']),euro(b['schuld_slot']),euro(b['rente']),b['open'],b['voorwaardelijk_open'],a['failliet']] for b,a in zip(books,period)])+
        f'<p>Van de {count(books,"termijnregels")} termijnregels zijn er {count(books,"gekoppeld")} gekoppeld aan hun tegenboeking. Aansluitverschillen in de controle van de jaarboeken en rente zouden de verwerking stoppen. Sluitende boeken laten op zichzelf open of een club haar volgende lonen kan betalen.</p>'+
        '<h3>Banen en internationale handel</h3>'+
        table(['Seizoen','Vrij bij start','Vrij na zomer','Vrij bij slot','Extern bij start','Externe handelspartners','Naar extern verhuurd','Van extern gehuurd'],
          [[a['jaar'],a['start_vrij'],a['vrij_dag27'],a['vrij_slot'],number(a['extern']),a['extern_actief'],g['naar_extern'],g['van_extern']] for a,g in zip(market,groups)])+
        '<p class="muted">Extern omvat ook spelers die daar in opleiding zijn. Bij de telling van profs in de wereldtop tellen zij pas mee als prof. Europese wedstrijden van de speelbare clubs vallen onder de gewone clubminuten.</p>')
    elite=read(TOP,'openingen_top')
    stars={(a['opening'],a['grens']):a for a in read(TOP,'generaties')}
    assert len(elite)==y+1
    def top_row(a):
        s=a['opening'];v=stars[s,'90']
        return [s,no(a['oorspronkelijke_tien']),a['volledig'],no(a['actuele_tien']),a['in_beide'],v['wereld'],v['behouden'] or '–',v['gestegen_startprofs'] or '–',v['nieuw'],stars[s,'95']['wereld']]
    add('top','Wereldtop','Blijft de oorspronkelijke top overeind?',
        '<p>De oorspronkelijke tien zijn gekozen bij de eerste opening. De actuele tien worden per opening opnieuw geselecteerd. Een stabiel gemiddelde kan dus samengaan met andere clubs en andere spelers.</p>'+
        table(['Opening','Eerste tien','Volledig','Actuele tien','In beide','90 of hoger','Al 90 bij start','Gestegen tot 90','Nieuw als prof op 90','95 of hoger'],[top_row(a) for a in elite])+
        '<p class="muted">De rating per club betreft de vijf sterkste spelers. De spelerskolommen omvatten ook vrije profs en profs bij externe werkgevers. Nieuw telt spelers die bij de eerste opening nog geen prof waren en nu ten minste 90 halen.</p>')
    chapters['reg333']=('Uitslagen',uitslagen333.section(root))
    extra=BASE/'docs/meting-3.0/duur327/rapport'
    if extra.exists():
        for path in sorted(extra.glob('*.md')):
            first=path.read_text().splitlines()[0]
            key=path.stem.split('-',1)[-1]
            add(key,key.capitalize(),first.removeprefix('# '),evidence('Toelichting en bewijs',path))
    groups=[('Casussen',[
        ('Wat de tegenstander doet bij dezelfde aftrap','reactie/veld333.md'),
        ('De huursom bij direct terughalen','reactie/waarborg334.md'),
        ('Kalender, partnertips en trainerswissels','reactie/partner334.md'),
        ('Hoeveel spelers kregen meer dan één bod?', 'reactie/markt336/README.md'),
        ('Snel doorverkopen na een vrije transfer','reactie/doorverkoop333.md'),
        ('Zijn drie huurlingen veel voor een club?', 'reactie/afhankelijk339/README.md'),
        ('Prognoses voor Suárez en Morales','reactie/huurprognose341.md'),
        ('Wie speelde na de komst van een transfervrije versterking?', 'reactie/aanbod339/README.md'),
        ('Wanneer telt een oefenwedstrijd mee?', 'grenzen/samenloop340.md'),
        ('Buitenlandse werkgevers, blessures en afspraken','spelregels/buiten341.md'),
        ('Beloften na een waarschuwing', 'reactie/afhankelijk339/vervolg339.md'),
        ('Speler houden of verhuren bij Beveren','reactie/keuzedag.md'),
        ('Afspraken bij het lichten van een koopoptie','reactie/koop-en-weigering.md'),
        ('Hoe een club op de antwoorddag beslist','reactie/partnerantwoord.md'),
        ('Het effect van een tip van een partner','reactie/tipbewijs.md'),
        ('De eerste versterking voor een onvolledige selectie','reactie/instap333.md'),
        ('Bezetting en speeltijd bij de eerste zomersluiting','reactie/afrekening333.md'),
        ('Negen clubs door de jaren heen','reactie/clubkeuzes332.md'),
        ('Uitnodiging en speelbelofte','reactie/afspraken336.md'),
        ('Een speler meteen terughalen en je woord houden','reactie/hervatting339.md'),
        ('Het niveau van de vervanger','reactie/huurbesluit335.md'),
        ('Inzetbaarheid bij interlands','reactie/breedte335.md'),
        ('Premies in het gesprek','spelregels/premiegesprek49.md'),
        ('Welke bedragen en kansen gebruikt het spel?', 'spelregels/rekenen339.md'),
        ('De gevolgen van latere aanwinsten','krap/verdringing.md')]),
        ('Tegenproeven',[
        ('Van leerling tot prof', f'jeugd337/{root.name}/jeugd337.md'),
        ('Oudere faillissementen en kredietbesluiten','insolventie/README.md'),
        ('Dezelfde start zonder samenwerking',f'{control}/README.md'),
        ('Eerdere versie zonder samenwerking','zondercontact/README.md'),
        ('Opties en koopverplichtingen',f'koopmeting/{root.name}/README.md'),
        ('Kan een kampioen langdurig terugvallen?','sterkte/dominantie332.md'),
        ('Is er een correctie naar het gemiddelde?','sterkte/middencorrectie332.md'),
        ('Wat de boekhouding controleert','kas/proeven.md'),
        ('Oudere vergelijking met en zonder tips','zomers/duur717/README.md'),
        ('Eerdere versies en onderbrekingen','pogingen.md')])]
    for name,pairs in groups:
        add(name.lower(),name,name,'<p class="muted">Elk dossier vermeldt welke periode en welke proef zijn gebruikt. De cijfers uit eerdere versies staan los van de bovenstaande tabellen.</p>'+
            ''.join(evidence(t,Path(p)) for t,p in pairs if (DOS/p).exists()))
    state=MAIN/'eindcontrole.json'
    final=''
    if state.exists():
        rec=json.loads(state.read_text())
        assert y==10
        final=f'<p>SHA-256 van de getoetste Pages-ZIP<br><code>{esc(rec["zip"])}</code></p>'
    add('bron','Verantwoording','Herkomst van de meting',
        f'<p>Startwaarde {marker["seed"]}. Alle wedstrijden worden volledig gesimuleerd met twee reguliere helften van 120 seconden. Elk seizoen wordt afgesloten vóór de volgende transferperiode. De uitslagen omvatten ook interlands en eventuele reglementaire uitslagen.</p>'+
        table(['Seizoen','Uitslagen','Clubduels','Interlands','Reglementair','Boeken','Externe werkgevers','Verschil'],
              [[r['jaar'],number(r['uitslagen']),number(r['clubduels']),r['internationaal'],r['reglementair'],r['boeken'],r['externe_boeken'],euro(r['geldverschil'])] for r in period])+
        '<p>Een carrière laat concrete gebeurtenissen en onderlinge verschillen zien. De uitkomsten zijn mede afhankelijk van deze startwaarde. Voor de kans op bijvoorbeeld een faillissement zijn onafhankelijke herhalingen nodig.</p>'+
        final+''.join(f'<p>{label}<br><code>{esc(marker[k])}</code></p>' for k,label in [('build','Spelberekeningen'),('round','Wedstrijden'),('ui','Bediening')]))
    values=dict(SUB=msg,COUNTS=''.join(info),NAV=''.join(f'<a href="#{k}">{v[0]}</a>' for k,v in chapters.items()),
                CONTENTS=''.join(v[1] for v in chapters.values()))
    txt=Path(__file__).with_suffix('.html').read_text()
    output.write_text(re.sub(r'%%([A-Z]+)%%',lambda m:values[m.group(1)],txt))
    print(y,'seizoenen,',len(clubs),'clubjaren,',output.stat().st_size,'bytes')


if __name__=='__main__':assess(*map(Path,sys.argv[1:]))
