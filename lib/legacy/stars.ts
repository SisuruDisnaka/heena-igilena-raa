// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
import { themeRGB } from '@/lib/theme';
const $ = (s: string) => document.querySelector(s) as any;

export function initStars(): void {
/* stars + constellations: one fixed canvas, spring physics, cursor/touch repulsion */
(function(){
const host=$('#stars'),cv=document.createElement('canvas'),ctx=cv.getContext('2d');host.appendChild(cv);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,dpr=1,R=140,sd=11;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
const K=.018,DAMP=.82,STR=1.0,GS=.55;
function spr(c){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.14,'rgba('+c+',.95)');r.addColorStop(.4,'rgba('+c+',.22)');r.addColorStop(1,'rgba('+c+',0)');g.fillStyle=r;g.fillRect(0,0,64,64);return k}
const LIL=themeRGB('lilac','232,170,238');const SP=[spr(themeRGB('ink','247,234,243')),spr(LIL),spr(themeRGB('gold','238,176,85'))];
const DEFS=[ /* points, edges, cx, cy, size (fractions) */
[[[-1,-.1],[-.65,-.02],[-.32,.05],[0,.12],[.02,.5],[.55,.55],[.5,.15]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],.12,.2,.11],
[[[-1,-.3],[-.5,.3],[0,-.2],[.5,.3],[1,-.3]],[[0,1],[1,2],[2,3],[3,4]],.88,.16,.1],
[[[-.5,-.9],[.5,-.85],[-.25,0],[0,.02],[.25,.05],[-.45,.9],[.5,.9]],[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],.9,.62,.12],
[[[0,-1],[0,-.1],[0,1],[-.8,-.05],[.8,-.05]],[[0,1],[1,2],[3,1],[1,4]],.1,.7,.1],
[[[0,-1],[-.2,.1],[.5,0],[.4,.7],[-.3,.8]],[[0,1],[0,2],[1,2],[2,3],[3,4],[4,1]],.3,.88,.07],
[[[-.9,-.7],[-.6,-.45],[-.55,-.1],[-.3,.15],[0,.3],[.35,.35],[.65,.15],[.7,-.15]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],.72,.9,.1],
[[[0,-1],[.7,-.2],[.3,.8],[-.5,.5],[-.8,-.3],[0,0]],[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[5,2]],.5,.94,.06],
[[[-1,.3],[-.5,-.4],[0,.2],[.5,-.5],[1,.1]],[[0,1],[1,2],[2,3],[3,4]],.2,.45,.07]];
let S=[],C=[],px=-999,py=-999,act=false,pas=0;
function variant(p){const a=(rnd()-.5)*1.1,sx=.8+rnd()*.45,sy=.8+rnd()*.45,co=Math.cos(a),si=Math.sin(a);
return p.map(q=>{const x=q[0]*sx,y=q[1]*sy;return[x*co-y*si+(rnd()-.5)*.18,x*si+y*co+(rnd()-.5)*.18]})}
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,W<700?1.5:2);R=W<700?110:140;cv.width=W*dpr;cv.height=H*dpr}
function star(o){o.x=o.fx*W;o.y=o.fy*H;o.vx=o.vy=0;o.g=0;o.ph=rnd()*6.28;S.push(o);return o}
function build(){const mob=W<700;sd=11;S=[];C=[];
for(let i=0;i<(mob?60:115);i++)star({t:0,fx:rnd(),fy:rnd(),r:.35+rnd()*.55,a:.22+rnd()*.33,sp:.6+rnd()*1.6,c:rnd()<.2?1:0,w:.12,k:-1});
for(let i=0;i<(mob?30:56);i++)star({t:1,fx:rnd(),fy:rnd(),r:.7+rnd()*.7,a:.45+rnd()*.4,sp:.5+rnd()*1.2,c:[0,0,1,2][i%4],w:.9+rnd()*.3,k:-1});
for(let i=0;i<(mob?7:14);i++)star({t:2,fx:rnd(),fy:rnd(),r:1.5+rnd()*.6,a:.8+rnd()*.2,sp:.4+rnd()*.5,c:i%3?0:2,w:.5,k:-1});
DEFS.slice(0,mob?6:8).forEach((d,k)=>{const c={A:d[0],E:d[1],cx:d[2],cy:d[3],sc:d[4],ph:rnd()*6.28,r0:(rnd()-.5)*.5,from:d[0],to:d[0],alt:true,p:1,next:6+rnd()*30,st:[],gx:0,gy:0,gi:0,hx:[],hy:[]};
d[0].forEach((q,i)=>{c.st.push(star({t:3,fx:d[2],fy:d[3],r:.9+rnd()*.5+(i==0?.5:0),a:.65+rnd()*.3,sp:.5+rnd()*1.3,c:i==0?2:(i%3==1?1:0),w:.75+rnd()*.5,k:k}))});C.push(c)})}
function homes(t,dt){C.forEach(c=>{
if(!calm){if(c.p>=1&&t>=c.next){c.from=c.to;c.to=c.alt?variant(c.A):c.A;c.alt=!c.alt;c.p=0}
if(c.p<1){c.p=Math.min(1,c.p+dt/18000);if(c.p>=1)c.next=t+25+rnd()*25}}
const e=c.p*c.p*(3-2*c.p),rot=c.r0+(calm?0:Math.sin(t*.017+c.ph)*.14),co=Math.cos(rot),si=Math.sin(rot),sc=Math.min(W,H*1.3)*c.sc*(W<700?1.3:1),
ox=c.cx*W+(calm?0:Math.sin(t*.021+c.ph)*W*.012),oy=c.cy*H+(calm?0:Math.cos(t*.016+c.ph*1.3)*H*.01);
c.fade=c.p<1?1-.55*Math.sin(Math.PI*c.p):1;let mx=0,my=0;
c.A.forEach((_,i)=>{const a=c.from[i],b=c.to[i],x=(a[0]+(b[0]-a[0])*e)*sc,y=(a[1]+(b[1]-a[1])*e)*sc;
c.hx[i]=ox+x*co-y*si;c.hy[i]=oy+x*si+y*co;mx+=c.hx[i];my+=c.hy[i]});
mx/=c.A.length;my/=c.A.length;const dx=mx-px,dy=my-py,d=Math.hypot(dx,dy)||1;c.gi=pas>.01?Math.max(0,Math.min(1,1-(d-sc*1.1)/R))*pas:0;
c.gx=dx/d*c.gi*c.gi*GS;c.gy=dy/d*c.gi*c.gi*GS})}
let last=0,hid=false;
function frame(now){if(!calm)requestAnimationFrame(frame);if(hid)return;const dt=Math.min(50,now-last||16);last=now;const f=dt/16.7,t=calm?0:now/1000;
pas+=((act?1:0)-pas)*Math.min(1,.12*f);homes(t,dt);
const dm=Math.pow(DAMP,f);
C.forEach((c,k)=>c.st.forEach((o,i)=>{o.hx=c.hx[i];o.hy=c.hy[i]}));
S.forEach(o=>{const hx=o.k>=0?o.hx:o.fx*W,hy=o.k>=0?o.hy:o.fy*H;
if(calm){o.x=hx;o.y=hy;return}
let ax=(hx-o.x)*K,ay=(hy-o.y)*K,pr=0;
if(pas>.01){const dx=o.x-px,dy=o.y-py,d=Math.hypot(dx,dy);if(d<R&&d>.1){const q=1-d/R,F=q*q*STR*o.w*pas;pr=q*pas;ax+=dx/d*F;ay+=dy/d*F}}
if(o.k>=0){const c=C[o.k];ax+=c.gx*o.w;ay+=c.gy*o.w;pr=Math.max(pr,c.gi*.8)}
o.g+=(pr-o.g)*Math.min(1,.1*f);o.vx=(o.vx+ax*f)*dm;o.vy=(o.vy+ay*f)*dm;o.x+=o.vx*f;o.y+=o.vy*f});
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='source-over';ctx.lineWidth=.8;
C.forEach(c=>c.E.forEach(e=>{const a=c.st[e[0]],b=c.st[e[1]],al=(.13*c.fade+(a.g+b.g)*.1)*(1);ctx.strokeStyle='rgba('+LIL+','+Math.min(.34,al)+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}));
ctx.globalCompositeOperation='lighter';
S.forEach(o=>{const tw=calm?.85:.7+.3*Math.sin(t*o.sp+o.ph);let a=o.a*tw;if(o.t==2&&!calm)a*=.85+.15*Math.sin(t*.4+o.ph*2);
a=Math.min(1,a+o.g*.35);const s=o.r*7*(1+o.g*.9);ctx.globalAlpha=a;ctx.drawImage(SP[o.c],o.x-s/2,o.y-s/2,s,s)});ctx.globalAlpha=1}
size();build();
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{size();if(calm)requestAnimationFrame(frame)},120)});
document.addEventListener('visibilitychange',()=>{hid=document.hidden;last=0});
if(calm){requestAnimationFrame(frame)}else{
const set=(x,y)=>{px=x;py=y;act=true},off=()=>{act=false};
addEventListener('pointermove',e=>{if(e.isPrimary)set(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerdown',e=>{if(e.isPrimary)set(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')off()},{passive:true});
addEventListener('lostpointercapture',e=>{if(e.pointerType!=='mouse')off()},{passive:true});
['touchstart','touchmove'].forEach(n=>addEventListener(n,e=>{const t=e.touches[0];if(t)set(t.clientX,t.clientY)},{passive:true}));
['touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(!e.touches.length)off()},{passive:true}));
document.documentElement.addEventListener('mouseleave',off);addEventListener('blur',off);
requestAnimationFrame(frame)}})();

}
