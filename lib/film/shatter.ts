/* Film section: scroll-scrubbed full-screen expansion and glass-shatter transition.
 *
 * Scroll timeline inside #fm-run (V = height of the sticky stage, one screen):
 *   A  expand   the card grows into a full-viewport frame, the heading fades away
 *   B  hold     full-screen playback with the "scroll to explore" cue
 *   C  shatter  five gradual stages: cracks race out from an impact point and grow more visible; the shards loosen;
 *               a break wave sends them tilting, spinning and flying apart from the centre outward; the last edge
 *               pieces clear and the next section is revealed (it scrolls up underneath: the run overlaps it by V)
 *               Desktop gets a longer shatter for fine control; mobile a shorter one with a scroll stop at each stage,
 *               so a single flick advances one stage instead of finishing the effect
 * The shards are drawn with WebGL and textured with the live <video> frame, so the film keeps playing on the glass.
 * Reduced motion: no pinning at all (CSS keeps the original inline layout and this module stays idle).
 * No WebGL: phase C falls back to a soft fade. */

import { themeRGBArray } from '@/lib/theme';

type Opts = {
  section: HTMLElement; run: HTMLElement; stick: HTMLElement; head: HTMLElement; stage: HTMLElement; frame: HTMLElement;
  video: HTMLVideoElement; poster: HTMLImageElement; bg: HTMLCanvasElement; canvas: HTMLCanvasElement; cue: HTMLElement;
  onGone: (gone: boolean) => void;
};

/* Phase lengths in screens. Keep in sync with #fm-run height in globals.css: 1 (stage) + A + B + C. */
const PHASES = { desk: { a: 0.8, b: 0.6, c: 1.4 }, mob: { a: 0.6, b: 0.45, c: 0.8 } };
/** Mobile scroll stops (shatter progress): full screen, cracks spread, break wave under way, last pieces, revealed. */
const MOB_STOPS = [0, 0.3, 0.52, 0.74, 1];
/** Shatter progress at which every shard has left; from here the film counts as scrolled away. */
const GONE_AT = 0.95;

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ez = (x: number) => x * x * x * (x * (6 * x - 15) + 10);

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

type Pt = [number, number];
type Shard = {
  cx: number; cy: number; v: Pt[]; h: number[]; cw: number[]; R: number; dn: number;
  dx: number; dy: number; D: number; zf: number; ux: number; uy: number; ang: number; rz: number;
  crackAt: number; delay: number; dur: number;
};

