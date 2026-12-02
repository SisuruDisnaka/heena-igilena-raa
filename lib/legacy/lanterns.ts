// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
const $ = (s: string) => document.querySelector(s) as any;

export function initLanterns(): void {
/* sky lanterns: one canvas, pre-rendered paper-lantern sprites, rise after the intro finishes */
(function(){
const sky=$('#sky'),H=$('#home'),cv=document.createElement('canvas'),ctx=cv.getContext('2d');cv.className='lant';cv.setAttribute('aria-hidden','true');sky.appendChild(cv);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function body(blur){const c=document.createElement('canvas');c.width=128;c.height=192;const g=c.getContext('2d');if(blur)g.filter='blur('+blur+'px)';
g.beginPath();g.moveTo(41,44);g.quadraticCurveTo(64,36,87,44);g.lineTo(83,138);g.quadraticCurveTo(64,146,45,138);g.closePath();
const lg=g.createLinearGradient(0,40,0,142);lg.addColorStop(0,'#b5561c');lg.addColorStop(.35,'#f08a2e');lg.addColorStop(.75,'#ffc067');lg.addColorStop(1,'#ffe3a0');g.fillStyle=lg;g.fill();
g.save();g.clip();const rg=g.createRadialGradient(64,128,2,64,120,62);rg.addColorStop(0,'rgba(255,250,215,.95)');rg.addColorStop(.4,'rgba(255,200,100,.5)');rg.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=rg;g.fillRect(0,0,128,192);
g.strokeStyle='rgba(120,50,10,.28)';g.lineWidth=1;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(64+i*9,40);g.lineTo(64+i*7.5,142);g.stroke()}
for(let y=62;y<140;y+=26){g.beginPath();g.moveTo(40,y);g.lineTo(88,y);g.stroke()}
const sg=g.createLinearGradient(40,0,88,0);sg.addColorStop(0,'rgba(90,30,5,.45)');sg.addColorStop(.3,'rgba(90,30,5,0)');sg.addColorStop(.7,'rgba(90,30,5,0)');sg.addColorStop(1,'rgba(90,30,5,.45)');g.fillStyle=sg;g.fillRect(0,0,128,192);g.restore();
g.strokeStyle='rgba(90,35,10,.8)';g.lineWidth=2;g.beginPath();g.moveTo(41,44);g.quadraticCurveTo(64,36,87,44);g.stroke();g.beginPath();g.moveTo(45,138);g.quadraticCurveTo(64,146,83,138);g.stroke();
const fg=g.createRadialGradient(64,142,0,64,142,12);fg.addColorStop(0,'rgba(255,255,230,1)');fg.addColorStop(.5,'rgba(255,210,110,.8)');fg.addColorStop(1,'rgba(255,160,50,0)');g.fillStyle=fg;g.fillRect(40,120,48,40);return c}
const SP=[body(0),body(1.1),body(2.2)],HALO=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,190,90,.6)');r.addColorStop(.35,'rgba(255,150,50,.22)');r.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return c})();
const mob=innerWidth<700,sm=innerWidth<640,N=sm?9:mob?7:14,L=[];let W=0,Hh=0,dpr=1,on=false,vis=true,last=0,t0=0;
const R=(a,b)=>a+Math.random()*(b-a);
function spawn(o,first){const d=Math.pow(Math.random(),.9),k=(sm?.72:mob?.8:1)*Math.min(1.25,Math.max(.75,Hh/800));
o.d=d;o.h=(24+d*66)*k;o.sp=(12+d*20)*(.8+Math.random()*.5)*Math.min(1.2,Hh/750);o.x=R(.04,.96)*W;if(sm){let best=-1;for(let n=0;n<7;n++){const c=(o.d>.45?(Math.random()<.5?R(.05,.3):R(.7,.95)):R(.06,.94))*W,m=L.reduce((a,q)=>q===o?a:Math.min(a,Math.abs(c-(q.x+q.tx))),1e9);if(m>best){best=m;o.x=c}}}o.amp=8+d*16;o.fr=R(.15,.38);o.ph=R(0,6.28);o.vx=R(-5,5)*(.5+d);o.rot=R(-.13,.13);o.rf=R(.2,.5);o.a=.38+d*.55;
o.y=first?Hh*R(.5,1.02):Hh+o.h*1.5;o.wait=first?R(.1,4):R(1,7);o.fi=first?0:1;o.tx=0;o.s=d>.66?0:d>.33?1:2}
function size(){W=H.clientWidth;Hh=H.clientHeight;if(!W||!Hh)return;dpr=Math.min(devicePixelRatio||1,mob?1.5:2);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr)}
function drawOne(o,t,al){const f=.92+.08*Math.sin(t*2.2+o.ph)+.03*Math.sin(t*5.1+o.ph*2),x=o.x+o.tx+Math.sin(t*o.fr+o.ph)*o.amp,s=o.h/104,a=al*o.a;
ctx.save();ctx.translate(x,o.y);ctx.rotate(o.rot+Math.sin(t*o.rf+o.ph)*.06);
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a*.8*f);const hs=o.h*2.3;ctx.drawImage(HALO,-hs/2,-hs*.5-o.h*.02,hs,hs);
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.min(1,a*(.78+.22*f));ctx.drawImage(SP[o.s],-64*s,-92*s,128*s,192*s);ctx.restore()}
function frame(now){requestAnimationFrame(frame);if(!vis||document.hidden){last=0;return}
if(!on){if(document.body.classList.contains('intro')&&now/1e3<3.3)return;on=true;t0=now}
const dt=Math.min(.05,(now-last)/1e3||.016);last=now;const t=now/1e3;
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);
L.forEach(o=>{if(o.wait>0){o.wait-=dt;return}if(o.fi<1)o.fi=Math.min(1,o.fi+dt/2.2);o.y-=o.sp*dt;o.tx+=o.vx*dt;
const top=o.h*2,fadeTop=Math.max(0,Math.min(1,(o.y+o.h)/(Hh*.16))),fadeIn=Math.min(1,(Hh+o.h*1.5-o.y)/(o.h*1.2+1));
if(o.y<-top){spawn(o,false);return}drawOne(o,t,fadeTop*fadeIn*o.fi)})}
size();for(let i=0;i<N;i++){const o={};spawn(o,true);L.push(o)}
new ResizeObserver(()=>{size()}).observe(H);new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(H);
if(calm){L.slice(0,mob?4:7).forEach((o,i)=>{o.y=Hh*(.18+.7*((i*.37)%1));o.wait=0;drawOne(o,0,1)})}else requestAnimationFrame(frame)})();

}
