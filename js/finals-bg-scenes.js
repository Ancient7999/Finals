/* Animated backgrounds for the four unlockable skins (Settings → Backgrounds).
   One canvas, one requestAnimationFrame loop; FinalsBg starts/stops it.
   Each scene is a different composition, palette and kind of motion.
   Bubbles and Orbit are separate engines in finals-bg-bubbles.js / finals-bg-orbit.js. */
(function (global) {
  'use strict';

  var canvas = null, ctx = null, running = false, raf = 0;
  var currentId = null, scene = null, W = 0, H = 0, dpr = 1;
  var elapsed = 0, last = 0, resizeTimer = 0, staticDrawn = false;
  var motion = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var glows = {};

  function rand(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smoothstep(a, b, x) {
    var v = clamp((x - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function hash(x, y, seed) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  function vnoise(x, y, seed) {
    var x0 = Math.floor(x), y0 = Math.floor(y);
    var fx = x - x0, fy = y - y0;
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    var a = hash(x0, y0, seed), b = hash(x0 + 1, y0, seed);
    var c = hash(x0, y0 + 1, seed), d = hash(x0 + 1, y0 + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, seed, oct) {
    var amp = 0.5, f = 1, sum = 0, norm = 0;
    for (var i = 0; i < oct; i++) {
      sum += amp * vnoise(x * f + i * 1.7, y * f + i * 2.3, seed + i * 17);
      norm += amp;
      amp *= 0.5;
      f *= 2.02;
    }
    return sum / norm;
  }

  function makeStars(rnd, n, warm) {
    var out = [], pal = warm ? [[253, 230, 138], [254, 243, 199], [226, 232, 240]] : [[226, 232, 240], [191, 219, 254], [165, 243, 252]];
    for (var i = 0; i < n; i++) {
      out.push({
        x: rnd(), y: rnd(), r: 0.45 + rnd() * 1.15, a: 0.25 + rnd() * 0.55,
        sp: 0.5 + rnd() * 2.3, ph: rnd() * 6.283, c: pal[Math.floor(rnd() * pal.length)]
      });
    }
    return out;
  }
  function drawStars(t, stars, topFrac) {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.fillStyle = rgba(s.c, s.a * (0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph))));
      var x = s.x * W, y = s.y * H * (topFrac || 1);
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, 6.2832);
      ctx.fill();
    }
  }
  function halo(x, y, r, c, a, comp) {
    if (r <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(c, a));
    g.addColorStop(0.45, rgba(c, a * 0.42));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    if (comp) ctx.globalCompositeOperation = comp;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function motes(list, t) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      var y = ((m.y - t * m.sp) % 1 + 1) % 1;
      var x = m.x + Math.sin(t * m.sw + m.ph) * m.drift;
      x = ((x % 1) + 1) % 1;
      ctx.fillStyle = rgba(m.c, m.a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * m.tw + m.ph))));
      ctx.beginPath();
      ctx.arc(x * W, y * H, m.r, 0, 6.2832);
      ctx.fill();
    }
  }

  /* ---------- Accent palette: every scene follows Settings → Accent Color ---------- */
  function partyTint(c, f) {
    return [Math.round(c[0] + (255 - c[0]) * f), Math.round(c[1] + (255 - c[1]) * f), Math.round(c[2] + (255 - c[2]) * f)];
  }
  function partyShade(c, f) {
    return [Math.round(c[0] * (1 - f)), Math.round(c[1] * (1 - f)), Math.round(c[2] * (1 - f))];
  }
  function partyHue(c, deg) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    h = ((h + deg) % 360 + 360) % 360;
    function f(n) {
      var k = (n + h / 30) % 12;
      var a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    }
    return [f(0), f(8), f(4)];
  }
  function readAccent() {
    var rs = null;
    try { if (typeof getComputedStyle === 'function') rs = getComputedStyle(document.documentElement); } catch (e) {}
    function v(name, def) {
      var s = rs ? (rs.getPropertyValue(name) || '').trim() : '';
      if (!s) return def;
      var p = s.split(',').map(function (n) { return Math.max(0, Math.min(255, parseInt(n, 10) || 0)); });
      return p.length === 3 ? p : def;
    }
    var a0 = v('--accent-0-rgb', [34, 211, 238]);
    var a1 = v('--accent-1-rgb', [125, 211, 252]);
    var a2 = v('--accent-2-rgb', [45, 212, 191]);
    var a3 = v('--accent-3-rgb', [251, 191, 36]);
    var a4 = v('--accent-4-rgb', [167, 139, 250]);
    var isLight = false;
    try { isLight = document.documentElement.classList.contains('light-mode') || document.documentElement.classList.contains('finals-basic'); } catch (e) {}
    return {
      a0: a0, a1: a1, a2: a2, a3: a3, a4: a4, isLight: !!isLight,
      base: a0, alt: a2, light: partyTint(a0, 0.55),
      list: [a0, a1, a2, a3, a4, partyTint(a0, 0.48), partyHue(a1, 150), partyTint(a2, 0.38), partyTint(a4, 0.30)],
      sig: a0.join(',') + '|' + a2.join(',') + '|' + a4.join(',') + (isLight ? 'L' : 'D')
    };
  }
  function paletteReader() {
    var pal = readAccent(), at = -1e9;
    return function (t, force) {
      if (force || t < at || t - at > 0.4) { pal = readAccent(); at = t; }
      return pal;
    };
  }

  /* ---------- Violet Mist: drifting banks of luminous fog, no hard shapes ---------- */
  function fogTexture(seed, rgb) {
    var tw = 256, th = 144;
    var c = document.createElement('canvas');
    c.width = tw; c.height = th;
    var g = c.getContext('2d');
    var im = g.createImageData(tw, th), d = im.data, i = 0;
    for (var y = 0; y < th; y++) {
      for (var x = 0; x < tw; x++) {
        var u = x / tw, v = y / th;
        var warp = fbm(u * 4.1 + 3.1, v * 2.2 + 1.7, seed + 5, 3);
        var n = fbm(u * 3.0 + warp * 1.15 + 0.6, v * 2.0 + warp * 0.4, seed, 4);
        var edge = Math.pow(Math.sin(Math.PI * u), 1.4);
        var band = Math.exp(-Math.pow((v - (0.48 + 0.17 * Math.sin(u * 3.14 + seed))) / 0.31, 2));
        var a = smoothstep(0.33, 0.76, n);
        a = Math.pow(a, 1.15) * edge * band;
        d[i++] = rgb[0]; d[i++] = rgb[1]; d[i++] = rgb[2]; d[i++] = Math.round(clamp(a, 0, 1) * 255);
      }
    }
    g.putImageData(im, 0, 0);
    try {
      var soft = document.createElement('canvas');
      soft.width = tw; soft.height = th;
      var sg = soft.getContext('2d');
      sg.filter = 'blur(7px)';
      sg.drawImage(c, 0, 0);
      return soft;
    } catch (e) { return c; }
  }
  function buildVioletMist(W, H, rnd) {
    var palAt = paletteReader();
    var pal = palAt(0, true);
    var builtSig = '';
    var layers = [
      { speed: 0.010, phase: rnd(), y: -0.04, h: 1.08, a: 0.85, seed: 21 },
      { speed: -0.006, phase: rnd(), y: 0.14, h: 0.85, a: 0.62, seed: 57 },
      { speed: 0.017, phase: rnd(), y: 0.38, h: 0.76, a: 0.72, seed: 93 }
    ];
    var orbs = [];
    for (var i = 0; i < 5; i++) {
      orbs.push({ x: rnd(), y: 0.2 + rnd() * 0.55, r: 0.25 + rnd() * 0.28, ph: rnd() * 6.28, ci: i % 2 ? 2 : 0 });
    }
    var dust = [];
    for (var j = 0; j < 70; j++) {
      dust.push({ x: rnd(), y: rnd(), sp: 0.003 + rnd() * 0.012, sw: 0.15 + rnd() * 0.5, ph: rnd() * 6.28, drift: 0.008 + rnd() * 0.03, r: 0.5 + rnd() * 1.25, a: 0.18 + rnd() * 0.4, tw: 0.4 + rnd() * 1.5, ci: Math.floor(rnd() * 9) });
    }
    function buildTextures() {
      var cols = pal.isLight
        ? [partyShade(pal.a0, 0.35), partyShade(pal.a2, 0.20), partyShade(pal.a4, 0.30)]
        : [partyTint(pal.a0, 0.14), partyTint(pal.a2, 0.42), partyTint(pal.a4, 0.20)];
      layers.forEach(function (l, k) { l.tex = fogTexture(l.seed, cols[k % cols.length]); });
      builtSig = pal.sig;
    }
    return function (t) {
      pal = palAt(t);
      if (builtSig !== pal.sig) buildTextures();
      var g = ctx.createLinearGradient(0, 0, 0, H);
      if (pal.isLight) {
        g.addColorStop(0, rgba(partyTint(pal.a0, 0.88), 1));
        g.addColorStop(0.52, rgba(partyTint(pal.a2, 0.82), 1));
        g.addColorStop(1, rgba(partyTint(pal.a0, 0.92), 1));
      } else {
        g.addColorStop(0, rgba(partyShade(pal.a0, 0.94), 1));
        g.addColorStop(0.52, rgba(partyShade(pal.a2, 0.91), 1));
        g.addColorStop(1, rgba(partyShade(pal.a0, 0.96), 1));
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'screen';
      halo(W * 0.5, H * 0.3, W * 0.7, pal.isLight ? partyTint(pal.a0, 0.35) : pal.a0, pal.isLight ? 0.10 : 0.20);
      layers.forEach(function (l) {
        var tileW = W * 1.55, tx = -((((t * l.speed + l.phase) % 1) + 1) % 1) * tileW;
        ctx.globalAlpha = pal.isLight ? l.a * 0.55 : l.a;
        for (var x = tx; x < W; x += tileW) ctx.drawImage(l.tex, x, l.y * H, tileW, H * l.h * 1.08);
        ctx.globalAlpha = 1;
      });
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'screen';
      orbs.forEach(function (o, k) {
        halo(W * (o.x + 0.05 * Math.sin(t * 0.09 + o.ph)), H * (o.y + 0.02 * Math.sin(t * 0.13 + k)), W * o.r,
          pal.list[o.ci % 9], (pal.isLight ? 0.06 : 0.13) + (pal.isLight ? 0.02 : 0.045) * Math.sin(t * 0.21 + o.ph));
      });
      dust.forEach(function (d) { d.c = pal.list[d.ci % 9]; });
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'lighter';
      motes(dust, t);
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Deep Ink: slow, domain-warped clouds tinted by the accent ---------- */
  function buildDeepInk(W, H, rnd) {
    var tw = 144, th = Math.max(72, Math.min(320, Math.round(tw * H / W)));
    var oc = document.createElement('canvas');
    oc.width = tw; oc.height = th;
    var og = oc.getContext('2d');
    var img = og.createImageData(tw, th), d = img.data;
    var palAt = paletteReader(), pal = palAt(0, true);
    var dust = [];
    for (var i = 0; i < 55; i++) {
      dust.push({ x: rnd(), y: rnd(), sp: 0.004 + rnd() * 0.012, sw: 0.12 + rnd() * 0.4, ph: rnd() * 6.28, drift: 0.006 + rnd() * 0.024, r: 0.45 + rnd() * 1.1, a: 0.15 + rnd() * 0.38, tw: 0.4 + rnd() * 1.5, ci: Math.floor(rnd() * 9) });
    }
    var lastT = -100, ready = false;
    return function (t) {
      pal = palAt(t);
      if (!ready || t - lastT > 0.085) {
        var base = pal.isLight ? partyTint(pal.a0, 0.86) : partyShade(pal.a0, 0.93);
        var midC = pal.isLight ? partyTint(pal.a2, 0.70) : partyShade(pal.a2, 0.58);
        var hiC = pal.isLight ? partyShade(pal.a0, 0.28) : partyTint(pal.a0, 0.36);
        var veinC = pal.isLight ? partyShade(pal.a4, 0.30) : partyTint(pal.a4, 0.30);
        var sec = t * 0.06, p = 0, y, x;
        for (y = 0; y < th; y++) {
          for (x = 0; x < tw; x++) {
            var u = x / tw, v = (y / tw) * 3.2;
            var wx = fbm(u * 3.1 + sec * 0.85 + 1.2, v - sec * 0.5 + 0.8, 7, 2);
            var wy = fbm(u * 3.1 + sec * 0.35 + 5.2, v + sec * 0.42 + 1.9, 19, 2);
            var f = fbm(u * 3.1 + (wx - 0.5) * 2.5 + sec * 0.17, v + (wy - 0.5) * 2.5 - sec * 0.21, 41, 3);
            var s = smoothstep(0.29, 0.78, f);
            var r = base[0] + s * (midC[0] - base[0]), gg = base[1] + s * (midC[1] - base[1]), b = base[2] + s * (midC[2] - base[2]);
            var hi = smoothstep(0.56, 0.9, f);
            r += hi * (hiC[0] - midC[0]) * 0.9; gg += hi * (hiC[1] - midC[1]) * 0.9; b += hi * (hiC[2] - midC[2]) * 0.9;
            var vein = Math.pow(1 - Math.min(1, Math.abs(f - 0.52) * 5.5), 7);
            r += vein * (veinC[0] - r) * 0.8; gg += vein * (veinC[1] - gg) * 0.8; b += vein * (veinC[2] - b) * 0.8;
            if (pal.isLight) {
              var lift = 0.72;
              r = r + (255 - r) * (1 - lift) * 0.4; gg = gg + (255 - gg) * (1 - lift) * 0.4; b = b + (255 - b) * (1 - lift) * 0.4;
            }
            var vx = u - 0.5, vy = y / th - 0.5;
            var vig = 1 - Math.min(pal.isLight ? 0.18 : 0.46, (vx * vx + vy * vy) * 0.85);
            d[p++] = clamp(r * vig, 0, 255);
            d[p++] = clamp(gg * vig, 0, 255);
            d[p++] = clamp(b * vig, 0, 255);
            d[p++] = 255;
          }
        }
        og.putImageData(img, 0, 0);
        lastT = t; ready = true;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(oc, 0, 0, W, H);
      dust.forEach(function (m) { m.c = pal.list[m.ci % 9]; });
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'lighter';
      motes(dust, t);
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Teal Rift: a jagged electric fissure with branching filaments, tinted by the accent ---------- */
  function buildTealRift(W, H, rnd) {
    var n = 26, main = [], i;
    for (i = 0; i < n; i++) {
      var xf = i / (n - 1);
      main.push({
        x: xf,
        y: 0.59 - 0.10 * xf + (rnd() - 0.5) * 0.085 + 0.022 * Math.sin(i * 1.13)
      });
    }
    var branches = [];
    [4, 9, 14, 19, 22].forEach(function (idx, bi) {
      var pts = [{ x: main[idx].x, y: main[idx].y }];
      var dir = bi % 2 ? -1 : 1;
      var dx = (0.018 + rnd() * 0.018) * (bi % 3 === 0 ? -1 : 1);
      var dy = (0.018 + rnd() * 0.024) * dir;
      var px = pts[0].x, py = pts[0].y;
      for (var j = 1; j < 7; j++) {
        px += dx * (0.7 + rnd() * 0.6);
        py += dy * (0.55 + rnd() * 0.95);
        pts.push({ x: px, y: py });
      }
      branches.push({ pts: pts, gold: bi % 2 === 0, ph: rnd() * 6.28, sp: 0.9 + rnd() * 1.5, reach: 0.45 + rnd() * 0.55 });
    });
    var shards = [];
    for (i = 0; i < 54; i++) {
      shards.push({
        x: rnd(), y: 0.36 + rnd() * 0.4, r: 0.8 + Math.pow(rnd(), 1.8) * 2.8, ph: rnd() * 6.28,
        sw: 0.25 + rnd() * 0.7, dy: 0.008 + rnd() * 0.028, dx: 0.005 + rnd() * 0.02,
        a: 0.25 + rnd() * 0.55, tw: 0.7 + rnd() * 2.1, gold: rnd() < 0.35
      });
    }
    var palAt = paletteReader(), pal = palAt(0, true);
    return function (t) {
      pal = palAt(t);
      var deep = partyShade(pal.a0, 0.70), mid = pal.a0, lit = partyTint(pal.a0, 0.42), white = partyTint(pal.a0, 0.86);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      if (pal.isLight) {
        g.addColorStop(0, rgba(partyTint(pal.a0, 0.88), 1));
        g.addColorStop(0.5, rgba(partyTint(pal.a2, 0.84), 1));
        g.addColorStop(1, rgba(partyTint(pal.a0, 0.90), 1));
      } else {
        g.addColorStop(0, rgba(partyShade(pal.a0, 0.97), 1));
        g.addColorStop(0.5, rgba(partyShade(pal.a2, 0.94), 1));
        g.addColorStop(1, rgba(partyShade(pal.a0, 0.97), 1));
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'lighter';
      halo(W * 0.5, H * 0.5, W * 0.55, pal.a0, pal.isLight ? 0.08 : 0.11);

      function riftPath(pts, t, seed, reach) {
        ctx.beginPath();
        for (var k = 0; k < pts.length; k++) {
          var p = pts[k];
          var wob = Math.sin(t * 0.9 + k * 1.37 + seed) * 0.0028 + Math.sin(t * 2.3 + k * 0.63 + seed) * 0.0012;
          var x = p.x * W, y = (p.y + wob) * H;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }
      var scale = clamp(W / 1250, 0.7, 1.5);
      var pulse = 0.82 + 0.18 * Math.sin(t * 1.05) + 0.06 * Math.sin(t * 3.7 + 1.1);
      riftPath(main, t, 3.1);
      ctx.lineJoin = 'miter';
      ctx.strokeStyle = rgba(deep, 0.07 * pulse + 0.04);
      ctx.lineWidth = 44 * scale;
      ctx.stroke();
      ctx.strokeStyle = rgba(mid, 0.16 * pulse);
      ctx.lineWidth = 17 * scale;
      ctx.stroke();
      ctx.strokeStyle = rgba(lit, 0.42 * pulse);
      ctx.lineWidth = 5.5 * scale;
      ctx.stroke();
      var cg = ctx.createLinearGradient(0, 0, W, 0);
      cg.addColorStop(0, rgba(partyTint(pal.a2, 0.35), 0.62));
      cg.addColorStop(0.38, rgba(white, 0.86));
      cg.addColorStop(0.7, rgba(partyTint(pal.a3, 0.35), 0.84));
      cg.addColorStop(1, rgba(pal.a3, 0.6));
      ctx.strokeStyle = cg;
      ctx.lineWidth = 1.7 * scale;
      ctx.globalAlpha = 0.74 + 0.22 * pulse;
      ctx.stroke();
      ctx.globalAlpha = 1;

      branches.forEach(function (b, bi) {
        riftPath(b.pts, t * 1.25, bi * 2.2 + 0.4);
        var bc = b.gold ? pal.a3 : pal.a2;
        ctx.lineWidth = 12 * scale;
        ctx.strokeStyle = rgba(partyShade(bc, 0.65), 0.10 * pulse);
        ctx.stroke();
        ctx.lineWidth = 3.4 * scale;
        ctx.strokeStyle = rgba(bc, 0.32);
        ctx.globalAlpha = (0.42 + 0.38 * Math.abs(Math.sin(t * b.sp + b.ph))) * (0.45 + b.reach * 0.5);
        ctx.stroke();
        ctx.lineWidth = 1.05 * scale;
        ctx.strokeStyle = rgba(partyTint(bc, 0.65), 0.9);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      shards.forEach(function (s) {
        var x = (s.x + Math.sin(t * s.sw + s.ph) * s.dx) * W;
        var y = (s.y + Math.sin(t * s.sw * 0.7 + s.ph * 1.7) * s.dy) * H;
        var r = s.r * (0.7 + 0.3 * Math.sin(t * s.tw + s.ph));
        ctx.fillStyle = rgba(s.gold ? pal.a3 : partyTint(pal.a2, 0.30), s.a * (0.35 + 0.65 * Math.abs(Math.sin(t * s.tw + s.ph))));
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * 0.42, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r * 0.42, y);
        ctx.closePath();
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- End of Semester Confetti (party-stripes): a proper party confetti shower in the accent colours ----------
     Flat confetti strips, squares, triangles and curved cut-outs drift down with a slow
     leaf flutter, plus tiny sparkles and soft glows. No strings, no hard circles. */
  function buildPartyStripes(W, H, rnd) {
    var palAt = paletteReader(), pal = palAt(0, true);
    var scaleBase = clamp(W / 1250, 0.72, 1.45);
    var confetti = [], sparkles = [], glows = [], i;

    for (i = 0; i < 104; i++) {
      var shape = rnd() < 0.50 ? 0 : (rnd() < 0.55 ? 1 : (rnd() < 0.55 ? 2 : 3));
      confetti.push({
        x: rnd(), y: rnd(),
        w: 6.4 + rnd() * 5.6,
        h: 3.0 + rnd() * 4.0,
        sp: 0.020 + rnd() * 0.030,
        sw: 0.22 + rnd() * 0.50,
        amp: 0.006 + rnd() * 0.016,
        ph: rnd() * 6.283,
        rot: rnd() * 6.283,
        rs: (rnd() - 0.5) * 0.55,
        flip: 0.24 + rnd() * 0.5,
        fw: 0.35 + rnd() * 0.6,
        depth: 0.42 + rnd() * 0.58,
        shape: shape,
        c: Math.floor(rnd() * 9),
        a: 0.52 + rnd() * 0.36
      });
    }
    for (i = 0; i < 14; i++) {
      sparkles.push({
        x: rnd(), y: rnd(),
        r: 3.2 + rnd() * 4.2,
        sp: 0.008 + rnd() * 0.014,
        sw: 0.12 + rnd() * 0.24,
        amp: 0.006 + rnd() * 0.012,
        ph: rnd() * 6.283,
        rot: rnd() * 0.7 - 0.35,
        tw: 0.5 + rnd() * 0.9,
        depth: 0.5 + rnd() * 0.5,
        c: Math.floor(rnd() * 9),
        a: 0.4 + rnd() * 0.4
      });
    }
    for (i = 0; i < 6; i++) {
      glows.push({
        x: rnd(), y: rnd(),
        r: 0.16 + rnd() * 0.20,
        sp: 0.004 + rnd() * 0.006,
        ph: rnd() * 6.283,
        sw: 0.06 + rnd() * 0.12,
        c: Math.floor(rnd() * 9)
      });
    }
    function col(i, a) {
      var list = pal.list, n = list.length;
      return rgba(list[((i % n) + n) % n], a);
    }

    function drawPiece(s, t) {
      var y = (((s.y + t * s.sp) % 1.12) - 0.06) * H;
      var x = (s.x * W + Math.sin(t * s.sw + s.ph) * s.amp * W + W) % W;
      var w = s.w * scaleBase * s.depth;
      var h = s.h * scaleBase * s.depth;
      var fl = Math.cos(t * s.fw + s.ph);
      var fs = (fl >= 0 ? 1 : -1) * (0.26 + 0.74 * Math.abs(fl));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.rot + t * s.rs + Math.sin(t * s.sw + s.ph) * 0.55);
      ctx.globalAlpha = s.a * (0.70 + 0.30 * s.depth);
      ctx.fillStyle = col(s.c, 0.95);
      ctx.beginPath();
      if (s.shape === 0) {
        ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2);
        ctx.closePath();
      } else if (s.shape === 1) {
        var side = Math.max(2.2 * scaleBase * s.depth, Math.min(w, h) * 1.25);
        ctx.moveTo(-side / 2, -side / 2); ctx.lineTo(side / 2, -side / 2); ctx.lineTo(side / 2, side / 2); ctx.lineTo(-side / 2, side / 2);
        ctx.closePath();
      } else if (s.shape === 2) {
        ctx.moveTo(0, -h * 1.05); ctx.lineTo(w * 0.90 * fs, h * 0.80); ctx.lineTo(-w * 0.90 * fs, h * 0.80);
        ctx.closePath();
      } else {
        ctx.moveTo(-w / 2, -h / 2);
        ctx.quadraticCurveTo(w / 2 * fs, -h / 2, w / 2, 0);
        ctx.quadraticCurveTo(w / 2 * fs, h / 2, -w / 2, h / 2);
        ctx.closePath();
      }
      ctx.fill();
      if (s.shape < 2 && s.depth > 0.70) {
        ctx.globalAlpha *= 0.42;
        ctx.fillStyle = rgba(partyTint(pal.a0, 0.72), 0.55);
        ctx.fillRect(-w * 0.30, -h * 0.30, w * 0.16, h * 0.60);
      }
      ctx.restore();
    }

    function drawSparkle(s, t) {
      var y = (((s.y + t * s.sp) % 1.06) - 0.03) * H;
      var x = (s.x * W + Math.sin(t * s.sw + s.ph) * s.amp * W + W) % W;
      var r = s.r * scaleBase * s.depth;
      var tw = 0.20 + 0.80 * Math.pow(0.5 + 0.5 * Math.sin(t * s.tw + s.ph), 2.2);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.rot);
      ctx.fillStyle = col(s.c, s.a * s.depth * tw);
      ctx.beginPath();
      for (var j = 0; j < 8; j++) {
        var isTip = (j % 2) === 0;
        var a = j * Math.PI / 4;
        var rr = isTip ? r : r * 0.20;
        var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawGlow(o, t) {
      var y = (((o.y + t * o.sp) % 1.2) - 0.1) * H;
      var x = o.x * W + Math.sin(t * o.sw + o.ph) * 0.04 * W;
      var r = o.r * Math.min(W, H) * 1.1;
      halo(x, y, r, pal.list[o.c % 9], pal.isLight ? 0.10 : 0.075 + 0.02 * Math.sin(t * 0.3 + o.ph));
    }

    return function (t) {
      pal = palAt(t);
      var base = pal.base, alt = pal.alt;
      var g = ctx.createLinearGradient(0, 0, 0, H);
      if (pal.isLight) {
        g.addColorStop(0, rgba(partyTint(base, 0.82), 1));
        g.addColorStop(0.5, rgba(partyTint(pal.light, 0.64), 1));
        g.addColorStop(1, rgba(partyTint(alt, 0.82), 1));
      } else {
        g.addColorStop(0, rgba(partyShade(base, 0.91), 1));
        g.addColorStop(0.45, rgba(partyShade(alt, 0.87), 1));
        g.addColorStop(1, rgba(partyShade(base, 0.94), 1));
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (!pal.isLight) {
        ctx.globalCompositeOperation = 'lighter';
        halo(W * 0.5, H * 0.10, W * 0.85, base, 0.050 + 0.010 * Math.sin(t * 0.16));
        halo(W * 0.22, H * 0.88, W * 0.7, alt, 0.038);
      }
      ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'lighter';
      glows.forEach(function (o) { drawGlow(o, t); });
      ctx.globalCompositeOperation = 'source-over';
      sparkles.forEach(function (s) { drawSparkle(s, t); });
      confetti.forEach(function (s) { drawPiece(s, t); });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  var BUILDERS = {
    'violet-mist': buildVioletMist,
    'deep-ink': buildDeepInk,
    'teal-rift': buildTealRift,
    'party-stripes': buildPartyStripes
  };
  var SEEDS = {
    'violet-mist': 23, 'deep-ink': 41, 'teal-rift': 59, 'party-stripes': 73
  };

  function ensureCanvas() {
    if (canvas && canvas.parentNode) return;
    canvas = document.createElement('canvas');
    canvas.id = 'finals-bg-scene-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
  }
  function buildScene(id) {
    if (!BUILDERS[id] || !ctx) { scene = null; return false; }
    var rnd = rand(SEEDS[id] || 1);
    try { scene = BUILDERS[id](W, H, rnd); } catch (e) { scene = null; }
    return !!scene;
  }
  function sizeCanvas() {
    W = Math.max(1, global.innerWidth || document.documentElement.clientWidth || 1280);
    H = Math.max(1, global.innerHeight || document.documentElement.clientHeight || 720);
    dpr = Math.min(global.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
  }
  function paint(t) {
    if (!ctx || !scene) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    scene(t);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function reduced() { return !!(motion && motion.matches); }
  function stopLoop() {
    if (raf) global.cancelAnimationFrame(raf);
    raf = 0;
  }
  function frame(now) {
    raf = 0;
    if (!running || !scene) return;
    if (document.hidden || reduced()) return;
    if (!last) last = now;
    var dt = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    elapsed += dt;
    paint(elapsed);
    raf = global.requestAnimationFrame(frame);
  }
  function startLoop() {
    if (!running || !scene || raf) return;
    if (document.hidden) return;
    if (reduced()) {
      if (!staticDrawn) { paint(Math.max(elapsed, 9.5)); staticDrawn = true; }
      return;
    }
    last = 0;
    raf = global.requestAnimationFrame(frame);
  }
  function rebuild() {
    if (!running || !canvas || !ctx) return;
    sizeCanvas();
    buildScene(currentId);
    staticDrawn = false;
    stopLoop();
    startLoop();
  }

  function onResize() {
    if (!running) return;
    if (resizeTimer) global.clearTimeout(resizeTimer);
    resizeTimer = global.setTimeout(function () { resizeTimer = 0; rebuild(); }, 140);
  }
  function onVisibility() {
    if (!running) return;
    if (document.hidden) stopLoop();
    else if (reduced()) { if (!staticDrawn) { paint(Math.max(elapsed, 9.5)); staticDrawn = true; } }
    else startLoop();
  }
  function onMotionChange() {
    if (!running) return;
    if (reduced()) { stopLoop(); if (!staticDrawn) { paint(Math.max(elapsed, 9.5)); staticDrawn = true; } }
    else startLoop();
  }
  var listening = false;
  function listen(on) {
    if (on === listening) return;
    listening = on;
    var fn = on ? 'addEventListener' : 'removeEventListener';
    global[fn]('resize', onResize);
    document[fn]('visibilitychange', onVisibility);
    if (motion) {
      if (motion.addEventListener) motion[fn]('change', onMotionChange);
      else if (motion.addListener) { if (on) motion.addListener(onMotionChange); else motion.removeListener(onMotionChange); }
    }
  }

  function start(id) {
    if (!BUILDERS[id]) { stop(); return false; }
    ensureCanvas();
    if (!ctx) return false;
    var wasRunning = running, same = currentId === id && !!scene;
    running = true;
    currentId = id;
    canvas.style.display = 'block';
    listen(true);
    if (!same) {
      elapsed = 0;
      staticDrawn = false;
      sizeCanvas();
      if (!buildScene(id)) { stop(); return false; }
    }
    if (!wasRunning || !raf) startLoop();
    return true;
  }
  function stop() {
    running = false;
    currentId = null;
    scene = null;
    stopLoop();
    if (resizeTimer) { global.clearTimeout(resizeTimer); resizeTimer = 0; }
    listen(false);
    if (canvas) {
      canvas.style.display = 'none';
      if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
    }
  }
  function isRunning() { return running; }

  global.FinalsBgScenes = {
    start: start, stop: stop, isRunning: isRunning,
    has: function (id) { return !!BUILDERS[id]; },
    ids: Object.keys(BUILDERS)
  };
})(typeof window !== 'undefined' ? window : globalThis);
