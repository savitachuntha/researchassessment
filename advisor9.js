'use strict';
/* ===== 07 Investment & break-even: four-group layout, charts with full axes, one conclusion ===== */
const FT='font-family="Helvetica,Arial,sans-serif"';
const tx=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${/font-size=/.test(o)?'':'font-size="11"'} ${/fill=/.test(o)?'':'fill="#4A5468"'} ${FT} ${o}>${t}</text>`;
function niceTicks(lo,hi,n=5){const span=hi-lo||1,raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p,step=(m<1.5?1:m<3?2:m<7?5:10)*p,a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step,t=[];for(let v=a;v<=b+step/2;v+=step)t.push(+v.toFixed(10));return t}
const mFmt=v=>fmt(v/1e6,0);
function axes(g,{W,H,l,r,t,b,xt,yt,X,Y,xl,yl,xf,yf}){let s='';
  yt.forEach(v=>{s+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E6E1D6"/>`+tx(l-6,Y(v)+4,yf(v),'text-anchor="end"')});
  xt.forEach(v=>{s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${H-b}" y2="${H-b+4}" stroke="#8A8F9B"/>`+tx(X(v),H-b+16,xf(v),'text-anchor="middle"')});
  s+=`<line x1="${l}" x2="${W-r}" y1="${H-b}" y2="${H-b}" stroke="#8A8F9B"/><line x1="${l}" x2="${l}" y1="${t}" y2="${H-b}" stroke="#8A8F9B"/>`;
  s+=tx((l+W-r)/2,H-6,xl,'text-anchor="middle" font-weight="bold" fill="#14213D"')+tx(14,(t+H-b)/2,yl,`text-anchor="middle" font-weight="bold" fill="#14213D" transform="rotate(-90 14 ${(t+H-b)/2})"`);
  return s+g}
const leg=(x,y,items)=>items.map((it,i)=>`<rect x="${x+i*118}" y="${y-8}" width="12" height="${it[2]?2:9}" fill="${it[1]}" ${it[2]?'transform="translate(0,4)"':''}/>`+tx(x+i*118+16,y,it[0])).join('');
/* operating break-even: revenue vs operating cost by occupancy at base ADR */
revCostSVG=function(T){const O=T.ops,B=O.S.base,W=540,H=290,l=58,r=18,t=30,b=44,be0=O.beOcc(B.adr)*100,o0=Math.max(0,Math.min(30,Math.floor((be0-6)/10)*10)),o1=95,NP=Math.round((o1-o0)/5)+1,f=o=>CF(T,o,B.adr),mx=f(o1).tot*1.05,X=o=>l+(o-o0)/(o1-o0)*(W-l-r),yt=niceTicks(0,mx),Y=v=>H-b-v/yt[yt.length-1]*(H-t-b),pts=g=>Array.from({length:NP},(_,i)=>o0+i*5).map(o=>`${X(o)},${Y(g(o))}`).join(' '),be=O.beOcc(B.adr)*100;
  const os=Array.from({length:NP},(_,i)=>o0+i*5).filter(o=>o>be),poly=be<o1?[[be,f(be).tot],...os.map(o=>[o,f(o).tot]),...os.map(o=>[o,O.Fx+O.v*f(o).tot]).reverse()]:[];
  let g=poly.length>2?`<polygon points="${poly.map(([o,v])=>`${X(Math.max(o0,o))},${Y(v)}`).join(' ')}" fill="#2F8F5B" opacity=".13"/>`:'';
  g+=`<line x1="${l}" x2="${W-r}" y1="${Y(O.Fx)}" y2="${Y(O.Fx)}" stroke="#B03A2E" stroke-dasharray="4 3" opacity=".7"/><polyline points="${pts(o=>O.Fx+O.v*f(o).tot)}" fill="none" stroke="#B03A2E" stroke-width="2.2"/><polyline points="${pts(o=>f(o).tot)}" fill="none" stroke="#14213D" stroke-width="2.6"/>`;
  g+=`<line x1="${X(B.occ)}" x2="${X(B.occ)}" y1="${t}" y2="${H-b}" stroke="#14213D" stroke-dasharray="2 3"/>`+tx(X(B.occ)+4,t+10,`base ${B.occ}%`,'fill="#14213D" font-weight="bold"');
  if(be>o0&&be<o1)g+=`<circle cx="${X(be)}" cy="${Y(f(be).tot)}" r="6" fill="#C29A55" stroke="#fff" stroke-width="2"/>`+tx(X(be)+9,Y(f(be).tot)+18,`break-even ${fmt(be,0)}%`,'fill="#8C6A2F" font-weight="bold"');
  g+=leg(l+8,t-12,[['revenue','#14213D'],['operating cost','#B03A2E'],['fixed cost','#B03A2E',1]]);
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Revenue versus operating cost by occupancy">${axes(g,{W,H,l,r,t,b,xt:[0,10,20,30,40,50,60,70,80,90].filter(v=>v>=o0),yt,X,Y,xl:`Occupancy (%) at base ADR ฿${fmt(B.adr)}`,yl:'฿M per year',xf:v=>v+'%',yf:mFmt})}</svg>`};
/* scenario comparison */
scenSVG=function(T){const S_=T.ops.sc,W=540,H=280,l=58,r=14,t=30,b=44,keys=[['tot','#14213D','revenue'],['gop','#C29A55','GOP'],['ebitda','#2F8F5B','cash flow']],all=S_.flatMap(s=>keys.map(k=>s[k[0]])),yt=niceTicks(Math.min(0,...all),Math.max(...all)),y0=yt[0],y1=yt[yt.length-1],Y=v=>t+(y1-v)/(y1-y0)*(H-t-b),gw=(W-l-r)/3,bw=gw/4.2;
  let g='';S_.forEach((s,i)=>{keys.forEach((k,j)=>{const v=s[k[0]],x=l+i*gw+gw*.12+j*(bw+4);g+=`<rect x="${x}" y="${Math.min(Y(v),Y(0))}" width="${bw}" height="${Math.abs(Y(v)-Y(0))}" fill="${k[1]}" ${k[0]==='ebitda'&&v<0?'fill-opacity=".9" style="fill:#B03A2E"':''}/>`+tx(x+bw/2,v>=0?Y(v)-4:Y(v)+13,mFmt(v),'text-anchor="middle" font-size="10"')});});
  g+=`<line x1="${l}" x2="${W-r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#4A5468"/>`+leg(l+8,t-12,keys.map(k=>[k[2],k[1]]));
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Scenario comparison">${axes(g,{W,H,l,r,t,b,xt:[0,1,2],yt,X:i=>l+i*gw+gw/2,Y,xl:'Scenario',yl:'฿M per year',xf:i=>['Conservative','Base case','Optimistic'][i],yf:mFmt})}</svg>`};
/* sensitivity: annual cash flow by ADR × occupancy */
heatSVG=function(T){const B=T.ops.S.base,adrs=[1.2,1.1,1,.9,.8].map(k=>r100(B.adr*k)),occ=[55,60,65,70,75,80,85],cw=58,ch=30,l=86,t=42,W=l+occ.length*cw+14,H=t+adrs.length*ch+30,v=adrs.map(a=>occ.map(o=>CF(T,o,a).cf)),mx=Math.max(...v.flat().map(Math.abs))||1,col=x=>x>=0?`rgba(47,143,91,${.15+.75*x/mx})`:`rgba(192,57,43,${.15+.75*-x/mx})`;
  let g=tx(l+occ.length*cw/2,14,'Occupancy (%)','text-anchor="middle" font-weight="bold" fill="#14213D"')+occ.map((o,j)=>tx(l+j*cw+cw/2,t-8,o+'%','text-anchor="middle"')).join('')+tx(14,t+adrs.length*ch/2,'ADR (฿)',`text-anchor="middle" font-weight="bold" fill="#14213D" transform="rotate(-90 14 ${t+adrs.length*ch/2})"`);
  adrs.forEach((a,i)=>{g+=tx(l-6,t+i*ch+19,'฿'+fmt(a),'text-anchor="end"');occ.forEach((o,j)=>{const base=a===B.adr&&o===B.occ;g+=`<rect x="${l+j*cw}" y="${t+i*ch}" width="${cw-2}" height="${ch-2}" fill="${col(v[i][j])}" ${base?'stroke="#14213D" stroke-width="2.5"':''}/>`+tx(l+j*cw+cw/2-1,t+i*ch+19,mFmt(v[i][j]),`text-anchor="middle" ${Math.abs(v[i][j])>mx*.55?'fill="#fff"':'fill="#1B1A18"'} ${base?'font-weight="bold"':''}`)})});
  g+=tx(l,H-8,'Annual cash flow ฿M · outlined cell = base case · red = loss','font-size="10"');
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Cash-flow sensitivity to ADR and occupancy">${g}</svg>`};
/* cumulative cash flow vs mid investment */
cumSVG=function(T){const inv=(T.inv[0]+T.inv[1])/2,N=25,W=540,H=280,l=62,r=18,t=30,b=44,ra=[AS.ramp[0]/100,AS.ramp[1]/100],cl=['#B03A2E','#14213D','#2F8F5B'],nm=['conservative','base','optimistic'];
  const ser=T.ops.sc.map(s=>{let c=-inv,a=[c];for(let y=0;y<N;y++){c+=s.ebitda*(ra[y]??1);a.push(c)}return a}),all=ser.flat(),yt=niceTicks(Math.min(...all),Math.max(0,...all)),y0=yt[0],y1=yt[yt.length-1],X=y=>l+y/N*(W-l-r),Y=v=>t+(y1-v)/(y1-y0)*(H-t-b);
  let g=`<line x1="${l}" x2="${W-r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#14213D" stroke-width="1.4"/>`+tx(l+6,Y(0)-5,'investment recovered','fill="#14213D" font-size="10"');
  ser.forEach((a,i)=>{g+=`<polyline points="${a.map((v,y)=>`${X(y)},${Y(v)}`).join(' ')}" fill="none" stroke="${cl[i]}" stroke-width="${i===1?2.8:1.8}"/>`;const k=a.findIndex(v=>v>=0);if(k>0){const x=k-1+(-a[k-1])/(a[k]-a[k-1]);g+=`<circle cx="${X(x)}" cy="${Y(0)}" r="4.5" fill="${cl[i]}" stroke="#fff" stroke-width="1.5"/>`+(i===1?tx(X(x),Y(0)+16,`${fmt(x,0)} yrs`,'text-anchor="middle" font-weight="bold" fill="#14213D"'):'')}});
  g+=leg(l+8,t-12,nm.map((n,i)=>[n,cl[i]]));
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Cumulative cash flow">${axes(g,{W,H,l,r,t,b,xt:[0,5,10,15,20,25],yt,X,Y,xl:'Years from opening (ramp-up 75% / 90%)',yl:'Cumulative ฿M',xf:v=>v,yf:mFmt})}</svg>`};
/* investment range vs budget */
function invBar(T){const bud=AV.budget*1e6,lo=T.inv[0],hi=T.inv[1],mx=Math.max(hi,bud)*1.12,W=540,H=78,l=14,r=14,X=v=>l+v/mx*(W-l-r),ok=bud>=hi,part=bud>=lo&&bud<hi;
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Investment range against budget"><rect x="${l}" y="26" width="${W-l-r}" height="14" rx="7" fill="#EEE9DE"/><rect x="${X(lo)}" y="26" width="${X(hi)-X(lo)}" height="14" rx="7" fill="#14213D"/>
  ${tx(X(lo),18,'low '+Bm(lo),'text-anchor="middle" fill="#14213D"')}${tx(X(hi),18,'high '+Bm(hi),'text-anchor="middle" fill="#14213D"')}
  <line x1="${X(bud)}" x2="${X(bud)}" y1="20" y2="48" stroke="${ok?'#2F8F5B':part?'#D9A021':'#C0392B'}" stroke-width="3"/>${tx(X(bud),64,'budget '+Bm(bud),`text-anchor="middle" font-weight="bold" fill="${ok?'#1F6B45':part?'#9A6B00':'#B4271B'}"`)}</svg>`}
/* one conclusion */
function invConcl(T){const O=T.ops,B=O.S.base,be=O.beOcc(B.adr)*100,C=O.S.cons,bud=AV.budget*1e6,mid=(T.inv[0]+T.inv[1])/2,pb=payback(mid,B.ebitda);
  return `Base case recovers the ${Bm(mid)} mid-range investment in <b>${pb==null?'more than 60':fmt(pb,0)} years</b> at a <b>${pct(T.yield,1)}</b> cash yield; operating break-even at <b>${fmt(be,0)}%</b> occupancy leaves a ${fmt(B.occ-be,0)}-point margin to the ${B.occ}% base${C.ebitda<=0?', but the conservative case does not cover fees and reserves':''}${bud<T.inv[1]?`, and the budget is <b>${Bm(T.inv[1]-bud)}</b> short of the high-cost case`:''}.`}
/* ---------- expanded card ---------- */
XEXP.dBE=L=>{const T=L.T;if(!T)return '<p class="nogo">Not generated: no compliant development.</p>';const O=T.ops,B=O.S.base,bud=AV.budget*1e6,lo=T.inv[0],hi=T.inv[1],be=O.beOcc(B.adr)*100,beRev=O.Fx/(1-O.v),mid=(lo+hi)/2,pbm=payback(mid,B.ebitda);
  const gap=bud>=hi?`<b class="ok">+${Bm(bud-hi)}</b><small>headroom on the high case</small>`:bud>=lo?`<b class="warn">−${Bm(hi-bud)}</b><small>short of the high case · covers the low case</small>`:`<b class="bad">−${Bm(lo-bud)}</b><small>short even of the low case — unaffordable</small>`;
  return `<p class="ivc">${invConcl(T)}</p>
  <section class="ivg"><h4><span>1</span>Investment required</h4><div class="ivk"><div class="p"><b>${rgB(lo,hi)}</b><small>Development investment, excl. land · ${rg(lo/T.K/1e6,hi/T.K/1e6,v=>fmt(v,1))} ฿M per key</small></div><div><b>${Bbn(bud)}</b><small>Budget</small></div><div>${gap}</div></div><div class="xsvg">${invBar(T)}</div></section>
  <section class="ivg"><h4><span>2</span>Operating break-even</h4><div class="ivk"><div class="p"><b>${fmt(be,0)}%</b><small>Occupancy where GOP = 0, at base ADR ฿${fmt(B.adr)} · base case ${B.occ}%</small></div><div><b>${Bm(beRev)}</b><small>Revenue needed per year</small></div><div><b>฿${fmt(r100(O.beAdr(B.occ)))}</b><small>Break-even ADR at ${B.occ}%</small></div></div><div class="xsvg">${revCostSVG(T)}</div></section>
  <section class="ivg"><h4><span>3</span>Investment returns</h4><div class="ivk"><div class="p"><b>${pbm==null?'—':fmt(pbm,0)+' yrs'}</b><small>Payback at mid investment · range ${T.pb[0]==null?'—':rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))} yrs</small></div><div class="p"><b>${pct(T.yield,1)}</b><small>Cash yield on mid investment</small></div><div><b>${Bm(B.ebitda)}</b><small>Annual cash flow (base) after fees, FF&amp;E reserve, tax &amp; insurance</small></div></div></section>
  <section class="ivg"><h4><span>4</span>Investment risk</h4><div class="ivc3"><div><h5>Scenarios</h5>${scenSVG(T)}</div><div><h5>Cash-flow sensitivity</h5>${heatSVG(T)}</div><div><h5>Cumulative cash flow</h5>${cumSVG(T)}</div></div></section>
  <p class="avnote">Operating break-even sets GOP to zero; investment recovery uses cash flow after management fees, FF&amp;E reserve, tax and insurance, with ramp-up; undiscounted, pre-finance, excluding land. Cost build-up and formulas: <a href="#" id="toMeth">Research &amp; Methodology</a>.</p>`};
const _openX9=openX;openX=function(id){_openX9(id);const a=$('#toMeth');if(a)a.onclick=e=>{e.preventDefault();closeX();showTab('res');setTimeout(()=>{const s=$('#s10 .avs:nth-of-type(8)')||$('#s09');if(s)s.scrollIntoView({behavior:'smooth'})},150)}};
/* ---------- compact dashboard tile ---------- */
tBE=function(L){const T=L.T,O=T.ops,B=O.S.base,be=O.beOcc(B.adr)*100,mid=(T.inv[0]+T.inv[1])/2,pbm=payback(mid,B.ebitda),bud=AV.budget*1e6;
  return `<div class="ivt"><div class="p"><b>${rgB(T.inv[0],T.inv[1])}</b><small>Investment${bud<T.inv[1]?` · <span class="${bud<T.inv[0]?'bad':'warn'}">${Bm((bud<T.inv[0]?T.inv[0]:T.inv[1])-bud)} short</span>`:' · within budget'}</small></div><div class="p"><b>${pbm==null?'—':fmt(pbm,0)+' yrs'}</b><small>Payback · ${pct(T.yield,1)} yield</small></div><div><b>${fmt(be,0)}%</b><small>Break-even occ. (base ${B.occ}%)</small></div></div><div class="svgf">${revCostSVG(T)}</div>`};
