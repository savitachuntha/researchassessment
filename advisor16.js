/* ===== 16 · three GFA figures: maximum FAR-permitted GFA (land × FAR × 1.20) · building-envelope capacity (setbacks, height bands, road plane, floorplates; FAR-independent) · proposed programme GFA ===== */
const _phys16=physical;
physical=function(){const P=_phys16.apply(this,arguments);if(P&&!P.fail&&P.theo>0){
  let cap=P.hi.gfa;
  if(P.hi.gfa>=P.theo-1){const s=AS.far;AS.far=s*10;try{const Q=_phys16.apply(this,arguments);if(Q&&!Q.fail)cap=Q.hi.gfa}finally{AS.far=s}}
  P.envCap=cap;P.envCapLo=P.lo.gfa;P.gEnv=[P.gLo,P.gHi];P.far=P.theo;P.gHi=Math.min(P.theo,cap);P.gLo=Math.min(P.theo,P.gLo)}return P};
