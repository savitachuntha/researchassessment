'use strict';
/* ===== 28 · one feasibility source: dimensions → overall → verdict, with one concise reason per Conditional / Fail status =====
   Regulatory: gate, road access, heritage, parking.  Budget: investment range vs budget.
   Market: same-zone comparables, positioning, supply gap and pipeline.  Financial risk (kept apart from market feasibility): payback, cash yield,
   investment per key against the class benchmark, programme GFA per key against the planning range.
   Overall = the weakest of the four dimensions that are assessed; the verdict follows it. */
const RK={PASS:0,CONDITIONAL:1,FAIL:2},SN=s=>({PASS:'Pass',CONDITIONAL:'Conditional',FAIL:'Fail'})[s]||s;
const cut1=(x,n=150)=>{x=String(x||'').replace(/\s+/g,' ').trim();const i=x.search(/[.;](\s|$)/);if(i>20)x=x.slice(0,i);return x.length>n?x.slice(0,n-1).trimEnd()+'…':x};
function regReason(L,t){const P=L.P,R=P.R,G=L.gate;
  if(G&&G.st==='FAIL')return cut1(L.limit);
  if(t.dim.reg==='FAIL')return cut1(t.why);
  if(R.none)return 'No direct public road: legal vehicle access must be registered (BMA cl. 90).';
  if(P.z==='Z2'&&P.her)return P.herMode==='yes'?'Heritage control confirmed: height capped at 16 m; exact limit to verify with the Fine Arts Department.':`Heritage unverified and the unrestricted scheme is ${fmt(P.hHi,0)} m, above the 16 m cap; a 16 m alternative is shown.`;
  if(L.park&&!L.park.ok)return `Parking (${L.park.n} spaces) exceeds the basement allowance.`;
  if(R.w>=3.5&&R.w<6)return `Public road ${fmt(R.w,1)} m is under 6 m: rooms are capped to stay under 15 parking spaces.`;
  const g=(G&&G.items||[]).find(x=>x.st==='CONDITIONAL');return g?cut1(`${g.k}: ${g.why||g.act}`):'An open regulatory item needs verification.'}
function budReason(L,t){if(t.dim.bud==='FAIL')return cut1(t.budTxt||'Budget is below the low-case investment.');return cut1(t.budTxt||'Budget covers only the low case.')}
function mktReason(L,t){const M=t.mkt,w=(M&&M.why)||[];
  if(t.dim.mkt==='FAIL')return cut1(w[0]||'Market evidence does not support this class.');
  if(M&&M.fallback)return `No same-zone, same-class priced comparable: ADR proxied from ${t.adr.n} ${t.adr.srcCls||'nearest-class'} hotel${t.adr.n===1?'':'s'} in ${AV.zone}.`;
  const weak=w.find(x=>/^(Positioning|Demand|Supply|Future)|pipeline/.test(x)&&!/support/.test(x));if(weak)return cut1(weak);
  return cut1(w[0]||'Market evidence is partly unverified.')}
