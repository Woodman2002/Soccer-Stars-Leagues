"""Combineer de offline bedieningstests van één Pages-ZIP.

Voer bediening346, tabparen346, bedieningsproef347 en dubbeleknoppen347 uit
met dezelfde carrière. De logregels bevatten geen ingevoerde waarden.
"""
import argparse
import csv
from collections import Counter
import hashlib
import json
import re
from pathlib import Path


def records(path):
    for line in path.read_text().splitlines():
        yield json.loads(line)


def additional(folder):
    """Een tik op een al geselecteerde waarde hoeft niets te wijzigen.

    Eis bijbehorend bewijs van de terugweg, de alternatieve keuzes en de
    afloop van bevestigingsvragen. Een log van een voortijdig gestopte
    browserproef is daarvoor onvoldoende.
    """
    def require(test, text, count=1):
        log = (folder/(test+'.log')).read_text()
        assert 'Traceback (' not in log and log.count(text)>=count, (test,text)

    require('conceptvergelijk347','annuleren, weggooien, terug met de oorspronkelijke opstelling',2)
    require('standaardkeuzes347','Koers behouden na drie geweigerde wijzigingen en hervatten',2)
    require('standaardkeuzes347','drie terugwegen vanuit het programma',2)
    require('standaardkeuzes347','beide ingangen naar vandaag, datum en focus',2)
    require('grenzen346','Opgeslagen vijf herladen.')
    require('trainerkeuze347','beide tabbladen offline')
    require('trainer346','alle negen tabbladen')
    require('nieuws','Kerkrade en eigen plek, exports identiek')
    require('verjaardagen346','terugkerende personen precies een jaar ouder')
    require('noodmachtiging44','Eindwaarschuwing aanwezig.',2)
    require('kasboek49','Zes juiste downloads')
    require('kasboek49','Na contracteinde geen toegang')


    require('bestemmingsland347',"'country': 64, 'cash': 272, 'contribution346': 16, 'division346': 16, 'bio32': 43",2)
    require('bestemmingsclub347','OK · beide breedtes, 778 ingangen en terugwegen')
    require('bestemmingsspeler347','OK · speler, club, clubkleur, dossier, vervolg en terugweg')


def destinations(folder, width):
    """Verbind ook de tweede en volgende knop voor hetzelfde dossier aan hun eigen meting."""
    data = {}
    club = (folder/'bestemmingsclub347.log').read_text()
    player = (folder/'bestemmingsspeler347.log').read_text()
    digest = (folder/'hash').read_text().split()[0]
    assert digest in club and digest in player
    assert hashlib.sha256((folder/'bereik.jsonl').read_bytes()).hexdigest() in club
    pattern = rf'^{width} (go15:.+?) (club(?:page|view):\S+) (\d+) (.+?) → (.+?) → (?:kruis|Escape) → (go15:.+)$'
    for page,key,n,name,tab,back in re.findall(pattern,club,re.M):
        item = page,key,int(n)
        assert page==back and item not in data, item
        data[item] = [f'{name} · {tab} · terug','bestemmingsclub347']
    assert len(data)==389
    for line in player.splitlines():
        if line.startswith(f'[{width},'):
            _,page,key,n,_,name,team,_,_,back = json.loads(line)
            item = page,key,int(n)+1
            assert back=='terug' and item not in data, item
            data[item] = [f'{name} · {team} · terug','bestemmingsspeler347']
    assert len(data)==389+208
    return data


def outcomes(folder, width, parts):
    primary = {}
    repeats = {}
    for part in range(1,parts+1):
        for page,tag,key,signal,event,dest in records(folder/f'tikken-{width}-{part}-{parts}.jsonl'):
            target = page,tag,key
            assert target not in primary, target
            primary[target] = signal,event,dest
    for page,tag,key,signal,event,dest,index in records(folder/f'dubbel-{width}.jsonl'):
        target = page,tag,key,index
        assert target not in repeats, target
        repeats[target] = signal,event,dest
    return primary,repeats


