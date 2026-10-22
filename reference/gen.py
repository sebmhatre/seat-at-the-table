# generate the SVG module for the decision tree
LX,RX,MX,NW,NH=24,416,220,320,104
rows=[76,236,396,556,716]
nodes=[
 # id, col x, row idx, kind, header, title, opts
 ('n1',MX,0,'none','Layer 1 · 2026–27 · T2','Successor to New START',['a  Trilateral talks with Russia and China','b  Narrow risk-reduction channels only','c  No talks, build-up']),
 ('n2o',LX,1,'open','Layer 2 · 2028–29 · T1','Frontier AI governance',['a  Binding red lines and audits','b  Interoperable standards network','c  National rules only, light touch']),
 ('n2s',RX,1,'shut','Layer 2 · 2028–29 · T3','Critical minerals supply',['a  US-led price-floor bloc','b  G7 framework, price index, stockpile','c  National self-reliance, subsidies']),
 ('n3o',LX,2,'open','Layer 3 · 2030–31 · T4','Fossil transition, adaptation finance',['a  Roadmaps + tripled adaptation grants','b  Coalition-only roadmaps, flat finance','c  Hold current commitments']),
 ('n3s',RX,2,'shut','Layer 3 · 2030–31 · T5','Data-centre power and grid rules',['a  Data centres bring own clean power','b  Public grid build-out, permitting','c  Fast-track gas for AI load']),
 ('n4o',LX,3,'open','Layer 4 · 2032–33 · T8','Stockpiles and redundancy',['a  Binding stockpile and redundancy duties','b  Voluntary stockpiles, joint financing','c  No mandate, leave to markets']),
 ('n4s',RX,3,'shut','Layer 4 · 2032–33 · T7','Information integrity, provenance',['a  Mandatory provenance standard','b  Voluntary code, hard deadline','c  Postpone or light touch']),
 ('n5o',LX,4,'open','Layer 5 · 2034–35 · T6','AI gains and work',['a  AI dividend: usage levy, equity stakes','b  Basic income from general tax','c  Targeted workforce transition']),
 ('n5s',RX,4,'shut','Layer 5 · 2034–35 · T6','Income support under fiscal strain',['a  Basic income funded by borrowing','b  Targeted transition support','c  No new programme']),
]
def esc(s): return s.replace("'","’")
out=[]
out.append("export default () => { const NW = 320, NH = 104; const edge = 'var(--cds-chart-axis)', ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', cOpen = 'var(--cds-chart-categorical-1)', cShut = 'var(--cds-chart-categorical-2)'; const box = (x, y, c) => <rect x={x} y={y} width={NW} height={NH} rx='8' fill={c === 'none' ? 'none' : c} fillOpacity={c === 'none' ? 1 : 0.12} stroke={c === 'none' ? edge : c} strokeWidth='1.5'/>; const arrow = (d, dash) => <path d={d} fill='none' stroke={edge} strokeWidth='1.25' strokeDasharray={dash ? '5 4' : undefined} markerEnd='url(#tree-arrow)'/>; return <svg viewBox='0 0 760 984' role='img' aria-label='Opening the order-and-trust gate early unlocks the larger moves' fontSize='11.5'>")
out.append("<defs><marker id='tree-arrow' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>")
out.append("<text data-claude-text-id='title' x='24' y='28' fontSize='15' fontWeight='600' fill={ink}>Opening the order-and-trust gate early unlocks the larger moves</text>")
# key
out.append("<g data-claude-anchor='key'><rect x='24' y='42' width='12' height='12' rx='3' fill={cOpen} fillOpacity='0.12' stroke={cOpen} strokeWidth='1.5'/><text data-claude-text-id='key-open' x='44' y='52' fill={quiet}>Gate open: (D1 + D12) / 2 at least 2.5</text><rect x='300' y='42' width='12' height='12' rx='3' fill={cShut} fillOpacity='0.12' stroke={cShut} strokeWidth='1.5'/><text data-claude-text-id='key-shut' x='320' y='52' fill={quiet}>Gate closed</text><line x1='410' x2='440' y1='48' y2='48' stroke={edge} strokeWidth='1.25' strokeDasharray='5 4'/><text data-claude-text-id='key-dash' x='448' y='52' fill={quiet}>Only if the step opens the gate</text></g>")
for nid,x,r,kind,h,t,opts in nodes:
    y=rows[r]
    c={'none':'none','open':'cOpen','shut':'cShut'}[kind]
    out.append("<g data-claude-anchor='node-%s'>{box(%d, %d, %s)}"%(nid,x,y,c if c=='none' else c) if c!='none' else "<g data-claude-anchor='node-%s'>{box(%d, %d, 'none')}"%(nid,x,y))
    out.append("<text data-claude-text-id='%s-head' x='%d' y='%d' fill={quiet}>%s</text>"%(nid,x+16,y+20,h))
    out.append("<text data-claude-text-id='%s-title' x='%d' y='%d' fontSize='13' fontWeight='600' fill={ink}>%s</text>"%(nid,x+16,y+40,t))
    for i,o in enumerate(opts):
        out.append("<text data-claude-text-id='%s-opt%s' x='%d' y='%d' fill={ink}>%s</text>"%(nid,'abc'[i],x+16,y+60+16*i,esc(o)))
    out.append("</g>")
