"""Select dated Cliopatria POLITY records; documented 1640 exception corrects the 1639 Baghdad lag. No invented outlines."""
import json,pathlib
D=pathlib.Path('scripts/geo/west-asia-states');R=D/'raw'
frames=[('K0','-0671'),('K1','-0500'),('K2','-0200'),('K3','0117'),('K4','0600'),('K5','0800'),('K6','1000'),('K7','1100'),('K8','1190'),('K9','1300'),('K10','1405'),('K11','1520'),('K12','1639'),('K13','1800')]
# Every name is an exact upstream Name. Compound entities union only separately supplied records.
mapping={
'Elam':'elam','Hadhramaut':'hadhramaut','Sabaeans':'sabaeans','Lydia':'lydia','Neo-Assyrian Empire':'neo-assyria','Achaemenid Empire':'achaemenid',
'Parthian Empire':'parthia','Galatia':'galatia','Kingdom of Pergamon':'pergamon','Kingdom of Cappadocia':'cappadocia','Kingdom of Pontus':'pontus','Atropatene':'atropatene','Kingdom of Bithynia':'bithynia','Ptolemaic Kingdom':'ptolemaic','Seleucid Empire':'seleucid',
'Caucasian Iberia':'caucasian-iberia','Caucasian Albania':'caucasian-albania','Kingdom of Axum':'aksum','Himyarite Kingdom':'himyar','Lazica':'colchis-lazica','Roman Empire':'roman-empire','Lakhmid Kingdom':'lakhmids','Ghassanids':'ghassanids','Sasanian Empire':'sasanian','Eastern Roman Empire':'eastern-roman-empire',
'Cyprus Condominium':'cyprus-lusignan','Khazaria':'khazars','Georgia':'georgian-states','Byzantine Empire':'eastern-roman-empire','Abbasid Caliphate':'abbasid','Ziyadid Dynasty':'ziyadids','Qarmatians':'qarmatians','Shirvan':'shirvan','Fatimid Caliphate':'fatimids','Buyid Dynasty':'buyids','Hamdanid Emirates':'hamdanids','Kingdom of Vaspurakan':'armenia-kingdom','Kingdom of the Iberians':'caucasian-iberia','Bagratid Armenia':'bagratid-armenia','Seljuk Dynasty':'great-seljuk',
'Khwarezmid Dynasty':'khwarazm','County of Edessa':'edessa-county','Sultanate of Rum':'sultanate-of-rum','Danishmendids':'danishmendids','Great Seljuk Empire':'great-seljuk','Armenian Kingdom of Cilicia':'cilician-armenia','Kingdom of Jerusalem':'kingdom-of-jerusalem','Kingdom of Georgia':'kingdom-of-georgia','Principality of Antioch':'antioch','Nabhani Dynasty':'nabhanis','County of Tripoli':'tripoli-county','Zengid Dynasty':'zengids','Ayyubid Sultanate':'ayyubids',
'Kingdom of Cyprus':'cyprus-lusignan','Rasulid Dynasty':'rasulids','Empire of Trebizond':'trebizond','Ilkhanate':'ilkhanate','Golden Horde':'golden-horde','Mamluk Sultanate':'mamluks','Jarwanid Dynasty':'jarwanids','Ottoman Empire':'ottoman-empire','Beylik of Karaman':'karaman','Timurid Empire':'timurids',
'Beylik of Menteshe':'anatolian-beyliks','Beylik of Aydin':'anatolian-beyliks','Beylik of Saruhan':'anatolian-beyliks','Beylik of Teke':'anatolian-beyliks','Beylik of Isfendiyar':'anatolian-beyliks','Ramadanid Emirate':'anatolian-beyliks','Beylik of Dulkadir':'anatolian-beyliks','Germiyanids':'anatolian-beyliks',
'Kingdom of Imereti':'georgian-states','Principality of Abkhazia':'georgian-states','Principality of Mingrelia':'georgian-states','Kingdom of Kakheti':'georgian-states','Kingdom of Kartli':'georgian-states','Principality of Guria':'georgian-states','Principality of Svaneti':'georgian-states','Kingdom of Kartli-Kakheti':'georgian-states','Jabrids':'jabrids','Kingdom of Portugal':'portuguese-empire','Safavid Dynasty':'safavid','Yarubid Dynasty':'oman','Qasimids':'qasimids','Kalmyk Khanate':'kalmyk-khanate','Emirate of Kuwait':'kuwait','Emirate of Diriyah':'diriyah','Qajar Dynasty':'qajar','Sultanate of Oman':'oman',
# Small named states missing from the original registry, retained rather than assigning them to unrelated rulers.
'Minaeans':'minaeans-wa','Qataban':'qataban-wa','Paphlagonia':'paphlagonia-wa','Kingdom of Sophene':'sophene-wa','Ghaznavid Empire':'ghaznavids-wa','Uyunid Emirate':'uyunids-wa','Zurayid Dynasty':'zurayids-wa','Najahid Dynasty':'najahids-wa','Usfurids':'usfurids-wa','Republic of Genoa':'genoa-wa','Republic of Venice':'venice-wa',
'Durrani Empire':'afghanistan','Russian Empire':'russian-empire'
}
extra={'minaeans-wa':('Minaeans','米奈人'),'qataban-wa':('Qataban','卡塔班'),'paphlagonia-wa':('Paphlagonia','帕夫拉戈尼亚'),'sophene-wa':('Sophene','索菲尼'),'ghaznavids-wa':('Ghaznavids','伽色尼王朝'),'uyunids-wa':('Uyunids','乌尤尼王朝'),'zurayids-wa':('Zurayids','祖赖王朝'),'najahids-wa':('Najahids','奈贾赫王朝'),'usfurids-wa':('Usfurids','乌斯富尔王朝'),'genoa-wa':('Genoese coastal possessions','热那亚沿海领地'),'venice-wa':('Venetian coastal possessions','威尼斯沿海领地')}
# Check all data IDs before extending the registry; -wa suffixes avoid cross-topic ambiguities.
texts='\n'.join(p.read_text() for p in pathlib.Path('src/content/topics').glob('*/data/*.json') if p.parent.name=='data' and p.parent.parent.name!='west-asia-states')
for id in extra:
 if '"id": "'+id+'"' in texts: raise ValueError('ID clash '+id)
