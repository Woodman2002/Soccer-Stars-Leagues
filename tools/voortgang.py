"""One editable checklist. Generate a compact, read-only view and verify all IDs."""
from pathlib import Path
from datetime import datetime, timezone
from collections import Counter
from hashlib import sha256
import re,sys
from html import escape
D=Path(__file__).resolve().parents[1]/'docs'
source=D/'werkopdracht.md'
item=re.compile(r'^- \[([ x])\] \*\*(\S+)\*\* (.+?)(?:  →  (Bezig|Getoetst|Open|Geblokkeerd|Besluit|Buiten opdracht) — (.+))?$')
states=['Getoetst','Bezig','Open','Geblokkeerd','Besluit','Buiten opdracht']
# Gecontroleerd tegen de DOCX en de vijf latere clubopdrachten. De volgorde,
# groep, code en tekst blijven vast. Status en bewijs mogen veranderen.
WORD_SHA='a4029ee3a122b13dd63e839e09a394f2439a0729161f6cc75ed0bf1ac99f5f1d'
CLUB_SHA='408ddff4ace87222232c53b692763ec7e8404f8777a9baa427298a3869bb8738'

def compact(n):
    return f'{n:,}'.replace(',','.')

def read(lines):
    titles={}
    ui=sha256()
    group='G'
    rows={}
    original=Counter()
    word,clubs=sha256(),sha256()
    for i,line in enumerate(lines):
        if line=='## Algemene spelregels voor heel SSL':
            group='G'
            titles[group]='Algemene spelregels'
        title=re.match('### (U[0-9][0-9]|CL|KV|[0-9][0-9]) (.+)',line)
        if title:
            group=title[1]
            if group in titles:raise ValueError('Dubbele rubriek '+group)
            titles[group]=title[2]
            if group.startswith('U'):ui.update((group+' '+title[2]+'\n').encode())
        r=item.fullmatch(line)
        if not r:
            if re.match(r'^\s*- \[[ xX]\]',line):raise ValueError(line)
            continue
        checked,key,label,status,proof=r.groups()
        if key in rows or (checked=='x')!=(status=='Getoetst'):raise ValueError(line)
        if not label.strip() or '  →  ' in label or (status and not proof.strip()):raise ValueError(line)
        if group.startswith('U'):
            if not re.fullmatch('UI-'+group[1:]+'-[0-9]{2}',key):raise ValueError(line)
            ui.update((key+' '+label+'\n').encode())
        elif key.startswith('VID-'):
            # Elke videoactie staat bij precies één bestaand hoofdonderwerp.
            m=re.fullmatch(r'VID-([0-9]{2})-([0-9]{2})',key)
            if not m or m[1]!=group or not 1<=int(group)<=41 or m[2]=='00':
                raise ValueError(f'Ongeldige videoactie {key} bij {group}')
        else:
            digest=clubs if group=='CL' else word
            digest.update(f'{group}\t{key}\t{label}\n'.encode())
            original[group]+=1
        rows[key]=(i,group,label,status or 'Open',proof or '')
    if original['CL']!=5 or clubs.hexdigest()!=CLUB_SHA:
        raise ValueError('De vijf clubopdrachten zijn onvolledig of gewijzigd')
    if sum(original.values())-original['CL']!=2067 or word.hexdigest()!=WORD_SHA:
        raise ValueError('De 2.067 oorspronkelijke controlepunten zijn onvolledig of gewijzigd')
    if len(titles)!=73 or ui.hexdigest()!='f009e2bf208b37b38b505c89be0288f02cfa33f35e79c4b8332b6c95907b1768':raise ValueError('Onjuiste rubrieken')
    # De voortgangsbladen in het Word-document tellen alleen de bronopdracht.
    for line in lines:
        if line.startswith('| ') and re.search(r'\| (G|KV|\d\d) [^|]+ \| \d+ \|',line):
            cols=line.split('|')
            key=cols[2].split()[0]
            if original[key]!=int(cols[3]):raise ValueError(line)
    return rows,titles

def write(file,data):
    if file.exists() and file.read_text()==data:return
    tmp=file.with_suffix('.tmp')
    tmp.write_text(data)
    tmp.replace(file)
