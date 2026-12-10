"""CPU static comparison fallback when sandbox blocks Chromium. Mercator, actual decoded control.
Not an engine/browser acceptance screenshot. Source scans displayed unchanged, never traced.
"""
import json,math,hashlib,pathlib,sys,textwrap,colorsys,re
from PIL import Image,ImageDraw,ImageFont
D=pathlib.Path('scripts/geo/west-asia-states');OUT=pathlib.Path('docs/screenshots/west-asia-states');OUT.mkdir(parents=True,exist_ok=True)
control=json.load(open('src/content/topics/west-asia-states/data/control.json'));top=control['topology']
entities=json.load(open('src/content/topics/west-asia-states/data/entities.json'));ents={e['id']:e['name']['en'] for e in entities};entitycolors={e['id']:e.get('color') for e in entities};tokens=dict(re.findall(r'--(holder-[1-8]):\s*(#[0-9a-fA-F]{6})',pathlib.Path('src/theme/tokens.css').read_text())[:8])
manifest=json.load(open(D/'sources.json'));audit=json.load(open(D/'atlas-crosschecks.json'));modern=json.load(open(D/'modern-map-crosschecks.json'))
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',16);small=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',12);title=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',23)
def decode(t):
 arcs=[];tr=t.get('transform',{'scale':[1,1],'translate':[0,0]})
 for arc in t['arcs']:
  x=y=0;a=[]
  for pt in arc:
   if 'transform' in t:x+=pt[0];y+=pt[1]
   else:x,y=pt
   a.append([x*tr['scale'][0]+tr['translate'][0],y*tr['scale'][1]+tr['translate'][1]])
  arcs.append(a)
 def ring(ids):
  r=[]
  for id in ids:
   a=arcs[id] if id>=0 else list(reversed(arcs[~id]));r+=a if not r else a[1:]
  return r
 def obj(o):
  typ=o['type'];a=o.get('arcs',[])
  if typ=='GeometryCollection':return [f for x in o['geometries'] for f in obj(x)]
  if typ=='Polygon':co=[ring(r) for r in a]
  elif typ=='MultiPolygon':co=[[ring(r) for r in p] for p in a]
  elif typ=='LineString':co=ring(a)
  elif typ=='MultiLineString':co=[ring(r) for r in a]
  else:return []
  return [{'type':'Feature','properties':o.get('properties',{}),'geometry':{'type':typ,'coordinates':co}}]
 return obj
landtop=json.load(open('public/geo/west-asia-states-region.json'));land=decode(landtop)(landtop['objects']['west-asia-states-region'])
def color(id):
 token=entitycolors.get(id,'') or '';hexc=tokens.get(token.replace('token:',''))
 if hexc:return hexc
 h=int(hashlib.sha256(id.encode()).hexdigest()[:8],16)%360
 return tuple(int(x*255) for x in colorsys.hls_to_rgb(h/360,.64,.45))
def mapdraw(im,features,rect,labels=True,reference=False):
 originX,originY,w,h=rect;target=im;im=Image.new('RGB',(w+1,h+1),'#dfe9f0');x0=y0=0;d=ImageDraw.Draw(im);d.rectangle((x0,y0,x0+w,y0+h),fill='#dfe9f0')
 south,north=math.asinh(math.tan(math.radians(11))),math.asinh(math.tan(math.radians(45)))
 scale=min(w/42,h/(north-south)*math.pi/180);drawW=42*scale;drawH=(north-south)*180/math.pi*scale
 def xy(pt):return (x0+(w-drawW)/2+(pt[0]-22)*scale,y0+(h-drawH)/2+(north-math.asinh(math.tan(math.radians(max(-85,min(85,pt[1]))))))*180/math.pi*scale)
 def poly(f,c,outline):
  g=f['geometry'];ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
  for p in ps:
   for i,r in enumerate(p):
    if len(r)>2:d.polygon([xy(pt) for pt in r],fill=c if i==0 else '#dfe9f0',outline=outline)
 for f in land:
  if f['geometry']['type'] in ['Polygon','MultiPolygon']:poly(f,'#f5f1e8','#9aa6a4')
 ordered=[]
 for f in features:
  p=f['properties'];id=p.get('holder',p.get('name','source'));poly(f,color(str(id)) if not reference else '#adc6dd','#666b65')
  g=f['geometry'];ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
  for r in ps:
   if not r:continue
   points=r[0];area=abs(sum(points[i][0]*points[i+1][1]-points[i+1][0]*points[i][1] for i in range(len(points)-1)))
   ordered.append((area,f,points))
 # Clip drawing to map panel after map operations.
 seen=set();boxes=[]
 for area,f,pts in sorted(ordered,key=lambda x:-x[0]):
  p=f['properties'];id=p.get('holder',p.get('name','source'))
  if id in seen:continue
  seen.add(id);name=(p.get('label',{}).get('en') or ents.get(id,str(id))).split(' (')[0] if not reference else str(id)
  if area<.12:continue
  # A coordinate from the largest source ring near its mean; avoids labels far outside plate.
  cx=sum(q[0] for q in pts)/len(pts);cy=sum(q[1] for q in pts)/len(pts)
  if not 22<cx<64 or not 11<cy<45:continue
  x,y=xy([cx,cy]);tw=d.textbbox((0,0),name,font=small)[2];b=(x-tw/2-3,y-7,x+tw/2+3,y+10)
  if any(not(b[2]<a[0] or b[0]>a[2] or b[3]<a[1] or b[1]>a[3]) for a in boxes):continue
  boxes.append(b);d.rectangle(b,fill='#fffaf0');d.text((b[0]+3,b[1]),name,fill='#27302c',font=small)
 d.rectangle((x0,y0,x0+w,y0+h),outline='#5d6b70',width=1)
 target.paste(im,(originX,originY))
