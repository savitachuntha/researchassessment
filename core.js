'use strict';
const D=window.DATA,HS=D.hotels,byId={};HS.forEach(h=>byId[h.id]=h);
const ZONES=['Z1','Z2','Z3','Z4'];
const ZC={Z1:'#6E9C85',Z2:'#C29A55',Z3:'#6D8DB3',Z4:'#A784A3'};
const ZN={Z1:'Northern Riverside',Z2:'Historic Riverside',Z3:'Central Riverside',Z4:'Southern Riverside'};
const ZT={Z1:'Dusit & Bang Phlat',Z2:'Rattanakosin & Chinatown',Z3:'Bang Rak & Khlong San',Z4:'Bang Kho Laem & Yan Nawa'};
const ZTAG={Z1:'Royal Heritage & Tranquility',Z2:'Culture & Heritage',Z3:'Luxury & Urban Lifestyle',Z4:'Leisure & Entertainment'};
const CLASSES=['Luxury','Upper Upscale','Upscale','Upper Midscale','Midscale','Economy'];
const CLC={Luxury:'#14213D','Upper Upscale':'#2F4A7A',Upscale:'#5C7BA6','Upper Midscale':'#8FA6C4',Midscale:'#BBC6D6',Economy:'#DDD6C8'};
const GRADES=['Luxury','First Class','Mid-range','Economy'];
const S={zone:'ALL',land:3000,far:5.5,adv:{frontage:'',depth:'',river:'unknown',roadFront:'',roadWidth:'',osr:'',height:'',sbRiver:'',sbSide:''},
  generated:false,tab3:'supply',tab4:'phys',tab2:'loc',cfg:0,casesel:'auto',concept:null,occ:'',scen:[],
  calc:{f2f:3.4,minPlate:600,cf:1.15,slender:6,gpk:null,openPct:.3},
  prog:null};