def main():
    lines=source.read_text().splitlines()
    rows,titles=read(lines)
    log=D/'laatste-controles.txt'
    recent=log.read_text().splitlines() if log.exists() else []
    for arg in sys.argv[1:]:
        status,keys,note=arg.split('|',2)
        if status not in states or not note.strip() or note.splitlines()!=[note]:
            raise ValueError('Verwacht een geldige status en één regel toelichting')
        for key in keys.split(','):
            i,group,label,old,proof=rows[key]
            if status!=old or note!=proof:
                recent=[key]+[k for k in recent if k!=key]
            lines[i]='- ['+('x' if status=='Getoetst' else ' ')+'] **'+key+'** '+label+'  →  '+status+' — '+note
    rows,titles=read(lines)
    counts=Counter(r[3] for r in rows.values())
    recent=list(dict.fromkeys(k for k in recent if k in rows))[:100]
    write(log,'\n'.join(recent)+'\n')
    latest={}
    for key in recent:
        _,_,_,status,note=rows[key]
        if status=='Getoetst':latest.setdefault(note,[]).append(key)
    latest=list(latest.items())[:3]
    focus,next_step=(D/'nu.txt').read_text().strip().split('\n',1)
    completed=f"{compact(counts['Getoetst'])} van {compact(len(rows))} afgevinkt"
    parts={'Interface':Counter(),'Oorspronkelijke opdracht':Counter(),'Clubwissels':Counter(),'Video':Counter()}
    for key,(_,group,_,status,_) in rows.items():
        section='Interface' if group.startswith('U') else 'Video' if key.startswith('VID-') else 'Clubwissels' if group=='CL' else 'Oorspronkelijke opdracht'
        parts[section][status]+=1
    breakdown=' · '.join(f"{label} {compact(part['Getoetst'])} van {compact(sum(part.values()))}"
                         for label,part in parts.items() if part)
    result=['# Soccer Stars Leagues · 2.48 → 3.0','',f'## {focus}','',next_step,'',
        '**{}** · {} bezig · {} open · {} geblokkeerd · {} besluit nodig · {} buiten opdracht'.format(completed,*[counts[x] for x in states[1:]]),'',
        breakdown,'',
        '[Zoeken en filteren](voortgang.html) · [Volledige opdracht](werkopdracht.md) · [Onderzoek](onderzoek-3.0.md)','','## Nu in onderzoek','']
    questions=[line.split('|',2) for line in (D/'vragen.txt').read_text().splitlines() if line.strip()]
    pending=[q for q in questions if q[0]=='Open']
    caption='Geen open vragen' if not pending else ('1 open vraag' if len(pending)==1 else str(len(pending))+' open vragen')
    ordered=pending+[q for q in questions if q[0]!='Open']
    qlist=['## Vragen en antwoorden','',caption,'']+['- **'+k+' · '+state+'**  '+note for state,k,note in ordered]
    questionbox='<details id="questions"><summary><strong>Vragen en antwoorden</strong><small>'+caption+'</small></summary><section>'+''.join('<article><b>'+escape(k)+'</b><div><em class="'+('Besluit' if state=='Open' else 'Getoetst')+'">'+escape(state)+'</em><p>'+escape(note)+'</p></div></article>' for state,k,note in ordered)+'</section></details>'
    result[-2:-2]=qlist+['']
    busy={k:rows[k][4] for k in dict.fromkeys(recent+list(rows)) if rows[k][3]=='Bezig'}
    if latest:
        result[-2:]=['## Laatste controles','']+['- ✓ **'+', '.join(reversed(keys))+'**  '+note for note,keys in latest]+['','## Nu in onderzoek','']
    for note in dict.fromkeys(busy.values()):
        result+=['- **'+', '.join(k for k in busy if busy[k]==note)+'**  '+note]
    result+=['','## Afgevinkt per opdracht','']
    for g,name in titles.items():
        done=[k for k,r in rows.items() if r[1]==g and r[3]=='Getoetst']
        n=sum(r[1]==g for r in rows.values())
        result+=['### '+g+' '+name+' · '+str(len(done))+' van '+str(n),'']
        for note in dict.fromkeys(rows[k][4] for k in done):
            result+=['- ✓ **'+', '.join(k for k in done if rows[k][4]==note)+'**  '+note]
        result+=['']
    result+=['De volledige lijst toont per punt de status en toelichting. Je kunt in het interactieve bestand filteren op onderwerp en status.']
    write(source,'\n'.join(lines)+'\n')
    write(D/'voortgang.md','\n'.join(result)+'\n')
    updated=datetime.now(timezone.utc).strftime('%d-%m %H.%M UTC')
    title=f"{completed} · {len(busy)} bezig · {compact(counts['Open'])} open"
    def article(key,label,status,note):
        tag = '✓ Afgevinkt' if status=='Getoetst' else status
        badge=f'<em class="{status}">{tag}</em>' if status else ''
        proof=f'<small>{escape(note)}</small>' if note else ''
        return f'<article data-state="{status}"><b>{escape(key)}</b><div>{badge}<p>{escape(label)}</p>{proof}</div></article>'
    current=list(dict.fromkeys(note for k,note in busy.items() if k.startswith('UI-')))
    work=''.join(article(', '.join(k for k in busy if busy[k]==note),note,'','') for note in current[:3])
    if len(current)>3:work+='<p>Alle lopende controles vind je met het filter ‘Bezig’.</p>'
    last=''.join(article(', '.join(reversed(keys)),note,'Getoetst','') for note,keys in latest)
    if counts["Geblokkeerd"]:title+=f" · {counts['Geblokkeerd']} geblokkeerd"
    if counts['Besluit']:title+=f" · {counts['Besluit']} besluit nodig"
    if counts['Buiten opdracht']:title+=f" · {counts['Buiten opdracht']} buiten opdracht"
    title=f'<strong>{completed}</strong><progress aria-label="Afgevinkt" value="{counts["Getoetst"]}" max="{len(rows)}"></progress><div>'+title[len(completed)+3:]+'</div><small>'+breakdown+'</small>'
    groups=[]
    for group in dict.fromkeys(r[1] for r in rows.values()):
        data=[(k,label,s,note) for k,(_,g,label,s,note) in rows.items() if g==group]
        n=sum(r[2]=='Getoetst' for r in data)
        name=escape(group+' · '+titles[group])
        content=''.join(article(*row) for row in data)
        groups.append(f'<details data-code="{group}"><summary><strong>{name}</strong><small>{n} / {len(data)} afgevinkt</small></summary><section>{content}</section></details>')
    page=Path(__file__).with_suffix('.html').read_text()
    for key,value in dict(title=escape(focus),step=escape(next_step),status=title,updated=updated,
                         questions=questionbox,last=last,work=work or escape(next_step),groups='\n'.join(groups)).items():
        page=page.replace('__'+key+'__',value)
    write(D/'voortgang.html',page)
    print(counts)
if __name__=='__main__':main()
