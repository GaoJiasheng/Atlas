"""Entity card dates are map appearance intervals, not asserted foundation dates.
Unused spec entities remain available to content jobs; historical context dates
below identify their era, without inventing control polygons.
"""
import json,pathlib
D=pathlib.Path('src/content/topics/southeast-asia-states/data');S=pathlib.Path('scripts/geo/southeast-asia-states')
entities=json.loads((D/'entities.json').read_text()); frames=json.loads((S/'sources.json').read_text())['keyframes']
unused={'austronesian-voyagers-sea':('-2000','0150'),'yijing-pilgrims-sea':('0671','0700'),'vietnamese-refugees-sea':('1975','1990'),'rohingya-refugees-sea':('2017',None),'dvaravati':('0550','0800'),'tarumanagara':('0550','0800'),'singhasari':('1222','1293'),'yogyakarta-surakarta':('1755',None),'ternate':('1500',None),'tidore':('1500',None),'vientiane':('1707','1828'),'tay-son':('1771','1802'),'malaya':('1946-04-01','1963-09-16'),'untea':('1962-10-01','1963-05-01')}
for e in entities:
 hits=[i for i,f in enumerate(frames) if any(s['holder']==e['id'] for s in f['steps'])]
 if hits:
  e['joined']=frames[min(hits)]['t'];last=max(hits)
  if last+1<len(frames):e['left']=frames[last+1]['t']
  else:e.pop('left',None)
 else:
  start,end=unused.get(e['id'],('0150',None));e['joined']=start
  if end:e['left']=end
  else:e.pop('left',None)
(D/'entities.json').write_text(json.dumps(entities,ensure_ascii=False,indent=2)+'\n')
print(len(entities),'entities; map appearance dates assigned; unused era dates explicitly documented')
