"""Reproducible SEA recipes and source inventory. No nearest-year borrowing.
All polygon edges come from Cliopatria, CShapes or Natural Earth. Run from repo root.
--ends writes only K0/K20 for initial pipeline verification; default builds all.
"""
import json, pathlib, sys, hashlib
D=pathlib.Path('scripts/geo/southeast-asia-states'); R=D/'raw'; W=D/'work'; DATA=pathlib.Path('src/content/topics/southeast-asia-states/data')
load=lambda p:json.loads(p.read_text())
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
box=[90,-12,142,29]
manifest=load(D/'sources.json')
def dataset(ref,title,file,url,lic,role,author):return dict(ref=ref,title=title,file=file,url=url,page=url,license=lic,role=role,author=author)
manifest['datasets'].update({
 'clio':dataset('S900','Cliopatria v0.2.2, explicit dated SEA extract','cliopatria-subset.geojson','https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2','CC BY 4.0','Dated polity polygons; exact inclusive FromYear/ToYear; approximate boundaries','Seshat Global History Databank'),
 'cshapes':dataset('S901','CShapes 2.0, GW version','cshapes-2.0.geojson','https://icr.ethz.ch/data/cshapes/','CC BY-NC-SA 4.0','Colonial and independent borders 1886–2019','Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch'),
 'ne-countries':dataset('S902','Natural Earth 1:10m de facto countries, 5.1.2','ne_10m_admin_0_countries.geojson','https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/','public domain','2025 frame and independent cross-check of modern national outlines','Natural Earth'),
 'ne-admin1':dataset('S904','Natural Earth 1:10m admin-1','ne_10m_admin_1_states_provinces.geojson','https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/','public domain','Only to restrict broad Srivijaya influence polygon to south Sumatra core proxy','Natural Earth'),
})
entities={e['id']:e['name'] for e in load(DATA/'entities.json')}
# Chinese states are one id; frame-specific dynasty label, never nominal-subjection union records.
cn={150:('Han Dynasty','Han dynasty','汉朝'),800:('Tang Dynasty','Tang dynasty','唐朝'),1000:('Northern Song','Northern Song','北宋'),1200:('Southern Song','Southern Song','南宋'),1300:('Yuan Dynasty','Yuan dynasty','元朝'),1400:('Ming Dynasty','Ming dynasty','明朝'),1500:('Ming Dynasty','Ming dynasty','明朝'),1600:('Ming Dynasty','Ming dynasty','明朝'),1700:('Qing Dynasty','Qing dynasty','清朝'),1870:('Qing Dynasty','Qing dynasty','清朝')}
name_map={
'Kingdom of Sarawak':'sarawak','Funan':'funan','Pyu City-States':'pyu','Chámpa':'champa','Water Chenla':'chenla','Land Chenla':'chenla','Khmer Empire':'khmer','Srivijaya':'srivijaya','Mataram Kingdom':'sailendra-medang','Nanzhao':'nanzhao','Kingdom of Dali':'dali','Pagan Kingdom':'pagan','Đại Việt':'dai-viet','Kediri Kingdom':'kediri','Majapahit':'majapahit','Sukhothai Kingdom':'sukhothai','Shan States':'shan-states','Hanthawaddy Kingdom':'hanthawaddy','Lan Na Kingdom':'lan-na','Lan Na':'lan-na','Samudera Pasai Sultanate':'pasai','Ava Kingdom':'ava','Lan Xang':'lan-xang','Ayutthaya Kingdom':'ayutthaya','Sultanate of Brunei':'brunei','Sultanate of Malacca':'melaka','Lê Dynasty':'dai-viet','Demak Sultanate':'demak','Cambodia':'cambodia','Kingdom of Mrauk U':'mrauk-u','Sultanate of Sulu':'sulu','Sultanate of Gowa':'gowa-makassar','Sultanate of Maguindanao':'maguindanao','Sultanate of Aceh':'aceh','Sultanate of Banten':'banten','Sultanate of Johor':'johor','Mataram Sultanate':'mataram-sultanate','Nguyễn lords':'nguyen-lords','Mạc Dynasty':'mac','Trịnh lords':'trinh','Toungoo Dynasty':'toungoo','Spanish Empire':'spain','Portuguese Colonies':'portugal','Dutch East India Company':'netherlands','Kingdom of Champasak':'champasak','Rattanakosin Kingdom':'siam','Kingdom of Luang Phrabang':'luang-prabang','British Raj':'britain','Burma':'konbaung','Dutch East Indies':'netherlands','Nguyễn Dynasty':'dai-viet','British Colonial Empire':'britain','French Indochina':'france'}
# Omitted local states are not reassigned to a neighbour; blank is missing data, not empty land.
frames=[('K0','0150-01-01'),('K2','0800-01-01'),('K3','1000-01-01'),('K4','1200-01-01'),('K5','1300-01-01'),('K6','1400-01-01'),('K7','1500-01-01'),('K8','1600-01-01'),('K9','1700-01-01'),('K11','1870-01-01'),('K12','1888-12-31'),('K13','1910-01-01'),('K14','1942-05-20'),('K16','1954-07-21'),('K17','1965-08-09'),('K18','1976-07-17'),('K19','2002-05-20'),('K20','2025-12-31')]
clio=load(R/'cliopatria/cliopatria.geojson')['features']
csh=load(R/'cshapes-2.0.geojson')['features']
ne=load(R/'ne_10m_admin_0_countries.geojson')['features']
def inside(g):
 if not g:return False
 polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
 return any(92<x<141 and -11<y<28.5 for p in polys for r in p for x,y,*_ in r)