for k in control['keyframes']:
 id=k['object']
 if len(sys.argv)>1 and id not in sys.argv[1:]:continue
 fc=decode(top)(top['objects'][id]);atlas=next((f for f in audit['frames'] if f['id']==id),None)
 plate=audit['plates'][atlas['plates'][0]] if atlas and atlas['plates'] else None
 im=Image.new('RGB',(1820,990),'#f5f1e8');d=ImageDraw.Draw(im)
 d.text((25,15),f'{id}  {k["t"]}  |  {len(set(f["properties"]["holder"] for f in fc))} holders',font=title,fill='#283d40')
 d.text((25,48),'CPU Mercator comparison — decoded final control at left; source at right. Runtime browser verification unavailable.',font=font,fill='#354746')
 mapdraw(im,fc,(20,90,870,730))
 if plate:
  src=Image.open(plate['file']).convert('RGB')
  if pathlib.Path(plate['file']).name in ['shepherd1911-leaf17.jpg','shepherd1911-leaf116.jpg','shepherd1911-leaf156.jpg']:src=src.rotate(-90,expand=True)
  src.thumbnail((870,730));im.paste(src,(930+(870-src.width)//2,90+(730-src.height)//2))
  caption=plate['title']+' — Shepherd '+str(plate['edition'])+'; public domain; cross-check only.'
 elif id!='K20' and any(f['frame']==id for f in modern['frames']):
  auditrow=next(f for f in modern['frames'] if f['frame']==id);plate2=next(m for m in modern['maps'] if m['id']==auditrow['mapIds'][0]);src=Image.open(D/plate2['localPath']).convert('RGB');src.thumbnail((870,730));im.paste(src,(930+(870-src.width)//2,90+(730-src.height)//2));caption=plate2['author']+': '+plate2['title']+' ('+plate2['publicationDate']+'). Public domain. '+auditrow['checkScope']
 else:
  f=D/'raw/check-K20.geojson'
  ref=json.load(open(f))['features'];mapdraw(im,ref,(930,90,870,730),reference=True)
  caption='CShapes 2019 comparison. Its Israel outline includes occupied territory; breakaway regions are not separated. These are corrected at left.'
 for i,line in enumerate(textwrap.wrap(caption,105)):d.text((930,835+i*21),line,font=font,fill='#283d40')
 note=(atlas['limitations'] if atlas else next((r['residual'] for r in modern['frames'] if r['frame']==id),'Modern geometry; no measured geographic accuracy claimed.'))
 if id=='K20':note='Modern control checked against dated official statements. Strict simplification diagnostic: p99 0.44 km, max 0.50 km (source accuracy remains kilometre-scale). Internal front lines omitted.'
 for i,line in enumerate(textwrap.wrap(note,103)[:5]):d.text((25,835+i*21),line,font=font,fill='#283d40')
 im.save(OUT/f'geo-{id}.png');print(OUT/f'geo-{id}.png')