def result(page,tag,key,index,counts,primary,repeats):
    action = page,tag,key
    item = primary.get(action)
    proof = 'bedieningsproef347'
    if counts[tag,key]>1:
        item = repeats.pop((*action,index))
        proof = 'dubbeleknoppen347'
    if item is None:
        # Alleen de reguliere tabparen worden in de andere navigatietest
        # afgehandeld. De gedeelde shortlist opent altijd onder Transfers.
        assert key.startswith('go15:'+page.split(':')[1]+':'), (page,key)
        target = key.replace('go15:Scout:Shortlist','go15:Transfers:Shortlist')
        return ['tap','Bestemming en actieve tab getoetst',target[5:].replace(':',' / '),'tabparen346']
    signal,event,dest = item
    assert event in ('click','change','input','keydown'), item
    label = {
        'bediend':'Weergave of invoer veranderde',
        'één keuze':'Eén optie bij start',
        'dialoog':'Bevestigingsvraag',
        'bestand':'Download',
        'controle':'Gelijke beginstand'
    }[signal]
    if key.startswith('go15:'):
        hub,tab = key.replace('go15:Scout:Shortlist','go15:Transfers:Shortlist').split(':')[1:]
        if (page,key) == ('go15:Tactiek:Opstelling','go15:Selectie:Vergelijken') and dest[2]:
            assert dest[:2]==['Tactiek','Opstelling']
            return [event,'Concept behouden of weggooien','Selectie / Vergelijken na bevestiging',
                    proof+', conceptvergelijk347']
        assert dest[0]==hub and (not tab or dest[1]==tab) and not dest[2], (page,key,dest)
    if key.startswith('focus15:'):
        assert dest==['Interlands','Selecties',False], (page,key,dest)
    if key=='back15':
        back=['Menu','',False]
        if page.startswith('go15:Eigendom:') and page!='go15:Eigendom:Mijn club':
            back=['Eigendom','Mijn club',False]
        elif page=='go15:Scout:Shortlist':
            back=['Scout','Zoeken',False]
        assert dest==back, (page,key,dest)
    if key.startswith('office42:'):
        # Internationaal is een filter op de markt.
        office=key.replace('Transfers:Internationaal','Transfers:Markt').split(':')[1:3]
        assert dest==[*office,False], (page,key,dest)
    if key.startswith(('clubpage:','player:','clubview:','bid:','bio32:','renew:','story20:')):
        assert dest[2], (page,key,dest)
    if signal=='dialoog':
        assert key=='own21:rescue44:on', (page,key)
        proof += ', noodmachtiging44'
    if signal=='bestand':
        assert key.startswith('export16:'), (page,key)
        proof += ', kasboek49'
    if signal=='één keuze':
        assert key in ('Alle seizoenen','Alle officiële duels')
        proof += ', trainerkeuze347'
    if signal=='controle':
        if key.startswith('birthday15:'):
            proof += ', verjaardagen346'
        elif key=='prMine':
            proof += ', nieuws'
        elif key=='Profiel':
            proof += ', trainer346'
        else:
            assert key.split(':')[0] in {
                'agenda','bid15','coach22','cup15','day','dealview','desk22','filter20',
                'find20','findmarket','focus15','go15','group15','mailbox','opp29','own21',
                'part15','query20','rank15','region15','roundtab','tier15','tour15',
                'Tabel','Mijn club','Nieuws','Verloop'
            },(page,key)
            proof += ', standaardkeuzes347'
    view = ' / '.join(s for s in dest[:2] if s)
    if dest[2]:
        view += ' · venster'
    return [event,label,view or '—',proof]


def rows(folder, width, parts):
    primary,repeats = outcomes(folder,width,parts)
    details = destinations(folder,width)
    navigations = (folder/('tab320.log' if width==320 else 'tabparen346.log')).read_text()
    assert '111 bronnen 1018 paren 86 keer open- en dichtgeklapt' in navigations
    seen = set()
    tested = set()
    data = []
    for row in records(folder/'bereik.jsonl'):
        if row['width'] != width:
            continue
        page = row['page']
        assert page not in seen
        seen.add(page)
        entries = row['controls']
        counts = Counter((c['tag'],c['act']) for c in entries if not c.get('disabled'))
        index = Counter()
        for c in entries:
            tag,key = c['tag'],c['act']
            text = ' '.join(key.split())
            assert not text.startswith(('=','@','+','-')), text
            if c.get('disabled'):
                number = '—'
                observation = ['—','Niet beschikbaar','—','bediening346, grenzen346']
            else:
                assert 'hit' in c
                index[tag,key] += 1
                number = index[tag,key]
                tested.add((page,tag,key))
                observation = result(page,tag,key,number,counts,primary,repeats)
                if key.startswith(('clubpage:','clubview:','bid:','renew:','story20:','player:')):
                    target,probe = details.pop((page,key,number))
                    observation[2] += ' · ' + target
                    observation[3] += ', ' + probe
                elif key.startswith(('country:','bio32:','division346:','contribution346:')):
                    observation[3] += ', bestemmingsland347'
                elif key.startswith('part15:') and page=='go15:Geld:Clubs':
                    observation[3] += ', bestemmingsland347'
            data.append([width,page[5:].replace(':',' / '),tag,text,number,*observation])
    assert not details and not repeats and not (set(primary)-tested)
    assert len(seen)==114 and len(tested)-len(primary)==1018
    print(width, len(tested),'combinaties van scherm en actie',len({(tag,key) for _,tag,key in tested}),'sleutels')
    print(Counter(r[6] for r in data))
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--parts',type=int,default=1)
    parser.add_argument('--output',type=Path,default=Path('docs/interface-bediening-3.0.tsv'))
    args = parser.parse_args()
    digest = (args.folder/'hash').read_text().split()[0]
    archive = Path('dist/Soccer-Stars-Leagues-3.0-Pages.zip')
    assert hashlib.sha256(archive.read_bytes()).hexdigest()==digest
    additional(args.folder)
    data = [entry for w in (320,390) for entry in rows(args.folder,w,args.parts)]
    with args.output.open('w',encoding='utf-8',newline='') as f:
        writer = csv.writer(f,delimiter='\t',lineterminator='\n')
        writer.writerow(['ZIP','Breedte','Scherm','Soort','Actie of label','Volgnummer','Invoer','Waarneming','Na bediening','Proef'])
        writer.writerows([digest[:8],*row] for row in data)


if __name__ == '__main__':
    main()
