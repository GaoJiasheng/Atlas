"""Stable entity/preset contract, docs/87 §4.1/4.5. Does not overwrite assigned colours."""
import json
from pathlib import Path
D=Path('src/content/topics/south-asia-states/data')
rows='''mahajanapadas|Sixteen great states|十六雄国
magadha|Magadha|摩揭陀
nanda|Nanda dynasty|难陀王朝
maurya|Maurya Empire|孔雀王朝
kalinga|Kalinga|羯陵伽
achaemenid|Achaemenid Empire|阿契美尼德帝国
seleucid|Seleucid Empire|塞琉古帝国
tamil-kingdoms|Chera, Chola and Pandya|哲罗、朱罗与潘地亚
anuradhapura|Anuradhapura kingdom|阿努拉德普勒王国
shunga|Shunga dynasty|巽伽王朝
indo-greeks|Indo-Greek kingdoms|印度—希腊诸国
indo-scythians|Indo-Scythian kingdoms|印度—塞种诸国
indo-parthians|Indo-Parthian kingdom|印度—帕提亚王国
kushan|Kushan Empire|贵霜帝国
satavahana|Satavahana dynasty|百乘王朝
western-satraps|Western Satraps|西部总督
 gupta|Gupta Empire|笈多王朝
vakataka|Vakataka dynasty|伐迦陀迦王朝
kalabhra|Kalabhra rulers|卡拉布拉诸王
pallava|Pallava dynasty|帕拉瓦王朝
kamarupa|Kamarupa|迦摩缕波
alchon-huns|Alchon Huns|阿尔孔匈人
hephthalites|Hephthalites|嚈哒
harsha|Harsha's kingdom|戒日王国
chalukya|Chalukya dynasty|遮娄其王朝
western-chalukya|Western Chalukya dynasty|西遮娄其王朝
rashtrakuta|Rashtrakuta dynasty|罗湿陀罗拘陀王朝
pala|Pala dynasty|波罗王朝
gurjara-pratihara|Gurjara-Pratihara dynasty|瞿折罗—普腊蒂哈腊王朝
chola|Chola dynasty|朱罗王朝
pandya|Pandya kingdom|潘地亚王国
kashmir|Kashmir kingdoms|迦湿弥罗诸王国
umayyad-sindh|Umayyad Sindh|倭马亚王朝治下的信德
habbari-sindh|Habbari Sindh|哈巴里王朝治下的信德
ghaznavid|Ghaznavid dynasty|伽色尼王朝
tibetan-empire|Tibetan Empire|吐蕃
sena|Sena dynasty|犀那王朝
eastern-ganga|Eastern Ganga dynasty|东恒伽王朝
paramara|Paramara dynasty|帕拉马拉王朝
chandela|Chandela dynasty|昌德拉王朝
chauhan|Chauhan dynasty|乔汉王朝
other-rajput-states|Other Rajput states|其他拉杰普特诸国
polonnaruwa|Polonnaruwa kingdom|波隆纳鲁沃王国
ghurid|Ghurid dynasty|古尔王朝
delhi-sultanate|Delhi Sultanate|德里苏丹国
kakatiya|Kakatiya dynasty|卡卡提亚王朝
yadava|Yadava dynasty|雅达瓦王朝
hoysala|Hoysala dynasty|曷萨拉王朝
pandya-empire|Pandya Empire|潘地亚帝国
vijayanagara|Vijayanagara Empire|毗奢耶那伽罗帝国
bahmani|Bahmani Sultanate|巴赫曼尼苏丹国
bijapur|Bijapur Sultanate|比贾布尔苏丹国
golconda|Golconda Sultanate|戈尔康达苏丹国
ahmadnagar|Ahmadnagar Sultanate|艾哈迈德讷格尔苏丹国
bidar|Bidar Sultanate|比达尔苏丹国
berar|Berar Sultanate|贝拉尔苏丹国
bengal-sultanate|Bengal Sultanate|孟加拉苏丹国
jaunpur|Jaunpur Sultanate|江布尔苏丹国
gujarat-sultanate|Gujarat Sultanate|古吉拉特苏丹国
malwa|Malwa Sultanate|马尔瓦苏丹国
mewar|Mewar|梅瓦尔
kashmir-sultanate|Kashmir Sultanate|克什米尔苏丹国
kotte|Kotte kingdom|科特王国
jaffna|Jaffna kingdom|贾夫纳王国
gampola|Gampola kingdom|甘波罗王国
kandy|Kandy kingdom|康提王国
maldives-sultanate|Maldives Sultanate|马尔代夫苏丹国
timurid|Timurid Empire|帖木儿帝国
mughal|Mughal Empire|莫卧儿帝国
sur|Sur Empire|苏尔王朝
portuguese-india|Portuguese India|葡属印度
portuguese-ceylon|Portuguese Ceylon|葡属锡兰
dutch-ceylon|Dutch Ceylon|荷属锡兰
maratha|Maratha Confederacy|马拉塔联盟
hyderabad|Hyderabad|海德拉巴
bengal-nawabs|Nawabs of Bengal|孟加拉纳瓦卜
awadh|Awadh|奥德
carnatic|Carnatic|卡纳蒂克
mysore|Mysore|迈索尔
sikh|Sikh states|锡克诸邦
sikh-misls|Sikh misls|锡克诸米斯尔
sikh-empire|Sikh Empire|锡克帝国
durrani|Durrani Empire|杜兰尼帝国
nepal|Nepal|尼泊尔
gorkha|Gorkha kingdom|廓尔喀王国
kingdom-of-nepal|Kingdom of Nepal|尼泊尔王国
bhutan|Bhutan|不丹
ahom|Ahom kingdom|阿洪王国
mrauk-u|Mrauk-U kingdom|妙乌王国
french-india|French India|法属印度
danish-india|Danish India|丹属印度
company-india|British East India Company|英国东印度公司
princely-states|Princely states (indirect British rule)|土邦（英国间接统治）
travancore|Travancore|特拉凡哥尔
baroda|Baroda|巴罗达
gwalior|Gwalior|瓜廖尔
kalat|Kalat|卡拉特
bhopal|Bhopal|博帕尔
jammu-kashmir|Jammu and Kashmir princely state|查谟和克什米尔土邦
junagadh|Junagadh|朱纳格特
british-ceylon|British Ceylon|英属锡兰
maldives-protectorate|Maldives (British protectorate)|马尔代夫（英国保护国）
sikkim|Sikkim|锡金
burma-province|Burma under British rule|英国统治下的缅甸
india|India|印度
pakistan|Pakistan|巴基斯坦
bangladesh|Bangladesh|孟加拉国
sri-lanka|Sri Lanka|斯里兰卡
maldives|Maldives|马尔代夫
goa-portuguese|Goa under Portuguese rule|葡萄牙统治下的果阿
china|China|中国
afghanistan|Afghanistan|阿富汗
myanmar|Myanmar|缅甸'''
old={e['id']:e for e in json.loads((D/'entities.json').read_text())}
entities=[]
for row in rows.splitlines():
 id,en,zh=row.strip().split('|')
 entities.append(dict(id=id,name=dict(en=en,zh=zh),bloc='neutral',joined=old.get(id,{}).get('joined', '-0600'),**{k:v for k,v in old.get(id,{}).items() if k in ['color','left']}))
