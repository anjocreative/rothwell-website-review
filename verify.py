"""Check the static source without network requests or user-data access."""
import json,re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
ROOT=Path(__file__).resolve().parent
class Page(HTMLParser):
 def __init__(self):super().__init__();self.h1=0;self.main=0;self.ids=set();self.refs=[];self.meta={};self.title=False;self.ld=False;self.schemas=[];self.errors=[];self.level=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='h1':self.h1+=1
  if tag=='main':self.main+=1
  if re.fullmatch('h[1-6]',tag):
   level=int(tag[1])
   if level>self.level+1:self.errors.append('Skipped heading level '+str(level))
   self.level=level
  if a.get('id'):
   if a['id'] in self.ids:self.errors.append('Duplicate id '+a['id'])
   self.ids.add(a['id'])
  for key in ('href','src'):
   if a.get(key):self.refs.append(a[key])
  if tag=='img' and 'alt' not in a:self.errors.append('Image without alt')
  if tag=='meta':self.meta[a.get('name',a.get('property',''))]=a.get('content','')
  if tag=='title':self.title=True
  if tag=='script' and a.get('type')=='application/ld+json':self.ld=True
 def handle_endtag(self,tag):
  if tag=='script':self.ld=False
 def handle_data(self,text):
  if self.ld:self.schemas.append(json.loads(text))
pages={p.name:Page() for p in ROOT.glob('*.html')}
for name,page in pages.items():page.feed((ROOT/name).read_text())
errors=[]
for name,page in pages.items():
 errors += [name+': '+e for e in page.errors]
 if page.h1!=1 or page.main!=1:errors.append(name+': need exactly one main and h1')
 if not page.title or not page.meta.get('description') or not page.schemas:errors.append(name+': missing metadata/schema')
 if page.meta.get('robots')!='noindex,nofollow':errors.append(name+': prototype indexing guard missing')
 for ref in page.refs:
  url=urlsplit(ref)
  if url.scheme or url.netloc:continue
  target=unquote(url.path) or name
  if not (ROOT/target).is_file():errors.append(name+': missing '+target)
  if url.fragment and target in pages and url.fragment not in pages[target].ids:errors.append(name+': missing anchor '+ref)
css=(ROOT/'styles.css').read_text()
for target in re.findall(r'url\([\'"]?([^\)\'\"]+)',css):
 if not urlsplit(target).scheme and not (ROOT/target).is_file():errors.append('Missing CSS asset '+target)
data=json.loads((ROOT/'site.json').read_text());assert len(data['books'])==4
for book in data['books']:
 if not (ROOT/book['image']).is_file():errors.append('Missing cover '+book['id'])
if errors:raise SystemExit('\n'.join(errors))
print('PASS: four pages; valid heading hierarchy, page/asset/anchor references, alt text, metadata, structured data and local-only indexing guards.')
