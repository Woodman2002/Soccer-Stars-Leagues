"""Cross-reference all previously reported checks, preserving original evidence."""
from pathlib import Path
import csv,re,sys,json
root=Path(__file__).resolve().parents[1]
version=(root/'VERSION').read_text().strip()
out=Path(sys.argv[1] if len(sys.argv)>1 else '../Onderzoek-2.44/data')
codes={x['code'] for x in json.load(open(root/'docs/archief/44/nulmeting.json'))}
def write(name,rows):
 with open(out/(name+'.csv'),'w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter=';')
  w.writerows(rows)
def original(name):
 rows=[]
 for line in (root/'docs'/'archief'/f'{name}-2.43.md').read_text().splitlines():
  if not line.startswith('| ') or line.startswith(('| Onderdeel ','| Situatie ','| Handeling ')):continue
  rows.append([re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',t.strip()).replace('**','') for t in line.strip('|').split('|')])
 return rows
# In order of publication in 2.43. A compact key connects observations to the
# full current finding and test rather than relabelling old results as new.
actions=original('gelijkheid')
assert len(actions)==47
ref='A05 A04 059 P12 070 A02 A02 M11 M15 C05 A03 M12 M06 M06 M10 M10 P12 M14 P12 076 A03 A03 A03 P05 F07 M13 A03 A02 A02 A02 M06 071 A05 M11 076 099 F06 P09 A04 F10 K07 060 F11 A09 A10 P14 A14'.split()
timing=[
 'Voor eerste inschrijving of opbouwjaar','Bij wissel kantoor of dienstverband','Direct vóór tekenen, ook bij oud concept','Bij openen markt, vóór bod','Opdracht tot leverdag, ook na wissel','Contact tot beslisdag','Tijdens gesprek en na tegenbod',
 'Voor akkoord of intrekking','Na persoonlijke voorwaarden en clubantwoord','Tot bindend akkoord','Bij bod en op iedere betaaldag','Bij koop en daadwerkelijke doorverkoop','Tekening vóór latere overdracht','Vanaf dag 86 tot ondertekening','Bij keuze en mogelijke heropening','Ook op de sluitingsdag vóór verwerking','Voor contract, overdracht en terugkeer',
 'Voor ingang en op iedere loonronde','Bij huur en na toets inzet','Gedurende huur volgens terughaalrecht','Tot volgend duel of eerder contracteinde','In afgesproken optietermijn','Bij vervullen voorwaarde en uitvoering',
 'Van opleiding tot aanbod en beslisdag','Vóór afloop, na boventallig verklaren','Vóór ondertekening en elke betaaldag','Tekening, toets voorwaarde en betaling','Vóór verval van het concrete voorstel','Tijdens open onderhandeling','Na geldige bedenktijd per kandidaat en club','Vóór verval van het contractrecht','Gesprek tot beloofde beoordeling','Tot aanpassing of betaling','Bij verzoek en gedurende verkoop','Bij afloop of rechtmatige ontbinding',
 'Nu en op de volgende inschrijfdatum','Dag 17 na beslisronde','Op trainingsdag en bij wissel werkgever','Bij aanstelling, ontslag en vergoeding','Vóór opdracht en tijdens bouw volgens contract','Vóór sluiten en bij verschuldigdheid','Bij akkoord en kritieke betaaldag','Op betaaldag en vóór registratie, formele zitting apart','Voor aftrap en bij toegestane spelonderbreking','Bij aftrap en iedere eigen beurt','Voor oproep en vervanging, bij clubtransfer','Vóór iedere bevestigde schrijfactie en na import']
assert len(ref)==len(timing)==len(actions)
extra={1:'owner-authority42 en preparation42 toetsen vrijwillig uitstel.',2:'owner_office.py en coach_owner.py volgen twee kantoren in de ZIP.',3:'owner-authority42 toetst intrekken en opnieuw verlenen.',4:'spelers44 controleert bereik buiten de acht landen.',5:'restart43 herhaalt betaald onderzoek na een doorstart.',6:'free-clock42 wisselt de bedienende rol.',7:'sealed-offers42 controleert dat een rivaliserend salaris privé blijft.',17:'verhuur44.py opent de buitenlandse huuroverdracht.',19:'De gebruiker kan een externe werkgever benaderen. Zie verhuur44.py.',21:'huur44.py aan beide tafels aanvaarden en weigeren. huur44.test controleert kosten, termijn en blokkades.',24:'Na een weigering blijft een andere werkgever bereikbaar. Zie spelers44.',36:'markt44 en smal44.py toetsen afzonderlijke voorstellen en de bezetting na uitval.',37:'inschrijving43 en herstel44 toetsen laatste bod en herbeoordeling.',40:'herstel44 toetst de afkoop van een bestaand contract na verkoop.',42:'half-pay42 rekent onafhankelijke zaalhuur afzonderlijk na.',43:'herstel44 toetst voldane schuld vóór inschrijving.',44:'snel44.py en veld44 toetsen invoer en gelijke uitvoering.',45:'kansen44 varieert archief en publiekswaarde.',47:'vensters44.py blokkeert een oude kopie en beproeft een mislukte import.'}
for k,v in {
 5:'Scouting, volglijsten en de prijs van een alternatief gebruiken de kennis van het eigen kantoor. Zie privemarkt44.',
 9:'Een onuitvoerbaar privébod geeft een andere club geen informatie. Een gedeelde oproep kan het openingsbod wel veranderen.',
 18:'Een koper die op het antwoord van de speler wacht kan zijn geldige voorstel niet door een onmiddellijke huur zien verdwijnen. Controle via privemarkt44.',
 19:'Huurweging44 controleert zowel de echte einddatum als instemming tegen de uiteindelijke voorwaarden.',
 40:'Op een expliciet seizoensmandaat mag het bestuur bij de afrekening ook namens de eigenaar herstel overwegen. Zie noodmachtiging44.',
 41:'Dezelfde € 25.522 vóór het eerste loon bij MVV en dezelfde voorwaarden in Mgr1 en Mgr6. Zelf beslissen via Geld.',
 42:'De eigenaar mag in LP2 een ander goedgekeurd bedrag dan het bestuur kiezen. De waarschuwing en kosten blijven zichtbaar. LP10 gebruikt hetzelfde advies.',
 46:'Tijdens de interlandperiode blijven opgeroepenen vast. Bondscoach44 laat de eigen basis en opstelling bij een interland kiezen, ook zonder club.'
}.items():extra[k]=(extra.get(k,'')+' '+v).strip()
a=[['Nr','Handeling','AI','Informatie','Voorwaarden','Beperking','Bevoegdheid en regel','Basistoets','Reikwijdte','Moment','Controle','Hercontrole '+version]]
for n,(row,code,time) in enumerate(zip(actions,ref,timing),1):
 assert code in codes and len(row)==8,(n,code,row)
 if n==21:
  row[1]='Beide rollen kunnen overleg voorstellen. De menselijke wederpartij ontvangt een antwoordverzoek.'
  row[5]='Recht, voorstel en akkoord blijven aparte stappen. Controle op het moment van instemming.'
  row[6]='review27, invitation44, answer44 en mutual42'
  row[7]='Geen verplichte instemming of minimumfrequentie.'
 a.append([n,*row,time,code,extra.get(n,'Gedeelde regel opnieuw getoetst via de basistoets. Zie ook de actuele bevinding bij '+code+'.')])
write('bevoegdheden44',a)
keep=original('behoud')
pr=original('praktijk')
assert (len(keep),len(pr))==(49,20)
proof='004 004 P07 P09 P09 P09 A09 A10 P03 P04 087 099 M08 070 M10 059 M04 M10 M15 M09 F07 085 F06 F07 M14 072 A03 T07 K07 A14 A09'.split()+[f'{n:03}' for n in range(59,77)]
prf='059 F06 M10 A07 A03 C05 061 P09 071 A09 C09 C08 C02 C07 K07 K01 P12 P14 055 056'.split()
for title,table,refs,fields in [('behoud44',keep,proof,['Onderdeel','Beginsituatie vóór 2.43','Bevinding 2.43','Wijziging 2.43','Effect 2.43','Bewijs 2.43']),('praktijk44',pr,prf,['Proef','Uitkomst 2.43','Bewijs 2.43'])]:
 assert len(table)==len(refs)
 rows=[[*fields,'Hercontrole '+version]]
 for row,code in zip(table,refs):
  assert len(row)==len(fields) and code in codes,(row,code)
  rows.append(row+[code])
 write(title,rows)