# Exact spec ids take precedence over the common suffix convention. Log all collisions for reconciliation.
existing=set()
for p in Path('src/content/topics').glob('*/data/*.json'):
 if 'south-asia-states' in str(p):continue
 try:
  def walk(x):
   if isinstance(x,dict):
    if isinstance(x.get('id'),str):existing.add(x['id'])
    for v in x.values():walk(v)
   elif isinstance(x,list):
    for v in x:walk(v)
  walk(json.loads(p.read_text()))
 except (ValueError,UnicodeError):pass
print('Spec entity id collisions retained:',', '.join(e['id'] for e in entities if e['id'] in existing))
(D/'entities.json').write_text(json.dumps(entities,ensure_ascii=False,indent=2)+'\n')
views=[('south-asia-view','South Asia','南亚',[80,20],3.3),('default-view','Subcontinent','次大陆',[80,21],3.5),('indus-ganges-view','Indus–Ganges plain','印度河—恒河平原',[78,28],4.8),('deccan-view','Deccan','德干高原',[77,18],5),('tamil-south-view','Tamil south','泰米尔地区与斯里兰卡北部',[79,10],5.6),('sri-lanka-view','Sri Lanka','斯里兰卡',[80.7,7.8],6.4),('bengal-view','Bengal','孟加拉',[89.5,24],5.8),('punjab-view','Punjab','旁遮普',[73.7,31],5.8),('kashmir-view','Kashmir and Aksai Chin','克什米尔与阿克赛钦',[76.8,34.5],5.5),('himalaya-east-view','Eastern Himalaya','喜马拉雅山东段',[90,28],5.6),('maldives-view','Maldives','马尔代夫',[73.1,3.2],6),('konkan-malabar-view','Konkan and Malabar','康坎与马拉巴尔海岸',[74.5,13],5.3)]
print('Preset collisions:',[v[0] for v in views if v[0] in existing])
(D/'presets.json').write_text(json.dumps({'presets':[dict(id=id,label=dict(en=en,zh=zh),camera=dict(center=c,zoom=z)) for id,en,zh,c,z in views]},ensure_ascii=False,indent=2)+'\n')