# edges: bottoms
b=[y+NH for y in rows]; tops=rows
E=[]
# L1 -> L2
E.append("<g data-claude-anchor='edges-1-2'>{arrow('M290 %d L200 %d')}{arrow('M450 %d L560 %d')}</g>"%(b[0],tops[1],b[0],tops[1]))
out.append(E[0])
out.append("<text data-claude-text-id='e1-a' x='232' y='%d' textAnchor='end' fill={quiet}>a</text>"%(b[0]+30))
out.append("<text data-claude-text-id='e1-bc' x='516' y='%d' fill={quiet}>b, c</text>"%(b[0]+30))
# L2 -> L3
def rowpair(i, left_to_left, left_to_right_label, right_to_right_label, right_to_left_label, left_to_left_label, left_to_right, right_to_left):
    pass
# L2: open -> open (a,b) vertical, open -> shut (c) diag; shut -> shut (a,b,c) vertical, shut -> open dashed (b)
i=1
out.append("<g data-claude-anchor='edges-2-3'>{arrow('M184 %d L184 %d')}{arrow('M300 %d L500 %d')}{arrow('M576 %d L576 %d')}{arrow('M460 %d L260 %d', true)}</g>"%(b[i],tops[i+1],b[i],tops[i+1],b[i],tops[i+1],b[i],tops[i+1]))
out.append("<text data-claude-text-id='e2-open-ab' x='192' y='%d' fill={quiet}>a, b</text>"%(b[i]+32))
out.append("<text data-claude-text-id='e2-open-c' x='308' y='%d' fill={quiet}>c</text>"%(b[i]+16))
out.append("<text data-claude-text-id='e2-shut-abc' x='584' y='%d' fill={quiet}>a, b, c</text>"%(b[i]+32))
out.append("<text data-claude-text-id='e2-shut-b' x='272' y='%d' fill={quiet}>b, if D1 reaches 3</text>"%(tops[i+1]-6))
# L3: vertical only
i=2
out.append("<g data-claude-anchor='edges-3-4'>{arrow('M184 %d L184 %d')}{arrow('M576 %d L576 %d')}</g>"%(b[i],tops[i+1],b[i],tops[i+1]))
out.append("<text data-claude-text-id='e3-open-abc' x='192' y='%d' fill={quiet}>a, b, c</text>"%(b[i]+32))
out.append("<text data-claude-text-id='e3-shut-abc' x='584' y='%d' fill={quiet}>a, b, c</text>"%(b[i]+32))
# L4: open -> open vertical; shut -> shut vertical, shut -> open dashed (a,b)
i=3
out.append("<g data-claude-anchor='edges-4-5'>{arrow('M184 %d L184 %d')}{arrow('M576 %d L576 %d')}{arrow('M460 %d L260 %d', true)}</g>"%(b[i],tops[i+1],b[i],tops[i+1],b[i],tops[i+1]))
out.append("<text data-claude-text-id='e4-open-abc' x='192' y='%d' fill={quiet}>a, b, c</text>"%(b[i]+32))
out.append("<text data-claude-text-id='e4-shut-abc' x='584' y='%d' fill={quiet}>a, b, c</text>"%(b[i]+32))
out.append("<text data-claude-text-id='e4-shut-ab' x='272' y='%d' fill={quiet}>a, b, if trust rises</text>"%(tops[i+1]-6))
# L5 -> result
i=4
out.append("<g data-claude-anchor='edges-5-end'>{arrow('M184 %d L184 %d')}{arrow('M576 %d L576 %d')}</g>"%(b[i],876,b[i],876))
# result box
out.append("<g data-claude-anchor='end-states'><rect x='24' y='876' width='712' height='84' rx='8' fill='none' stroke={edge} strokeWidth='1.5'/>")
out.append("<text data-claude-text-id='end-head' x='40' y='898' fontSize='13' fontWeight='600' fill={ink}>2035: 243 option sequences, 243 end states</text>")
out.append("<text data-claude-text-id='end-a' x='40' y='918' fill={ink}>237 end nearest Fortress Blocs, 6 nearest Hollow Abundance, none nearest Steered or Crisis.</text>")
out.append("<text data-claude-text-id='end-b' x='40' y='936' fill={ink}>Best route: 0.29 from Steered (today 0.51). Worst route: 0.24 from Crisis (today 0.27).</text>")
out.append("<text data-claude-text-id='end-c' x='40' y='954' fill={quiet}>Distances are weighted, 0 to 1; effect sizes are assumptions.</text></g>")
out.append("</svg>; };")
code="".join(out)
code=code.replace("{box(%d, %d, %s)}","")
open('tree.js','w').write(code)
print(len(code))
