// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
const $ = (s: string) => document.querySelector(s) as any;

export function initMoonTexture(): void {
/* moon texture */
(function(){let s=7;const r=()=>(s=(s*9301+49297)%233280)/233280,g=[];
for(let i=0;i<7;i++)g.push(`radial-gradient(ellipse ${10+r()*12}% ${16+r()*18}% at ${r()*100}% ${20+r()*60}%,rgba(90,84,104,.5),transparent)`);
for(let i=0;i<34;i++){const R=1.6+r()*6,x=r()*100,y=10+r()*80;g.push(`radial-gradient(ellipse ${R/1.6}% ${R}% at ${x}% ${y}%,rgba(70,62,84,.5) 0,rgba(110,100,120,.28) 62%,rgba(255,250,244,.5) 86%,transparent 100%)`)}
$('#tex').style.backgroundImage=g.join(',')+',linear-gradient(#e6dfdb,#cfc7c9)'})();

}
