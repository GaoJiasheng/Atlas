# -*- coding: utf-8 -*-
"""Build exact-dated real-data selectors. --ends builds endpoints first.
No nearest-year substitution: absent records fail. Plate-edge clipping selects existing geometry only.
"""
import json,sys
from pathlib import Path
D=Path('scripts/geo/south-asia-states');R=D/'raw'
def read(p):return json.loads(Path(p).read_text())
def write(p,d):Path(p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
m=read(D/'sources.json');ds=m['datasets'];cshapesall=read(R/'cshapes-2.0.geojson')['features']
base=dict(url='https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2',author='Seshat Global History Databank / Cliopatria contributors',license='CC BY 4.0',page='https://github.com/Seshat-Global-History-Databank/cliopatria')
ds['clio']=dict(base,ref='S900',title='Cliopatria v0.2.2, exact dated records',file='cliopatria-subset.geojson',role='pre-1886 approximate territorial outlines')
ds['cshapes'].update(ref='S901')
for id,file,title in [('ne-countries','ne_10m_admin_0_countries.geojson','Countries, default de facto view'),('ne-disputed','ne_10m_admin_0_disputed_areas.geojson','Breakaway and disputed areas'),('ne-lines','ne-lines.geojson','Boundary lines, disputed and control lines'),('ne-admin1','ne_10m_admin_1_states_provinces.geojson','States and provinces')]:
 ds[id]=dict(ref='S902',title='Natural Earth 5.1.2: '+title,url='https://www.naturalearthdata.com/',file=file,page='https://www.naturalearthdata.com/about/terms-of-use/',author='Natural Earth contributors',license='public domain',role=title)
ds['overlays']=dict(ref='S903',title='OpenHistoricalMap dated CC0 overlays',url='https://www.openhistoricalmap.org/',file='overlays.geojson',page='https://www.openhistoricalmap.org/copyright',author='OpenHistoricalMap contributors',license='CC0 1.0',role='dated missing states; recursive license audit in OVERLAYS.md')
if (D/'work/overlays.geojson').exists():write(R/'overlays.geojson',read(D/'work/overlays.geojson'))
for y in [1857,1937]:
 for id,file in [('princely-'+str(y),'princely-'+str(y)),('mysore-'+str(y),'princely-mysore-'+str(y))]:
  if (D/('work/'+file+'.geojson')).exists():
   write(R/(id+'.geojson'),read(D/('work/'+file+'.geojson')))
   ds[id]=dict(ref='S905',title='Public-domain '+('1857' if y==1857 else '1909 proxy for 1937')+' atlas colour mask',url='https://commons.wikimedia.org/wiki/File:'+('Map_BEIC_1837-1857.jpg' if y==1857 else 'British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg'),file=id+'.geojson',author='J. G. Bartholomew / Imperial Gazetteer',license='public domain',role='raster georeferencing, residuals in PRINCELY-TRACE.md')
if (D/'work/medieval-1398.geojson').exists():
 write(R/'medieval-1398.geojson',read(D/'work/medieval-1398.geojson'))
 ds['medieval-1398']=dict(ref='S904',title='Joppen 1907: India1398 graticule-registered Malwa/Khandesh',url='https://commons.wikimedia.org/wiki/File:India_in_1398_Joppen.jpg',file='medieval-1398.geojson',author='Charles Joppen / Longmans 1907',license='public domain',role='actual scan colour extraction; MEDIEVAL-TRACE.md gives control points and residuals')
if (D/'work/junagadh-1947.geojson').exists():
 write(R/'junagadh-1947.geojson',read(D/'work/junagadh-1947.geojson'))
 ds['junagadh-1879']=dict(ref='S907',title='Bombay Gazette Steam Press 1879: Map of Junagadh State, Kathiawar',url='https://www.geographicus.com/P/AntiqueMap/junagadh-bombaygazette-1879',file='junagadh-1947.geojson',author='Bombay Gazette Steam Press, 1879; scan Geographicus',license='public domain original; scan free reuse',role='approximate mainland proxy for 1947, 68-year gap; JUNAGADH-TRACE.md')
# Additional edge-state ids needed by the data, distinct from spec's south-Asian ids.
E=Path('src/content/topics/south-asia-states/data/entities.json');entities=read(E)
extras={'tibet-sa':('Tibet','西藏'),'iran-sa':('Iran','伊朗'),'kadamba-sa':('Kadamba dynasty','迦丹巴王朝'),'maitraka-sa':('Maitraka dynasty','跋罗婆王朝'),'samma-sa':('Samma dynasty in Sindh','信德萨马王朝'),'kidarites-sa':('Kidarites','寄多罗王朝'),'madurai-nayaks-sa':('Madurai Nayaks','马杜赖纳亚克诸王'),'khandesh-sa':('Khandesh','坎德什')}
extras.update({'aceh-sa': ('Sultanate of Aceh', '亚齐苏丹国'),
 'ava-sa': ('Ava Kingdom', '阿瓦王国'),
 'ayutthaya-sa': ('Ayutthaya Kingdom', '阿瑜陀耶王国'),
 'bukhara-sa': ('Emirate of Bukhara', '布哈拉'),
 'burma-sa': ('Burma', '缅甸王国'),
 'chagatai-sa': ('Chagatai Khanate', '察合台汗国'),
 'chandra-sa': ('Chandra Dynasty', '钱德拉王朝'),
 'chaulukya-sa': ('Chaulukya Dynasty', '乔卢基王朝'),
 'chiang-mai-sa': ('Nakhon Chiang Mai', '清迈王国'),
 'dali-sa': ('Kingdom of Dali', '大理国'),
 'dzungar-sa': ('Dzungar Khanate', '准噶尔汗国'),
 'eastern-moghulistan-sa': ('Eastern Moghulistan', '东部蒙兀儿斯坦'),
 'han-sa': ('Han Dynasty', '汉朝'),
 'hanthawaddy-sa': ('Hanthawaddy Kingdom', '勃固王国'),
 'haripunjaya-sa': ('Haripuñjaya', '骇黎朋猜'),
 'ilkhanate-sa': ('Ilkhanate', '伊儿汗国'),
 'indonesia-sa': ('Indonesia', '印度尼西亚'),
 'kara-khanids-sa': ('Kara-Khanids', '喀喇汗王朝'),
 'khiva-sa': ('Khanate of Khiva', '希瓦汗国'),
 'khmer-sa': ('Khmer Empire', '高棉帝国'),
 'konbaung-sa': ('Konbaung Dynasty', '贡榜王朝'),
 'lan-na-sa': ('Lan Na', '兰纳'),
 'lavo-sa': ('Lavo Kingdom', '罗斛王国'),
 'majapahit-sa': ('Majapahit', '满者伯夷'),
 'ming-sa': ('Ming Dynasty', '明朝'),
 'northern-yuan-sa': ('Northern Yuan', '北元'),
 'pagan-sa': ('Pagan Kingdom', '蒲甘王国'),
 'parthian-sa': ('Parthian Empire', '帕提亚帝国'),
 'pinya-sa': ('Kingdom of Pinya', '彬牙王国'),
 'prome-sa': ('Prome Kingdom', '卑谬王国'),
 'pyu-sa': ('Pyu City-States', '骠诸城邦'),
 'qajar-sa': ('Qajar Dynasty', '卡扎尔王朝'),
 'qing-sa': ('Qing Dynasty', '清朝'),
 'safavid-sa': ('Safavid Dynasty', '萨法维王朝'),
 'sagaing-sa': ('Sagaing Kingdom', '实皆王国'),
 'sasanian-sa': ('Sasanian Empire', '萨珊帝国'),
 'shan-states-sa': ('Shan States', '掸邦诸国'),
 'siam-sa': ('Rattanakosin Kingdom', '暹罗'),
 'soviet-union-sa': ('Soviet Union', '苏联'),
 'srivijaya-sa': ('Srivijaya', '室利佛逝'),
 'sukhothai-sa': ('Sukhothai Kingdom', '素可泰王国'),
 'tajikistan-sa': ('Tajikistan', '塔吉克斯坦'),
 'thailand-sa': ('Thailand', '泰国'),
 'toungoo-sa': ('Toungoo Dynasty', '东吁王朝'),
 'tumed-sa': ('Tümed', '土默特'),
 'turk-shahis-sa': ('Turk Shahis', '突厥沙希王朝'),
 'turkmenistan-sa': ('Turkmenistan', '土库曼斯坦'),
 'tuyuhun-sa': ('Tuyuhun', '吐谷浑'),
 'uzbekistan-sa': ('Uzbekistan', '乌兹别克斯坦'),
 'western-gokturks-sa': ('Western Göktürks', '西突厥'),
 'western-regions-sa': ('Protectorate of the Western Regions', '西域都护府'),
 'yuan-sa': ('Yuan Dynasty', '元朝'),
 'yuezhi-sa': ('Yuezhi', '月氏'),
 'zand-sa': ('Zand Dynasty', '赞德王朝')})
ids={e['id'] for e in entities}
# Whole-repository scan before additions; exact spec ids kept by instruction.
other=set()
for p in Path('src/content/topics').glob('*/data/entities.json'):
 if p==E:continue
 try:other.update(e['id'] for e in read(p))
 except (ValueError,TypeError):pass
for id,(en,zh) in extras.items():
 if id not in ids:
  assert id not in other,id
  entities.append(dict(id=id,name=dict(en=en,zh=zh),bloc='neutral',joined='-0600'));ids.add(id)
# Cliopatria POLITY only; do not paint RELATION wrappers as sovereignty.
frames=[]
def clio(k,t,pairs):
 frames.append(dict(id=k,t=t,year=int(t[:5] if t.startswith('-') else t[:4]),holders=[dict(holder=h,names=n if isinstance(n,list) else [n]) for h,n in pairs],approximate=True))
clio('K1','-0250',[('seleucid','Seleucid Empire'),('maurya','Maurya Empire'),('tamil-kingdoms',['Early Cheras','Early Cholas','Early Pandyas']),('anuradhapura','Anurādhapura')])
clio('K2','0150',[('kushan','Kushan Empire'),('satavahana','Satavahana Dynasty'),('western-satraps','Western Satraps'),('indo-scythians','Indo-Scythians'),('tamil-kingdoms',['Early Cheras','Early Cholas','Early Pandyas']),('anuradhapura','Anurādhapura')])
clio('K3','0400',[('gupta','Gupta Empire'),('vakataka','Vakataka Kingdom'),('western-satraps','Western Satraps'),('kadamba-sa','Kadamba Empire'),('kalabhra','Kalabhra Dynasty'),('pallava','Late Pallava Empire'),('kamarupa','Kamarupa Kingdom'),('kidarites-sa','Kidarites'),('anuradhapura','Anurādhapura')])
clio('K4','0640',[('harsha',"Harsha's Empire"),('chalukya','Chalukya Dynasty'),('pallava','Late Pallava Empire'),('pandya','Pandya Dynasty'),('maitraka-sa','Maitraka Dynasty'),('kashmir',['Karkota Dynasty','Kashmir']),('tibetan-empire','Tibetan Empire'),('kamarupa','Kamarupa Kingdom'),('anuradhapura','Anurādhapura')])
clio('K5','1030',[('ghaznavid','Ghaznavid Empire'),('western-chalukya','Western Chalukya Empire'),('chola','Chola Empire'),('pala','Pala Empire'),('paramara','Paramara Dynasty'),('chandela','Chandela Kingdom'),('chauhan','Chauhan Dynasty'),('gurjara-pratihara','Gurjara-Pratihara Dynasty'),('kashmir',['Lohara Dynasty','Kashmir']),('habbari-sindh','Sind-Habbari Dynasty'),('kamarupa','Kamarupa Kingdom')])
clio('K6','1330',[('delhi-sultanate','(Delhi Sultanate)'),('hoysala','Hoysala Kingdom'),('eastern-ganga','Eastern Ganga Kingdom'),('kashmir','Kashmir'),('jaffna','Jaffna kingdom'),('gampola','Ceylon kingdoms')])
clio('K7','1398',[('timurid','Timurid Empire'),('delhi-sultanate','(Delhi Sultanate)'),('vijayanagara','Vijayanagara Empire'),('bahmani','Bahmani Sultanate'),('bengal-sultanate','Sultanate of Bengal'),('jaunpur','Jaunpur Sultanate'),('eastern-ganga','Eastern Ganga Kingdom'),('kashmir-sultanate','Kashmiri Sultanate'),('samma-sa','Sind-Samma Dynasty'),('gampola','Kingdom of Gampola'),('jaffna','Jaffna kingdom')])
clio('K8','1525',[('timurid','Timurid Empire'),('delhi-sultanate','(Delhi Sultanate)'),('vijayanagara','Vijayanagara Empire'),('bengal-sultanate','Sultanate of Bengal'),('kashmir-sultanate','Kashmiri Sultanate'),('samma-sa','Sind-Samma Dynasty'),('ahmadnagar','Ahmadnagar Sultanate'),('bijapur','Bijapur Sultanate'),('golconda','Golconda Sultanate'),('bidar','Bidar Sultanate'),('berar','Berar Sultanate'),('mrauk-u','Kingdom of Mrauk U'),('jaffna','Jaffna kingdom')])
clio('K9','1605',[('mughal','Mughal Empire'),('bijapur','Bijapur Sultanate'),('golconda','Golconda Sultanate'),('ahmadnagar','Ahmadnagar Sultanate'),('bidar','Bidar Sultanate'),('mysore','Kingdom of Mysore'),('madurai-nayaks-sa','Nayaks of Madurai'),('mrauk-u','Kingdom of Mrauk U'),('portuguese-ceylon','Portuguese Ceylon')])
clio('K10','1707',[('mughal','Mughal Empire'),('bhutan','Kingdom of Bhutan'),('mysore','Kingdom of Mysore'),('madurai-nayaks-sa','Nayaks of Madurai'),('dutch-ceylon','Dutch Ceylon'),('mrauk-u','Kingdom of Mrauk U')])
clio('K11','1761',[('durrani','Durrani Empire'),('mughal','Mughal Empire'),('maratha','Maratha Empire'),('hyderabad','Hyderabad State'),('bengal-nawabs','Nawabs of Bengal'),('awadh','Nawab of Awadh'),('carnatic','Carnatic Sultanate'),('mysore','Kingdom of Mysore'),('company-india','British East India Company'),('bhutan','Kingdom of Bhutan'),('dutch-ceylon','Dutch Ceylon')])
clio('K13','1857-05-11',[('company-india','British East India Company'),('kashmir','Kashmir and Jammu'),('nepal','Kingdom of Nepal'),('bhutan','Kingdom of Bhutan'),('afghanistan','Emirate of Afghanistan'),('mughal','Mughal Empire')])
frames[-1]['holders'][0]['year']=1856
for k,t in [('K15','1937-04-01'),('K16','1947-08-17'),('K17','1949-01-01'),('K18','1962-11-21'),('K19','1971-12-17'),('K20','1975-05-16'),('K21','2025-12-31')]:frames.append(dict(id=k,t=t,year=int(t[:4]),approximate=False))

# Audit: restore source-covered land at the plate edges, without claimant geometry.
context_rows="""K1|yuezhi-sa|Yuezhi
K2|parthian-sa|Parthian Empire
K2|pyu-sa|Pyu City-States
K2|western-regions-sa|Protectorate of the Western Regions
K2|han-sa|Han Dynasty
K3|sasanian-sa|Sasanian Empire
K3|tuyuhun-sa|Tuyuhun
K3|western-regions-sa|Protectorate of the Western Regions
K3|pyu-sa|Pyu City-States
K4|sasanian-sa|Sasanian Empire
K4|western-gokturks-sa|Western Göktürks
K4|tuyuhun-sa|Tuyuhun
K4|turk-shahis-sa|Turk Shahis
K4|pyu-sa|Pyu City-States
K4|lavo-sa|Lavo Kingdom
K5|tibet-sa|Tibetans
K5|kara-khanids-sa|Kara-Khanids
K5|chaulukya-sa|Chaulukya Dynasty
K5|haripunjaya-sa|Haripuñjaya
K5|dali-sa|Kingdom of Dali
K5|chandra-sa|Chandra Dynasty
K5|pyu-sa|Pyu City-States
K5|khmer-sa|Khmer Empire
K5|srivijaya-sa|Srivijaya
K5|pagan-sa|Pagan Kingdom
K6|yuan-sa|Yuan Dynasty
K6|ilkhanate-sa|Ilkhanate
K6|chagatai-sa|Chagatai Khanate
K6|shan-states-sa|Shan States
K6|sukhothai-sa|Sukhothai Kingdom
K6|sagaing-sa|Sagaing Kingdom
K6|pinya-sa|Kingdom of Pinya
K6|hanthawaddy-sa|Hanthawaddy Kingdom
K6|lan-na-sa|Lan Na Kingdom
K7|tibet-sa|Tibet
K7|chagatai-sa|Chagatai Khanate
K7|shan-states-sa|Shan States
K7|ava-sa|Ava Kingdom
K7|ayutthaya-sa|Ayutthaya Kingdom
K7|majapahit-sa|Majapahit
K7|ming-sa|Ming Dynasty
K7|hanthawaddy-sa|Hanthawaddy Kingdom
K7|lan-na-sa|Lan Na Kingdom
K7|sukhothai-sa|Sukhothai Kingdom
K8|tibet-sa|Tibet
K8|safavid-sa|Safavid Dynasty
K8|eastern-moghulistan-sa|Eastern Moghulistan
K8|northern-yuan-sa|Northern Yuan
K8|shan-states-sa|Shan States
K8|ayutthaya-sa|Ayutthaya Kingdom
K8|bukhara-sa|Khanate of Bukhara
K8|ava-sa|Ava Kingdom
K8|ming-sa|Ming Dynasty
K8|hanthawaddy-sa|Hanthawaddy Kingdom
K8|toungoo-sa|Toungoo Dynasty
K8|lan-na-sa|Lan Na Kingdom
K8|prome-sa|Prome Kingdom
K9|tibet-sa|Tibet
K9|safavid-sa|Safavid Dynasty
K9|eastern-moghulistan-sa|Eastern Moghulistan
K9|toungoo-sa|Toungoo Dynasty
K9|tumed-sa|Tümed
K9|ayutthaya-sa|Ayutthaya Kingdom
K9|ming-sa|Ming Dynasty
K9|bukhara-sa|Khanate of Bukhara
K9|gorkha|Gorkha Kingdom
K9|aceh-sa|Sultanate of Aceh
K9|lan-na-sa|Lan Na
K10|tibet-sa|Tibet
K10|safavid-sa|Safavid Dynasty
K10|toungoo-sa|Toungoo Dynasty
K10|dzungar-sa|Dzungar Khanate
K10|qing-sa|Qing Dynasty
K10|ayutthaya-sa|Ayutthaya Kingdom
K10|bukhara-sa|Khanate of Bukhara
K10|gorkha|Gorkha Kingdom
K10|aceh-sa|Sultanate of Aceh
K11|qing-sa|Qing Dynasty
K11|tibet-sa|Tibet
K11|konbaung-sa|Konbaung Dynasty
K11|ayutthaya-sa|Ayutthaya Kingdom
K11|zand-sa|Zand Dynasty
K11|bukhara-sa|Khanate of Bukhara
K11|gorkha|Gorkha Kingdom
K11|mrauk-u|Kingdom of Mrauk U
K11|lan-na-sa|Lan Na
K11|aceh-sa|Sultanate of Aceh
K13|qing-sa|Qing Dynasty
K13|burma-sa|Burma
K13|qajar-sa|Qajar Dynasty
K13|bukhara-sa|Emirate of Bukhara
K13|siam-sa|Rattanakosin Kingdom
K13|khiva-sa|Khanate of Khiva
K13|aceh-sa|Sultanate of Aceh
K13|chiang-mai-sa|Nakhon Chiang Mai"""
for row in context_rows.splitlines():
 k,h,name=row.split("|")
 f=next(f for f in frames if f["id"]==k)
 f["holders"].append(dict(holder=h,names=[name]))

plan=dict(release='v0.2.2',frames=frames,dropped={'K0':'500 BCE poorly supported; pre-Maurya context uses event points, no territory','K12':'1818 redundant and direct/indirect rule not separated in primary vector','K14':'optional 1886 omitted','LTTE':'no verified redistributable control geometry'})
write(D/'keyframes.json',plan)
all=read(R/'cliopatria/cliopatria.geojson')['features'];subset=[];table=['# Exact-dated Cliopatria inventory','', '| Frame | Holder | Record | Years | Area km² |','|---|---|---|---|---|']
for f in frames:
 for h in f.get('holders',[]):
  for name in h['names']:
   sourceyear=h.get('year',f['year'])
   hits=[x for x in all if x['properties']['Name']==name and x['properties'].get('Type')=='POLITY' and x['properties']['FromYear']<=sourceyear<=x['properties']['ToYear']]
   assert hits,(f['id'],name)
   for x in hits:
    p=x['properties'];table.append(f"| {f['id']} | {h['holder']} | {name} | {p['FromYear']}–{p['ToYear']} | {p['Area']:.0f} |")
    subset.append(dict(x,properties=dict(frame=f['id'],holder=h['holder'],name=name,sourceName=name,fromYear=p['FromYear'],toYear=p['ToYear'])))
write(R/'cliopatria-subset.geojson',dict(type='FeatureCollection',features=subset));(D/'INVENTORY.md').write_text('\n'.join(table)+'\n')
# API-supported dataset selectors; a bbox only clips the region plate, never invents a territory.
def sel(id,where):return dict(geojson=id,where=where)
def step(h,source,where,label=None,note='',src=None):
 s=dict(holder=h,src=src or [ds[source]['ref']],note=note or source,**{'from':sel(source,where)},clip=dict(bbox=[60,-1,100,39]))
 if label:s['label']=dict(en=label[0],zh=label[1])
 return s
overlays=read(R/'overlays.geojson')['features'] if (R/'overlays.geojson').exists() else []
def overlay(steps,id,holder=None,label=None):
 hit=[x for x in overlays if x['properties']['id']==id]
 if hit:
  steps.append(step(holder or hit[0]['properties']['holder'],'overlays',{'id':id},label=label,note='OHM exact-dated '+id))
 return bool(hit)
# Modern separate pieces carry administration / claims text; no claimant map changes the underlying countries.
disputed=read(R/'ne_10m_admin_0_disputed_areas.geojson')['features']
claims={
 'Jammu and Kashmir':('india','Jammu and Kashmir (India administers; Pakistan claims)','查谟和克什米尔（印度管辖；巴基斯坦主张主权）'),
 'Gilgit-Baltistan':('pakistan','Gilgit-Baltistan (Pakistan administers; India claims)','吉尔吉特—巴尔蒂斯坦（巴基斯坦管辖；印度主张主权）'),
 'Azad Kashmir':('pakistan','Azad Jammu and Kashmir (Pakistan administers; India claims)','阿扎德查谟和克什米尔（巴基斯坦管辖；印度主张主权）'),
 'Aksai Chin':('china','Aksai Chin (China administers; India claims)','阿克赛钦（中国管辖；印度主张主权）'),
 'Shaksam Valley':('china','Shaksgam Valley (China administers; India rejects 1963 boundary agreement)','沙克斯甘谷地（中国管辖；印度不承认1963年划界协定）'),
 'Arunachal Pradesh':('india',"Arunachal Pradesh (India administers; China claims as ‘Zangnan’)",'阿鲁纳恰尔邦（印度管辖；中国称“藏南”并主张主权）'),
 'Demchok':('india','Demchok sector (India administers; China claims)','典角一带（印度管辖；中国主张主权）'),
 'Samdu Valleys':('india','Samdu valleys (India administers; China claims)','桑都谷地（印度管辖；中国主张主权）'),
 'Tirpani Valleys':('india','Tirpani valleys (India administers; China claims)','提尔帕尼谷地（印度管辖；中国主张主权）'),
 'Bara Hotii Valleys':('india','Barahoti valleys (India administers; China claims)','巴拉霍蒂谷地（印度管辖；中国主张主权）'),
 'Bhutan (northwest valleys)':('bhutan','Northwestern Bhutan valleys (Bhutan administers; China claims)','不丹西北部谷地（不丹管辖；中国主张主权）'),
 'Near Om Parvat':('india','Kalapani area (India administers; Nepal claims)','卡拉帕尼一带（印度管辖；尼泊尔主张主权）'),
 'Bhutan (Chumbi salient)':('bhutan','Doklam / Chumbi salient (Bhutan–China dispute; control unresolved in this dataset)','洞朗／春丕突出部（不丹与中国有争议；本数据未确定控制范围）')}
# Unresolved features are left uncoloured, rather than assigned to a claimant.
main=[]
for f in frames:
 steps=[];k=f['id'];year=f['year']
 for h in f.get('holders',[]):steps.append(step(h['holder'],'clio',dict(frame=k,holder=h['holder']),note='Cliopatria '+str(h.get('year',f['year']))+' POLITY record; schematic'+('; 1856 pre-rebellion baseline, not all shifting local control in 1857' if k=='K13' and h['holder']=='company-india' else '')))
 if k=='K6':
  next(x for x in steps if x['holder']=='delhi-sultanate')['label']=dict(en='Delhi Sultanate (Tughlaq dynasty)',zh='德里苏丹国（图格鲁克王朝）')
 if k=='K8':next(x for x in steps if x['holder']=='delhi-sultanate')['label']=dict(en='Delhi Sultanate (Lodi dynasty)',zh='德里苏丹国（洛迪王朝）')
 if k in ['K9','K10','K11']:
  coastName='Portuguese Ceylon' if k=='K9' else 'Dutch Ceylon'
  # Kandy is the residual island interior of a published dated colonial-coast outline, not a handdrawn boundary.
  steps.append(dict(holder='kandy',src=['S900','S902'],note='NE Sri Lanka land minus dated Cliopatria '+coastName+'; approximate complement, atlas does not independently confirm interior',**{'from':dict(difference=[sel('ne-countries',{'ADMIN':'Sri Lanka'}),sel('clio-coasts',{'id':k})])},clip=dict(bbox=[60,-1,100,39])))
 if k=='K10':overlay(steps,'maratha-1707')
 if k=='K8':
  for h in ['gujarat-sultanate','malwa','mewar']:overlay(steps,h+'-1525')
 if k=='K11':overlay(steps,'sikh-1761',holder='sikh')
 if k=='K7' and (R/'medieval-1398.geojson').exists():
  for h in ['malwa','khandesh-sa']:
   steps.append(step(h,'medieval-1398',{'holder':h},label=('Malwa (autonomous governors; atlas1398)','马尔瓦（地方总督自治；据1398年图）') if h=='malwa' else None))
 if k=='K7':
  for h in ['gujarat-sultanate']:overlay(steps,h+'-1398')
 if k in ['K8','K9','K10','K11','K13','K15','K16','K17']:
  for h in ['portuguese-india','french-india']:
   if h=='french-india' and year==1761:continue # British occupation; French sovereignty is not control.
   overlay(steps,h+'-'+str(year))
 if k in ['K8','K9','K10','K11']:
  overlay(steps,'kandy-'+str(year))
  overlay(steps,'kotte-'+str(year))
 if k=='K13':
  next(x for x in steps if x['holder']=='mughal')['label']=dict(en='Delhi (rebellion-year Mughal court)',zh='德里（起义时期的莫卧儿朝廷）')
  # British Ceylon is a distinct part of the real British colonial record.
  steps.append(step('british-ceylon','ne-countries',{'ADMIN':'Sri Lanka'},label=('British Ceylon (present island outline)','英属锡兰（采用今日岛屿轮廓）'),note='British rule of whole island since 1815; NE coastline, no historical frontier reconstructed',src=['S902','S904']))
 if k in ['K13','K15']:
  if (D/('work/princely-'+str(year)+'.geojson')).exists():
   srcid='princely-'+str(year)
   mask=step('princely-states',srcid,{'class':'princely-states'},label=('Princely states (British indirect rule; '+('1857' if k=='K13' else '1909 proxy')+' atlas)','土邦（英国间接统治；据'+('1857年' if k=='K13' else '1909年图近似')+'复原）'))
   mask['clip']=dict(intersect=[dict(bbox=[60,-1,100,39]),sel('clio',{'frame':'K13','holder':'company-india'}) if k=='K13' else dict(cshapes=[750],at='1937-04-01')])
   steps.append(mask)
   if (D/('work/princely-mysore-'+str(year)+'.geojson')).exists():
    my=step('mysore','mysore-'+str(year),{'class':'mysore'},label=('Mysore (atlas reconstruction)','迈索尔（据历史地图复原）'));my['clip']=mask['clip'];steps.append(my)
  for h in ['princely-states','hyderabad','kashmir','gwalior','baroda','travancore','kalat']:overlay(steps,h+'-'+str(year),label=('Other mapped princely states (OHM)','其他已绘土邦（OHM）') if h=='princely-states' else None)
 if year>=1937 and k!='K21':
  # Add CShapes first; historical overlays painted after it.
  date='1949-01-05' if k=='K17' else f['t']
  holders={365:'soviet-union-sa',630:'iran-sa',800:'thailand-sa',850:'indonesia-sa',700:'afghanistan',710:'china',711:'tibet-sa',750:'company-india' if year<1947 else 'india',770:'pakistan',771:'bangladesh',775:'myanmar',780:'sri-lanka' if year>=1948 else 'british-ceylon',790:'nepal',760:'bhutan',781:'maldives' if year>=1965 else 'maldives-protectorate'}
  if year==1937:holders[775]='myanmar'
  cs=[]
  for gw,h in holders.items():
   active=[x for x in cshapesall if x['properties']['gwcode']==gw and f"{x['properties']['gwsyear']:04d}-{x['properties']['gwsmonth']:02d}-{x['properties']['gwsday']:02d}"<=date<=f"{x['properties']['gweyear']:04d}-{x['properties']['gwemonth']:02d}-{x['properties']['gweday']:02d}"]
   if not active:continue
   s=dict(holder=h,src=['S901'],note='CShapes GW '+str(gw)+' at '+date,**{'from':dict(cshapes=[gw],at=date)},clip=dict(bbox=[60,-1,100,39]))
   if h=='myanmar' and year<1948:s['label']=dict(en='British Burma (separate colony from 1937)',zh='英属缅甸（1937年起单列殖民地）')
   if h=='company-india':s['label']=dict(en='British India (directly administered provinces)',zh='英属印度（直辖省份）')
   if h=='indonesia-sa' and year==1937:s['label']=dict(en='Dutch East Indies',zh='荷属东印度')
   if h=='indonesia-sa' and 1947<=year<=1949:s['label']=dict(en='Indonesia / Dutch East Indies (independence war; internal fronts not mapped)',zh='印度尼西亚／荷属东印度（独立战争期间；未绘内部战线）')
   if h=='indonesia-sa' and year==1937:s['label']=dict(en='Dutch East Indies',zh='荷属东印度')
   if h=='indonesia-sa' and 1947<=year<=1949:s['label']=dict(en='Indonesia / Dutch East Indies (independence war; internal fronts not mapped)',zh='印度尼西亚／荷属东印度（独立战争期间；未绘内部战线）')
   if h=='tibet-sa':s['label']=dict(en='Tibet (self-governing; China claimed sovereignty)',zh='西藏（自行治理；中国主张主权）')
   if k=='K17' and h in ['india','pakistan']:s['note']+='; 4-day dataset offset'
   cs.append(s)
  steps=cs+steps
 if k=='K15':overlay(steps,'mysore-1937-proxy',holder='mysore',label=('Mysore (1947 state outline, approximate proxy for 1937)','迈索尔（近似借用1947年土邦轮廓）'))
 if k=='K16':
  for h in ['kashmir','hyderabad','kalat']:
   label={'kashmir':('Jammu and Kashmir (accession undecided)','查谟和克什米尔（土邦尚未决定加入哪一国）'),'hyderabad':('Hyderabad (not acceded)','海德拉巴（尚未加入）'),'kalat':('Kalat (not acceded)','卡拉特（尚未加入）')}[h]
   overlay(steps,h+'-1947',label=label)
 if k in ['K16','K17']:
  if overlay(steps,'tibet-1947',holder='tibet-sa',label=('Tawang (Tibet / Kashag administration before 1951)','达旺（1951年前由西藏噶厦政府治理）')):
   # The 1912 OHM envelope includes cultural regions beyond Kashag control. Use only
   # its Tawang extension inside NE's disputed Arunachal surface; retain CShapes Tibet elsewhere.
   steps[-1]['from']=dict(intersect=[steps[-1]['from'],sel('ne-disputed',{'BRK_NAME':'Arunachal Pradesh'})])
   steps[-1]['note']+='; ONLY Tawang/Arunachal intersection, not the broad cultural Tibet envelope'
 if k=='K16' and (R/'junagadh-1947.geojson').exists():
  jun=step('junagadh','junagadh-1879',{'holder':'junagadh'},label=('Junagadh (not acceded; mainland outline from1879, approximate)','朱纳格特（尚未加入；近似采用1879年主体轮廓）'))
  jun['minus']=sel('overlays',{'id':'portuguese-india-1947'})
  steps.append(jun)
 if k in ['K13','K15','K16','K17','K18','K19']:overlay(steps,'sikkim')
 if k=='K21':
  for name,h in [('India','india'),('Pakistan','pakistan'),('Bangladesh','bangladesh'),('Nepal','nepal'),('Bhutan','bhutan'),('Sri Lanka','sri-lanka'),('Maldives','maldives'),('China','china'),('Afghanistan','afghanistan'),('Myanmar','myanmar'),('Iran','iran-sa'),('Thailand','thailand-sa'),('Indonesia','indonesia-sa'),('Turkmenistan','turkmenistan-sa'),('Tajikistan','tajikistan-sa'),('Uzbekistan','uzbekistan-sa')]:
   label=('Afghanistan (Taliban authorities)','阿富汗（塔利班当局）') if h=='afghanistan' else None
   steps.append(step(h,'ne-countries',{'ADMIN':name},label=label))
  # NE leaves Siachen separate: retain that outline but assign India's actual control since 1984.
  steps.append(step('india','ne-countries',{'ADMIN':'Siachen Glacier'},label=('Siachen Glacier (India controls since 1984; Pakistan claims; boundary undelimited)','锡亚琴冰川（印度自1984年控制；巴基斯坦主张主权；界线未划定）')))
 if k in ['K18','K19','K20','K21']:
  for name,(holder,en,zh) in claims.items():
   if name=='Near Om Parvat' and k!='K21':continue
   if name=='Bhutan (Chumbi salient)':continue # unresolved control: omit area
   if name=='Shaksam Valley' and k=='K18':holder,en,zh='pakistan','Shaksgam Valley (Pakistan administers; India claims; 1963 agreement not yet signed)','沙克斯甘谷地（巴基斯坦管辖；印度主张主权；1963年协定尚未签署）'
   steps.append(step(holder,'ne-disputed',{'BRK_NAME':name},label=(en,zh),note='NE default actual-control geometry; approximate modern line on historical frame'))
 # Remove unadministered / unresolved Himalayan surfaces rather than projecting later claims backwards.
 if k in ['K13','K15','K16','K17']:
  for s in steps:
   if s['holder'] in ['china','india','pakistan','company-india','kashmir','tibet-sa']:
    s['minus']=dict(union=[sel('ne-disputed',{'BRK_NAME':'Aksai Chin'}),sel('ne-disputed',{'BRK_NAME':'Siachen Glacier'})])
 if k in ['K18','K19','K20']:
  for s in steps:
   if s['holder']=='pakistan':s['minus']=sel('ne-disputed',{'BRK_NAME':'Siachen Glacier'})
 if year>=1962:
  for s in steps:
   if s['holder'] in ['bhutan','china']:s['minus']=sel('ne-disputed',{'BRK_NAME':'Bhutan (Chumbi salient)'})
 checks=[dict(name='Subcontinent',center=[80,21],zoom=3.8,source='check-'+k)]
 main.append(dict(id=k,t=f['t'],method=('Cliopatria exact-year records; approximate historical outlines.' if f.get('holders') else 'CShapes exact-date baseline with dated OHM missing states and documented NE dispute corrections.')+' Plate clipped, later steps erase earlier geometry; SOURCES-GEO.md records limitations.',steps=steps,checks=checks))
 # Raw source comparison for pipeline before any overlays; independent PD images appended by atlas checks integration.
 check=[dict(x,properties={'name':x['properties']['name']}) for x in subset if x['properties']['frame']==k]
 if not check:
  check=read(R/'ne_10m_admin_0_countries.geojson')['features'] if k=='K21' else []
  if not check:
   def csdate(p,prefix):return f"{p[prefix+'year']:04d}-{p[prefix+'month']:02d}-{p[prefix+'day']:02d}"
   check=[x for x in cshapesall if csdate(x['properties'],'gws')<=f['t']<=csdate(x['properties'],'gwe') and x['properties']['gwcode'] in [365,630,700,710,711,750,760,770,771,775,780,790,781,800,850]]
  check=[dict(x,properties=dict(name=x['properties'].get('ADMIN',x['properties'].get('cntry_name','')))) for x in check]
 write(R/('check-'+k+'.geojson'),dict(type='FeatureCollection',features=check))
 ds['check-'+k]=dict(ds['clio'] if f.get('holders') else ds['ne-countries'] if k=='K21' else ds['cshapes'],file='check-'+k+'.geojson',title='Raw published source outlines for '+k,role='primary-source sanity check, not independent atlas check')
coastfc=[]
for k,name,y in [('K9','Portuguese Ceylon',1605),('K10','Dutch Ceylon',1707),('K11','Dutch Ceylon',1761)]:
 for x in all:
  p=x['properties']
  if p['Name']==name and p['FromYear']<=y<=p['ToYear']:coastfc.append(dict(x,properties={'id':k}))
write(R/'clio-coasts.geojson',dict(type='FeatureCollection',features=coastfc));ds['clio-coasts']=dict(ds['clio'],file='clio-coasts.geojson')
# Independent public-domain atlas check views, with dates retained in captions.
atlases={
 'K1':('preview-India_in_250_BCE_Joppen.jpg','India_in_250_BCE_Joppen.jpg','Joppen 1907: India 250 BCE (same nominal year)'),
 'K2':('preview-Joppen_1907_India_in_the_2nd_Century_A.D.jpg','Joppen_1907_India_in_the_2nd_Century_A.D.jpg','Joppen 1907: 2nd century CE (not exactly 150)'),
 'K3':('preview-India_in_350_CE_Joppen.jpg','India_in_350_CE_Joppen.jpg','Joppen 1907: India 350 CE (50 years earlier)'),
 'K5':('preview-India_in_1022_Joppen.jpg','India_in_1022_Joppen.jpg','Joppen 1907: India 1022 (8 years earlier)'),
 'K7':('preview-India_in_1398_Joppen.jpg','India_in_1398_Joppen.jpg','Joppen 1907: India 1398'),
 'K8':('preview-India_in_1525_Joppen_Hi_Def.jpg','India_in_1525_Joppen_Hi_Def.jpg','Joppen 1907: India 1525'),
 'K9':('preview-India_in1605_Joppen_Hi_Def.jpg','India_in1605_Joppen_Hi_Def.jpg','Joppen 1907: India 1605'),
 'K10':('preview-India_in_1700_Joppen.jpg','India_in_1700_Joppen.jpg','Joppen 1907: India 1700 (7 years earlier)'),
 'K11':('preview-Joppen_map-India_in_1751_published_1907_by_Longmans.jpg','Joppen_map-India_in_1751_published_1907_by_Longmans.jpg','Joppen 1907: India 1751 (10 years earlier)'),
 'K13':('Map_BEIC_1837-1857.jpg','Map_BEIC_1837-1857.jpg','Imperial Gazetteer 1907: 1857 (right half)'),
 'K15':('British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg','British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg','Imperial Gazetteer 1909 (28 years earlier)'),
 'K16':('preview-Kashmir_region_2004.jpg','Kashmir_region_2004.jpg','CIA Kashmir 2004 (57 years later; later control only, not a 1947 validation)'),
 'K17':('preview-Kashmir_region_2004.jpg','Kashmir_region_2004.jpg','CIA Kashmir 2004 (55 years later; comparison only)'),
 'K18':('Chinese_claim_lines_in_Ladakh_-_map_by_CIA.png','Chinese_claim_lines_in_Ladakh_-_map_by_CIA.png','CIA December 1962: Chinese 1956/1960 CLAIM lines, not LAC'),
 'K21':('preview-Kashmir_region_2004.jpg','Kashmir_region_2004.jpg','CIA Kashmir region 2004 (21 years earlier; claims distinguished from control)')}
for f in main:
 if f['id'] not in atlases:continue
 file,page,title=atlases[f['id']];id='atlas-'+f['id']
 if not (R/'atlas-checks'/file).exists():continue
 ds[id]=dict(ref='S906' if f['id'] in ['K16','K17','K18','K21'] else 'S905' if f['id'] in ['K13','K15'] else 'S904',title=title,file='atlas-checks/'+file,url='https://commons.wikimedia.org/wiki/File:'+page,page='https://commons.wikimedia.org/wiki/File:'+page,author='CIA (US Government)' if f['id'] in ['K16','K17','K18','K21'] else 'J. G. Bartholomew / Imperial Gazetteer' if f['id'] in ['K13','K15'] else 'Charles Joppen / Longmans 1907',license='public domain',role='independent comparison only; not traced')
 f['checks'].append(dict(name='Independent atlas / date-gap check',center=[76.5,34.2] if f['id'] in ['K16','K17','K18','K21'] else [80,21],zoom=5 if f['id'] in ['K16','K17','K18','K21'] else 3.8,source=id))
ds.pop('clio-extra',None);ds.pop('princely-mask',None)
m['keyframes']=[f for f in main if f['id'] in ['K1','K21']] if '--ends' in sys.argv else main
write(D/'sources.json',m)
# Every record's core years can seed event-only entities without pretending it occurs on every frame.
# The finalizer computes first/last displayed frame for holders used by control.
write(E,entities)
print('built recipes:',[(x['id'],len({s['holder'] for s in x['steps']})) for x in m['keyframes']])