const F={q:'',zones:new Set(ZONES),status:'all',stars:new Set([3,4,5]),classes:new Set(CLASSES),access:new Set(['Direct riverfront','Near-river (≤500 m)','Secondary catchment (500–800 m)']),adrMin:'',adrMax:'',coord:'all',unverified:false};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>s==null?'':String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=new Intl.NumberFormat('en-US');
const fmt=(n,d=0)=>n==null||isNaN(n)?'—':n.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const thb=n=>n==null||isNaN(n)?'<span class="hint">n/a</span>':'฿'+fmt(Math.round(n));
const thbT=n=>n==null||isNaN(n)?'n/a':'฿'+fmt(Math.round(n));
const pct=(n,d=0)=>n==null||isNaN(n)?'—':(n*100).toFixed(d)+'%';
const sum=a=>a.reduce((x,y)=>x+y,0);
const mean=a=>a.length?sum(a)/a.length:null;
const quant=(a,q)=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),p=(s.length-1)*q,l=Math.floor(p),u=Math.ceil(p);return s[l]+(s[u]-s[l])*(p-l)};
const median=a=>quant(a,.5);
const nn=a=>a.filter(v=>v!=null&&!isNaN(v));
const cnt=(a,f)=>{const m={};a.forEach(x=>{const k=f(x);m[k]=(m[k]||0)+1});return m};
const isEx=h=>h.status==='Existing';
const pipeOK=h=>h.id!==39; // pipeline: confirmed/identified by an operator or owner source; hotel 39 location and opening status are unverified
const scopeZ=()=>S.zone==='ALL'?ZONES:[S.zone];
const inScope=()=>HS.filter(h=>scopeZ().includes(h.zone));
const exist=a=>a.filter(isEx);
const adrKind=h=>/Verified/.test(h.adr_type||'')?'Verified':/Forecast/.test(h.adr_type||'')?'Forecast':'Estimated';
const KC={Verified:'#2F6B4F',Estimated:'#8FA6C4',Forecast:'#C0392B'};
function filtered(forMap){
  const q=F.q.trim().toLowerCase();
  return HS.filter(h=>{
    if(forMap&&h.id===39&&!F.unverified)return false;
    if(!F.zones.has(h.zone))return false;
    if(F.status==='existing'&&!isEx(h))return false;
    if(F.status==='upcoming'&&isEx(h))return false;
    if(!F.stars.has(h.star))return false;
    if(!F.classes.has(h.mclass))return false;
    if(!F.access.has(h.access))return false;
    if(F.adrMin!==''&&(h.adr==null||h.adr<+F.adrMin))return false;
    if(F.adrMax!==''&&(h.adr==null||h.adr>+F.adrMax))return false;
    if(F.coord==='flag'&&!/Approx|conflict|Indicative/i.test(h.geo.quality))return false;
    if(F.coord==='ok'&&/Approx|conflict|Indicative/i.test(h.geo.quality))return false;
    if(q&&!(h.name+' '+(h.operator||'')+' '+(h.concept||'')).toLowerCase().includes(q))return false;
    return true;
  });
}
/* ---------- chart helpers ---------- */
function hbars(rows,o={}){
  const max=o.max||Math.max(1,...rows.map(r=>r.v||0));const f=o.fmt||(v=>fmt(v));
  return `<div class="bars" style="--lw:${o.lw||150}px">`+rows.map(r=>`<div class="row" title="${esc(r.title||r.label+': '+(r.v==null?'n/a':f(r.v)))}"><div class="lab">${r.dot?`<span class="dot" style="background:${r.dot}"></span>`:''}${esc(r.label)}</div><div class="trk">${r.v!=null?`<div class="fill" style="width:${Math.max(0,r.v/max*100)}%;background:${r.color||'var(--navy)'}"></div>`:''}</div><div class="val">${r.v==null?'<span class="hint">n/a</span>':(r.txt||f(r.v))}</div></div>`).join('')+'</div>';
}
function stackRows(rows,keys,colors,o={}){ // rows:[{label,counts:{key:n}}]
  const tot=r=>sum(keys.map(k=>r.counts[k]||0));const mx=o.abs?Math.max(1,...rows.map(tot)):1;
  return `<div class="bars" style="--lw:${o.lw||110}px">`+rows.map(r=>{const t=tot(r)||1;const w=o.abs?tot(r)/mx*100:100;
    return `<div class="row"><div class="lab">${esc(r.label)}</div><div class="stk" style="width:${w}%">${keys.map((k,i)=>{const v=r.counts[k]||0;return v?`<span title="${esc(k)}: ${v} (${(v/t*100).toFixed(0)}%)" style="width:${v/t*100}%;background:${colors[i]}"></span>`:''}).join('')}</div><div class="val">${o.abs?fmt(tot(r)):''}</div></div>`}).join('')+'</div>'+
    `<div class="legend">${keys.map((k,i)=>`<span><i style="background:${colors[i]}"></i>${esc(k)}</span>`).join('')}</div>`;
}
function rangeRows(rows,o={}){ // [{label,min,med,max,n,color}]
  const lo=o.lo??0,hi=o.hi??Math.max(...rows.map(r=>r.max||0));const f=o.fmt||(v=>fmt(v));const p=v=>(v-lo)/(hi-lo)*100;
  return `<div class="bars" style="--lw:${o.lw||150}px">`+rows.map(r=>r.min==null?`<div class="row"><div class="lab">${esc(r.label)}</div><div class="hint">no comparable data</div><div class="val"></div></div>`:`<div class="row" title="${esc(r.label)}: min ${f(r.min)} · median ${f(r.med)} · max ${f(r.max)} (n=${r.n})"><div class="lab">${esc(r.label)} <span class="hint">n=${r.n}</span></div><div class="trk" style="overflow:visible"><div style="position:absolute;left:${p(r.min)}%;width:${Math.max(.5,p(r.max)-p(r.min))}%;top:5px;height:4px;background:${r.color||'#8FA6C4'};border-radius:2px"></div><div style="position:absolute;left:calc(${p(r.med)}% - 5px);top:2px;width:10px;height:10px;border-radius:50%;background:var(--navy);border:2px solid #fff"></div></div><div class="val">${f(r.med)}</div></div>`).join('')+'</div>'+`<div class="hint">Line = min–max, dot = median. Scale ${f(lo)} – ${f(hi)}.</div>`;
}
function scatter(pts,o={}){ // pts:[{x,y,c,t,r}]
  const W=o.w||520,Hh=o.h||300,m={l:52,r:14,t:12,b:40};const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  if(!pts.length)return '<div class="hint">No data points with both values available.</div>';
  const x0=0,x1=Math.max(...xs)*1.06||1,y0=0,y1=Math.max(...ys)*1.08||1;
  const X=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r),Y=v=>Hh-m.b-(v-y0)/(y1-y0)*(Hh-m.t-m.b);
  let g='';for(let i=0;i<=4;i++){const yv=y0+(y1-y0)*i/4,xv=x0+(x1-x0)*i/4;g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(yv)}" y2="${Y(yv)}" stroke="#E4DDCD"/><text x="${m.l-6}" y="${Y(yv)+4}" text-anchor="end" font-size="10" fill="#6b7280">${fmt(yv)}</text><text x="${X(xv)}" y="${Hh-m.b+15}" text-anchor="middle" font-size="10" fill="#6b7280">${fmt(xv)}</text>`}
  return `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto">${g}<text x="${(W+m.l)/2}" y="${Hh-4}" text-anchor="middle" font-size="11" fill="#4A5468">${esc(o.xl||'')}</text><text transform="translate(12 ${Hh/2}) rotate(-90)" text-anchor="middle" font-size="11" fill="#4A5468">${esc(o.yl||'')}</text>`+pts.map(p=>`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r||6}" fill="${p.c||'#14213D'}" fill-opacity=".82" stroke="#fff"><title>${esc(p.t)}</title></circle>`).join('')+'</svg>';
}
const ztag=z=>`<span class="dot" style="background:${ZC[z]}"></span>${z}`;
const stars=n=>'★'.repeat(n||0);
function badge(t){t=t||'';const c=/Confirmed|Verified actual|Official/i.test(t)&&!/Partly|Unconfirmed|Not/i.test(t)?'ok':/Partly|Estimate|Assumption|Approx|Partial/i.test(t)?'warn':/UNKNOWN|Unknown|TBC|Unavailable|unavailable|Not published/i.test(t)?'bad':'';return `<span class="tag ${c}">${esc(t)}</span>`}
function zoneBtns(id){return `<div class="flt" id="${id}">`+['ALL',...ZONES].map(z=>`<span class="chip ${S.zone===z?'on':''}" data-z="${z}">${z==='ALL'?'All zones':`<i style="background:${ZC[z]}"></i>${z} ${ZN[z]}`}</span>`).join('')+'</div>'}
function ctxbar(){return `<div class="ctxbar"><span>Zone</span><b>${S.zone==='ALL'?'All four zones (undecided)':S.zone+' · '+ZN[S.zone]}</b><span>·</span><span>Site ${fmt(S.land)} m² × FAR ${S.far} = <b>${fmt(S.land*S.far)} m²</b> theoretical</span><span style="flex:1"></span>${zoneBtns('zb_'+Math.random().toString(36).slice(2,6))}</div>`}
document.addEventListener('click',e=>{const c=e.target.closest('.flt .chip[data-z]');if(c&&c.parentElement.id&&c.parentElement.id.startsWith('zb_')){setZone(c.dataset.z)}});