def label(en,zh):return dict(en=en,zh=zh)
def step(h,fr,src,note,l=None):return dict(holder=h,**({'label':l} if l else {}),src=src,note=note,**{'from':fr},clip={'bbox':box})
modern={'MMR':'burma-myanmar','THA':'siam','LAO':'laos','KHM':'cambodia','VNM':'vietnam','MYS':'malaysia','SGP':'singapore','IDN':'indonesia','BRN':'brunei','PHL':'philippines','TLS':'timor-leste','CHN':'china'}
subset=[]; inventory=[]; out=[]
for fid,t in frames:
 if '--ends' in sys.argv and fid not in ['K0','K20']:continue
 y=int(t[:4]);steps=[]; check=[]
 if y<1886:
  hits=[f for f in clio if f['properties']['FromYear']<=y<=f['properties']['ToYear'] and inside(f.get('geometry'))]
  mapping={**name_map,cn[y][0]:'china'}
  if y>=1700:mapping['Toungoo Dynasty']='restored-toungoo'
  records=[]
  for idx,f in enumerate(hits):
   p=f['properties'];n=p['Name'];h=mapping.get(n)
   if not h:continue
   if h=='portugal' and y==1700:continue # Entire Timor/Flores colonial envelopes cannot establish port control
   # Remove polity aggregates / subjects. Never turn declarations of suzerainty into control.
   fr={'geojson':'clio','where':{'frame':fid,'record':idx}}
   g=f['geometry']
   subset.append(dict(type='Feature',geometry=g,properties=dict(frame=fid,record=idx,name=n,holder=h)))
   l=entities[h];note=f"Cliopatria {n} {p['FromYear']}–{p['ToYear']}"
   if h=='china':l=label(cn[y][1],cn[y][2])
   if h=='srivijaya':
    # Restrict the dataset's maritime influence extent to its Palembang/Jambi core.
    fr={'intersect':[fr,{'admin1':'Indonesia','names':['Sumatera Selatan','Jambi','Bangka-Belitung']}]}
    l=label('Srivijaya (south Sumatra core proxy)','室利佛逝（南苏门答腊核心区示意）');note+='; broad maritime sphere excluded; modern administrative core proxy'
   if h=='majapahit':
    fr={'parts':fr,'at':[[112.4,-7.55]]}
    l=label('Majapahit (Java core)','满者伯夷（爪哇核心区）');note+='; island part containing Trowulan only; claimed dependencies omitted'
   if h in ['trinh','nguyen-lords']:l=label(entities[h]['en']+' (under nominal Le dynasty)',entities[h]['zh']+'（黎朝名义下）')
   if h=='spain':l=label('Spanish Philippines (colony)','西属菲律宾（殖民地）')
   if h=='portugal':l=label('Portuguese settlements','葡萄牙据点')
   if h=='netherlands':l=label('VOC' if y<1800 else 'Netherlands East Indies (mapped control)','荷兰东印度公司' if y<1800 else '荷属东印度（资料所示控制区）')
   if h=='sarawak':l=label('Sarawak (Brooke rule; independent before 1888)','砂拉越（布鲁克统治，1888年前独立）')
   if h=='britain':l=label('British India / colonial possessions','英属印度及英国殖民据点')
   if h=='france':l=label('Cochinchina colony / Cambodia protectorate','交趾支那殖民地／柬埔寨保护国')
   if y==1000 and h=='dai-viet':l=label('Dai Co Viet','大瞿越')
   if y==1870 and h=='dai-viet':l=label('Dai Nam (Nguyen dynasty)','大南（阮朝）')
   steps.append(step(h,fr,['S900']+(['S904'] if h=='srivijaya' else []),note,l))
   records.append(dict(holder=h,name=n,fromYear=p['FromYear'],toYear=p['ToYear'],areaKm2=round(p['Area']),method=note))
  inventory.append(dict(id=fid,t=t,records=records))
  write(R/f'check-{fid}.geojson',dict(type='FeatureCollection',features=[dict(type='Feature',geometry=f['geometry'],properties=dict(name=f['properties']['Name'])) for f in hits if f['properties']['Name'] in mapping]))
  key='check-'+fid
  manifest['datasets'][key]=dataset('S900',f'Unmodified dated Cliopatria records for {fid}',f'check-{fid}.geojson',manifest['datasets']['clio']['url'],'CC BY 4.0','Same-source geometry QA (not independent verification)','Seshat')
  check=[dict(name='Regional source geometry QA',center=[113,8],zoom=3.4,source=key)]
  method='Exact-year Cliopatria v0.2.2 polygons, regional crop; administrative core proxy for Srivijaya; Java part for Majapahit; unmapped states left blank. All boundaries approximate.'
 elif fid=='K20':
  for code,h in modern.items():
   l=entities[h]
   if h=='china':l=label('People’s Republic of China','中华人民共和国')
   if h=='siam':l=label('Thailand','泰国')
   if h=='burma-myanmar':l=label('Myanmar (post-2021 internal control not mapped)','缅甸（未绘2021年后各方内部控制区）')
   steps.append(step(h,{'geojson':'ne-countries','where':{'ADM0_A3':code}},['S902'],'Natural Earth default de facto country geometry; no South China Sea islands or claims',l))
  method='Natural Earth 5.1.2 default de facto country polygons, clipped to plate; South China Sea disputed island features excluded; Myanmar internal control not mapped.'
  check=[dict(name='Independent CShapes 2019 comparison',center=[113,8],zoom=3.4,source='check-modern')]
 else:
  day=int(t.replace('-',''));fs=[f for f in csh if (p:=f['properties']) and p['gwsyear']*10000+p['gwsmonth']*100+p['gwsday']<=day<p['gweyear']*10000+p['gwemonth']*100+p['gweday']]
  names={710:('china','Qing dynasty' if y<1912 else 'Republic of China' if y<1949 else 'People’s Republic of China','清朝' if y<1912 else '中华民国' if y<1949 else '中华人民共和国'),800:('siam','Siam' if y<1939 else 'Thailand','暹罗' if y<1939 else '泰国')}
  if y<1945:
   names.update({750:('britain','Burma province, British India','英属印度缅甸省'),775:('britain','Burma (British colony)','缅甸（英国殖民地）'),811:('france','Cambodia (French protectorate)','柬埔寨（法国保护国）'),812:('france','Laos (French protectorate)','老挝（法国保护国）'),815:('france','Vietnam (French colony / protectorates)','越南（法国殖民地／保护国）'),821:('britain','Federated Malay States (British protectorate)','马来联邦（英国保护国）'),822:('britain','Unfederated Malay States (British protection)','马来属邦（受英国保护）'),823:('britain','North Borneo (British protectorate)','北婆罗洲（英国保护国）'),824:('brunei','Sarawak (Brooke rule; British protection)','砂拉越（布鲁克统治；受英国保护）'),827:('britain','Straits Settlements (British colony)','海峡殖民地（英国殖民地）'),835:('brunei','Brunei (British protectorate)','文莱（英国保护国）'),840:('spain' if y<1898 else 'usa','Spanish Philippines (colony)' if y<1898 else 'US-ruled Philippines (colony)','西属菲律宾（殖民地）' if y<1898 else '美属菲律宾（殖民地）'),850:('netherlands','Netherlands East Indies','荷属东印度'),860:('portugal','Portuguese Timor','葡属帝汶')})
   # Sarawak needs its own id, not Brunei: below handled as dedicated mapped polity.
  else:
   names.update({775:('burma-myanmar','Burma' if y<1989 else 'Myanmar','缅甸'),811:('cambodia','Democratic Kampuchea' if y==1976 else 'Cambodia','民主柬埔寨' if y==1976 else '柬埔寨'),812:('laos','Lao People’s Democratic Republic' if y>=1976 else 'Laos','老挝人民民主共和国' if y>=1976 else '老挝'),816:('vietnam' if y>=1976 else 'north-vietnam','Vietnam' if y>=1976 else 'North Vietnam (provisional Geneva regrouping zone)','越南' if y>=1976 else '北越（日内瓦临时集结区）'),817:('south-vietnam','South Vietnam (provisional Geneva regrouping zone)','南越（日内瓦临时集结区）'),820:('britain' if y<1957 else 'malaysia','Federation of Malaya (British)' if y<1957 else 'Malaysia','马来亚联合邦（英国统治）' if y<1957 else '马来西亚'),823:('britain','North Borneo (British colony)','北婆罗洲（英国殖民地）'),824:('britain','Sarawak (British colony)','砂拉越（英国殖民地）'),830:('britain' if y<1965 else 'singapore','Singapore (British colony)' if y<1965 else 'Singapore','新加坡（英国殖民地）' if y<1965 else '新加坡'),835:('brunei','Brunei (British protection)' if y<1984 else 'Brunei','文莱（受英国保护）' if y<1984 else '文莱'),840:('philippines','Philippines','菲律宾'),850:('indonesia','Indonesia','印度尼西亚'),851:('netherlands' if y<1963 else 'indonesia','Netherlands New Guinea' if y<1963 else 'West Irian (Indonesian administration since 1963)','荷属新几内亚' if y<1963 else '西伊里安（1963年起由印尼管辖）'),860:('timor-leste' if y>=2002 else 'portugal','Timor-Leste' if y>=2002 else 'Portuguese Timor','东帝汶' if y>=2002 else '葡属帝汶')})
  for f in fs:
   p=f['properties'];code=p['gwcode']
   if code not in names:continue
   h,en,zh=names[code]
   if y==1965 and code in [816,817]:en,zh=('Democratic Republic of Vietnam','越南民主共和国') if code==816 else ('Republic of Vietnam','越南共和国')
   fr={'cshapes':[code]}
   # British India: only the connected Burma land mass is selected with actual NE Myanmar outline;
   # this is only needed until Burma is separately coded in 1937.
   if code==750:fr={'intersect':[fr,{'geojson':'ne-countries','where':{'ADM0_A3':'MMR'}}]}
   # CShapes 1888 is a colonial administrative envelope. Restrict it with the
   # contemporary Clio extent, and omit whole Borneo/New Guinea landmass parts
   # where no independent inland control trace exists. Coastal gaps are explicit.
   if y==1888 and code==850:
    records=[f for f in clio if f['properties']['Name']=='Dutch East Indies' and f['properties']['FromYear']<=1888<=f['properties']['ToYear']]
    write(R/'clio-dei-1888.geojson',dict(type='FeatureCollection',features=records))
    manifest['datasets']['dei-1888']=dataset('S900','Cliopatria Dutch East Indies 1885–1889','clio-dei-1888.geojson',manifest['datasets']['clio']['url'],'CC BY 4.0','Conservative extent mask; Borneo and New Guinea interiors omitted','Seshat')
    fr={'intersect':[{'parts':fr,'at':[[114,-1],[138,-5]],'drop':True},{'geojson':'dei-1888'}]}
    en='Netherlands East Indies (mapped areas; Borneo / Papua interiors omitted)';zh='荷属东印度（资料所示区域；未绘婆罗洲、巴布亚内陆）'
   # CShapes 1888 dependent Malay states sometimes have 4-digit codes; add below.
   if code==824 and y<1945:h='sarawak'
   steps.append(step(h,fr,['S901']+(['S902'] if code==750 else [])+(['S906'] if y==1954 and code in [816,817] else []),f"CShapes {p['cntry_name']}, valid {p['gwsdate']} to {p['gwedate']}",label(en,zh)))
  # Individual Malay protectorates before the federation are four-digit GW codes.
  if y==1888:
   for f in fs:
    p=f['properties']
    if p['cntry_name'] in ['Perak','Selangore','Pahang']:
     steps.append(step('britain',{'cshapes':[p['gwcode']]},['S901'],'CShapes pre-federation Malay protectorate',label(p['cntry_name']+' (British protectorate)',{'Perak':'霹雳','Selangore':'雪兰莪','Pahang':'彭亨'}[p['cntry_name']]+'（英国保护国）')))
  # Modern China/India actual-control default at the eastern Himalayan edge. No invented historical LAC.
  if y>=1965:
   steps=[s for s in steps if s['holder']!='china']+[step('china',{'geojson':'ne-countries','where':{'ADM0_A3':'CHN'}},['S902'],'NE de facto Chinese boundary used at eastern Himalaya; historical local changes unrepresented',label('People’s Republic of China','中华人民共和国'))]
  if fid=='K18':
   # Separate East Timor to attach the recognition label; its outline is the independent 2002 unit,
   # contained within CShapes Indonesia on 1976-07-17. Colour remains Indonesia.
   steps.append(step('indonesia',{'cshapes':[860],'at':'2002-05-20'},['S901'], 'East Timor outline from independence record; Indonesian occupation in 1976',label('East Timor (Indonesian occupation; annexation not recognised by the UN)','东帝汶（印尼占领；联合国不承认吞并）')))
  method='CShapes 2.0 exact-day valid dependent/independent units, regional crop; colony/protectorate status in bilingual labels. No internal civil-war control mapped.'
  check=[dict(name='Natural Earth coast / national-outline comparison (modern reference)',center=[113,8],zoom=3.4,source='ne-countries')]
 if fid!='K14':out.append(dict(id=fid,t=t,method=method,steps=steps,checks=check))
 else:
  # Added once the independent occupation build is complete.
  out.append(dict(id=fid,t=t,method=method,steps=steps,checks=check))
