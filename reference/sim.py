import itertools, json, statistics as st
names=['Steered','Fortress','Hollow','Crisis']
S={'Steered':[4,4,4,5,4,4,4,2,4,3,4,4,4,5,4],
   'Fortress':[2,2,2,3,4,2,2,2,2,2,2,4,3,3,3],
   'Hollow':[4,5,3,1,5,5,3,2,2,1,2,1,2,2,1],
   'Crisis':[1,1,1,1,2,1,1,2,1,1,1,1,1,1,1]}
X0=[2,3,2,2,5,1.5,1.5,3,2,2,2.5,2,2,2.5,1.5]
core={0,3,5,11,14}; W=[2 if i in core else 1 for i in range(15)]
def dist(a,b): return sum(w*abs(x-y) for w,x,y in zip(W,a,b))/(4*sum(W))
# nodes: id -> (title, trend, options[list of (label,name,deltas dict {dim:delta}, cond)])
# cond: ('cap',minD14) -> x0.7 if D14<2.5 ; ('d1',2.5)->x0.6 if D1<2.5
N={
 'N1':('Successor to New START','T2',[
   ('A','Trilateral process with Russia and China',{1:1.0,3:0.5},None),
   ('B','Narrow channels: P5 risk reduction, test notification, AI dialogue',{1:0.5},None),
   ('C','No talks, competitive build-up',{1:-0.5,3:-0.5},None)]),
 'N2O':('Frontier AI governance','T1',[
   ('a','Binding international red lines with audits',{4:2.0,5:-0.5},'cap'),
   ('b','Interoperable standards network, voluntary',{4:1.0},None),
   ('c','National rules only, delay and light touch',{4:-0.5,10:-0.5},None)]),
 'N2S':('Critical minerals supply','T3',[
   ('a','US-led price-floor bloc',{15:0.7,2:-0.5,1:-0.3},None),
   ('b','G7-wide framework with price index and joint stockpile',{15:1.0,2:0.5,1:0.5},'d1'),
   ('c','National self-reliance through subsidies and tax credits',{15:0.5,2:-1.0},None)]),
 'N3O':('Fossil transition and adaptation finance','T4',[
   ('a','Phase-out roadmaps plus tripled adaptation grants',{7:1.0,9:1.5,6:0.5},None),
   ('b','Coalition-only roadmaps, adaptation finance flat',{7:0.5,9:0.3},None),
   ('c','Hold at current commitments',{},None)]),
 'N3S':('Data-centre power and grid rules','T5',[
   ('a','Data centres bring own clean power and pay grid costs',{5:-0.3,7:0.5,6:0.3,15:0.3},None),
   ('b','Public grid build-out and permitting reform first',{6:0.7,14:0.7,7:0.3},None),
   ('c','Fast-track gas for AI load',{7:-0.7,15:0.3},None)]),
 'N4O':('Stockpiles and redundancy','T8',[
   ('a','Binding stockpile and redundancy duties with joint financing',{15:1.5,14:0.5},'cap'),
   ('b','Voluntary stockpiles with joint financing and tax incentives',{15:0.7},None),
   ('c','No mandate, leave to markets',{},None)]),
 'N4S':('Information integrity and provenance','T7',[
   ('a','Mandatory provenance standard for large developers and platforms',{13:1.5},'cap'),
   ('b','Voluntary code with a hard deadline',{13:0.7},None),
   ('c','Postpone or keep light touch',{13:-0.3},None)]),
 'N5O':('AI gains and work','T6',[
   ('a','AI dividend funded by a usage levy and public equity stakes',{10:1.5,11:0.3},None),
   ('b','Basic income funded from general taxation',{10:1.0},None),
   ('c','Targeted workforce transition: wage insurance and retraining',{10:0.7,11:0.5},None)]),
 'N5S':('Income support under fiscal strain','T6',[
   ('a','Basic income funded by borrowing',{10:1.0,15:-0.3},None),
   ('b','Targeted transition support',{10:0.7,11:0.5},None),
   ('c','No new programme',{10:-0.5},None)]),
}
DRIFT={8:-0.2,6:0.1,7:0.1}  # per layer, D8 falls, D6 and D7 creep up
def posture(D): return 'O' if (D[0]+D[11])/2>=2.5-1e-9 else 'S'
def node_for(layer,D):
    if layer==1: return 'N1'
    return 'N%d%s'%(layer,posture(D))