/* ---------- glass layout: polar-jittered sites -> Voronoi cells (convex polygons) ---------- */
function clipHalf(poly: Pt[], mx: number, my: number, nx: number, ny: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
    if (da <= 0) out.push(a);
    if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function buildShards(W: number, H: number, mob: boolean): Shard[] {
  const r = rng(2026);
  const ix = W * (mob ? 0.5 : 0.56), iy = H * (mob ? 0.47 : 0.44);
  const sites: Pt[] = [[ix, iy]];
  /* rings grow geometrically from the impact (tiny splinters near it, broad panes at the edges) and are stretched to the
     screen's aspect, so portrait phones get tall shards instead of a circle of tiny ones in the middle */
  const rings = mob ? [0.05, 0.085, 0.135, 0.21, 0.31, 0.45, 0.64, 0.9] : [0.03, 0.05, 0.08, 0.125, 0.19, 0.28, 0.4, 0.56, 0.78, 1.05];
  const per = mob ? 8 : 13;
  rings.forEach((rad, k) => {
    const n = per + (k > rings.length / 2 ? (mob ? 1 : 2) : 0), off = r() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const th = off + ((i + (r() - 0.5) * 0.6) / n) * Math.PI * 2, rr = rad * (1 + (r() - 0.5) * 0.35);
      sites.push([ix + Math.cos(th) * rr * W * 0.75, iy + Math.sin(th) * rr * H * 0.75]);
    }
  });
  for (let i = 0; i < (mob ? 6 : 14); i++) sites.push([r() * W, r() * H]);

  const maxD = Math.max(Math.hypot(ix, iy), Math.hypot(W - ix, iy), Math.hypot(ix, H - iy), Math.hypot(W - ix, H - iy));
  const diag = Math.hypot(W, H), out: Shard[] = [];
  sites.forEach((s, i) => {
    let poly: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
    for (let j = 0; j < sites.length && poly.length; j++) {
      if (j === i) continue;
      const o = sites[j];
      poly = clipHalf(poly, (s[0] + o[0]) / 2, (s[1] + o[1]) / 2, o[0] - s[0], o[1] - s[1]);
    }
    if (poly.length < 3) return;
    let area = 0, cx = 0, cy = 0;
    poly.forEach((p) => { cx += p[0]; cy += p[1]; });
    cx /= poly.length; cy /= poly.length;
    for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (Math.abs(area) / 2 < 40) return;
    const h: number[] = [], cw: number[] = [];
    let R = 1;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1;
      h.push(Math.abs(ex * (cy - a[1]) - ey * (cx - a[0])) / L);
      cw.push(0.35 + 0.65 * r()); // each crack catches the light differently
      R = Math.max(R, Math.hypot(a[0] - cx, a[1] - cy));
    }
    const dn = cl(Math.hypot(cx - ix, cy - iy) / maxD);
    let ang0 = Math.atan2(cy - iy, cx - ix);
    if (Math.hypot(cx - ix, cy - iy) < 4) ang0 = r() * Math.PI * 2;
    ang0 += (r() - 0.5) * 0.5;
    const ax = r() * Math.PI * 2, q = r();
    out.push({
      cx, cy, v: poly, h, cw: cw.map((w) => w * (1 - 0.45 * dn)), R, dn,
      dx: Math.cos(ang0), dy: Math.sin(ang0),
      D: diag * (0.45 + 0.45 * r()) * (0.75 + 0.5 * (1 - dn)) * 0.55, // travel paced so shards stay in view while the wave spreads
      zf: q < 0.78 ? 220 + 620 * r() : -180 - 220 * r(),
      ux: Math.cos(ax), uy: Math.sin(ax), ang: (0.7 + 1.9 * r()) * (r() < 0.5 ? -1 : 1), rz: (r() - 0.5) * 2.2,
      crackAt: 0.02 + 0.26 * Math.pow(dn, 0.8), delay: 0.3 + 0.48 * dn + 0.03 * r(), dur: 0.2 + 0.03 * r(),
    });
  });
  return out;
}

/* ---------- WebGL renderer ---------- */
const VS = `attribute vec4 a_pos;attribute vec2 a_src;attribute float a_d;attribute vec4 a_f;attribute vec3 a_s;attribute float a_e;
varying vec2 v_src;varying float v_d;varying vec4 v_f;varying vec3 v_s;varying float v_e;
void main(){v_src=a_src;v_d=a_d;v_f=a_f;v_s=a_s;v_e=a_e;gl_Position=a_pos;}`;
/* base(): recreates exactly what the DOM frame shows: the contained video, the dark (desktop) or blurred-video (mobile)
   surround, and the veil gradient (playing or paused variant). v_f = (light, alpha, crack, separation), v_s = (spec,
   local xy), v_e = how much this triangle's outer edge faces the light (bevel highlight vs shadowed edge). */
