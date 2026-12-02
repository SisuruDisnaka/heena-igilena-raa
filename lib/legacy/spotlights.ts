// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
import { themeRGB, themeRGBArray } from '@/lib/theme';
const $ = (s: string) => document.querySelector(s) as any;

export function initSpotlights(): void {
/* cinematic spotlights: one soft canvas, sprite-based volumetric beams that sweep, cross and converge on the moon */
(function(){
const sky=$('#sky'),H=$('#home'),mb=$('.moonbox'),cv=document.createElement('canvas'),ctx=cv.getContext('2d');
cv.className='beams';sky.appendChild(cv);$('.mlogo').src=document.querySelector('.logo img').src;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,intro0=document.body.classList.contains('intro'),D=Math.PI/180;
function beamSprite(rgb){const w=128,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
for(let r=0;r<h;r++){const t=(h-1-r)/h,hw=(.05+.45*t)*w,fall=Math.min(1,t*10)*Math.pow(1-t,1.1)*1.0;
for(let x=0;x<w;x++){const u=(x-w/2+.5)/hw,a=Math.exp(-u*u*5)*fall,i=(r*w+x)*4;d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=a*255}}
g.putImageData(im,0,0);return c}
function lampSprite(rgb){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.2,'rgba('+rgb+',.55)');r.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c}
const WARM=themeRGB('champ','255,243,217'),COOL=themeRGB('lilac','232,170,238');const SPR=[beamSprite(themeRGBArray('champ','255,243,217')),beamSprite(themeRGBArray('lilac','232,170,238'))],LAMP=[lampSprite(WARM),lampSprite(COOL)];
/* [srcX, srcY (fractions of hero, may be off-screen), moonBeam, baseDeg, ampDeg, speed, phase, length(xH), width(xLength), intensity, colour, focusRate] */
const DESK=[
[-.03,1.02,1,16,26,.17,0,1.45,.26,.60,0,.11],[.13,1.05,1,-12,22,.23,1.7,1.30,.20,.50,1,.14],
[1.03,1.02,1,-16,26,.19,3.1,1.45,.26,.60,1,.10],[.87,1.05,1,12,22,.25,4.4,1.30,.20,.50,0,.13],
[-.05,.55,0,62,18,.09,2.2,1.25,.34,.34,1,.07],[1.05,.50,0,-60,18,.08,5.0,1.25,.34,.34,0,.06],
[.50,1.08,0,0,24,.07,.8,1.20,.40,.24,1,.05],[.30,1.06,0,14,20,.12,3.8,1.30,.26,.34,0,.06],[.70,1.06,0,-14,20,.115,.5,1.30,.26,.34,1,.065]];
const MOB=[
[-.06,1.03,1,18,22,.20,0,1.15,.34,.58,0,.11],[1.06,1.03,1,-18,22,.22,2.4,1.15,.34,.58,1,.10],
[-.07,.64,1,10,18,.16,1.1,1.00,.30,.38,1,.08],[1.07,.62,1,-10,18,.17,3.6,1.00,.30,.38,0,.09],
[.22,1.06,0,16,12,.12,.6,1.00,.28,.26,1,.06],[.78,1.06,0,-16,12,.115,4.2,1.00,.28,.26,0,.065]];
let defs=DESK,on=[],W=0,Hh=0,q=.6,mx=0,my=0,lit=.3,vis=true,last=0,wm=1;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function layout(){W=H.clientWidth;Hh=H.clientHeight;if(!W||!Hh)return;q=W<640?.5:.6;cv.width=Math.round(W*q);cv.height=Math.round(Hh*q);
mx=mb.offsetLeft+mb.offsetWidth/2;my=mb.offsetTop+mb.offsetHeight/2;
const nd=W<640?MOB:W<1024?DESK.slice(0,7):DESK;wm=W<1024&&W>=640?1.15:1;if(nd!==defs||!on.length){defs=nd;on=defs.map(()=>on[0]*0||0)}
if(calm)draw(3,.016)}
function draw(t,dt){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.globalCompositeOperation='lighter';
const io=document.body.classList.contains('intro');let ls=0,ln=0;
defs.forEach((d,i)=>{const X=d[0]*W,Y=d[1]*Hh,aim=Math.atan2(mx-X,Y-my)/D;
let f=calm?.6:.5+.5*Math.sin(t*d[11]+d[6]*1.7);f=ease(f);
if(intro0&&!calm){const rel=ease((t-6.2)/3.5);f=f*rel+ease((t-3.4)/2.2)*(1-rel)}
const sw=d[3]+d[4]*(calm?0:Math.sin(t*d[5]+d[6]));
const ang=d[2]?aim+(1-f)*sw:sw+f*.3*(aim-sw),prox=d[2]?f:Math.max(0,1-Math.abs(ang-aim)/22);
const tg=(calm||!io||t>3.2+i*.22)?1:0;on[i]+=(tg-on[i])*Math.min(1,dt*(calm?20:.9));
const I=d[9]*(.55+.45*prox)*on[i];if(d[2]){ls+=prox*d[9]*on[i];ln+=d[9]}
if(I<.01)return;const L=d[7]*Hh,w=L*d[8]*wm*.74,a=ang*D,c=Math.cos(a)*q,s=Math.sin(a)*q;
ctx.setTransform(c,s,-s,c,X*q,Y*q);ctx.globalAlpha=Math.min(1,I);ctx.drawImage(SPR[d[10]],-w/2,-L,w,L);
ctx.globalAlpha=Math.min(1,I*.8);const z=Math.max(46,w*.15);ctx.drawImage(LAMP[d[10]],-z/2,-z/2,z,z)});
ctx.globalAlpha=1;lit+=((ln?ls/ln:0)-lit)*Math.min(1,dt*1.2);H.style.setProperty('--lit',lit.toFixed(3))}
function frame(now){requestAnimationFrame(frame);if(!vis||document.hidden){last=0;return}const dt=Math.min(.05,(now-last)/1e3||.016);last=now;draw(now/1e3,dt)}
new ResizeObserver(layout).observe(H);addEventListener('load',layout);layout();
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(H);
if(!calm)requestAnimationFrame(frame)})();

}
