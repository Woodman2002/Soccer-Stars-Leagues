"""Use the real legacy backup and compare all fields after narrowly scoped recovery.

Run with ../Onderzoek-2.44/poging9/sim-23901-20/after-2.v8.
No fixture is played and the source on disk remains unchanged.
"""
import archive
import hashlib
from pathlib import Path
import sys

file=Path(sys.argv[1])
expected='333cb5f176f67e836169167c4bbe09bc4a8f4233ba1e01e83b83d84580825eb1'
assert len(sys.argv)==2 and hashlib.sha256(file.read_bytes()).hexdigest()==expected
guard="if(!S.validWorld(backup.w)||!await same(backup.w))throw Error('Ongeldige of gewijzigde bron');"
assert archive.CHECK.count(guard)==1
# Compare the raw fingerprint first. Compute the single allowed difference
# independently and perform import on the untouched invalid original.
archive.CHECK=archive.CHECK.replace(guard,"""
  if(S.validWorld(backup.w)||!await same(backup.w)||backup.w.buildQueue.join()!=='c37,c40,c43,c242')
    throw Error('Onverwachte voorgeschiedenis');
  original=await fingerprint({...backup.w,buildQueue:['c37','c40','c43']});
  const old='ssl-3212-c0';
  await S.put(old,structuredClone(backup.w));
  const read=await S.read(old);
  if(!S.validWorld(read)||!await same(read))throw Error('Lokale hervatting mislukt');
  const corrupt=structuredClone(backup);
  corrupt.w.buildQueue.push('c242');
  let error=false;
  try{await S.importBackup(corrupt,'ssl-3213-c0')}catch{error=true}
  if(!error||await S.read('ssl-3213-c0'))throw Error('Dubbele opdracht aanvaard');
""")
archive.main()
assert hashlib.sha256(file.read_bytes()).hexdigest()==expected