const FS = `precision mediump float;
uniform sampler2D u_vid;uniform sampler2D u_bg;uniform vec4 u_rect;uniform vec2 u_size;uniform vec2 u_bgTex;
uniform float u_mode;uniform float u_hasVid;uniform float u_shadow;uniform float u_paused;uniform vec3 u_dark;uniform vec3 u_ink;
varying vec2 v_src;varying float v_d;varying vec4 v_f;varying vec3 v_s;varying float v_e;
vec3 base(vec2 p){
  vec2 uv=(p-u_rect.xy)/u_rect.zw;vec3 c;vec3 dark=u_dark;
  if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.){c=u_hasVid>.5?texture2D(u_vid,uv).rgb:dark;}
  else if(u_mode>.5){
    vec2 b0=-.08*u_size,bs=1.16*u_size,q=(p-b0)/bs;float ba=bs.x/bs.y,ta=16./9.;vec2 t=q;
    if(ba<ta)t.x=.5+(q.x-.5)*ba/ta;else t.y=.5+(q.y-.5)*ta/ba;
    vec3 acc=vec3(0.);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)acc+=texture2D(u_bg,t+vec2(float(i),float(j))*u_bgTex*1.4).rgb;
    c=mix(acc/9.,dark,.5);
  }else c=dark;
  vec3 ink=u_ink;float y=p.y/u_size.y;
  if(u_paused>.5){
    c=mix(c,ink,y>.6?.85*(y-.6)/.4:0.);
    float r=clamp(length((p/u_size-.5)*2.)/1.41421,0.,1.);
    return mix(c,ink,mix(.15,.6,r));
  }
  float va=y<.28?.35*(1.-y/.28):(y>.62?.85*(y-.62)/.38:0.);
  return mix(c,ink,va);
}
void main(){
  float a=v_f.y;
  if(u_shadow>.5){gl_FragColor=vec4(0.,0.,0.,1.)*(.34*a*v_f.w);return;}
  vec3 c=base(v_src);
  float core=1.-smoothstep(.2,.85,v_d),halo=1.-smoothstep(.85,2.3,v_d);
  c=mix(c,c*.6,halo*v_f.z*.5);
  c=mix(c,vec3(1.,.97,.9),core*v_f.z*.85);
  float rim=(1.-smoothstep(0.,3.4,v_d))*v_f.w;
  c=v_e>0.?c+rim*v_e*vec3(.55,.51,.45):mix(c,c*.35,rim*-v_e);
  c+=rim*.08;
  c*=v_f.x;
  c+=v_s.x*smoothstep(-1.,1.,dot(v_s.yz,vec2(-.6,-.8)))*vec3(1.,.96,.88);
  gl_FragColor=vec4(c*a,a);
}`;
const STRIDE = 15; // pos4 src2 d1 f4 s3 e1

type Renderer = { draw: (s: number) => void; resize: (W: number, H: number, dpr: number) => void; setLayout: (sh: Shard[], rect: number[], mob: boolean) => void; dispose: () => void; lost: () => boolean };