# OHM supplements and clean rebuilt occupation polygons, with per-piece provenance.
if (R/'ww2-1942.geojson').exists():
 manifest['datasets']['occupation']=dataset('S922','May 1942 administrative occupation approximation','ww2-1942.geojson','https://history.army.mil/html/books/072/72-2/index.html','CC BY-NC-SA 4.0','CShapes / NE / CC0 OHM / CC BY geoBoundaries rebuild; no BY-SA trace','Atlas derivation; sources S901, S904, S920–S923')
 occupation=load(R/'ww2-1942.geojson')['features']
 for f in out:
  if f['id']=='K14':
   f['steps']=[s for s in f['steps'] if s['holder']=='china']
   for i,g in enumerate(occupation):
    g['properties']['piece']=i
    p=g['properties'];h=p['holder']
    refs=['S901']
    for ref in p.get('src',[]):
     sid=ref if ref.startswith('S') else {'G1':'S901','G2':'S920','G4':'S904','G8':'S924','G9':'S925','GB-MMR-ADM2':'S921','CMH-chronology':'S922','RAF-air-supply':'S923'}.get(ref)
     if sid and sid not in refs:refs.append(sid)
    f['steps'].append(step(h,{'geojson':'occupation','where':{'piece':i}},refs,p['note'],label(p['label_en'],p['label_zh'])))
   f['method']='Rebuilt 1942-05-20 administrative occupation approximation from licence-compatible WW2 selectors: CShapes, NE admin1, CC0 OHM, geoBoundaries Putao; no old work-cache geometry. All approximate; continuing resistance and front uncertainty labelled.'
 write(R/'ww2-1942.geojson',dict(type='FeatureCollection',features=occupation))