all=json.loads((R/'cliopatria/cliopatria.geojson').read_text())['features']
def points(a):
 if isinstance(a[0],(float,int)):yield a
 else:
  for x in a:yield from points(x)
def intersects(f):
 v=list(points(f['geometry']['coordinates']));xs=[p[0] for p in v];ys=[p[1] for p in v]
 return min(xs)<64.25 and max(xs)>21.75 and min(ys)<45.25 and max(ys)>10.75
subset=[];inventory=[]
for id,t in frames:
 y=int(t);rows=[]
 for f in all:
  p=f['properties'];n=p['Name']
  sourceYear=1640 if id=='K12' and n in ['Ottoman Empire','Safavid Dynasty'] else y
  if n not in mapping or p['Type']!='POLITY' or not p['FromYear']<=sourceYear<=p['ToYear'] or not intersects(f):continue
  # Avoid huge Portuguese parent/child duplication: Kingdom of Portugal is the geographic POLITY used by the survey.
  h=mapping[n]
  if id=='K8' and h=='ghaznavids-wa':continue # Dynasty ended in1186 (Bosworth, Encyclopaedia Iranica); stale fringe omitted.
  if id in ['K0','K1'] and h not in ['neo-assyria','elam','lydia','sabaeans','hadhramaut','achaemenid']:continue
  if y<1500 and h in ['portuguese-empire','georgian-states'] and n not in ['Georgia']:continue
  props={'frame':id,'holder':h,'Name':n,'FromYear':p['FromYear'],'ToYear':p['ToYear'],'Area':p['Area'],'source':'Cliopatria v0.2.2','selectedYear':sourceYear,'selectionNote':'1640 records correct the dataset lag after Ottoman conquest of Baghdad in 1638' if sourceYear!=y else 'Record covers frame year'}
  subset.append(dict(type='Feature',geometry=f['geometry'],properties=props));rows.append(props)
 inventory.append(dict(id=id,t=t,holders=sorted(set(r['holder'] for r in rows)),records=rows))
(R/'cliopatria-subset.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=subset)))
(D/'inventory.json').write_text(json.dumps(inventory,indent=2)+'\n')
(D/'keyframes.json').write_text(json.dumps({'release':'v0.2.2','dropped':[{'id':'K19b','t':'2021-01-01','reason':'Optional frame: NE post-2020 Artsakh includes Azerbaijani-held Shusha; no defensible precise correction source.'}],'frames':[dict(id=id,t=t,approximate=True) for id,t in frames]+[dict(id=id,t=t,approximate=False) for id,t in [('K14','1914-06-28'),('K15','1923-07-24'),('K16','1949-07-20'),('K17','1967-06-11'),('K18','1990-05-22'),('K19','1994-05-12'),('K20','2025-12-31')]]},indent=2)+'\n')
p=pathlib.Path('src/content/topics/west-asia-states/data/entities.json');ents=json.loads(p.read_text());ids={e['id'] for e in ents}
for id,(en,zh) in extra.items():
 if id not in ids:ents.append(dict(id=id,name=dict(en=en,zh=zh),bloc='neutral',joined=next(f['t'] for f in inventory if id in f['holders'])))
p.write_text(json.dumps(ents,ensure_ascii=False,indent=2)+'\n')
for f in inventory: print(f['id'],f['t'],len(f['holders']),', '.join(f['holders']))