function createRenderer(canvas: HTMLCanvasElement, video: HTMLVideoElement, poster: HTMLImageElement, bg: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  ([['a_pos', 4, 0], ['a_src', 2, 4], ['a_d', 1, 6], ['a_f', 4, 7], ['a_s', 3, 11], ['a_e', 1, 14]] as [string, number, number][]).forEach(([n, size, off]) => {
    const loc = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, off * 4);
  });
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uRect = U('u_rect'), uSize = U('u_size'), uBgTex = U('u_bgTex'), uMode = U('u_mode'), uHas = U('u_hasVid'), uShadow = U('u_shadow'), uPaused = U('u_paused');
  gl.uniform1i(U('u_vid'), 0); gl.uniform1i(U('u_bg'), 1);
  /* frame background and veil tones, from the same theme tokens the DOM frame uses, so the hand-off stays seamless */
  const rgb = (n: string, f: string) => themeRGBArray(n, f).map((x) => x / 255) as [number, number, number];
  gl.uniform3f(U('u_dark'), ...rgb('deep', '11,1,14')); gl.uniform3f(U('u_ink'), ...rgb('night', '18,2,22'));
  const tex = (unit: number) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...themeRGBArray('deep', '11,1,14'), 255]));
    return t;
  };
  const tVid = tex(0), tBg = tex(1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

  let isLost = false;
  const onLost = (e: Event) => { e.preventDefault(); isLost = true; };
  canvas.addEventListener('webglcontextlost', onLost);

  let W = 1, H = 1, shards: Shard[] = [], rect = [0, 0, 1, 1], mob = false, data = new Float32Array(0), hasVid = false;
  const order: number[] = [];
  const L = [-0.35, -0.55, 0.76], Ln = Math.hypot(L[0], L[1], L[2]);
  L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
  const L2 = Math.hypot(L[0], L[1]), Lx = L[0] / L2, Ly = L[1] / L2; // screen direction pointing toward the light

  function upload() {
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, tVid);
    try {
      if (video.readyState >= 2) { gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, video); hasVid = true; }
      else if (poster.complete && poster.naturalWidth) { gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, poster); hasVid = true; }
    } catch { /* frame not ready yet: keep the previous texture */ }
    if (mob) {
      gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, tBg);
      try { gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, bg); } catch { /* ignore */ }
    }
  }

  function draw(s: number) {
    if (isLost) return;
    upload();
    const f = 1.25 * Math.max(W, H), ccx = W / 2, ccy = H / 2;
    let nTri = 0;
    shards.forEach((sh) => { nTri += sh.v.length; });
    const need = nTri * 3 * 2 * STRIDE;
    if (data.length < need) data = new Float32Array(need);
    /* per-shard state, then paint far-to-near so shards flying at the camera stay on top */
    const st = shards.map((sh) => {
      const t = cl((s - sh.delay) / sh.dur);
      const sep = ss(0, 0.12, t);
      const push = ss(0, 1, cl((s - sh.crackAt) / Math.max(0.01, sh.delay - sh.crackAt))) * 2.4; // shards loosen before breaking
      const mv = sh.D * (0.1 * (1 - Math.pow(1 - t, 3)) + 0.9 * Math.pow(t, 2.2));
      const tx = sh.dx * (mv + push), ty = sh.dy * (mv + push) + 0.22 * H * t * t, tz = sh.zf * (0.2 * t + 0.8 * t * t);
      const th = sh.ang * (0.25 * t + 0.75 * t * t), ph = sh.rz * t;
      const c = Math.cos(th), sn = Math.sin(th), k = 1 - c, ux = sh.ux, uy = sh.uy;
      const r00 = c + ux * ux * k, r01 = ux * uy * k, r02 = uy * sn, r10 = ux * uy * k, r11 = c + uy * uy * k, r12 = -ux * sn, r20 = -uy * sn, r21 = ux * sn, r22 = c;
      const cz = Math.cos(ph), sz = Math.sin(ph);
      const m = [cz * r00 - sz * r10, cz * r01 - sz * r11, cz * r02 - sz * r12, sz * r00 + cz * r10, sz * r01 + cz * r11, sz * r02 + cz * r12, r20, r21, r22];
      const nx = m[2], ny = m[5], nz = m[8], nl = nx * L[0] + ny * L[1] + nz * L[2];
      const light = cl(1 + 0.5 * (nl - L[2]), 0.5, 1.3);
      const rz2 = 2 * nl * nz - L[2], spec = Math.pow(Math.max(0, rz2), 28) * 0.85 * sep;
      const alpha = 1 - ss(0.6, 1, t), crack = ss(sh.crackAt, sh.crackAt + 0.05, s) * (0.55 + 0.45 * ss(0.05, 0.38, s)) * (1 - sep); // cracks spread, then deepen
      return { sh, t, sep, tx, ty, tz, m, light, spec, alpha, crack };
    });
    order.length = 0;
    st.forEach((_, i) => { if (st[i].alpha > 0.002) order.push(i); });
    order.sort((a, b) => st[a].tz - st[b].tz);
    let o = 0;
    const put = (x: number, y: number, z: number, sx: number, sy: number, d: number, e: (typeof st)[number], lx: number, ly: number, shadow: boolean, face: number, ck: number) => {
      const kk = f / (f - Math.min(z, f * 0.8));
      let X = ccx + (x - ccx) * kk, Y = ccy + (y - ccy) * kk;
      if (shadow) { X += e.sep * (8 + Math.max(0, e.tz) * 0.05); Y += e.sep * (12 + Math.max(0, e.tz) * 0.08); }
      const w = 1 / kk;
      data[o++] = (X / W * 2 - 1) * w; data[o++] = (1 - Y / H * 2) * w; data[o++] = 0; data[o++] = w;
      data[o++] = sx; data[o++] = sy; data[o++] = d;
      data[o++] = e.light; data[o++] = e.alpha; data[o++] = ck; data[o++] = e.sep;
      data[o++] = e.spec; data[o++] = lx; data[o++] = ly; data[o++] = face;
    };
    const emit = (shadow: boolean) => {
      for (const i of order) {
        const e = st[i], sh = e.sh;
        if (shadow && e.sep < 0.01) continue;
        const m = e.m, cxp = sh.cx + e.tx, cyp = sh.cy + e.ty;
        const P = sh.v.map((p) => { const rx = p[0] - sh.cx, ry = p[1] - sh.cy; return [cxp + m[0] * rx + m[1] * ry, cyp + m[3] * rx + m[4] * ry, e.tz + m[6] * rx + m[7] * ry]; });
        for (let k = 0; k < sh.v.length; k++) {
          const k2 = (k + 1) % sh.v.length, a = sh.v[k], b = sh.v[k2];
          /* outward normal of this edge, turned with the shard's spin, against the light coming from the upper left */
          const ex = b[0] - a[0], ey = b[1] - a[1], el = Math.hypot(ex, ey) || 1, nx0 = ey / el, ny0 = -ex / el;
          const face = cl((m[0] * nx0 + m[1] * ny0) * Lx + (m[3] * nx0 + m[4] * ny0) * Ly, -1, 1);
          const ck = e.crack * sh.cw[k];
          put(cxp, cyp, e.tz, sh.cx, sh.cy, sh.h[k], e, 0, 0, shadow, face, ck);
          put(P[k][0], P[k][1], P[k][2], a[0], a[1], 0, e, (a[0] - sh.cx) / sh.R, (a[1] - sh.cy) / sh.R, shadow, face, ck);
          put(P[k2][0], P[k2][1], P[k2][2], b[0], b[1], 0, e, (b[0] - sh.cx) / sh.R, (b[1] - sh.cy) / sh.R, shadow, face, ck);
        }
      }
    };
    emit(true);
    const nShadow = o / STRIDE;
    emit(false);
    const nAll = o / STRIDE;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
    gl!.bufferData(gl!.ARRAY_BUFFER, data.subarray(0, o), gl!.DYNAMIC_DRAW);
    gl!.uniform4f(uRect, rect[0], rect[1], rect[2], rect[3]);
    gl!.uniform2f(uSize, W, H);
    gl!.uniform2f(uBgTex, 1 / bg.width, 1 / bg.height);
    gl!.uniform1f(uMode, mob ? 1 : 0);
    gl!.uniform1f(uHas, hasVid ? 1 : 0);
    gl!.uniform1f(uPaused, video.paused ? 1 : 0);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, tVid);
    gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, tBg);
    if (nShadow) { gl!.uniform1f(uShadow, 1); gl!.drawArrays(gl!.TRIANGLES, 0, nShadow); }
    gl!.uniform1f(uShadow, 0); gl!.drawArrays(gl!.TRIANGLES, nShadow, nAll - nShadow);
  }

  return {
    draw,
    resize(w, h, dpr) { W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); },
    setLayout(sh, r, m) { shards = sh; rect = r; mob = m; },
    lost: () => isLost,
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.deleteBuffer(buf); gl.deleteTexture(tVid); gl.deleteTexture(tBg); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/* ---------- controller ---------- */
export function initFilmShatter(o: Opts): () => void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobQ = matchMedia('(max-width: 639px)');
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
  o.stick.appendChild(probe);
  const bgx = o.bg.getContext('2d');

  let alive = true, raf = 0, active = false, mob = false, gone = false, glDead = false, layoutDone = false;
  let W = 0, V = 0, Hf = 0, runTop = 0, A = 1, B = 1, C = 1, sx = 0, sy = 0, sw = 0, sh = 0;
  const stops: HTMLElement[] = [];
  let s = 0, a = 0, bgTick = 0, lw = 0, lh = 0, shardsFor = '';
  let ren: Renderer | null = null;

  const clearInline = () => {
    [o.frame, o.head, o.stage, o.cue, o.canvas].forEach((el) => el.removeAttribute('style'));
  };

  function videoRect(): number[] {
    /* where the contained picture sits inside the frame at full screen */
    const fr = o.frame.getBoundingClientRect(), vr = o.video.getBoundingClientRect();
    const vw = o.video.videoWidth || 1920, vh = o.video.videoHeight || 1080, k = Math.min(vr.width / vw, vr.height / vh);
    const w = vw * k, h = vh * k;
    return [vr.left - fr.left + (vr.width - w) / 2, vr.top - fr.top + (vr.height - h) / 2, w, h];
  }

  function layout() {
    if (!alive) return;
    if (reduced.matches) { active = false; clearInline(); stop(); stops.forEach((el) => el.remove()); stops.length = 0; if (gone) { gone = false; o.onGone(false); } return; }
    active = true;
    mob = mobQ.matches;
    lw = innerWidth; lh = innerHeight;
    o.frame.removeAttribute('style'); o.stage.style.width = '';
    W = o.stick.clientWidth; V = o.stick.clientHeight; Hf = Math.max(V, probe.offsetHeight);
    /* card size at rest: as wide as the column, but short enough that heading + card fit in one screen */
    const natural = o.stage.offsetWidth, fit = Math.max(200, (V - o.stage.offsetTop - 28) * 16 / 9);
    o.stage.style.width = Math.min(natural, fit) + 'px';
    sx = o.stage.offsetLeft; sy = o.stage.offsetTop; sw = o.stage.offsetWidth; sh = o.stage.offsetHeight;
    runTop = o.run.getBoundingClientRect().top + scrollY;
    const ph = mob ? PHASES.mob : PHASES.desk;
    A = ph.a * V; B = ph.b * V; C = ph.c * V;
    /* mobile: scroll-snap stops at the shatter stages (positioned for the root's scroll-padding-top) */
    stops.forEach((el) => el.remove()); stops.length = 0;
    if (mob) {
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      MOB_STOPS.forEach((k) => {
        const el = document.createElement('i');
        el.className = 'fm-snap'; el.setAttribute('aria-hidden', 'true');
        el.style.top = (A + B + k * C + pad).toFixed(1) + 'px';
        o.run.appendChild(el); stops.push(el);
      });
    }
    o.canvas.style.height = Hf + 'px';
    layoutDone = true; shardsFor = '';
    update(true);
  }

  function ensureRenderer(): Renderer | null {
    if (glDead) return null;
    if (ren && ren.lost()) { ren.dispose(); ren = null; glDead = true; return null; }
    if (!ren) { ren = createRenderer(o.canvas, o.video, o.poster, o.bg); if (!ren) { glDead = true; return null; } }
    const key = W + 'x' + Hf + (mob ? 'm' : 'd');
    if (shardsFor !== key) {
      ren.resize(W, Hf, Math.min(devicePixelRatio || 1, mob ? 2 : 1.5));
      ren.setLayout(buildShards(W, Hf, mob), videoRect(), mob);
      shardsFor = key;
    }
    return ren;
  }

  function drawBg() {
    if (!bgx) return;
    const src: CanvasImageSource | null = o.video.readyState >= 2 ? o.video : o.poster.complete && o.poster.naturalWidth ? o.poster : null;
    if (src) try { bgx.drawImage(src, 0, 0, o.bg.width, o.bg.height); } catch { /* ignore */ }
  }

  function update(force = false) {
    if (!active || !layoutDone) return;
    const y = scrollY - runTop;
    const na = cl(y / A), ns = cl((y - A - B) / C);
    if (!force && na === a && ns === s && !needsLoop()) return;
    a = na; s = ns;
    const e = ez(a);
    /* A: card -> full viewport (left/top relative to the stage box, which stays where the card rests) */
    const fs = o.frame.style;
    fs.left = (-sx * e).toFixed(2) + 'px'; fs.top = (-sy * e).toFixed(2) + 'px';
    fs.width = (sw + (W - sw) * e).toFixed(2) + 'px'; fs.height = (sh + (Hf - sh) * e).toFixed(2) + 'px';
    fs.setProperty('--fs', e.toFixed(4)); fs.setProperty('--fx', ((Hf - V) * e).toFixed(1) + 'px');
    o.stage.style.setProperty('--fg', (1 - e).toFixed(3));
    const hf = ez(cl(a / 0.55));
    o.head.style.opacity = (1 - hf).toFixed(3);
    o.head.style.transform = `translate3d(0,${(-24 * hf).toFixed(1)}px,0)`;
    o.cue.style.opacity = (ss(0.82, 1, a) * (1 - ss(0, 0.1, s))).toFixed(3);

    /* C: shatter */
    const r = s > 0 && s < 1 ? ensureRenderer() : null;
    if (s <= 0) {
      o.canvas.style.display = 'none'; fs.opacity = ''; fs.transform = ''; fs.pointerEvents = '';
    } else if (s >= 1) {
      o.canvas.style.display = 'none'; fs.opacity = '0'; fs.transform = ''; fs.pointerEvents = 'none';
    } else if (r) {
      o.canvas.style.display = 'block'; o.canvas.style.opacity = ss(0, 0.04, s).toFixed(3);
      fs.opacity = s > 0.12 ? '0' : ''; fs.pointerEvents = 'none'; fs.transform = '';
      r.draw(s);
    } else {
      /* no WebGL (or finished): soft fade instead of shards */
      o.canvas.style.display = 'none';
      fs.opacity = s >= 1 ? '0' : (1 - ss(0.05, 0.7, s)).toFixed(3); fs.transform = `scale(${(1 + 0.05 * ss(0, 0.7, s)).toFixed(4)})`;
      fs.pointerEvents = s > 0.02 ? 'none' : '';
    }
    if (mob && e > 0 && s < 1 && (bgTick++ % 3 === 0 || force)) drawBg();

    const g = s >= GONE_AT;
    if (g !== gone) { gone = g; o.onGone(g); }
    if (needsLoop()) loop(); else stop();
  }

  /* keep drawing while the film is moving on screen (glass phase, or the mobile blurred backdrop) */
  const needsLoop = () => active && !o.video.paused && ((s > 0 && s < 1) || (mob && a > 0 && s < 1));
  function loop() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (alive) update(true); }); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (alive) update(); }); };
  let rt = 0;
  const onResize = () => {
    clearTimeout(rt);
    /* ignore mobile address-bar show/hide (height-only jitter); the frame already extends to the large viewport */
    rt = window.setTimeout(() => { if (active && innerWidth === lw && Math.abs(innerHeight - lh) < 150) return; layout(); }, 120);
  };
  const onPlay = () => update(true);
  const onLoad = () => layout();

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('load', onLoad);
  reduced.addEventListener?.('change', layout);
  mobQ.addEventListener?.('change', layout);
  o.video.addEventListener('playing', onPlay);
  o.video.addEventListener('seeked', onPlay);
  o.video.addEventListener('loadeddata', onPlay);
  document.fonts?.ready.then(() => alive && layout());
  layout();

  return () => {
    alive = false; stop(); clearTimeout(rt);
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    removeEventListener('load', onLoad);
    reduced.removeEventListener?.('change', layout);
    mobQ.removeEventListener?.('change', layout);
    o.video.removeEventListener('playing', onPlay);
    o.video.removeEventListener('seeked', onPlay);
    o.video.removeEventListener('loadeddata', onPlay);
    ren?.dispose(); ren = null;
    probe.remove(); clearInline();
    stops.forEach((el) => el.remove());
  };
}
