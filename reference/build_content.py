import json, re
from content_debates2 import DEB
from content_events import EV
import content_misc as M
model=json.load(open('model6.json'))
errs=[]
# structure checks
for cid,c in model['cards'].items():
    d=DEB.get(cid)
    if not d: errs.append('missing debate '+cid); continue
    if d['era']!=c['era']: errs.append('era mismatch '+cid)
    for lab in 'abc':
        if lab not in d['options']: errs.append('missing option %s %s'%(cid,lab))
    if cid in ('R3','R4','R5') and not d['context']: errs.append('missing context '+cid)
for cid in DEB:
    if cid not in model['cards']: errs.append('extra debate '+cid)
for eid,e in model['events'].items():
    d=EV.get(eid)
    if not d: errs.append('missing event '+eid); continue
    if d['kind']!=e['kind']: errs.append('kind mismatch '+eid)
for eid in EV:
    if eid not in model['events']: errs.append('extra event '+eid)
# text checks
def words(s): return len(re.findall(r"[A-Za-z0-9'%-]+",s))
long=[]; lines=[]
def chk(tag,s,mx):
    lines.append((tag,s))
    if words(s)>mx: long.append((tag,words(s),s))
for cid,d in DEB.items():
    chk(cid+'.ask',d['ask'],22); chk(cid+'.why',d['why'],45); chk(cid+'.hook',d['hook']['text'],80)
    for lab,o in d['options'].items():
        chk('%s.%s.label'%(cid,lab),o['label'],16)
        chk('%s.%s.price'%(cid,lab),o['price'],18)
        for k in ('success','partial','failure','result'):
            if k in o: chk('%s.%s.%s'%(cid,lab,k),o[k],36)
    if d['context']:
        for k,v in d['context'].items(): chk('%s.ctx.%s'%(cid,k),v,30)
for eid,e in EV.items():
    chk(eid+'.title',e['title'],14); chk(eid+'.setup',e['setup'],26); chk(eid+'.shock',e['shock'],20)
    for lab,o in e['options'].items():
        chk('%s.%s.label'%(eid,lab),o['label'],14)
        for k in ('success','partial','failure','result'):
            if k in o: chk('%s.%s.%s'%(eid,lab,k),o[k],32)
print('errors',errs); print('too long',len(long))
for t in long: print(' ',t)
# counts
n_out=sum(1 for t,_ in lines if re.search(r'\.(success|partial|failure|result)$',t))
print('debates',len(DEB),'events',len(EV),'outcome lines',n_out,'total text items',len(lines))
# reading level
def syl(w):
    w=w.lower(); w=re.sub(r'[^a-z]','',w)
    if not w: return 0
    c=len(re.findall(r'[aeiouy]+',w)); 
    if w.endswith('e') and c>1: c-=1
    return max(1,c)
def fk(text):
    sents=max(1,len(re.findall(r'[.!?]+',text))); ws=re.findall(r"[A-Za-z']+",text); n=len(ws)
    return 0.39*n/sents+11.8*sum(syl(w) for w in ws)/n-15.59
outs=' '.join(s for t,s in lines if re.search(r'\.(success|partial|failure|result)$',t))
whys=' '.join(s for t,s in lines if t.endswith('.why'))
print('FK grade outcomes %.1f, why-lines %.1f'%(fk(outs),fk(whys)))
tot=dict(model_dials=len(model['dials']),dials_text=len(M.DIALS)); print(tot)
data=dict(title=M.TITLE,subtitle=M.SUBTITLE,intro=M.INTRO,trends=M.TRENDS,clusters=M.CLUSTERS,clusterStates=M.CLUSTER_STATES,
  dials={str(k):v for k,v in M.DIALS.items()},futures=M.FUTURES,moods=M.MOODS,eras=M.ERAS,outcomeHeads=M.OUTCOME_HEADS,
  oddsWords=M.OUTCOME_ODDS,capital=M.CAPITAL,ending=M.ENDING,debates=DEB,events=EV)
json.dump(data,open('content6.json','w'),indent=1,ensure_ascii=False)
print('wrote content6.json',len(json.dumps(data)))
