// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
import type { GalleryItem } from "@/data/gallery";
const $ = (s: string) => document.querySelector(s) as any;

export function initGallery(G: GalleryItem[]): void {
  const lb = $("#lb");
  let gi = 0;
  function show(i) {
    gi = (i + G.length) % G.length;
    lb.querySelector("img").src = G[gi].src;
    lb.querySelector("img").alt = G[gi].alt;
    lb.querySelector("p").textContent = G[gi].caption || "";
    lb.classList.add("open");
  }
  $("#gal").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) show(+b.dataset.i);
  };
  $("#lbx").onclick = () => lb.classList.remove("open");
  $("#lbp").onclick = () => show(gi - 1);
  $("#lbn").onclick = () => show(gi + 1);
  addEventListener("keydown", (e) => {
    if (lb.classList.contains("open")) {
      if (e.key === "ArrowLeft") show(gi - 1);
      if (e.key === "ArrowRight") show(gi + 1);
    }
  });
  let tx = 0;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX));
  lb.addEventListener("touchend", (e) => {
    const d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 50) show(gi + (d < 0 ? 1 : -1));
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") lb.classList.remove("open");
  });
  /* previous-show gallery: pinned (native sticky) gallery that scales, pans and fills with colour, scrubbed directly by scroll position in both directions */
  (function () {
    const sec = $("#gallery"),
      run = $("#gx-run"),
      stick = $("#gx-stick"),
      view = $("#gx-view"),
      gal = $("#gal"),
      head = $(".gx-head"),
      cards = [...gal.querySelectorAll("button")];
    if (!cards.length) return;
    const mq = matchMedia("(prefers-reduced-motion:reduce)"),
      mob = matchMedia("(max-width:639px)"),
      side = matchMedia("(min-width:900px) and (min-aspect-ratio:23/20)"),
      cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
      ez = (x) => x * x * x * (x * (6 * x - 15) + 10);
    const R_ = cards.map((_, i) => (G[i] ? G[i].w / G[i].h : 1));
    let top0 = 0,
      range = 1,
      s0 = 0.5,
      tx = 0,
      ty = 0,
      D = [],
      tick = 0,
      last = -1,
      wc = "",
      calm = mq.matches,
      isSide = false,
      lw = 0,
      lh = 0;
    /* justified rows: every photo keeps its own aspect ratio (no cropping), DOM order untouched */
    function rows(n, W, g) {
      const tot = R_.reduce((a, b) => a + b, 0),
        t = tot / n,
        out = [];
      let cum = 0;
      R_.forEach((r, i) => {
        const k = Math.min(n - 1, Math.floor((cum + r / 2) / t));
        (out[k] = out[k] || []).push(i);
        cum += r;
      });
      const rs = out.filter(Boolean);
      let H = (rs.length - 1) * g;
      rs.forEach((r) => {
        const S = r.reduce((a, i) => a + R_[i], 0);
        r.h = (W - (r.length - 1) * g) / S;
        H += r.h;
      });
      return { rs, H };
    }
    function layout() {
      const vw = innerWidth;
      calm = mq.matches;
      isSide = side.matches;
      sec.classList.toggle("zg-s", calm);
      const gap = Math.round(cl(vw * 0.006, 4, 9)),
        N = cards.length;
      const availW = Math.min(
          (calm ? vw : view.clientWidth) - (vw < 700 ? 24 : 48),
          1500,
        ),
        Ha = calm ? innerHeight * 0.9 : view.clientHeight - 4;
      let best = null;
      for (let n = 1; n <= Math.min(N, 14); n++) {
        const o = rows(n, availW, gap),
          k = Math.min(1, Ha / o.H),
          st = k < 1 ? 1 : Math.min(1.18, Ha / o.H),
          sc = k * availW * k * o.H * st * (1 - (st - 1) * 0.5);
        if (!best || sc > best.sc) best = { n, k, st, sc };
      }
      const W = Math.floor(availW * best.k),
        o = rows(best.n, W, gap),
        st =
          best.k < 1
            ? 1
            : Math.min(
                best.st,
                Math.max(
                  1,
                  (Ha - (o.rs.length - 1) * gap) /
                    (o.H - (o.rs.length - 1) * gap),
                ),
              ),
        H =
          Math.ceil(o.H - (o.rs.length - 1) * gap) * 0 +
          Math.ceil(
            o.rs.reduce((a, r) => a + r.h * st, 0) + (o.rs.length - 1) * gap,
          );
      gal.style.width = W + "px";
      gal.style.height = H + "px";
      const cx = [],
        cy = [];
      let y = 0;
      o.rs.forEach((r) => {
        let x = 0;
        r.forEach((i) => {
          const w = r.h * R_[i],
            c = cards[i];
          c.style.left = x.toFixed(2) + "px";
          c.style.top = y.toFixed(2) + "px";
          c.style.width = w.toFixed(2) + "px";
          c.style.height = (r.h * st).toFixed(2) + "px";
          cx[i] = x + w / 2;
          cy[i] = y + (r.h * st) / 2;
          x += w + gap;
        });
        y += r.h * st + gap;
      });
      const hd = Math.hypot(W / 2, H / 2);
      D = cards.map((c, i) =>
        cl(Math.hypot(cx[i] - W / 2, cy[i] - H / 2) / hd),
      );
      if (calm) {
        run.style.height = "";
        gal.style.transform = "";
        gal.style.willChange = "";
        head.style.opacity = "";
        head.style.transform = "";
        cards.forEach((c) => (c.firstChild.style.filter = ""));
        return;
      }
      /* composition at the start: left = heading, right = small gallery (stacked on narrow / portrait screens) */
      const vcw = view.clientWidth,
        vch = view.clientHeight;
      if (isSide) {
        const pad = head.offsetLeft,
          l = head.offsetLeft + head.offsetWidth + Math.max(24, vw * 0.03),
          rw = Math.max(160, vw - pad - l);
        s0 = cl(Math.min(rw / W, (vch * 0.64) / H, 0.6), 0.25, 0.9);
        tx = l + rw / 2 - vcw / 2;
        ty = 0;
      } else {
        const t = head.offsetTop + head.offsetHeight + 18,
          bt = stick.clientHeight - 22,
          rh = Math.max(120, bt - t);
        s0 = cl(Math.min((vcw - 32) / W, rh / H, 0.7), 0.25, 0.9);
        tx = 0;
        ty = t + rh / 2 - (view.offsetTop + vch / 2);
      }
      /* pinned scroll length in viewport heights; phones (<640px) use a shorter track so the expansion completes in about one screen of finger-scrolling */
      run.style.height =
        stick.clientHeight * (isSide ? 4.6 : mob.matches ? 2.3 : 4.2) + "px";
      top0 = run.getBoundingClientRect().top + scrollY;
      range = Math.max(1, run.offsetHeight - stick.clientHeight);
      last = -1;
      update();
    }
    function update() {
      if (calm) return;
      const y = scrollY;
      if (y === last) return;
      last = y;
      const p = cl((y - top0) / range),
        q = cl((p - 0.05) / 0.8),
        e = ez(q),
        m = ez(
          cl(q * 1.18),
        ); /* position settles a touch before scale: a camera-pan feel */
      gal.style.transform =
        "translate3d(" +
        (tx * (1 - m)).toFixed(1) +
        "px," +
        (ty * (1 - m)).toFixed(1) +
        "px,0) scale(" +
        (s0 + (1 - s0) * e).toFixed(4) +
        ")";
      const w = p > 0 && p < 1 ? "transform" : "";
      if (w !== wc) {
        wc = w;
        gal.style.willChange = w || "auto";
      }
      const f = ez(cl((q - 0.03) / 0.5));
      head.style.opacity = (1 - f).toFixed(3);
      head.style.transform =
        "translate3d(" +
        (isSide
          ? (-70 * f).toFixed(1) + "px,0"
          : "0," + (-28 * f).toFixed(1) + "px") +
        ",0)";
      head.style.pointerEvents = f > 0.6 ? "none" : "";
      const cq = cl(q);
      cards.forEach((c, i) => {
        const k = ez(cl(cq * 1.3 - 0.3 * D[i]));
        c.firstChild.style.filter =
          k >= 1 ? "none" : "grayscale(" + ((1 - k) * 100).toFixed(1) + "%)";
      });
    }
    function req() {
      if (tick) return;
      tick = requestAnimationFrame(() => {
        tick = 0;
        update();
      });
    }
    addEventListener("scroll", req, { passive: true });
    let rt;
    const rl = () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        /* ignore mobile address-bar height jitter */ if (
          innerWidth === lw &&
          Math.abs(innerHeight - lh) < 150 &&
          !calm
        )
          return;
        lw = innerWidth;
        lh = innerHeight;
        layout();
      }, 120);
    };
    addEventListener("resize", rl);
    addEventListener("load", () => {
      lw = innerWidth;
      lh = innerHeight;
      layout();
    });
    mq.addEventListener && mq.addEventListener("change", layout);
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(layout);
    lw = innerWidth;
    lh = innerHeight;
    layout();
  })();
}