function finReason(t){const e=t.ops&&!(t.ops.S.base.ebitda>0);
  if(e)return 'Operating revenue at the comparable median ADR does not cover costs, fees and reserves.';
  if(t.pbMid==null||t.pbMid>20)return t.pbMid==null?'The investment is not recovered within the model horizon.':`Payback of ${fmt(t.pbMid,0)} years exceeds 20 years at mid-range cost.`;
  if(t.keyFlag)return cut1(t.keyFlag);if(t.gpkFlag)return cut1(t.gpkFlag.replace(/ \(planning range.*$/,''));return ''}
const finTxt=t=>{const r=finReason(t);return r||'Payback, investment per key and programme GFA per key are within the class benchmarks.'};
function finKey(t){if(!t||!t.cl)return '—';const k=t.cl.key,hi=t.inv&&t.K?t.inv[1]/t.K/1e6:null;return `Payback ${t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))+' yrs':'n/a'}; cash yield ${t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'n/a'}; investment per key ${hi!=null?'up to '+fmt(hi,1)+' M vs benchmark '+k[0]+'–'+k[1]+' M':'n/a'}${t.gpkFlag?'; programme GFA per key outside the planning range':''}`}
{const _r=runAdvisor;runAdvisor=function(){const L=_r();if(!L||!L.tests)return L;const gateFail=L.gate&&L.gate.st==='FAIL';
  L.tests.concat(L.T&&!L.tests.includes(L.T)?[L.T]:[]).forEach(t=>{if(!t||!t.dim||gateFail)return;
    /* financial risk is its own dimension; the market dimension keeps only market causes */
    const opF=!!(t.ops&&!(t.ops.S.base.ebitda>0)),A=t.adr;
    if(t.mkt&&t.dim.mkt==='FAIL'&&opF&&A&&A.n>=1&&t.mkt.sig){const sg=t.mkt.sig,w=sg.filter(x=>x.s==='weak').length,g=sg.filter(x=>x.s==='good').length;t.dim.mkt=(w>=2||(w===1&&g===0)||t.mkt.fallback||t.cl.ultra||(A.sc!=='zone'))?'CONDITIONAL':'PASS';t.mkt.st=t.dim.mkt}
    if(t.mkt&&t.dim.mkt==='PASS'&&A&&(A.sc!=='zone'||t.cl.ultra)){t.dim.mkt='CONDITIONAL';t.mkt.st='CONDITIONAL'}
    t.dim.fin=t.res==='FAIL'&&t.dim.bud==='FAIL'&&!t.inv?'—':opF?'FAIL':(t.pbMid==null||t.pbMid>20||t.keyFlag||t.gpkFlag)?'CONDITIONAL':'PASS';
    const ds=['reg','bud','mkt','fin'].filter(k=>t.dim[k]&&t.dim[k]!=='—'),worst=ds.reduce((a,k)=>RK[t.dim[k]]>RK[a]?t.dim[k]:a,'PASS');
    if(t.res!=='FAIL')t.res=worst==='FAIL'&&!ds.some(k=>t.dim[k]==='FAIL'&&k!=='mkt'&&k!=='fin')?'CONDITIONAL':worst;
    t.reasons={};ds.forEach(k=>{if(t.dim[k]!=='PASS')t.reasons[k]=k==='reg'?regReason(L,t):k==='bud'?budReason(L,t):k==='mkt'?mktReason(L,t):finReason(t)});
    const first=['FAIL','CONDITIONAL'].map(s=>ds.find(k=>t.dim[k]===s)).find(Boolean);t.why=first?t.reasons[first]:'Fits the site, budget and market.'});
  const T=L.T;if(T&&!gateFail&&!L.alt&&L.verdict!=='REQ'&&L.verdict!=='FAIL'&&(L.verdict==='PASS'||L.verdict==='CONDITIONAL'))L.verdict=T.res==='FAIL'?'FAIL':T.res;
  return L}}
function reasonLines(L){const t=evalClass(L);if(!t||!t.reasons)return [];const nm={reg:'Regulatory',bud:'Budget',mkt:'Market',fin:'Financial risk'};
  return ['reg','bud','mkt','fin'].filter(k=>t.dim[k]&&t.reasons[k]).map(k=>`${nm[k]} — ${SN(t.dim[k])}: ${t.reasons[k]}`)}
{const _b=bannerRH;bannerRH=function(L){const h=_b(L),t=evalClass(L);if(!t||!t.reasons||(L.gate&&L.gate.st==='FAIL'))return h;
  const li=['reg','bud','mkt','fin'].filter(k=>t.dim[k]&&t.reasons[k]).map(k=>`<li class="${t.dim[k]==='FAIL'?'bad':'warn'}"><b>${({reg:'Regulatory',bud:'Budget',mkt:'Market',fin:'Financial risk'})[k]} · ${SN(t.dim[k])}</b> ${esc(t.reasons[k])}</li>`).join('');
  return li?h+`<ul class="rwhy">${li}</ul>`:h}}
{const _d=dimChip;dimChip=function(l,s){const h=_d(l,s);const t=LAST&&evalClass(LAST),k={Regulatory:'reg',Budget:'bud',Market:'mkt','Financial risk':'fin'}[l],r=t&&t.reasons&&k?t.reasons[k]:null;return r&&s!=='PASS'?h.replace('<span class="rc','<span title="'+esc(r)+'" class="rc'):h}}