if (R/'ohm-sea-supplements.geojson').exists():
 manifest['datasets']['ohm-supplements']=dataset('S920','OHM dated port and colonial units','ohm-sea-supplements.geojson','https://www.openhistoricalmap.org/copyright','CC0','Secondary dated polygons with tag audit; port-based approximations only','OpenHistoricalMap contributors')
 for f in out:
  ids=([2864424] if f['id']=='K8' else [])
  for rid in ids:
   f['steps'].append(step('portugal',{'parts':{'geojson':'ohm-supplements','where':{'ohm':rid}},'at':[[102.25,2.2]]},['S920','S911'],'OHM Melaka component only; other Portuguese envelopes rejected (Ternate remained in source after 1575 expulsion); exact hinterland unverified',label('Portuguese Melaka (approximate administrative envelope)','葡属马六甲（行政区范围示意）')))
# Public-domain scanned second-source comparisons, not geometrical traces.
scans={
 'mongol':('S910','Shepherd 1911 p92 Mongol dominions 1300–1405','shepherd-mongol-1300-1405.jpg'),
 'portuguese':('S911','Shepherd 1911 p112 Portuguese colonial ports (mixed dates)','shepherd-portuguese-1498-1580.jpg'),
 'dutch':('S912','Shepherd 1911 p128 Dutch expansion 1602–1641','shepherd-dutch-1602-1641.jpg'),
 'asia':('S913','Shepherd 1911 pp170–171 Asia since 1801','shepherd-asia-since-1801.jpg'),
 'burma':('S914','Imperial Gazetteer Burma central 1907–1909 (later comparison)','igi-burma-central.jpg'),
}
for k,(ref,title,file) in scans.items():
 manifest['datasets']['atlas-'+k]=dataset(ref,title,'atlas/'+file,'https://maps.lib.utexas.edu/maps/historical/history_shepherd_1911.html' if k!='burma' else 'https://dsal.uchicago.edu/maps/gazetteer/index.html','public domain','Independent scan cross-check; not traced, no registration residual','William R. Shepherd (1911)' if k!='burma' else 'J. G. Bartholomew (1907–1909)')