def apply(D,opt):
    lab,name,dl,cond=opt
    D=D[:]
    mult=1.0
    if cond=='cap' and D[13]<2.5: mult=0.7
    if cond=='d1' and D[0]<2.5: mult=0.6
    for k,v in dl.items(): D[k-1]+=v*mult
    d10=dl.get(10,0)*mult; d13=dl.get(13,0)*mult
    D[11]+=0.3*(d10+d13)
    for k,v in DRIFT.items(): D[k-1]+=v
    if D[11]<=2.0+1e-9:
        D[3]=min(D[3],3.5); D[14]=min(D[14],3.5)
    return [min(5,max(1,x)) for x in D]
def paths():
    out=[]
    def rec(layer,D,hist):
        if layer==6:
            out.append((hist,D)); return
        nid=node_for(layer,D)
        for opt in N[nid][2]:
            rec(layer+1,apply(D,opt),hist+[(layer,nid,opt[0])])
    rec(1,X0[:],[])
    return out
if __name__=='__main__':
    P=paths(); print(len(P))
    res=[]
    for h,D in P:
        ds={n:dist(D,S[n]) for n in names}
        near=min(ds,key=ds.get)
        res.append((h,D,ds,near))
    from collections import Counter
    print(Counter(r[3] for r in res))
    best=min(res,key=lambda r:r[2]['Steered']); worst=min(res,key=lambda r:r[2]['Crisis'])
    print('closest to Steered',[ (l,n,o) for l,n,o in best[0]],{k:round(v,2) for k,v in best[2].items()},[round(x,1) for x in best[1]])
    print('closest to Crisis',[ (l,n,o) for l,n,o in worst[0]],{k:round(v,2) for k,v in worst[2].items()},[round(x,1) for x in worst[1]])
    print('min dist to each scenario',{n:round(min(r[2][n] for r in res),3) for n in names})
    print('max dist to each',{n:round(max(r[2][n] for r in res),3) for n in names})
    print('region (<=0.175/0.18) counts',{n:sum(1 for r in res if r[2][n]<=0.175) for n in names})
    # distinct end states
    print('distinct end states',len({tuple(round(x,2) for x in r[1]) for r in res}))
    # posture destinations per node/option
    dest={}
    for h,D in P:
        D0=X0[:]; 
    # recompute destinations by traversal
    def trav(layer,D,seen):
        if layer==5: return
        nid=node_for(layer,D)
        for opt in N[nid][2]:
            D2=apply(D,opt); key=(nid,opt[0]); dest.setdefault(key,set()).add(posture(D2))
            trav(layer+1,D2,seen)
    trav(1,X0[:],None)
    for k,v in sorted(dest.items()): print(k,sorted(v))
    # node reach
    reach={}
    for h,D in P:
        for l,n,o in h: reach[n]=reach.get(n,0)+1
    print({k:v for k,v in reach.items()})
    # marginal: avg final dist to Steered/Crisis/Fortress by option within each node
    for nid in N:
        for opt in N[nid][2]:
            sel=[r for r in res if any(n==nid and o==opt[0] for l,n,o in r[0])]
            if sel: print(nid,opt[0],len(sel),{n:round(st.mean(r[2][n] for r in sel),3) for n in names})
    json.dump([[h,[round(x,3) for x in D],{k:round(v,3) for k,v in ds.items()},near] for h,D,ds,near in res],open('paths.json','w'))
