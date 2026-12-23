/* Animated backgrounds for the eight unlockable skins (Settings → Backgrounds).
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

  /* Soft additive sprite, cached per colour. */
  function getGlow(rgb) {
    var key = rgb.join(',');
    if (glows[key]) return glows[key];
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    grd.addColorStop(0, rgba(rgb, 1));
    grd.addColorStop(0.2, rgba(rgb, 0.62));
    grd.addColorStop(0.52, rgba(rgb, 0.17));
    grd.addColorStop(1, rgba(rgb, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, 96, 96);
    glows[key] = c;
    return c;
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

  /* ---------- Aurora: wide curtains of light, hanging from the sky ---------- */
  function buildAurora(W, H, rnd) {
    var stars = makeStars(rnd, 170, false);
    var bands = [
      { y: 0.10, a: 0.026, len: 0.31, k: 2.5, v: 0.070, ph: rnd() * 6.28, c: [99, 102, 241], c2: [129, 140, 248], al: 0.16, ripple: 0.4 },
      { y: 0.17, a: 0.034, len: 0.36, k: 2.9, v: -0.085, ph: rnd() * 6.28, c: [45, 212, 191], c2: [56, 189, 248], al: 0.25, ripple: 1.2 },
      { y: 0.26, a: 0.042, len: 0.34, k: 2.2, v: 0.055, ph: rnd() * 6.28, c: [16, 185, 129], c2: [110, 231, 183], al: 0.20, ripple: 2.3 },
      { y: 0.34, a: 0.036, len: 0.27, k: 3.3, v: -0.045, ph: rnd() * 6.28, c: [34, 211, 238], c2: [165, 243, 252], al: 0.15, ripple: 0.9 }
    ];
    bands.forEach(function (b) {
      b.rays = [];
      for (var i = 0; i < 30; i++) {
        b.rays.push({ x: rnd(), len: 0.35 + rnd() * 0.65, w: 0.7 + rnd() * 2.2, a: 0.12 + rnd() * 0.30, sp: 0.5 + rnd() * 1.3, ph: rnd() * 6.28 });
      }
    });
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#020910');
      g.addColorStop(0.55, '#03141b');
      g.addColorStop(1, '#01080c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      halo(W * 0.42, H * 0.18, Math.max(W, H) * 0.6, [16, 185, 129], 0.055 + 0.012 * Math.sin(t * 0.23));
      halo(W * 0.82, H * 0.92, Math.max(W, H) * 0.5, [8, 145, 178], 0.045);
      drawStars(t, stars, 0.82);
      bands.forEach(function (b) {
        var top = b.y * H - b.a * H, bottom = (b.y + b.len) * H;
        var grd = ctx.createLinearGradient(0, top, 0, bottom);
        grd.addColorStop(0, rgba(b.c, 0));
        grd.addColorStop(0.16, rgba(b.c, 0.07));
        grd.addColorStop(0.42, rgba(b.c2, b.al));
        grd.addColorStop(0.72, rgba(b.c, b.al * 0.38));
        grd.addColorStop(1, rgba(b.c, 0));
        ctx.fillStyle = grd;
        function topAt(x) {
          var f = x / W;
          var ang = f * Math.PI * b.k + t * b.v + b.ph;
          return H * (b.y + b.a * (Math.sin(ang) + 0.42 * Math.sin(ang * 2.2 - t * 0.035 + b.ripple)));
        }
        function lenAt(x) {
          var f = x / W;
          return H * b.len * (0.56 + 0.44 * Math.sin(f * 4.7 + t * b.v * 0.33 + b.ph));
        }
        var step = Math.max(10, W / 110), x;
        ctx.beginPath();
        for (x = -20; x <= W + 20; x += step) ctx.lineTo(x, topAt(x));
        for (x = W + 20; x >= -20; x -= step) ctx.lineTo(x, topAt(x) + lenAt(x));
        ctx.closePath();
        ctx.fill();

        var rg = ctx.createLinearGradient(0, top - H * 0.02, 0, bottom);
        rg.addColorStop(0, rgba(b.c2, 0));
        rg.addColorStop(0.25, rgba(b.c2, 0.5));
        rg.addColorStop(0.65, rgba(b.c2, 0.22));
        rg.addColorStop(1, rgba(b.c2, 0));
        b.rays.forEach(function (r) {
          var rx = r.x * W, ry = topAt(rx), rl = lenAt(rx) * r.len;
          ctx.strokeStyle = rg;
          ctx.lineWidth = r.w;
          ctx.globalAlpha = r.a * (0.52 + 0.48 * Math.sin(t * r.sp + r.ph));
          ctx.beginPath();
          ctx.moveTo(rx, ry + lenAt(rx) * 0.03);
          ctx.lineTo(rx + Math.sin(t * 0.18 + r.ph) * 2, ry + rl);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      });
      ctx.globalCompositeOperation = 'source-over';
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
    var layers = [
      { tex: fogTexture(21, [139, 92, 246]), speed: 0.010, phase: rnd(), y: -0.04, h: 1.08, a: 0.85 },
      { tex: fogTexture(57, [196, 181, 253]), speed: -0.006, phase: rnd(), y: 0.14, h: 0.85, a: 0.62 },
      { tex: fogTexture(93, [99, 102, 241]), speed: 0.017, phase: rnd(), y: 0.38, h: 0.76, a: 0.72 }
    ];
    var orbs = [];
    for (var i = 0; i < 5; i++) {
      orbs.push({ x: rnd(), y: 0.2 + rnd() * 0.55, r: 0.25 + rnd() * 0.28, ph: rnd() * 6.28, c: i % 2 ? [196, 181, 253] : [139, 92, 246] });
    }
    var dust = [];
    for (var j = 0; j < 70; j++) {
      dust.push({ x: rnd(), y: rnd(), sp: 0.003 + rnd() * 0.012, sw: 0.15 + rnd() * 0.5, ph: rnd() * 6.28, drift: 0.008 + rnd() * 0.03, r: 0.5 + rnd() * 1.25, a: 0.18 + rnd() * 0.4, tw: 0.4 + rnd() * 1.5, c: [216, 180, 254] });
    }
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#060415');
      g.addColorStop(0.52, '#100a28');
      g.addColorStop(1, '#090517');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'screen';
      halo(W * 0.5, H * 0.3, W * 0.7, [91, 33, 182], 0.20);
      layers.forEach(function (l) {
        var tileW = W * 1.55, tx = -((((t * l.speed + l.phase) % 1) + 1) % 1) * tileW;
        ctx.globalAlpha = l.a;
        for (var x = tx; x < W; x += tileW) ctx.drawImage(l.tex, x, l.y * H, tileW, H * l.h * 1.08);
        ctx.globalAlpha = 1;
      });
      orbs.forEach(function (o, k) {
        halo(W * (o.x + 0.05 * Math.sin(t * 0.09 + o.ph)), H * (o.y + 0.02 * Math.sin(t * 0.13 + k)), W * o.r, o.c, 0.13 + 0.045 * Math.sin(t * 0.21 + o.ph));
      });
      ctx.globalCompositeOperation = 'lighter';
      motes(dust, t);
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Copper Ember: sparks and coals rising from a forge glow ---------- */
  function buildCopperEmber(W, H, rnd) {
    var tones = [[255, 158, 75], [251, 113, 35], [253, 186, 80], [254, 215, 170]];
    var embers = [], bokeh = [];
    for (var i = 0; i < 105; i++) {
      embers.push({
        x: rnd(), speed: 0.028 + rnd() * 0.068, drift: (rnd() - 0.5) * 0.11, ph: rnd(),
        size: 1.4 + Math.pow(rnd(), 2.1) * 5.2, sway: 0.004 + rnd() * 0.022,
        sw: 0.35 + rnd() * 1.3, tw: 0.7 + rnd() * 2.2, a: 0.35 + rnd() * 0.55,
        tone: tones[Math.floor(rnd() * tones.length)]
      });
    }
    for (var j = 0; j < 11; j++) {
      bokeh.push({
        x: rnd(), speed: 0.020 + rnd() * 0.045, ph: rnd(), size: 18 + rnd() * 55,
        drift: (rnd() - 0.5) * 0.08, sway: 0.008 + rnd() * 0.02, sw: 0.2 + rnd() * 0.5,
        a: 0.035 + rnd() * 0.055, tone: tones[Math.floor(rnd() * 3)]
      });
    }
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b0503');
      g.addColorStop(0.55, '#170b06');
      g.addColorStop(1, '#1d0e06');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      halo(W * 0.28, H * 1.06, W * 0.6, [194, 65, 12], 0.16 + 0.035 * Math.sin(t * 0.4));
      halo(W * 0.78, H * 1.1, W * 0.5, [234, 88, 12], 0.13 + 0.025 * Math.sin(t * 0.31 + 2));
      halo(W * 0.52, H * 0.58, W * 0.4, [120, 53, 15], 0.10);

      function drawPiece(p, isBokeh) {
        var age = (((t * p.speed + p.ph) % 1) + 1) % 1;
        var vis = Math.min(1, age / 0.08) * Math.min(1, (1 - age) / 0.38);
        if (vis <= 0) return;
        var y = H * (1.06 - age * 0.99);
        var x = p.x * W + Math.sin(t * p.sw + p.ph * 6.28) * H * p.sway + p.drift * age * W;
        var r = p.size * (0.82 + 0.2 * Math.sin(t * 1.7 + p.ph * 9));
        var spr = getGlow(p.tone);
        if (!isBokeh) {
          ctx.globalAlpha = p.a * vis * 0.4;
          ctx.strokeStyle = rgba(p.tone, 1);
          ctx.lineWidth = Math.max(1, r * 0.55);
          ctx.beginPath();
          ctx.moveTo(x, y + r * 0.5);
          ctx.lineTo(x - p.drift * 18, y + r * 4.5 + age * 5);
          ctx.stroke();
        }
        ctx.globalAlpha = p.a * vis;
        ctx.drawImage(spr, x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
        ctx.globalAlpha = 1;
      }
      bokeh.forEach(function (b) { drawPiece(b, true); });
      embers.forEach(function (e) { drawPiece(e, false); });
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Deep Ink: slow, domain-warped clouds of midnight ink ---------- */
  function buildDeepInk(W, H, rnd) {
    var tw = 144, th = Math.max(72, Math.min(320, Math.round(tw * H / W)));
    var oc = document.createElement('canvas');
    oc.width = tw; oc.height = th;
    var og = oc.getContext('2d');
    var img = og.createImageData(tw, th), d = img.data;
    var dust = [];
    for (var i = 0; i < 55; i++) {
      dust.push({ x: rnd(), y: rnd(), sp: 0.004 + rnd() * 0.012, sw: 0.12 + rnd() * 0.4, ph: rnd() * 6.28, drift: 0.006 + rnd() * 0.024, r: 0.45 + rnd() * 1.1, a: 0.15 + rnd() * 0.38, tw: 0.4 + rnd() * 1.5, c: rnd() < 0.3 ? [147, 197, 253] : [148, 163, 184] });
    }
    var lastT = -100, ready = false;
    return function (t) {
      if (!ready || t - lastT > 0.085) {
        var sec = t * 0.06, p = 0, y, x;
        for (y = 0; y < th; y++) {
          for (x = 0; x < tw; x++) {
            var u = x / tw, v = (y / tw) * 3.2;
            var wx = fbm(u * 3.1 + sec * 0.85 + 1.2, v - sec * 0.5 + 0.8, 7, 2);
            var wy = fbm(u * 3.1 + sec * 0.35 + 5.2, v + sec * 0.42 + 1.9, 19, 2);
            var f = fbm(u * 3.1 + (wx - 0.5) * 2.5 + sec * 0.17, v + (wy - 0.5) * 2.5 - sec * 0.21, 41, 3);
            var s = smoothstep(0.29, 0.78, f);
            var r = 3 + s * 16, gg = 6 + s * 21, b = 14 + s * 47;
            var hi = smoothstep(0.56, 0.9, f);
            r += hi * 22; gg += hi * 29; b += hi * 60;
            var vein = Math.pow(1 - Math.min(1, Math.abs(f - 0.52) * 5.5), 7);
            r += vein * 15; gg += vein * 34; b += vein * 55;
            var vx = u - 0.5, vy = y / th - 0.5;
            var vig = 1 - Math.min(0.46, (vx * vx + vy * vy) * 0.85);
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
      ctx.globalCompositeOperation = 'lighter';
      motes(dust, t);
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Teal Rift: a jagged electric fissure with branching filaments ---------- */
  function buildTealRift(W, H, rnd) {
    var n = 26, main = [], i;
    for (i = 0; i < n; i++) {
      var xf = i / (n - 1);
      main.push({
        x: xf,
        y: 0.59 - 0.10 * xf + (rnd() - 0.5) * 0.085 + 0.022 * Math.sin(i * 1.13) + (i === 0 || i === n - 1 ? 0 : 0)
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
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#02070c');
      g.addColorStop(0.5, '#04121a');
      g.addColorStop(1, '#02090e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      halo(W * 0.5, H * 0.5, W * 0.55, [8, 145, 178], 0.11);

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
      ctx.strokeStyle = rgba([13, 148, 136], 0.07 * pulse + 0.04);
      ctx.lineWidth = 44 * scale;
      ctx.stroke();
      ctx.strokeStyle = rgba([34, 211, 238], 0.16 * pulse);
      ctx.lineWidth = 17 * scale;
      ctx.stroke();
      ctx.strokeStyle = rgba([103, 232, 249], 0.42 * pulse);
      ctx.lineWidth = 5.5 * scale;
      ctx.stroke();
      var cg = ctx.createLinearGradient(0, 0, W, 0);
      cg.addColorStop(0, 'rgba(94,234,212,.62)');
      cg.addColorStop(0.38, 'rgba(207,250,254,.86)');
      cg.addColorStop(0.7, 'rgba(253,230,138,.84)');
      cg.addColorStop(1, 'rgba(251,191,36,.6)');
      ctx.strokeStyle = cg;
      ctx.lineWidth = 1.7 * scale;
      ctx.globalAlpha = 0.74 + 0.22 * pulse;
      ctx.stroke();
      ctx.globalAlpha = 1;

      branches.forEach(function (b, bi) {
        riftPath(b.pts, t * 1.25, bi * 2.2 + 0.4);
        ctx.lineWidth = 12 * scale;
        ctx.strokeStyle = rgba(b.gold ? [180, 83, 9] : [14, 116, 144], 0.10 * pulse);
        ctx.stroke();
        ctx.lineWidth = 3.4 * scale;
        ctx.strokeStyle = rgba(b.gold ? [251, 191, 36] : [103, 232, 249], 0.32);
        ctx.globalAlpha = (0.42 + 0.38 * Math.abs(Math.sin(t * b.sp + b.ph))) * (0.45 + b.reach * 0.5);
        ctx.stroke();
        ctx.lineWidth = 1.05 * scale;
        ctx.strokeStyle = rgba(b.gold ? [254, 240, 138] : [224, 242, 254], 0.9);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      shards.forEach(function (s) {
        var x = (s.x + Math.sin(t * s.sw + s.ph) * s.dx) * W;
        var y = (s.y + Math.sin(t * s.sw * 0.7 + s.ph * 1.7) * s.dy) * H;
        var r = s.r * (0.7 + 0.3 * Math.sin(t * s.tw + s.ph));
        ctx.fillStyle = rgba(s.gold ? [251, 191, 36] : [103, 232, 249], s.a * (0.35 + 0.65 * Math.abs(Math.sin(t * s.tw + s.ph))));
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

  /* ---------- Amber Tide: rolling, layered swells of liquid gold ---------- */
  function buildAmberTide(W, H, rnd) {
    var stars = makeStars(rnd, 75, true);
    var layers = [
      { y: 0.49, a: 0.021, k: 1.15, k2: 2.4, v: 0.20, v2: 0.11, ph: rnd() * 6.28, hi: [253, 230, 138], mid: [146, 64, 14], low: [38, 18, 7], at: 0.20, am: 0.32, lw: 1.0, la: 0.28, fp: [] },
      { y: 0.555, a: 0.028, k: 1.38, k2: 2.8, v: -0.24, v2: 0.16, ph: rnd() * 6.28, hi: [251, 203, 74], mid: [126, 55, 14], low: [31, 15, 6], at: 0.25, am: 0.4, lw: 1.15, la: 0.34, fp: [] },
      { y: 0.625, a: 0.034, k: 1.6, k2: 2.2, v: 0.29, v2: 0.18, ph: rnd() * 6.28, hi: [246, 166, 35], mid: [108, 42, 11], low: [26, 12, 5], at: 0.23, am: 0.48, lw: 1.25, la: 0.36, fp: [] },
      { y: 0.705, a: 0.042, k: 1.27, k2: 3.1, v: -0.33, v2: 0.21, ph: rnd() * 6.28, hi: [234, 151, 24], mid: [89, 34, 9], low: [22, 10, 5], at: 0.24, am: 0.55, lw: 1.35, la: 0.32, fp: [] },
      { y: 0.80, a: 0.048, k: 1.52, k2: 2.65, v: 0.25, v2: 0.15, ph: rnd() * 6.28, hi: [211, 132, 21], mid: [73, 28, 8], low: [16, 8, 4], at: 0.30, am: 0.66, lw: 1.4, la: 0.25, fp: [] },
      { y: 0.895, a: 0.055, k: 1.33, k2: 2.95, v: -0.18, v2: 0.1, ph: rnd() * 6.28, hi: [190, 115, 20], mid: [56, 22, 7], low: [10, 6, 3], at: 0.30, am: 0.8, lw: 1.5, la: 0.18, fp: [] }
    ];
    layers.forEach(function (L) {
      for (var i = 0; i < 13; i++) L.fp.push({ x: rnd(), ph: rnd() * 6.28, r: 0.7 + rnd() * 1.8, a: 0.18 + rnd() * 0.5, sw: 0.6 + rnd() * 1.5 });
    });
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#080503');
      g.addColorStop(0.4, '#1a0d06');
      g.addColorStop(0.55, '#2a1508');
      g.addColorStop(1, '#060302');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      halo(W * 0.52, H * 0.55, W * 0.55, [245, 158, 11], 0.13 + 0.022 * Math.sin(t * 0.19));
      drawStars(t, stars, 0.52);
      ctx.globalCompositeOperation = 'source-over';

      layers.forEach(function (L, li) {
        function waveY(x) {
          var u = x / W;
          return H * (L.y + L.a * (Math.sin(u * Math.PI * 2 * L.k + t * L.v + L.ph) * 0.73
            + Math.sin(u * Math.PI * 2 * L.k2 - t * L.v2 + L.ph * 1.7) * 0.27
            + Math.sin(u * 7.3 + t * 0.11 + li) * 0.035));
        }
        var step = Math.max(10, W / 120), x;
        ctx.beginPath();
        ctx.moveTo(-20, H + 10);
        for (x = -20; x <= W + 20; x += step) ctx.lineTo(x, waveY(x));
        ctx.lineTo(W + 20, H + 10);
        ctx.closePath();
        var grd = ctx.createLinearGradient(0, L.y * H - H * 0.06, 0, H);
        grd.addColorStop(0, rgba(L.hi, L.at));
        grd.addColorStop(0.28, rgba(L.mid, L.am));
        grd.addColorStop(1, rgba(L.low, 0.97));
        ctx.fillStyle = grd;
        ctx.fill();
        ctx.beginPath();
        for (x = -20; x <= W + 20; x += step) {
          if (x === -20) ctx.moveTo(x, waveY(x)); else ctx.lineTo(x, waveY(x));
        }
        ctx.strokeStyle = rgba(L.hi, L.la);
        ctx.lineWidth = L.lw;
        ctx.stroke();
      });
      ctx.globalCompositeOperation = 'lighter';
      layers.forEach(function (L, li) {
        function waveY(x) {
          var u = x / W;
          return H * (L.y + L.a * (Math.sin(u * Math.PI * 2 * L.k + t * L.v + L.ph) * 0.73
            + Math.sin(u * Math.PI * 2 * L.k2 - t * L.v2 + L.ph * 1.7) * 0.27
            + Math.sin(u * 7.3 + t * 0.11 + li) * 0.035));
        }
        L.fp.forEach(function (f) {
          var fx = ((f.x + t * L.v * 0.004) % 1 + 1) % 1;
          var a = f.a * Math.pow(0.5 + 0.5 * Math.sin(t * f.sw + f.ph), 2.2);
          if (a < 0.03) return;
          var x = fx * W, y = waveY(x) - 1 - f.r;
          var spr = getGlow([255, 226, 145]);
          ctx.globalAlpha = a;
          ctx.drawImage(spr, x - f.r * 3.2, y - f.r * 3.2, f.r * 6.4, f.r * 6.4);
          ctx.globalAlpha = 1;
        });
      });
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Summit Amber: a warm alpine dawn behind four ridgelines ---------- */
  function buildSummitAmber(W, H, rnd) {
    var stars = makeStars(rnd, 95, true);
    var clouds = [];
    for (var i = 0; i < 6; i++) {
      clouds.push({ x: rnd(), y: 0.20 + rnd() * 0.31, w: 0.21 + rnd() * 0.3, h: 0.018 + rnd() * 0.032, a: 0.045 + rnd() * 0.055, sp: 0.0025 + rnd() * 0.004 });
    }
    var dust = [];
    for (var j = 0; j < 42; j++) {
      dust.push({ x: rnd(), y: rnd(), sp: 0.006 + rnd() * 0.016, sw: 0.2 + rnd() * 0.6, ph: rnd() * 6.28, drift: 0.005 + rnd() * 0.02, r: 0.5 + rnd() * 1.3, a: 0.15 + rnd() * 0.35, tw: 0.5 + rnd() * 1.5, c: [253, 230, 138] });
    }
    var ridges = [];
    var defs = [
      { base: 0.615, amp: 0.065, c: [52, 29, 15], rim: [251, 191, 36], rimA: 0.25, f: 5.1, ph: rnd() * 6.28, f2: 11.3, ph2: rnd() * 6.28, f3: 21.7, ph3: rnd() * 6.28 },
      { base: 0.685, amp: 0.075, c: [33, 18, 10], rim: [251, 146, 60], rimA: 0.15, f: 4.2, ph: rnd() * 6.28, f2: 9.6, ph2: rnd() * 6.28, f3: 18.4, ph3: rnd() * 6.28 },
      { base: 0.765, amp: 0.070, c: [21, 12, 7], rim: [180, 83, 9], rimA: 0.11, f: 6.2, ph: rnd() * 6.28, f2: 13.1, ph2: rnd() * 6.28, f3: 25.1, ph3: rnd() * 6.28 },
      { base: 0.855, amp: 0.060, c: [11, 7, 4], rim: [146, 64, 14], rimA: 0.085, f: 5.5, ph: rnd() * 6.28, f2: 10.4, ph2: rnd() * 6.28, f3: 22.3, ph3: rnd() * 6.28 }
    ];
    defs.forEach(function (d) {
      d.n = 56;
      d.pts = [];
      for (var k = 0; k < d.n; k++) {
        var u = k / (d.n - 1);
        var s = 0.52 * Math.abs(Math.sin(u * d.f + d.ph)) + 0.29 * Math.sin(u * d.f2 + d.ph2) + 0.19 * Math.sin(u * d.f3 + d.ph3);
        d.pts.push({ x: u, y: d.base - d.amp * s });
      }
      ridges.push(d);
    });
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H * 0.66);
      g.addColorStop(0, '#05040a');
      g.addColorStop(0.42, '#120e16');
      g.addColorStop(0.78, '#2a170e');
      g.addColorStop(1, '#5b2a0d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090503';
      ctx.fillRect(0, H * 0.66, W, H * 0.34);
      ctx.globalCompositeOperation = 'lighter';
      drawStars(t, stars, 0.56);

      var sx = W * 0.665, sy = H * 0.555, sr = Math.min(W, H) * 0.066;
      var breathe = 0.5 + 0.5 * Math.sin(t * 0.23);
      halo(sx, sy, sr * (7.2 + 0.7 * breathe), [234, 88, 12], 0.16 + 0.035 * breathe);
      halo(sx, sy, sr * 3.3, [251, 146, 60], 0.27 + 0.03 * breathe);
      var disk = ctx.createRadialGradient(sx - sr * 0.2, sy - sr * 0.25, sr * 0.05, sx, sy, sr);
      disk.addColorStop(0, 'rgba(255,250,222,.98)');
      disk.addColorStop(0.45, 'rgba(253,230,138,.94)');
      disk.addColorStop(0.78, 'rgba(251,146,60,.86)');
      disk.addColorStop(1, 'rgba(234,88,12,.36)');
      ctx.fillStyle = disk;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, 6.2832);
      ctx.fill();

      ctx.globalCompositeOperation = 'screen';
      var cloudSpr = getGlow([253, 186, 116]);
      clouds.forEach(function (c) {
        var cx = (((c.x + t * c.sp) % 1.16) - 0.08) * W;
        ctx.globalAlpha = c.a * (0.75 + 0.25 * Math.sin(t * 0.13 + c.x * 9));
        ctx.drawImage(cloudSpr, cx - c.w * W * 0.5, c.y * H - c.h * H, c.w * W, c.h * H * 2);
        ctx.globalAlpha = 1;
      });
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      ridges.forEach(function (d, di) {
        var step = Math.max(8, W / 80), x;
        ctx.beginPath();
        ctx.moveTo(-20, d.pts[0].y * H);
        for (x = -20; x <= W + 20; x += step) {
          var u = clamp(x / W, 0, 1) * (d.n - 1);
          var i0 = Math.floor(u), i1 = Math.min(d.n - 1, i0 + 1), ff = u - i0;
          var yy = (d.pts[i0].y + (d.pts[i1].y - d.pts[i0].y) * ff) * H;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(W + 20, H + 10);
        ctx.lineTo(-20, H + 10);
        ctx.closePath();
        ctx.fillStyle = rgba(d.c, 1);
        ctx.fill();
        /* warm rim light on the ridge line, fading at both sides */
        if (di < 2) {
          var rg = ctx.createLinearGradient(0, 0, W, 0);
          rg.addColorStop(0, rgba(d.rim, 0));
          rg.addColorStop(0.3, rgba(d.rim, d.rimA));
          rg.addColorStop(0.72, rgba(d.rim, d.rimA * 1.5));
          rg.addColorStop(1, rgba(d.rim, 0));
          ctx.beginPath();
          for (x = -20; x <= W + 20; x += step) {
            var uu = clamp(x / W, 0, 1) * (d.n - 1);
            var a0 = Math.floor(uu), a1 = Math.min(d.n - 1, a0 + 1), af = uu - a0;
            var y2 = (d.pts[a0].y + (d.pts[a1].y - d.pts[a0].y) * af) * H;
            if (x === -20) ctx.moveTo(x, y2); else ctx.lineTo(x, y2);
          }
          ctx.strokeStyle = rg;
          ctx.lineWidth = di === 0 ? 1.25 : 1;
          ctx.stroke();
        }
        if (di < ridges.length - 1) {
          ctx.globalCompositeOperation = 'screen';
          var mist = getGlow([255, 183, 77]);
          var shift = ((t * 0.003 + di * 0.31) % 1.1) * W;
          ctx.globalAlpha = 0.055 + 0.018 * Math.sin(t * 0.19 + di);
          ctx.drawImage(mist, shift - W * 0.42, d.base * H - 28, W * 0.8, 76);
          ctx.drawImage(mist, shift - W * 0.42 - W * 0.95, d.base * H - 26, W * 0.7, 66);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      });
      ctx.globalCompositeOperation = 'lighter';
      motes(dust, t);
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- Rib Haze: quiet, wide ribbons of dusk cloud drifting sideways ---------- */
  function ribbonTexture(seed, rgb) {
    var tw = 384, th = 192;
    var c = document.createElement('canvas');
    c.width = tw; c.height = th;
    var g = c.getContext('2d');
    var im = g.createImageData(tw, th), d = im.data, i = 0;
    for (var y = 0; y < th; y++) {
      for (var x = 0; x < tw; x++) {
        var u = x / tw, v = y / th;
        var wave = 0.5 + 0.09 * Math.sin(u * Math.PI * 2 + seed * 0.13) + 0.03 * Math.sin(u * Math.PI * 4 + seed * 0.31);
        var band = Math.exp(-Math.pow((v - wave) / 0.25, 2));
        var n = fbm(u * 3.3 + 4.1, v * 1.7 + 2.3, seed, 4);
        var edge = Math.pow(Math.sin(Math.PI * u), 1.25);
        var a = smoothstep(0.29, 0.78, n) * edge * band;
        d[i++] = rgb[0]; d[i++] = rgb[1]; d[i++] = rgb[2]; d[i++] = Math.round(clamp(a, 0, 1) * 255);
      }
    }
    g.putImageData(im, 0, 0);
    try {
      var soft = document.createElement('canvas');
      soft.width = tw; soft.height = th;
      var sg = soft.getContext('2d');
      sg.filter = 'blur(8px)';
      sg.drawImage(c, 0, 0);
      return soft;
    } catch (e) { return c; }
  }
  function buildRibHaze(W, H, rnd) {
    var layers = [
      { tex: ribbonTexture(97, [129, 122, 204]), speed: 0.0180, phase: rnd(), y: -0.06, h: 0.64, a: 0.72, bob: 0.012, sway: 0.24 },
      { tex: ribbonTexture(151, [177, 133, 194]), speed: 0.0125, phase: rnd(), y: 0.12, h: 0.58, a: 0.60, bob: 0.016, sway: 0.18 },
      { tex: ribbonTexture(211, [211, 142, 157]), speed: 0.0220, phase: rnd(), y: 0.27, h: 0.55, a: 0.64, bob: 0.010, sway: 0.27 },
      { tex: ribbonTexture(269, [227, 170, 124]), speed: 0.0155, phase: rnd(), y: 0.48, h: 0.50, a: 0.48, bob: 0.018, sway: 0.20 }
    ];
    return function (t) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#070611');
      g.addColorStop(0.48, '#12101f');
      g.addColorStop(0.78, '#1b131e');
      g.addColorStop(1, '#090912');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'screen';
      halo(W * 0.24, H * 0.92, W * 0.68, [170, 103, 103], 0.16);
      layers.forEach(function (l) {
        var tileW = W * 1.65;
        var tx = -((((t * l.speed + l.phase) % 1) + 1) % 1) * tileW;
        var dy = Math.sin(t * l.sway + l.phase * 6.283) * H * l.bob;
        ctx.globalAlpha = l.a;
        for (var x = tx; x < W; x += tileW) {
          ctx.drawImage(l.tex, x, l.y * H + dy, tileW, H * l.h);
        }
        ctx.globalAlpha = 1;
      });
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  var BUILDERS = {
    aurora: buildAurora,
    'violet-mist': buildVioletMist,
    'copper-ember': buildCopperEmber,
    'deep-ink': buildDeepInk,
    'teal-rift': buildTealRift,
    'amber-tide': buildAmberTide,
    'summit-amber': buildSummitAmber,
    'rib-haze': buildRibHaze
  };
  var SEEDS = {
    aurora: 11, 'violet-mist': 23, 'copper-ember': 37, 'deep-ink': 41,
    'teal-rift': 59, 'amber-tide': 67, 'summit-amber': 79, 'rib-haze': 97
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