for f in out:
 keys={'K5':['mongol'],'K7':['portuguese'],'K8':['portuguese'],'K9':['dutch'],'K11':['asia'],'K12':['burma'],'K13':['asia']}.get(f['id'],[])
 for k in keys:
  f['checks'].append(dict(name=scans[k][1],center=[113,8],zoom=3.4,source='atlas-'+k))
# Audit: source-covered context land at the plate edges, using the same dated datasets.
# Modern masks select India/Bengal from British India without repainting occupied Burma.
# Taiwan remains a separate ROC holder after 1949; labels do not award sovereignty.
for f in out:
 y=int(f['t'][:4]);fid=f['id'];steps=f['steps']
 if y>=1886:
  if fid=='K20':
   for code,h in [('TWN','taiwan-roc'),('IND','india-sea'),('BGD','bangladesh-sea'),('PNG','papua-new-guinea-sea'),('JPN','japan')]:
    l=entities[h]
    if code=='TWN':l=label('Taiwan · Republic of China; PRC claims it; few states recognise the ROC','台湾（中华民国）；中华人民共和国主张拥有；仅少数国家承认中华民国')
    steps.append(step(h,{'geojson':'ne-countries','where':{'ADM0_A3':code}},['S902','S931'] if code=='TWN' else ['S902'],'Natural Earth de facto context land, clipped to plate; status does not imply recognition',l))
  else:
   day=int(f['t'].replace('-',''))
   valid=[g for g in csh if (p:=g['properties']) and p['gwsyear']*10000+p['gwsmonth']*100+p['gwsday']<=day<p['gweyear']*10000+p['gwemonth']*100+p['gweday']]
   codes={g['properties']['gwcode'] for g in valid}
   if 713 in codes:
    h='japan' if y<1945 else 'china' if y<1949 else 'taiwan-roc'
    en,zh=('Taiwan (Japanese colony)','台湾（日本殖民地）') if y<1945 else ('Taiwan (Republic of China administration)','台湾（中华民国管辖）')
    if y>=1949:en,zh=('Taiwan · Republic of China; PRC claims it','台湾（中华民国）；中华人民共和国主张拥有')
    if y>=1971:en+='; few states recognise the ROC';zh+='；仅少数国家承认中华民国'
    steps.append(step(h,{'cshapes':[713]},['S901','S931'],'Dated CShapes Taiwan unit; colour follows actual administration; recognition label follows period',label(en,zh)))
   # India includes Andaman/Nicobar; Bengal is present separately after partition.
   for code,h,en,zh in [(750,'britain' if y<1947 else 'india-sea','British India' if y<1947 else 'India','英属印度' if y<1947 else '印度'),(770,'pakistan-sea','East Pakistan','东巴基斯坦'),(771,'bangladesh-sea','Bangladesh','孟加拉国')]:
    if code not in codes:continue
    masks=[{'geojson':'ne-countries','where':{'ADM0_A3':c}} for c in (['IND','BGD'] if y<1947 else ['IND'] if code==750 else ['BGD'])]
    fr={'intersect':[{'cshapes':[code]},{'union':masks}]}
    steps.append(step(h,fr,['S901','S902'],'Dated CShapes unit restricted to India/Bengal plate context; modern coast mask excludes Burma',label(en,zh)))
   for code,h,en,zh in [(911,'britain' if y<1906 else 'australia-sea','British New Guinea' if y<1906 else 'Papua (Australian administration)','英属新几内亚' if y<1906 else '巴布亚（澳大利亚管辖）'),(912,'germany-sea' if y<1914 else 'australia-sea','German New Guinea' if y<1914 else 'New Guinea (Australian administration)','德属新几内亚' if y<1914 else '新几内亚（澳大利亚管辖）'),(910,'australia-sea' if y<1975 else 'papua-new-guinea-sea','Papua New Guinea (Australian administration)' if y<1975 else 'Papua New Guinea','巴布亚新几内亚（澳大利亚管辖）' if y<1975 else '巴布亚新几内亚')]:
    if code in codes:steps.append(step(h,{'cshapes':[code]},['S901'],'Dated CShapes eastern New Guinea context clipped to plate; administrative envelope, not inland patrol coverage',label(en,zh)))
   if 740 in codes:steps.append(step('japan',{'cshapes':[740]},['S901'],'Dated CShapes Japan, Ryukyu context only within the plate',label('Japan','日本')))
   if fid=='K14':
    s=step('japan',{'admin1':'India','names':['Andaman and Nicobar']},['S904','S932'],'Andamans occupied March 1942; Nicobars not until June; administrative island outline, approximate',label('Andaman Islands (Japanese occupation)','安达曼群岛（日本占领）'));s['clip']={'bbox':[90,10,96,15]};steps.append(s)
 f['method']+=' Audit adds dataset-covered Taiwan, India/Bengal, Ryukyu and eastern New Guinea context; no maritime claims.'

