/* ===== 16 · Achievable GFA = the lower of (land × FAR × 1.20) and the legal-envelope capacity ===== */
const _phys16=physical;
physical=function(){const P=_phys16.apply(this,arguments);if(P&&!P.fail&&P.theo>0){P.gEnv=[P.gLo,P.gHi];P.far=P.theo;P.gLo=Math.min(P.theo,P.gLo);P.gHi=Math.min(P.theo,P.gHi)}return P};
