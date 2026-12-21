'use strict';
/* ===== 28 · three feasibility gates (Regulatory, Budget, Market) + advisory financial warnings =====
   Regulatory: gate, road access, heritage, parking.  Budget: investment range vs budget.  Market: same-zone comparables, positioning, supply gap, pipeline.
   Overall = the weakest of these three. Payback, cash yield, investment per key, programme GFA per key and operating cover are ADVISORY warnings shown in the
   Budget section: they never change a status or the verdict. */
const RK={PASS:0,CONDITIONAL:1,FAIL:2},SN=s=>({PASS:'Pass',CONDITIONAL:'Conditional',FAIL:'Fail'})[s]||s;
const cut1=(x,n=150)=>{x=String(x||'').replace(/\s+/g,' ').trim();const i=x.search(/[.;](\s|$)/);if(i>20)x=x.slice(0,i);return x.length>n?x.slice(0,n-1).trimEnd()+'…':x};
function regReason(L,t){const P=L.P,R=P.R,G=L.gate;
  if(G&&G.st==='FAIL')return cut1(L.limit);
  if(t.dim.reg==='FAIL')return cut1(t.why);
  if(R.none)return 'No direct public road: legal vehicle access (registered easement / right-of-way) is not secured, so the project cannot be treated as passing (BMA cl. 90).';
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
const ADV_RE=/^payback beyond|^investment per key|^programme GFA of/;
function advisories(t){const o=[];if(!t||!t.cl)return o;const nz=x=>x!=null&&isFinite(x);
  if(t.ops&&!(t.ops.S.base.ebitda>0))o.push('Operating revenue at the comparable median ADR does not cover costs, fees and reserves.');
  if(t.inv&&(t.pbMid==null||t.pbMid>20))o.push(t.pbMid==null?'The investment is not recovered within the model horizon.':`Payback of ${fmt(t.pbMid,0)} years exceeds 20 years at mid-range cost.`);
  if(t.keyFlag)o.push(cut1(t.keyFlag,170));
  if(t.gpkFlag)o.push(cut1(t.gpkFlag.replace(/ \(planning range.*$/,''),170));return o}
function advFacts(t){if(!t||!t.pb||t.pb[0]==null)return '';return `Payback ${rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))} yrs · cash yield ${t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'n/a'}`}
function advCmp(t){const o=[];if(!t||!t.inv||!t.K||!t.cl)return o;const k=t.cl.key,lo=t.inv[0]/t.K/1e6,hi=t.inv[1]/t.K/1e6;
  o.push({ok:hi<=k[1],t:`Investment per key ${fmt(lo,1)}–${fmt(hi,1)}M vs ฿${k[0]}–${k[1]}M benchmark`});
  const g=typeof gpkState==='function'&&t.iv?gpkState(t):null;if(g)o.push({ok:g.st==='within',t:`GFA per key ${fmt(Math.round(g.per))} m² vs ${g.a}–${g.b} m² planning range`});
  if(t.ops&&!(t.ops.S.base.ebitda>0))o.push({ok:false,t:'Operating revenue does not cover costs at median ADR'});return o}
function advBlock(L,t,gF){if(gF||!t||!t.inv)return '';const pb=t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))+' yrs':'n/a',pw=t.pbMid==null||t.pbMid>20;
  return `<div class="bkpi"><div class="${pw?'w':''}"><small>Payback</small><b>${pb}</b></div><div><small>Cash yield</small><b>${t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'n/a'}</b></div></div><ul class="badv">${advCmp(t).map(c=>`<li class="${c.ok?'ok':'w'}"><i>${c.ok?'✓':'!'}</i>${esc(c.t)}</li>`).join('')}</ul>`}