# Original public-domain WW2 maps are visual cross-checks (China was independently re-registered).
ww2=load(pathlib.Path('scripts/geo/ww2/sources.json'))
for key,sid in [('pd-burma-1942','S924'),('pd-dei-1942','S925'),('pd-china-1940','S926')]:
 ds=dict(ww2['datasets'][key]);ds['ref']=sid;manifest['datasets'][key]=ds
for f in out:
 if f['id']=='K14':
  f['checks']=[dict(name='USMA DEI landings / surrender chronology (not a traced occupation front)',center=[113,4],zoom=3.5,source='pd-dei-1942'),dict(name='US Army Burma March 1942 (earlier than May frame)',center=[98,20],zoom=4.6,source='pd-burma-1942'),dict(name='USMA China 1940 original (dated proxy in 1942)',center=[110,25],zoom=4.5,source='pd-china-1940')]
# CShapes 2019 genuine independent comparison of NE, excluding remote islands.
csmodern=[f for f in csh if (p:=f['properties']) and p['gwsyear']*10000+p['gwsmonth']*100+p['gwsday']<=20191230<p['gweyear']*10000+p['gwemonth']*100+p['gweday'] and p['gwcode'] in [710,775,800,811,812,816,820,830,835,840,850,860]]
write(R/'check-modern.geojson',dict(type='FeatureCollection',features=[dict(type='Feature',geometry=f['geometry'],properties=dict(name=f['properties']['cntry_name'])) for f in csmodern]))
manifest['datasets']['check-modern']=dataset('S901','CShapes on 2019-12-30','check-modern.geojson',manifest['datasets']['cshapes']['url'],'CC BY-NC-SA 4.0','Independent modern-frame comparison (not a 2025 control survey)','CShapes authors')
write(R/'cliopatria-subset.geojson',dict(type='FeatureCollection',features=subset))
write(W/'inventory.json',inventory)
manifest['keyframes']=out
write(D/'sources.json',manifest)
write(D/'keyframes.json',dict(release='v0.2.2',frames=[dict(id=i,t=t,approximate=int(t[:4])<1824 or i in ['K11','K14']) for i,t in frames],omitted={'K1':'550, redundant between early frames','K10':'1820, survey recommends omit for 18-frame set','K15':'1946, no reusable dated independent control polygons found'},changes={'K12':'1886 moved to 1888-12-31 for northern Borneo units'}))
print('Recipes:',[(x['id'],x['t'],len(set(s['holder'] for s in x['steps']))) for x in out])
