"""Herhaalbare broninventaris, los van het bewijs dat een handeling werkt."""
import re
from pathlib import Path
from collections import Counter

root=Path(__file__).resolve().parents[1]
src=root/'src/ui'
refs={'Eigendom':'Clubbeheer en Financiën','Overzicht':'Startpagina','Menu':'Carrièremenu',
      'Wereld':'Wereldnieuws','Scout':'Scouting en Jeugd','Selectie':'ADO-selectie',
      'Tactiek':'Roda en Volendam','Transfers':'Transfermarkt','Kalender':'Kalender',
      'Bestuur':'Clubbeheer en Accommodatie','Geld':'Financiën','Trainer':'Trainer',
      'Inbox':'Startpagina en Wereldnieuws','Competities':'Stand en ADO',
      'Europa':'Stand en Wereldnieuws','Interlands':'Stand en Wereldnieuws',
      'Statistieken':'ADO en Financiën','Historie':'ADO en Trainer'}
def routes():
    text=(src/'career/competitie.js').read_text().split('const hubs={')[1].split('};')[0]
    for k,raw in re.findall(r" (\w+):\['[^']+','[^']+','([^']+)'",text):
        yield k,[p.split(':')[0] for p in raw.split('|')]
def register():
    rows=['# Schermen en routes in 3.0','','De schermeisen staan in de [checklist](werkopdracht.md). Dit is de broninventaris. Aanwezigheid van een route bewijst geen geslaagde bediening.','',
          '## Ingangen en voorbeelden','','| Ingang | Referentie | Pagina’s |','|---|---|---|',
          '| Overzicht | Volendam startpagina | Carrière, eigenaar, zonder club, eigen competitie, seizoenseinde |',
          '| Menu | Volendam carrièremenu | Zoeken, favorieten, vier groepen, spelbeheer en uitleg |']
    for k,p in routes():rows.append('| '+k+' | '+refs[k]+' | '+', '.join(p)+' |')
    rows+=['| Rolafhankelijk | Clubbeheer | Mijn club, Clubhistorie, eigenaarsbureau, werkloos, voorcontract |',
           '| Clubprofiel | ADO | Club, Selectie, Statistieken, Erelijst, Prestige, Financiën |',
           '| Spelersprofiel | Spelerskaart en ADO | Eigen, ander, vrij, huur, jeugd, loopbaan, acties |',
           '| Spelkamer | Gedeelde stijl | Spelmodus, nieuw, laden, export, uitleg en instellingen |',
           '| Lokale modi | Gedeelde stijl | Duel, lokaal, oefenveld, tactieklab, vriendenbeker, eigen competitie, landentoernooi |',
           '| Wedstrijd | Veld en clubkleuren | Voorbereiding, live, pauze, wissels, formatie, rust, strafschoppen, replay en verslag |',
           '', '## Bronnen per scherm','','Ook schermen zonder afzonderlijk beeld volgen het centrale ontwerp. Het [register](interface-acties.tsv) bevat per bestand en regel de gevonden knoppen, links, velden, vensters, lokale events en dynamische routes. Tellingen zijn bronlocaties. Een lus kan meerdere bedieningen tonen en gedeelde functies worden op meerdere plaatsen gebruikt. Voorwaardelijke routes vragen een afzonderlijke spelproef.','','| Bron onder src/ui | Acties | Vensters | Velden | Lokale events |','|---|---:|---:|---:|---:|']
    rx=re.compile(r"""(?P<actie>\b(?:btn|jump|line15|tabs15|nav20|iconButton)\(|data-act=|<button\b|\bhref=)|(?P<venster>\b(?:modal|confirm|ask|dialog|toast)\(|\.showModal\(|<details\b)|(?P<veld><(?:input|textarea|select|form)\b)|(?P<event>\.(?:on\w+\s*=|addEventListener\())""")
    data=['bron\tregel\ttype\tfragment']
    for f in sorted([*src.rglob('*.js'),root/'public/index.html',root/'public/ui/startup.js']):
        c=Counter()
        for i,s in enumerate(f.read_text().splitlines(),1):
            for m in rx.finditer(s):
                k=m.lastgroup;c[k]+=1
                data.append(f'{f.relative_to(root)}\t{i}\t{k}\t'+s[m.start():m.start()+105].replace('\t',' '))
        rows.append('| '+str(f.relative_to(src) if f.is_relative_to(src) else f.relative_to(root))+' | '+' | '.join(str(c[a]) for a in ('actie','venster','veld','event'))+' |')
    for path,lines in [('interface-3.0.md',rows),('interface-acties.tsv',data)]:
        (root/'docs'/path).write_text('\n'.join(x.rstrip() for x in lines)+'\n')
    print(sum(len(p) for _,p in routes()),'vaste tabbladen,',len(data)-1,'vindplaatsen')
if __name__=='__main__':register()