function advDetail(L,t){if(!t||!t.inv)return '';const w=t.adv||advisories(t);return `<div class="f3adv"><b>Financial advisories</b> <i>advisory only — they do not change the Budget status</i>${w.length?`<ul>${w.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>No financial warnings.</p>'}</div>`}
function advLines(L){const t=evalClass(L);if(!t||!t.inv||(L.gate&&L.gate.st==='FAIL'))return [];const w=t.adv||advisories(t),f=advFacts(t);return [f].filter(Boolean).concat(w.length?w:['No financial warnings.'])}
/* the payback screen is a Budget-section advisory, not a status */
{const _f=fixesFor;fixesFor=function(L,t){return _f(L,t).filter(x=>x.dim!=='Payback screen')}}
{const _r=runAdvisor;runAdvisor=function(){const L=_r();if(!L||!L.tests)return L;const gateFail=L.gate&&L.gate.st==='FAIL';
  L.tests.concat(L.T&&!L.tests.includes(L.T)?[L.T]:[]).forEach(t=>{if(!t||!t.dim||gateFail)return;
    /* financial results never act as a gate: market status comes from market evidence only */
    const A=t.adr,opF=!!(t.ops&&!(t.ops.S.base.ebitda>0));
    if(t.mkt&&t.dim.mkt==='FAIL'&&opF&&A&&A.n>=1&&t.mkt.sig){const sg=t.mkt.sig,w=sg.filter(x=>x.s==='weak').length,g=sg.filter(x=>x.s==='good').length;t.dim.mkt=(w>=2||(w===1&&g===0)||t.cl.ultra||A.sc!=='zone')?'CONDITIONAL':'PASS';t.mkt.st=t.dim.mkt;t.mkt.why=t.mkt.why.filter(x=>!/does not cover operating costs/.test(x))}
    if(t.mkt&&t.dim.mkt==='PASS'&&A&&(A.sc!=='zone')){t.dim.mkt='CONDITIONAL';t.mkt.st='CONDITIONAL'}
    if(t===L.T&&L.park&&!L.park.ok&&t.dim.reg==='PASS')t.dim.reg='CONDITIONAL';
    delete t.dim.fin;
    t.adv=advisories(t);t.conds=(t.conds||[]).filter(x=>!ADV_RE.test(x));
    const ds=['reg','bud','mkt'].filter(k=>t.dim[k]&&t.dim[k]!=='—'),worst=ds.reduce((a,k)=>RK[t.dim[k]]>RK[a]?t.dim[k]:a,'PASS');
    if(t.res!=='FAIL')t.res=worst==='FAIL'&&!t.ultraNo&&!ds.some(k=>t.dim[k]==='FAIL'&&k!=='mkt')?'CONDITIONAL':worst;
    t.reasons={};ds.forEach(k=>{if(t.dim[k]!=='PASS')t.reasons[k]=k==='reg'?regReason(L,t):k==='bud'?budReason(L,t):mktReason(L,t)});
    const first=['FAIL','CONDITIONAL'].map(s=>ds.find(k=>t.dim[k]===s)).find(Boolean);t.why=first?t.reasons[first]:'Fits the site, budget and market.'});
  const T=L.T;if(T&&!gateFail&&!L.alt&&L.verdict!=='REQ'&&L.verdict!=='FAIL'&&(L.verdict==='PASS'||L.verdict==='CONDITIONAL'))L.verdict=T.res==='FAIL'?'FAIL':T.res;
  return L}}
function reasonLines(L){const t=evalClass(L);if(!t||!t.reasons)return [];const nm={reg:'Regulatory',bud:'Budget',mkt:'Market'};
  return ['reg','bud','mkt'].filter(k=>t.dim[k]&&t.reasons[k]).map(k=>`${nm[k]} — ${SN(t.dim[k])}: ${t.reasons[k]}`)}
{const _b=bannerRH;bannerRH=function(L){const h=_b(L),t=evalClass(L);if(!t||!t.reasons||(L.gate&&L.gate.st==='FAIL'))return h;
  const li=['reg','bud','mkt'].filter(k=>t.dim[k]&&t.reasons[k]).map(k=>`<li class="${t.dim[k]==='FAIL'?'bad':'warn'}"><b>${({reg:'Regulatory',bud:'Budget',mkt:'Market'})[k]} · ${SN(t.dim[k])}</b> ${esc(t.reasons[k])}</li>`).join('');
  return li?h+`<ul class="rwhy">${li}</ul>`:h}}
{const _d=dimChip;dimChip=function(l,s){const h=_d(l,s);const t=LAST&&evalClass(LAST),k={Regulatory:'reg',Budget:'bud',Market:'mkt'}[l],r=t&&t.reasons&&k?t.reasons[k]:null;return r&&s!=='PASS'?h.replace('<span class="rc','<span title="'+esc(r)+'" class="rc'):h}}
