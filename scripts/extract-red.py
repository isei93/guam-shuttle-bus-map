import pdfplumber,re,json,sys
from pathlib import Path
if len(sys.argv)!=3:
 raise SystemExit("Usage: python3 extract-red.py input.pdf output.json")
rows=[
 ['13','12','11','10','14','25','16','17','19','21','23','1','1A','2','22'],
 ['13','12','11','10','14','25','23','1','1A','2','3','4','21','22'],
 ['22','23','24','1','1A','2','3','4','5','6','7','8','9','10','11','12','13'],
 ['22','23','1','1A','2','3','4','21','25','5','6','7','8','9','10','11','12','13'],
 ['13','26','25','21','22','4','25','8','13'],
 ['13','26','25','22','4','25','8','13']]
out=[]
with pdfplumber.open(sys.argv[1]) as pdf:
 for page,ids in zip(pdf.pages,rows):
  words=sorted([w for w in page.extract_words() if re.fullmatch(r'\d{1,2}:\d{2}',w['text'])],key=lambda w:w['top'])
  groups=[]
  for w in words:
   if not groups or w['top']-groups[-1][-1]['top']>8:groups.append([])
   groups[-1].append(w)
  assert len(groups)==len(ids),(page.page_number,len(groups),len(ids))
  for g in groups:g.sort(key=lambda w:w['x0'])
  ref=max(groups,key=len)
  centers=[(w['x0']+w['x1'])/2 for w in ref]
  result=[]
  for sid,g in zip(ids,groups):
   cells=[None]*len(centers)
   for w in g:
    x=(w['x0']+w['x1'])/2
    i=min(range(len(centers)),key=lambda j:abs(centers[j]-x))
    assert abs(centers[i]-x)<20,(page.page_number,sid,x,centers[i])
    assert cells[i] is None,(page.page_number,sid,i)
    h,m=map(int,w['text'].split(':'));cells[i]=f'{h:02}:{m:02}'
   result.append({'stopId':sid,'times':cells})
  out.append({'page':page.page_number,'rows':result})
open(sys.argv[2],'w').write(json.dumps(out,indent=2)+'\n')
for p in out:print(p['page'],len(p['rows']),len(p['rows'][0]['times']),p['rows'][0]['times'])
