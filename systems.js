/* 첫 화면 배경 — 작품마다 하나씩.
   작품마다 그 작품의 모양(점균, 폭낭, 루마, 사인파, 손 그림자, 목소리, 공사장…)을
   포트폴리오 사진(루마는 어스토피아 홈페이지)에서, 악보가 있는 곡은 악보에서 가져와 움직이게 한 모델 하나가 배경을 그린다.
   어느 모델이든 W×H 격자에 0–1 밝기(lvl)를 내고, 색은 content.js의 fields가 정한다.
   field.js가 그때 고른 모델 하나만 돌린다.

   모델마다 갖는 것
     cells / coarse  화면 하나에 쓸 칸 수 (마우스 화면 / 터치 화면)
     init(W, H)      격자를 만들고 처음 상태를 놓는다
     setMode(mode)   같은 모델 안의 변주 (예: 루마 하나 / 루마 둘)
     tick()          한 프레임만큼 움직인다
     measure()       lvl에 0–1 밝기를 채운다
     poke(x, y)      첫 화면을 눌렀을 때 (격자 좌표)
     touch(x, y)     마우스가 지나갈 때 (있는 모델만) */
(() => {
  'use strict';
  const rnd = Math.random;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  function neighbours(W, H) {
    const xl = new Int32Array(W), xr = new Int32Array(W), yu = new Int32Array(H), yd = new Int32Array(H);
    for (let x = 0; x < W; x++) { xl[x] = (x - 1 + W) % W; xr[x] = (x + 1) % W; }
    for (let y = 0; y < H; y++) { yu[y] = ((y - 1 + H) % H) * W; yd[y] = ((y + 1) % H) * W; }
    return { xl, xr, yu, yd };
  }

  /* ── 점균 — 〈대필자〉, 〈대필자 part2〉 ────────────────────────
     Jeff Jones(2010) 방식. 에이전트가 흔적을 남기고 앞·왼·오른쪽 센서 중 진한 쪽으로 돈다.
     흔적은 3x3로 퍼지며 옅어진다. 처음엔 먹이 없이 한 덩어리에서 퍼져 나가고,
     누른 자리에만 먹이가 생겨 계속 흔적을 내뿜는다.
     방향은 256개로 나눠 표로 찾는다 (cos·sin을 매번 계산하지 않아 화면 해상도 그대로 돌릴 수 있다). */
  function physarum() {
    const P = { sd: 9, dep: 3, decay: 0.9, density: 0.1, knee: 5, r0: 0.18 };
    const NA = 256, SA = 16, RA = 32, MASK = NA - 1; // 센서 각 π/8, 회전 π/4
    const CO = new Float32Array(NA), SI = new Float32Array(NA), SX = new Float32Array(NA), SY = new Float32Array(NA);
    for (let i = 0; i < NA; i++) {
      const a = (i / NA) * Math.PI * 2;
      CO[i] = Math.cos(a); SI[i] = Math.sin(a); SX[i] = CO[i] * P.sd; SY[i] = SI[i] * P.sd;
    }
    const MAX_FOOD = 14;
    const s = { cells: 1000000, coarse: 300000, W: 0, H: 0, lvl: null, marks: [] };
    let W, H, trail, tmp, occ, nb, N, ax, ay, ah, foods = [];
    const wx = (x) => ((x % W) + W) % W;
    const wy = (y) => ((y % H) + H) % H;

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      trail = new Float32Array(W * H); tmp = new Float32Array(W * H); s.lvl = new Float32Array(W * H);
      occ = new Uint8Array(W * H);
      nb = neighbours(W, H);
      N = Math.floor(W * H * P.density);
      ax = new Float32Array(N); ay = new Float32Array(N); ah = new Uint8Array(N);
      const wide = W > H;
      const cx = W * (wide ? 0.66 : 0.5), cy = H * (wide ? 0.48 : 0.56), r = Math.min(W, H) * P.r0;
      for (let i = 0; i < N; i++) {
        const k = (rnd() * NA) | 0, d = Math.sqrt(rnd()) * r;
        ax[i] = wx(cx + CO[k] * d); ay[i] = wy(cy + SI[k] * d); ah[i] = k;
        occ[(ay[i] | 0) * W + (ax[i] | 0)] = 1;
      }
      foods = [];
      s.marks = foods;
    };

    function blot(cx, cy, r, amt) {
      const x0 = Math.round(cx), y0 = Math.round(cy), r2 = r * r;
      for (let dy = -r; dy <= r; dy++) {
        const yy = wy(y0 + dy) * W;
        for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r2) trail[yy + wx(x0 + dx)] += amt;
      }
    }

    s.tick = () => {
      const dep = P.dep;
      for (let i = 0; i < N; i++) {
        const x = ax[i], y = ay[i];
        let h = ah[i];
        // 앞 · 왼 · 오른쪽 센서
        let sx = (x + SX[h]) | 0, sy = (y + SY[h]) | 0;
        if (sx < 0) sx += W; else if (sx >= W) sx -= W;
        if (sy < 0) sy += H; else if (sy >= H) sy -= H;
        const f = trail[sy * W + sx];
        const hl = (h - SA) & MASK;
        sx = (x + SX[hl]) | 0; sy = (y + SY[hl]) | 0;
        if (sx < 0) sx += W; else if (sx >= W) sx -= W;
        if (sy < 0) sy += H; else if (sy >= H) sy -= H;
        const l = trail[sy * W + sx];
        const hr = (h + SA) & MASK;
        sx = (x + SX[hr]) | 0; sy = (y + SY[hr]) | 0;
        if (sx < 0) sx += W; else if (sx >= W) sx -= W;
        if (sy < 0) sy += H; else if (sy >= H) sy -= H;
        const r = trail[sy * W + sx];
        if (f > l && f > r) { /* 그대로 */ }
        else if (f < l && f < r) h = (h + (rnd() < 0.5 ? -RA : RA)) & MASK;
        else if (l < r) h = (h + RA) & MASK;
        else if (r < l) h = (h - RA) & MASK;
        let nx = x + CO[h], ny = y + SI[h];
        if (nx < 0) nx += W; else if (nx >= W) nx -= W;
        if (ny < 0) ny += H; else if (ny >= H) ny -= H;
        const from = (y | 0) * W + (x | 0), to = (ny | 0) * W + (nx | 0);
        if (to !== from && occ[to]) { ah[i] = (rnd() * NA) | 0; continue; }
        occ[from] = 0; occ[to] = 1;
        ax[i] = nx; ay[i] = ny; ah[i] = h;
        trail[to] += dep;
      }
      const now = performance.now();
      if (foods.some((fd) => fd.until < now)) { foods = foods.filter((fd) => fd.until >= now); s.marks = foods; }
      for (const fd of foods) blot(fd.x, fd.y, 2, 3);

      const { xl, xr, yu, yd } = nb;
      for (let y = 0; y < H; y++) {
        const row = y * W;
        for (let x = 0; x < W; x++) tmp[row + x] = trail[row + xl[x]] + trail[row + x] + trail[row + xr[x]];
      }
      const k = P.decay / 9;
      for (let y = 0; y < H; y++) {
        const row = y * W, up = yu[y], dn = yd[y];
        for (let x = 0; x < W; x++) trail[row + x] = (tmp[up + x] + tmp[row + x] + tmp[dn + x]) * k;
      }
    };

    s.measure = () => {
      const L = s.lvl, K = P.knee;
      for (let i = 0; i < L.length; i++) { const v = trail[i]; L[i] = v / (v + K); }
    };

    s.poke = (x, y) => {
      if (foods.length >= MAX_FOOD) foods.splice(0, 1);
      foods.push({ x: wx(x), y: wy(y), until: Infinity });
      s.marks = foods;
    };
    s.touch = (x, y) => blot(x, y, 3, 3);
    return s;
  }

  /* ── 파동 — 〈파문〉, 〈물〉, 〈a fist…〉 ─────────────────────────
     감쇠하는 2차원 파동 방정식. 가장자리는 막의 테두리처럼 고정.
     〈파문〉에서는 한 자리(폭낭)가 이따금 떨리며 고리를 계속 내보낸다. */
  function wave() {
    const MODES = {
      ripple: { every: 2.4, amp: [8, 12], rad: [2.2, 3.4], damp: 0.9942, tree: true },
      water: { every: 0.5, amp: [5, 8], rad: [1.4, 2.3], damp: 0.991, tree: false },
    };
    const s = { cells: 500000, coarse: 150000, W: 0, H: 0, lvl: null };
    let W, H, a, b, mode = MODES.ripple, n = 0, next = 0, tree = 0;
    const pick = (r) => r[0] + rnd() * (r[1] - r[0]);

    s.setMode = (m) => { mode = MODES[m] || MODES.ripple; };
    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      a = new Float32Array(W * H); b = new Float32Array(W * H); s.lvl = new Float32Array(W * H);
      tree = Math.round(H * 0.6) * W + Math.round(W * (W > H ? 0.72 : 0.5));
      next = 0;
      for (let k = 0; k < 3; k++) drop(2 + rnd() * (W - 4), 2 + rnd() * (H - 4), pick(mode.amp), pick(mode.rad));
    };
    function drop(cx, cy, amp, rad) {
      const R = Math.ceil(rad * 2.5), x0 = Math.round(cx), y0 = Math.round(cy), r2 = rad * rad;
      for (let dy = -R; dy <= R; dy++) {
        const y = y0 + dy;
        if (y < 1 || y >= H - 1) continue;
        for (let dx = -R; dx <= R; dx++) {
          const x = x0 + dx;
          if (x < 1 || x >= W - 1) continue;
          const g = amp * Math.exp(-(dx * dx + dy * dy) / r2), i = y * W + x;
          b[i] += g; a[i] += g;
        }
      }
    }
    function iterate() {
      const C = 0.36, D = mode.damp;
      for (let y = 1; y < H - 1; y++) {
        let i = y * W + 1;
        for (let x = 1; x < W - 1; x++, i++) {
          a[i] = (2 * b[i] - a[i] + C * (b[i - 1] + b[i + 1] + b[i - W] + b[i + W] - 4 * b[i])) * D;
        }
      }
      const t = a; a = b; b = t;
    }
    s.tick = () => {
      iterate(); iterate();
      n++;
      if (--next <= 0) {
        drop(2 + rnd() * (W - 4), 2 + rnd() * (H - 4), pick(mode.amp), pick(mode.rad));
        next = Math.round(60 * mode.every * (0.4 + rnd() * 1.2));
      }
      if (mode.tree) {
        const p = Math.max(0, Math.sin(n * 0.0105));
        b[tree] += Math.sin(n * 0.42) * 2.2 * p * p;
      }
    };
    s.measure = () => {
      const L = s.lvl;
      for (let i = 0; i < L.length; i++) { const v = b[i] < 0 ? -b[i] : b[i]; L[i] = v / (v + 0.4); }
    };
    s.poke = (x, y) => drop(x, y, 12, 2.8);
    s.touch = (x, y) => drop(x, y, 0.3, 1.3);
    return s;
  }

  /* ── 악보 — 〈물 (物, 水)〉, 〈Each and All〉 ────────────────────
     작품의 악보를 크게 확대해 색을 뒤집어 (검은 바탕에 밝은 음표) 천천히 움직인다.
     mul   타악 악보 4쪽. 가운데 1번 프레이즈에서 사방으로 뻗는 원형 구조라,
           그 가운데를 축으로 아주 천천히 돌고 가운데에서 물결이 퍼져 악보를 굴절시킨다.
     each  Part 1 소프라노 악보 한 쪽. 오선 한 줄씩 왼쪽에서 오른쪽으로 읽어 가고,
           화면의 한 자리(지금 부르는 곳)를 지나는 음표가 밝아진다. 마우스 근처도 밝아진다. */
  function score() {
    const MODES = {
      mul: { src: 'images/score-mul.png', pivot: [0.405, 0.475], span: [1.55, 1.2], turn: 900, ripple: true },
      each: { src: 'images/score-each.png', band: [0.44, 0.27], secs: 56, ripple: false },
    };
    const s = { cells: 700000, coarse: 250000, W: 0, H: 0, lvl: null };
    let W, H, M = MODES.mul, img = null, ready = false, inited = false;
    let cv, g, ink, a, b, fx, fy, pg = null, rows = null, wide = true;
    let t = 0, n = 0, next = 0, spot = null;
    const blooms = [];
    const smooth = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };

    s.setMode = (m) => { M = MODES[m] || MODES.mul; };

    function load() {
      if (img) return;
      img = new Image();
      img.decoding = 'async';
      img.onload = () => { if (M === MODES.each) rows = staves(img); ready = true; if (inited) prepare(); };
      img.src = M.src;
    }

    // 오선 찾기: 가로로 길게 어두운 줄 다섯 개가 모이면 오선 하나
    function staves(im) {
      const w = 700, h = Math.round((im.height / im.width) * w);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      const lines = [];
      for (let y = 0; y < h; y++) {
        let dark = 0, x0 = -1, x1 = -1;
        for (let k = 0; k < w; k++) if (d[(y * w + k) * 4] < 150) { dark++; if (x0 < 0) x0 = k; x1 = k; }
        if (dark > w * 0.45) {
          const L = lines[lines.length - 1];
          if (L && y - L.y1 <= 1) { L.y1 = y; } else lines.push({ y0: y, y1: y, x0, x1 });
        }
      }
      const out = [];
      let cur = [];
      for (const L of lines) {
        const prev = cur[cur.length - 1];
        if (prev && (L.y0 - prev.y1) > h * 0.03) { if (cur.length >= 4) out.push(cur); cur = []; }
        cur.push(L);
      }
      if (cur.length >= 4) out.push(cur);
      const res = out.map((ls) => ({
        cy: ls.reduce((q, L) => q + (L.y0 + L.y1) / 2, 0) / ls.length / h,
        x0: Math.min(...ls.map((L) => L.x0)) / w,
        x1: Math.max(...ls.map((L) => L.x1)) / w,
      }));
      return res.length ? res : [0.146, 0.336, 0.523, 0.718, 0.903].map((cy) => ({ cy, x0: 0.07, x1: 0.94 }));
    }

    // 확대한 쪽을 한 번 그려 둔다 (매 프레임은 이걸 옮기거나 돌리기만)
    function prepare() {
      if (!ready || !W) return;
      const z = M === MODES.mul
        ? (H * (wide ? M.span[0] : M.span[1])) / img.height
        : (H * (wide ? M.band[0] : M.band[1])) / (0.2 * img.height);
      pg = document.createElement('canvas');
      pg.width = Math.max(1, Math.round(img.width * z)); pg.height = Math.max(1, Math.round(img.height * z));
      const p = pg.getContext('2d');
      p.imageSmoothingEnabled = true; p.imageSmoothingQuality = 'high';
      p.fillStyle = '#fff'; p.fillRect(0, 0, pg.width, pg.height);
      p.drawImage(img, 0, 0, pg.width, pg.height);
      draw();
    }

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h; wide = W > H;
      s.lvl = new Float32Array(W * H); ink = new Float32Array(W * H);
      a = new Float32Array(W * H); b = new Float32Array(W * H);
      cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      g = cv.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      // 이름·인용구 쪽은 흐리게: 넓은 화면은 왼쪽, 좁은 화면은 위·아래
      fx = new Float32Array(W); fy = new Float32Array(H);
      for (let x = 0; x < W; x++) fx[x] = wide ? 0.16 + 0.84 * smooth(0.06 * W, 0.46 * W, x) : 1;
      for (let y = 0; y < H; y++) fy[y] = wide ? 1 : 0.2 + 0.8 * smooth(0.22 * H, 0.36 * H, y) * (1 - smooth(0.6 * H, 0.7 * H, y));
      inited = true;
      load();
      prepare();
    };

    function anchor() { return wide ? [W * 0.64, H * 0.5] : [W * 0.5, H * 0.48]; }

    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      if (!pg) { ink.fill(0); return; }
      const [ax, ay] = anchor();
      if (M === MODES.mul) {
        const th = (t / M.turn) * Math.PI * 2, zz = 1 + 0.035 * Math.sin(t / 23);
        g.translate(ax, ay); g.rotate(th); g.scale(zz, zz);
        g.drawImage(pg, -M.pivot[0] * pg.width, -M.pivot[1] * pg.height);
      } else {
        const R = rows.length, k = Math.floor(t / M.secs), p = (t % M.secs) / M.secs;
        const f = smooth(M.secs - 5, M.secs, t % M.secs);
        const put = (row, q, alpha, op) => {
          const r = rows[row % R];
          const px = (r.x0 + (r.x1 - r.x0) * (q * 1.06 - 0.03)) * pg.width;
          g.globalAlpha = alpha; g.globalCompositeOperation = op;
          g.drawImage(pg, Math.round((ax - px) * 4) / 4, Math.round((ay - (r.cy + 0.03) * pg.height) * 4) / 4);
        };
        put(k, p, 1 - f, 'source-over');
        if (f > 0) put(k + 1, 0, f, 'multiply');
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      const d = g.getImageData(0, 0, W, H).data;
      for (let i = 0, j = 0; i < ink.length; i++, j += 4) ink[i] = 1 - d[j] / 255;
    }

    function drop(cx, cy, amp, rad) {
      const R = Math.ceil(rad * 2.5), x0 = Math.round(cx), y0 = Math.round(cy), r2 = rad * rad;
      for (let dy = -R; dy <= R; dy++) {
        const y = y0 + dy;
        if (y < 1 || y >= H - 1) continue;
        for (let dx = -R; dx <= R; dx++) {
          const x = x0 + dx;
          if (x < 1 || x >= W - 1) continue;
          const v = amp * Math.exp(-(dx * dx + dy * dy) / r2), i = y * W + x;
          b[i] += v; a[i] += v;
        }
      }
    }
    function iterate() {
      const C = 0.36, D = 0.993;
      for (let y = 1; y < H - 1; y++) {
        let i = y * W + 1;
        for (let x = 1; x < W - 1; x++, i++) a[i] = (2 * b[i] - a[i] + C * (b[i - 1] + b[i + 1] + b[i - W] + b[i + W] - 4 * b[i])) * D;
      }
      const tmp = a; a = b; b = tmp;
    }

    s.tick = () => {
      t += 1 / 60; n++;
      if (M.ripple) {
        iterate(); iterate();
        if (--next <= 0) {
          const [ax, ay] = anchor();
          drop(ax, ay, 30, 4);
          next = Math.round(60 * (3 + rnd() * 1.8));
        }
        if (n % 2 === 0) draw();
      } else draw();
      for (let k = blooms.length - 1; k >= 0; k--) if ((blooms[k].life -= 1 / 60 / 2.4) <= 0) blooms.splice(k, 1);
      if (spot && (spot.life -= 1 / 60 / 1.2) <= 0) spot = null;
    };

    s.measure = () => {
      const L = s.lvl;
      if (M.ripple) {
        const K = 12, LIM = 10;
        for (let y = 0; y < H; y++) {
          const fr = fy[y];
          for (let x = 0; x < W; x++) {
            const i = y * W + x;
            if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) { L[i] = ink[i] * 0.8 * fx[x] * fr; continue; }
            const gx = b[i + 1] - b[i - 1], gy = b[i + W] - b[i - W];
            let ox = Math.round(gx * K), oy = Math.round(gy * K);
            if (ox > LIM) ox = LIM; else if (ox < -LIM) ox = -LIM;
            if (oy > LIM) oy = LIM; else if (oy < -LIM) oy = -LIM;
            let sx = x + ox, sy = y + oy;
            if (sx < 0) sx = 0; else if (sx >= W) sx = W - 1;
            if (sy < 0) sy = 0; else if (sy >= H) sy = H - 1;
            // 물결 마루는 빛을 조금 받는다
            const lit = -(gx + gy) * 0.45;
            L[i] = (ink[sy * W + sx] * 0.8 + (lit > 0 ? (lit > 0.3 ? 0.3 : lit) : 0)) * fx[x] * fr;
          }
        }
      } else {
        const [ax] = anchor(), sig = W * (wide ? 0.1 : 0.22);
        const gl = new Float32Array(W);
        for (let x = 0; x < W; x++) { const d = (x - ax) / sig; gl[x] = 0.5 + 0.38 * Math.exp(-d * d); }
        for (let y = 0; y < H; y++) {
          const fr = fy[y], row = y * W;
          for (let x = 0; x < W; x++) L[row + x] = ink[row + x] * gl[x] * fx[x] * fr;
        }
        // 누른 자리와 마우스 근처는 음표가 밝아진다
        const lights = blooms.map((q) => ({ x: q.x, y: q.y, r: q.r * (1.6 - 0.6 * q.life), k: 0.7 * q.life }));
        if (spot) lights.push({ x: spot.x, y: spot.y, r: Math.min(W, H) * 0.14, k: 0.5 * spot.life });
        for (const q of lights) {
          const R = Math.ceil(q.r * 2), x0 = Math.max(0, Math.round(q.x - R)), x1 = Math.min(W - 1, Math.round(q.x + R));
          const y0 = Math.max(0, Math.round(q.y - R)), y1 = Math.min(H - 1, Math.round(q.y + R)), r2 = q.r * q.r;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const i = y * W + x, dd = ((x - q.x) * (x - q.x) + (y - q.y) * (y - q.y)) / r2;
            if (dd < 4) L[i] += ink[i] * q.k * Math.exp(-dd);
          }
        }
      }
    };

    s.poke = (x, y) => {
      if (M.ripple) drop(x, y, 26, 3.5);
      else { blooms.push({ x, y, r: Math.min(W, H) * 0.12, life: 1 }); if (blooms.length > 4) blooms.shift(); }
    };
    s.touch = (x, y) => {
      if (M.ripple) drop(x, y, 0.8, 1.6);
      else spot = { x, y, life: 1 };
    };
    return s;
  }

  // 선으로 그리는 모델들이 쓰는 작은 캔버스. 흰 선으로 그리고 빨강 채널을 밝기로 읽는다
  function surface(W, H) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.lineCap = 'round'; g.lineJoin = 'round';
    return {
      g,
      clear() { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); },
      read(L) { const d = g.getImageData(0, 0, W, H).data; for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = d[j] / 255; },
    };
  }
  const white = (a) => `rgba(255,255,255,${a < 0 ? 0 : a > 1 ? 1 : a.toFixed(3)})`;

  /* ── 폭낭 — 〈파문〉 ───────────────────────────────────────
     제주 마을 어귀의 폭낭(팽나무) 한 그루. 줄기에 붙인 지오폰이 듣는 떨림이
     밑동에서 가지 끝까지 번져 가고, 땅에는 낮은 고리가 퍼진다. */
  function tree() {
    const s = { cells: 600000, coarse: 200000, W: 0, H: 0, lvl: null };
    let W, H, sf, segs = [], reach = 1, t = 0, next = 1, pulses = [], rings = [], base;

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      s.lvl = new Float32Array(W * H); sf = surface(W, H);
      const wide = W > H;
      base = { x: W * (wide ? 0.7 : 0.56), y: H * (wide ? 0.9 : 0.86) };
      const size = Math.min(H * (wide ? 0.78 : 0.5), W * (wide ? 0.5 : 0.95));
      let seed = 11;
      const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      segs = []; reach = 1;
      // 굵은 밑동이 낮게 갈라져 옆으로 넓게 퍼지는 모양
      (function grow(x, y, a, len, wdt, d, dist) {
        const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
        segs.push({ x0: x, y0: y, x1, y1, w: wdt, d, dist, len });
        if (d >= 8 || len < 1.5) { reach = Math.max(reach, dist + len); return; }
        const n = d === 0 ? 3 : r() < 0.25 ? 3 : 2;
        for (let k = 0; k < n; k++) {
          let b = a + (k - (n - 1) / 2) * (d === 0 ? 0.62 : 0.5) * (0.75 + r() * 0.5) + (r() - 0.5) * 0.35;
          b = -Math.PI / 2 + (b + Math.PI / 2) * (d < 3 ? 1.18 : 1.04); // 옆으로 눕힌다
          grow(x1, y1, b, len * (d === 0 ? 0.62 : 0.72 + r() * 0.1), wdt * 0.66, d + 1, dist + len);
        }
      })(base.x, base.y, -Math.PI / 2 + (r() - 0.5) * 0.1, size * 0.22, size * 0.045, 0, 0);
      pulses = []; rings = []; next = 0.6;
    };
    function pulse(x, y, amp) {
      pulses.push({ t0: t, amp });
      rings.push({ x, y, t0: t, amp });
    }
    s.tick = () => {
      t += 1 / 60;
      if ((next -= 1 / 60) <= 0) { pulse(base.x, base.y, 0.55 + rnd() * 0.45); next = 2.4 + rnd() * 3; }
      if (pulses.length && t - pulses[0].t0 > 4) pulses.shift();
      if (rings.length && t - rings[0].t0 > 6) rings.shift();
    };
    s.measure = () => {
      const g = sf.g;
      sf.clear();
      g.lineWidth = 1;
      for (const r of rings) {
        const age = t - r.t0, rad = age * W * 0.09, a = r.amp * 0.55 * (1 - age / 6);
        g.strokeStyle = white(a);
        g.beginPath(); g.ellipse(r.x, r.y, rad, rad * 0.18, 0, 0, Math.PI * 2); g.stroke();
      }
      const speed = reach / 1.8;
      const sway = (d) => Math.sin(t * 0.55) * d * d * 0.05 + Math.sin(t * 1.3 + d * 0.7) * d * 0.04;
      let shake = 0;
      for (const p of pulses) shake = Math.max(shake, p.amp * Math.max(0, 1 - (t - p.t0) / 2.5));
      for (const sg of segs) {
        let v = 0.3;
        for (const p of pulses) {
          const front = (t - p.t0) * speed, q = (sg.dist + sg.len * 0.5 - front) / (reach * 0.07);
          v += p.amp * 0.75 * Math.exp(-q * q);
        }
        const j = shake * Math.sin(t * 47 + sg.dist) * 0.25 * sg.d;
        g.strokeStyle = white(v);
        g.lineWidth = Math.max(0.7, sg.w);
        g.beginPath();
        g.moveTo(sg.x0 + sway(sg.d), sg.y0);
        g.lineTo(sg.x1 + sway(sg.d + 1) + j, sg.y1);
        g.stroke();
      }
      sf.read(s.lvl);
    };
    s.poke = (x, y) => pulse(x, y, 1);
    return s;
  }

  /* ── 루마 — 〈LUMA〉, 〈Meta Microbiome City〉 ───────────────────────
     어스토피아 홈페이지의 LUMA 이야기 페이지(“Written by LUMA”)에서 상징만 가져왔다.
     현미경으로 본 남조류 세포 같은 물방울 모양 몸(조각을 위에서 본 모양과도 닮았다),
     꼬리 끝에서 좌우로 똑같이 갈라져 퍼지는 맥(조각의 금빛 무늬처럼), 안에서 천천히 도는 둥근 몸 셋.
     이야기 곳곳에 붙은 기호(✺ 루마, 물방울 습도, 〰 떨림, ✦ 빛, ((·)) 소리, ⊕ 기억)가 습한 공기 속에서 떠올랐다 사라진다.
     마우스로 막 가까이를 쓰다듬으면 막이 떨리고, 누르면 그 자리에 기호가 나오고 막에서 작은 세포가 돋는다.
     luma  루마 하나
     pair  〈Meta Microbiome City〉 — 마주 선 루마 둘을 남조류 아나베나 가닥(마디진 세포 사슬, 중간중간 큰 이형세포)이 잇는다.
           곡에서 두 루마가 한 네트워크로 습도·CO₂를 주고받으며 서로의 소리를 바꾸듯, 가닥을 따라 신호가 건너가면
           받은 쪽 막이 떨리고 기호가 나오며, 몇 번은 되받아 보낸다. 루마 몸 안을 누르면 그 루마가 먼저 신호를 보낸다. */
  function cell() {
    const s = { cells: 600000, coarse: 200000, W: 0, H: 0, lvl: null };
    const N = 160, HC = 0.35, TAU = Math.PI * 2;          // 막의 점 수, 둥근 머리의 가운데 (몸 좌표)
    const KINDS = ['luma', 'drop', 'wave', 'spark', 'sound', 'memory', 'luma', 'drop'];
    const REPLY = ['drop', 'wave', 'sound', 'luma'];      // 신호를 받은 루마가 내는 기호
    const VEIN = [1.3, 1.8, 2.3, 2.75];                    // 맥이 닿는 막의 자리 (한쪽만, 반대쪽은 거울)
    const BOD = [{ r: 0.15, o: 0.3, w: 0.06, p: 0 }, { r: 0.13, o: 0.36, w: 0.05, p: 2.2 }, { r: 0.12, o: 0.2, w: -0.08, p: 4.1 }];
    const DUR = 2.6;                                       // 신호가 가닥을 건너는 시간 (초)
    const base = [];
    for (let i = 0; i < N; i++) { const th = (i / N) * TAU; base.push([Math.sin(th) * Math.pow(Math.sin(th / 2), 1.15), -Math.cos(th)]); }
    let W, H, sf, t = 0, u = 0, mode = 'luma';
    let cells = [], signs = [], pulses = [], link = null, nextSign = 0, nextPulse = 0, lastWave = -9, lastX = 0, lastY = 0, said = 0;

    s.setMode = (m) => { mode = m === 'pair' ? 'pair' : 'luma'; };

    function make(cx, cy, R, phi, seed) {
      return { cx, cy, R, phi, seed, wv: new Float32Array(N), ripples: [], buds: [], lastRip: -9, ca: 1, sa: 0, ox: 0, oy: 0, Rf: R, hx: cx, hy: cy };
    }
    function pose(c) {                                     // 천천히 기울고 숨 쉬듯 커졌다 작아진다
      const k = c.seed, phi = c.phi + 0.07 * Math.sin(t * 0.05 + k) + 0.03 * Math.sin(t * 0.13 + k * 2);
      c.ca = Math.cos(phi); c.sa = Math.sin(phi); c.Rf = c.R * (1 + 0.015 * Math.sin(t * 0.4 + k));
      c.hx = c.cx + c.R * 0.04 * Math.sin(t * 0.07 + k); c.hy = c.cy + c.R * 0.03 * Math.sin(t * 0.09 + 1 + k);
      c.ox = c.hx + HC * c.sa * c.Rf; c.oy = c.hy - HC * c.ca * c.Rf;
    }
    // 몸 좌표 → 격자 (꼬리는 천천히 흔들린다)
    const S = (c, x, y) => { const xx = x + 0.1 * Math.sin(t * 0.21 + c.seed) * Math.max(0, -y) ** 2; return [c.ox + (xx * c.ca - y * c.sa) * c.Rf, c.oy + (xx * c.sa + y * c.ca) * c.Rf]; };
    const B = (c, gx, gy) => { const dx = (gx - c.ox) / c.Rf, dy = (gy - c.oy) / c.Rf; return [dx * c.ca + dy * c.sa, -dx * c.sa + dy * c.ca]; };
    const onM = (c, i, k) => { const f = (1 + c.wv[i]) * k; return [base[i][0] * f, HC + (base[i][1] - HC) * f]; };
    const idx = (th) => ((Math.round((th / TAU) * N) % N) + N) % N;

    function wob(c, th) {
      let w = 0.022 * Math.sin(3 * th + t * 0.5 + c.seed) + 0.014 * Math.sin(5 * th - t * 0.8);
      for (const r of c.ripples) {
        const age = t - r.t0;
        let d = Math.abs(th - r.th); if (d > Math.PI) d = TAU - d;
        w += r.a * Math.exp(-age * 1.4) * Math.exp(-(d * d) / 0.5) * Math.sin(d * 10 - age * 9);
      }
      return w;
    }
    function ripple(c, th, a) { c.ripples.push({ th, t0: t, a }); if (c.ripples.length > 6) c.ripples.shift(); }
    function trace(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
    function curve(g, c, p0, p1, p2, p3, n) {              // 몸 좌표의 3차 베지어를 격자에 긋는다
      for (let i = 0; i <= n; i++) {
        const q = i / n, a = (1 - q) ** 3, b = 3 * (1 - q) ** 2 * q, cc = 3 * (1 - q) * q * q, d = q ** 3;
        const [x, y] = S(c, a * p0[0] + b * p1[0] + cc * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + cc * p2[1] + d * p3[1]);
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
    }
    function inside(x, y) {                                // 몸 좌표의 점이 막 안에 있나
      let c = false;
      for (let i = 0, j = N - 1; i < N; j = i++) {
        const [xi, yi] = base[i], [xj, yj] = base[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    }
    function nearest(gx, gy) {                             // 가장 가까운 루마와 그 막의 자리
      let best = null;
      for (const c of cells) {
        pose(c);
        const [x, y] = B(c, gx, gy);
        let bi = 0, bd = Infinity;
        for (let i = 0; i < N; i++) { const dx = base[i][0] - x, dy = base[i][1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } }
        const n = { c, i: bi, th: (bi / N) * TAU, d: Math.sqrt(bd), inside: inside(x, y) };
        if (!best || (n.inside && !best.inside) || (n.inside === best.inside && n.d * c.R < best.d * best.c.R)) best = n;
      }
      return best;
    }

    function addSign(kind, x, y) {
      signs.push({ kind, x, y, vx: (rnd() - 0.5) * u * 0.0004, vy: -u * (0.0005 + rnd() * 0.0005), t0: t, life: 7 + rnd() * 4, sz: u * (0.022 + rnd() * 0.01), rot: (rnd() - 0.5) * 0.6 });
      if (signs.length > 9) signs.shift();
    }
    function glyph(g, k, x, y, sz, a, rot) {
      g.save(); g.translate(x, y); g.rotate(rot);
      g.strokeStyle = white(a); g.fillStyle = white(a); g.lineWidth = 1;
      g.beginPath();
      if (k === 'luma') {                                  // ✺ 루마
        g.arc(0, 0, sz * 0.26, 0, TAU); g.fill(); g.beginPath();
        for (let i = 0; i < 10; i++) { const q = (i / 10) * TAU; g.moveTo(Math.cos(q) * sz * 0.42, Math.sin(q) * sz * 0.42); g.lineTo(Math.cos(q) * sz * 0.7, Math.sin(q) * sz * 0.7); }
        g.stroke();
      } else if (k === 'drop') {                           // 물방울 — 습도
        g.moveTo(0, -sz * 0.7);
        g.bezierCurveTo(sz * 0.12, -sz * 0.4, sz * 0.38, -sz * 0.1, sz * 0.38, sz * 0.15);
        g.arc(0, sz * 0.15, sz * 0.38, 0, Math.PI);
        g.bezierCurveTo(-sz * 0.38, -sz * 0.1, -sz * 0.12, -sz * 0.4, 0, -sz * 0.7);
        g.fill();
      } else if (k === 'wave') {                           // 〰 떨림
        for (let i = 0; i <= 24; i++) { const q = i / 24, xx = (q - 0.5) * sz * 1.8, yy = Math.sin(q * Math.PI * 4 + t * 6) * sz * 0.2; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
        g.stroke();
      } else if (k === 'spark') {                          // ✦ 빛
        const q = sz * 0.16, e = sz * 0.7;
        g.moveTo(0, -e); g.quadraticCurveTo(q, -q, e, 0); g.quadraticCurveTo(q, q, 0, e); g.quadraticCurveTo(-q, q, -e, 0); g.quadraticCurveTo(-q, -q, 0, -e);
        g.fill();
      } else if (k === 'sound') {                          // ((·)) 소리
        g.arc(0, 0, sz * 0.12, 0, TAU); g.fill(); g.beginPath();
        for (const r of [0.38, 0.62]) {
          g.moveTo(Math.cos(-0.7) * sz * r, Math.sin(-0.7) * sz * r); g.arc(0, 0, sz * r, -0.7, 0.7);
          g.moveTo(Math.cos(Math.PI - 0.7) * sz * r, Math.sin(Math.PI - 0.7) * sz * r); g.arc(0, 0, sz * r, Math.PI - 0.7, Math.PI + 0.7);
        }
        g.stroke();
      } else {                                             // ⊕ 기억
        g.arc(0, 0, sz * 0.4, 0, TAU);
        g.moveTo(-sz * 0.65, 0); g.lineTo(sz * 0.65, 0); g.moveTo(0, -sz * 0.65); g.lineTo(0, sz * 0.65);
        g.stroke();
      }
      g.restore();
    }

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h; s.lvl = new Float32Array(W * H); sf = surface(W, H);
      u = Math.min(W, H);
      const wide = W > H * 1.1;
      t = rnd() * 60; nextSign = t + 0.5; nextPulse = t + 1.5;
      signs = []; pulses = []; link = null;
      if (mode === 'pair') {                               // 거울처럼 마주 선 둘: 꼬리는 바깥 아래로
        const R = wide ? Math.min(H * 0.23, W * 0.125) : Math.min(W * 0.22, H * 0.11);
        cells = wide
          ? [make(W * 0.47, H * 0.38, R, 3.78, 0), make(W * 0.85, H * 0.56, R, 2.5, 2.7)]
          : [make(W * 0.27, H * 0.4, R, 3.78, 0), make(W * 0.73, H * 0.53, R, 2.5, 2.7)];
        // 가닥이 닿는 자리: 서로 마주 보는 막
        const near = (a, b) => {
          pose(a);
          let bi = 0, bd = Infinity;
          for (let i = 0; i < N; i++) { const [x, y] = S(a, base[i][0], base[i][1]), d = (x - b.cx) ** 2 + (y - b.cy) ** 2; if (d < bd) { bd = d; bi = i; } }
          return bi;
        };
        link = { ia: near(cells[0], cells[1]), ib: near(cells[1], cells[0]) };
      } else {
        const R = wide ? Math.min(H * 0.36, W * 0.2) : Math.min(W * 0.38, H * 0.18);
        cells = wide ? [make(W * 0.6, H * 0.38, R, 2.5, 0)] : [make(W * 0.44, H * 0.44, R, 2.5, 0)];   // 세로 화면에서는 메뉴와 문구 사이
      }
      for (const c of cells) pose(c);
      for (let k = 0; k < 4; k++) {                        // 처음부터 기호 몇 개, 몸의 오른쪽·아래쪽에
        const c = cells[k % cells.length], a = -1.2 + k * 1.1 + rnd() * 0.5, d = c.R * (1 + rnd() * 0.6);
        addSign(KINDS[k], c.cx + Math.cos(a) * d, c.cy + Math.sin(a) * d * 0.9);
        signs[signs.length - 1].t0 -= rnd() * 5;
      }
    };

    s.tick = () => {
      t += 1 / 60;
      if (t > nextSign) {
        const c = cells[(rnd() * cells.length) | 0], a = rnd() * TAU, d = c.R * (0.95 + rnd() * 0.7);
        const x = c.cx + Math.cos(a) * d, y = c.cy + Math.sin(a) * d * 0.9;
        const name = y < H * 0.28 && x < W * 0.45;            // 이름 위에는 안 띄운다
        if (!name && x > u * 0.04 && x < W - u * 0.04 && y > u * 0.06 && y < H - u * 0.04) addSign(KINDS[(rnd() * KINDS.length) | 0], x, y);
        nextSign = t + (link ? 1.8 : 1.3) + rnd() * 1.4;
      }
      for (const g of signs) { g.x += g.vx; g.y += g.vy; }
      signs = signs.filter((g) => t - g.t0 < g.life);
      for (const c of cells) { c.buds = c.buds.filter((b) => t - b.t0 < 18); c.ripples = c.ripples.filter((r) => t - r.t0 < 4); }
      if (!link) return;
      // 두 루마가 신호를 주고받는다
      if (!pulses.length && t > nextPulse) { pulses.push({ from: rnd() < 0.5 ? 0 : 1, t0: t, hop: 0 }); nextPulse = t + 5 + rnd() * 4; }
      for (const p of pulses) {
        if (!p.sent && t >= p.t0) { p.sent = true; const c = cells[p.from]; ripple(c, ((p.from ? link.ib : link.ia) / N) * TAU, 0.03); }
        if (t - p.t0 < DUR || p.done) continue;
        p.done = true;
        const to = 1 - p.from, c = cells[to], i = to ? link.ib : link.ia;
        ripple(c, (i / N) * TAU, 0.055);
        pose(c);
        const [mx, my] = S(c, ...onM(c, i, 1)), nx = mx - c.hx, ny = my - c.hy, nl = Math.hypot(nx, ny) || 1;
        addSign(REPLY[said++ % REPLY.length], mx + (nx / nl) * u * 0.05, my + (ny / nl) * u * 0.05 - u * 0.02);
        if (p.hop < 4 && rnd() < 0.7) pulses.push({ from: to, t0: t + 0.6 + rnd() * 0.9, hop: p.hop + 1 });
        else nextPulse = t + 4 + rnd() * 4;
      }
      pulses = pulses.filter((p) => !p.done);
    };

    function drawCell(g, c) {
      for (let i = 0; i < N; i++) c.wv[i] = wob(c, (i / N) * TAU);
      const outer = [], inner = [];
      for (let i = 0; i < N; i++) { outer.push(S(c, ...onM(c, i, 1))); inner.push(S(c, ...onM(c, i, 0.94))); }

      trace(g, outer); g.fillStyle = white(0.06); g.fill();          // 반투명한 몸

      g.strokeStyle = white(0.3); g.lineWidth = 1;                    // 맥: 꼬리 끝에서 좌우로 똑같이 갈라진다
      g.beginPath();
      for (let j = 0; j < VEIN.length; j++) {
        const [ex, ey] = onM(c, idx(VEIN[j]), 0.9), sw = 0.04 * Math.sin(t * 0.27 + j * 1.3 + c.seed);
        const [fx, fy] = onM(c, idx(VEIN[j] + 0.32), 0.9);
        for (const m of [1, -1]) {
          const p2 = [(ex * 0.55 + sw) * m, ey * 0.45 + 0.08];
          curve(g, c, [0, -0.86], [0, -0.4], p2, [ex * m, ey], 22);
          if (j % 2) {                                                  // 갈래
            const q = 0.7, a = (1 - q) ** 3, b = 3 * (1 - q) ** 2 * q, cc = 3 * (1 - q) * q * q, d = q ** 3;
            const bx = cc * p2[0] + d * ex * m, by = a * -0.86 + b * -0.4 + cc * p2[1] + d * ey;
            const mid = [(bx + fx * m) / 2 + 0.03 * m, (by + fy) / 2];
            curve(g, c, [bx, by], mid, mid, [fx * m, fy], 10);
          }
        }
      }
      g.stroke();

      for (const b of BOD) {                                         // 안에서 천천히 도는 둥근 몸
        const q = t * b.w + b.p + c.seed, [gx, gy] = S(c, Math.cos(q) * b.o * 0.85, HC + Math.sin(q) * b.o);
        g.beginPath(); g.arc(gx, gy, b.r * c.Rf, 0, TAU);
        g.fillStyle = white(0.12); g.fill();
        g.strokeStyle = white(0.5); g.lineWidth = 1.2; g.stroke();
      }

      trace(g, inner); g.strokeStyle = white(0.3); g.lineWidth = 1; g.stroke();      // 막: 안쪽은 옅게
      trace(g, outer); g.strokeStyle = white(0.78); g.lineWidth = 1.5; g.stroke();   // 바깥은 또렷하게

      for (const b of c.buds) {                                      // 막에서 돋아 떨어져 나가는 작은 세포
        const age = t - b.t0, r = 0.17 * Math.min(1, age / 3), al = Math.min(1, (18 - age) / 4);
        const [mx, my] = onM(c, b.i, 1), nx = base[b.i][0], ny = base[b.i][1] - HC, nl = Math.hypot(nx, ny) || 1;
        const out = r * 0.85 + Math.max(0, age - 5) * 0.03;
        const [gx, gy] = S(c, mx + (nx / nl) * out, my + (ny / nl) * out);
        g.beginPath(); g.arc(gx, gy, r * c.Rf, 0, TAU);
        g.fillStyle = white(0.07 * al); g.fill();
        g.strokeStyle = white(0.7 * al); g.lineWidth = 1.4; g.stroke();
        g.beginPath(); g.arc(gx, gy, r * c.Rf * 0.86, 0, TAU);
        g.strokeStyle = white(0.28 * al); g.lineWidth = 1; g.stroke();
      }
    }

    // 아나베나 가닥: 두 루마의 마주 보는 막을 잇는 마디진 세포 사슬. 신호는 밝은 마디로 건너간다
    function drawLink(g) {
      const A = cells[0], Bc = cells[1];
      const PA = S(A, ...onM(A, link.ia, 1.02)), PB = S(Bc, ...onM(Bc, link.ib, 1.02));
      const na = [PA[0] - A.hx, PA[1] - A.hy], nb = [PB[0] - Bc.hx, PB[1] - Bc.hy];
      const la = Math.hypot(...na) || 1, lb = Math.hypot(...nb) || 1, L = Math.hypot(PB[0] - PA[0], PB[1] - PA[1]);
      const sw = L * 0.1 * Math.sin(t * 0.3), sag = L * 0.18 + L * 0.05 * Math.sin(t * 0.17);
      const px = -(PB[1] - PA[1]) / (L || 1), py = (PB[0] - PA[0]) / (L || 1);
      const P1 = [PA[0] + (na[0] / la) * L * 0.4 + px * sw, PA[1] + (na[1] / la) * L * 0.4 + py * sw + sag];
      const P2 = [PB[0] + (nb[0] / lb) * L * 0.4 - px * sw, PB[1] + (nb[1] / lb) * L * 0.4 - py * sw + sag];
      const M = 80, pts = [], len = [0];
      for (let i = 0; i <= M; i++) {
        const q = i / M, a = (1 - q) ** 3, b = 3 * (1 - q) ** 2 * q, c = 3 * (1 - q) * q * q, d = q ** 3;
        pts.push([a * PA[0] + b * P1[0] + c * P2[0] + d * PB[0], a * PA[1] + b * P1[1] + c * P2[1] + d * PB[1]]);
        if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      const total = len[M], w = u * 0.009, seg = w * 2.6;
      const nrm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(M, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
      const half = (i) => w * (0.84 + 0.16 * Math.sqrt(Math.abs(Math.sin((Math.PI * len[i]) / seg))));   // 마디마다 살짝 잘록하다
      g.strokeStyle = white(0.42); g.lineWidth = 1;
      for (const side of [1, -1]) {
        g.beginPath();
        for (let i = 0; i <= M; i++) { const [nx, ny] = nrm(i), h = half(i) * side; if (i) g.lineTo(pts[i][0] + nx * h, pts[i][1] + ny * h); else g.moveTo(pts[i][0] + nx * h, pts[i][1] + ny * h); }
        g.stroke();
      }
      g.strokeStyle = white(0.28); g.beginPath();                    // 세포 사이 벽
      for (let k = 1, i = 0; k * seg < total; k++) {
        while (i < M && len[i + 1] < k * seg) i++;
        const [nx, ny] = nrm(i), h = w * 0.84;
        g.moveTo(pts[i][0] - nx * h, pts[i][1] - ny * h); g.lineTo(pts[i][0] + nx * h, pts[i][1] + ny * h);
      }
      g.stroke();
      for (const f of [0.34, 0.67]) {                                // 이형세포: 사슬 중간의 조금 큰 둥근 세포
        const i = Math.round(f * M), r = w * 1.35;
        g.beginPath(); g.arc(pts[i][0], pts[i][1], r, 0, TAU);
        g.fillStyle = '#000'; g.fill(); g.fillStyle = white(0.08); g.fill();
        g.strokeStyle = white(0.6); g.lineWidth = 1.2; g.stroke();
      }
      for (const p of pulses) {                                      // 건너가는 신호
        if (t < p.t0) continue;
        const k = clamp01((t - p.t0) / DUR), at = (p.from ? 1 - k : k) * total;
        g.lineWidth = w * 1.3;
        for (let i = 0; i < M; i++) {
          const d = Math.abs((len[i] + len[i + 1]) / 2 - at) / (seg * 1.6);
          if (d >= 1) continue;
          g.strokeStyle = white(0.55 * (1 - d) ** 1.5);
          g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke();
        }
      }
      g.lineWidth = 1;
    }

    s.measure = () => {
      const g = sf.g;
      sf.clear();
      g.globalCompositeOperation = 'source-over';
      for (const c of cells) pose(c);
      if (link) drawLink(g);
      for (const c of cells) drawCell(g, c);

      const c = cells[0], a0 = t * 0.05, ar = c.Rf * 1.12, ae = a0 + 1;   // 이야기 페이지 여백의 점선 화살표
      g.setLineDash([u * 0.012, u * 0.01]); g.strokeStyle = white(0.3); g.lineWidth = 1;
      g.beginPath(); g.arc(c.hx, c.hy, ar, a0, ae); g.stroke(); g.setLineDash([]);
      const ex = c.hx + Math.cos(ae) * ar, ey = c.hy + Math.sin(ae) * ar, tx = -Math.sin(ae), ty = Math.cos(ae), nx = Math.cos(ae), ny = Math.sin(ae), hs = u * 0.012;
      g.fillStyle = white(0.4); g.beginPath();
      g.moveTo(ex + tx * hs, ey + ty * hs);
      g.lineTo(ex - tx * hs * 0.4 + nx * hs * 0.5, ey - ty * hs * 0.4 + ny * hs * 0.5);
      g.lineTo(ex - tx * hs * 0.4 - nx * hs * 0.5, ey - ty * hs * 0.4 - ny * hs * 0.5);
      g.closePath(); g.fill();

      for (const sg of signs) {
        const k = clamp01((t - sg.t0) / sg.life);
        glyph(g, sg.kind, sg.x, sg.y, sg.sz, 0.85 * Math.pow(Math.sin(Math.PI * k), 0.7), sg.rot);
      }
      sf.read(s.lvl);
    };

    // 쓰다듬기: 막 가까이에서 마우스가 움직이면 그 자리가 떨리고 떨림 기호가 나온다
    s.touch = (x, y) => {
      const moved = Math.hypot(x - lastX, y - lastY) > 0.8; lastX = x; lastY = y;
      if (!moved) return;
      const n = nearest(x, y);
      if (!n || n.d > 0.35) return;
      if (t - n.c.lastRip > 0.3) { ripple(n.c, n.th, 0.03); n.c.lastRip = t; }
      if (t - lastWave > 1.1) { addSign('wave', x + (rnd() - 0.5) * u * 0.05, y - u * 0.04); lastWave = t; }
    };
    s.poke = (x, y) => {
      const n = nearest(x, y);
      if (!n) return;
      ripple(n.c, n.th, 0.06);
      addSign(n.inside ? 'sound' : KINDS[(rnd() * KINDS.length) | 0], x, y);
      if (!n.inside && n.c.buds.length < 3) n.c.buds.push({ i: n.i, t0: t });
      if (n.inside && link && pulses.length < 3) pulses.push({ from: cells.indexOf(n.c), t0: t, hop: 0 });
    };
    return s;
  }

  /* ── 점 · 선 · 면 — 〈Circular-point, line and plane〉 ──────────────
     흑백의 철사 삼각형들이 천천히 돈다. 꼭짓점(점) → 모서리(선) → 선을 촘촘히 늘어놓은 면이 번갈아 나온다. */
  function wire() {
    const s = { cells: 600000, coarse: 200000, W: 0, H: 0, lvl: null };
    let W, H, sf, t = 0, shapes = [];
    function shape(x, y, z) {
      const n = rnd() < 0.5 ? 3 : 4, v = [];
      for (let k = 0; k < n; k++) v.push([(rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9]);
      return { x, y, z, v, ax: rnd() * 6, ay: rnd() * 6, sx: (rnd() - 0.5) * 0.4, sy: 0.12 + rnd() * 0.25, born: t };
    }
    s.init = (w, h) => {
      W = s.W = w; H = s.H = h; s.lvl = new Float32Array(W * H); sf = surface(W, H);
      shapes = [];
      const wide = W > H;
      for (let k = 0; k < 7; k++) shapes.push(shape((rnd() - 0.5) * (wide ? 4.2 : 2), (rnd() - 0.5) * (wide ? 2 : 3.4), 3 + rnd() * 2.5));
      t = 0;
    };
    s.tick = () => { t += 1 / 60; if (shapes.length > 9) shapes.splice(7, 1); };
    function project(sh) {
      const cy = Math.cos(sh.ay + t * sh.sy), syy = Math.sin(sh.ay + t * sh.sy), cx = Math.cos(sh.ax + t * sh.sx), sxx = Math.sin(sh.ax + t * sh.sx);
      const F = Math.min(W, H) * 1.15;
      return sh.v.map(([x, y, z]) => {
        let X1 = x * cy + z * syy, Z1 = -x * syy + z * cy;
        const Y1 = y * cx - Z1 * sxx; Z1 = y * sxx + Z1 * cx;
        const Z = sh.z + Z1;
        return [W / 2 + ((sh.x + X1) / Z) * F, H / 2 + ((sh.y + Y1) / Z) * F, Z];
      });
    }
    s.measure = () => {
      const g = sf.g;
      sf.clear();
      const c = (t / 9) % 3;
      const near = (k) => { const d = Math.min(Math.abs(c - k), 3 - Math.abs(c - k)); return clamp01(1.3 - d * 1.2); };
      const wp = near(0), wl = Math.max(near(1), 0.25), ws = near(2);
      for (const sh of shapes) {
        const P = project(sh), n = P.length, born = clamp01((t - sh.born) / 1.5);
        const depth = (p) => clamp01(1.25 - (p[2] - 3) / 4);
        if (wl > 0) {
          g.lineWidth = 1;
          for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
            g.strokeStyle = white(wl * 0.85 * depth(P[a]) * born);
            g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke();
          }
        }
        if (ws > 0) {
          // 두 모서리 사이를 선 열여섯 개로 이어 면을 만든다
          const A0 = P[0], A1 = P[1], B0 = P[n - 1], B1 = P[n - 2];
          g.lineWidth = 0.7;
          g.strokeStyle = white(ws * 0.6 * depth(A0) * born);
          g.beginPath();
          for (let k = 0; k <= 16; k++) {
            const q = k / 16;
            g.moveTo(A0[0] + (A1[0] - A0[0]) * q, A0[1] + (A1[1] - A0[1]) * q);
            g.lineTo(B0[0] + (B1[0] - B0[0]) * q, B0[1] + (B1[1] - B0[1]) * q);
          }
          g.stroke();
        }
        if (wp > 0) {
          for (const p of P) { g.fillStyle = white(wp * depth(p) * born); g.beginPath(); g.arc(p[0], p[1], 1.6, 0, Math.PI * 2); g.fill(); }
        }
      }
      sf.read(s.lvl);
    };
    s.poke = (x, y) => {
      const z = 3.2, F = Math.min(W, H) * 1.15;
      shapes.unshift(shape(((x - W / 2) / F) * z, ((y - H / 2) / F) * z, z));
      shapes[0].born = t;
    };
    return s;
  }

  /* ── 그림자로 연주하기 — 〈Re-Construction Pt.2 for Impulse: 그림자 놀이〉 ─────────
     포트폴리오 사진에서 연주자 뒤 화면에 비친 것: 위에서 내려다본 라이트 컨트롤러 네 판(2×2).
     판 밑의 조도 센서가 손 그림자를 읽어 소리를 바꾼다. 손이 높이 뜨면 그림자가 크고 흐려지고,
     판에 가까이 내려오면 작고 또렷해진다. 그림자가 덮은 판은 테두리가 밝아지고 가운데에 고리가 퍼진다
     (연주 화면의 판마다 있던 원처럼). 마우스를 올리면 그 자리에도 손 그림자가 진다. */
  function shadow() {
    const s = { cells: 300000, coarse: 100000, W: 0, H: 0, lvl: null };
    const GAP = 0.07, BASE = 0.3;
    const PC = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (0.5 + GAP / 2), b * (0.5 + GAP / 2)]); // 판 네 개의 가운데
    const FING = [[-0.14, 0.25], [-0.05, 0.3], [0.05, 0.28], [0.14, 0.21]];                                   // 검지 → 새끼 [자리, 길이]
    const cover = [0, 0, 0, 0];
    let W, H, sf, layer, lg, t = 0, cx = 0, cy = 0, side = 0, rot = -0.14, hands = [], me = null;

    // 컨트롤러 좌표(가운데 0, 판 한 변 1) ↔ 격자 좌표
    const toG = (u, v) => { const c = Math.cos(rot), n = Math.sin(rot); return [cx + (u * c - v * n) * side, cy + (u * n + v * c) * side]; };
    const fromG = (x, y) => { const c = Math.cos(rot), n = Math.sin(rot), dx = (x - cx) / side, dy = (y - cy) / side; return [dx * c + dy * n, -dx * n + dy * c]; };
    function quad(g, u0, v0, u1, v1) {
      const P = [toG(u0, v0), toG(u1, v0), toG(u1, v1), toG(u0, v1)];
      g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) g.lineTo(P[i][0], P[i][1]); g.closePath();
    }

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h; s.lvl = new Float32Array(W * H); sf = surface(W, H);
      layer = document.createElement('canvas'); layer.width = W; layer.height = H;
      lg = layer.getContext('2d', { willReadFrequently: true });
      lg.lineCap = 'round'; lg.lineJoin = 'round';
      const wide = W > H * 1.1;
      side = wide ? Math.min(H * 0.38, W * 0.2) : Math.min(W * 0.32, H * 0.15);
      cx = wide ? W * 0.64 : W * 0.5; cy = wide ? H * 0.52 : H * 0.48;   // 세로 화면에서는 메뉴와 문구 사이
      hands = [-1, 1].map((sd) => ({ sd, ph: rnd() * 20, sp: 0.8 + rnd() * 0.4, u: 0, v: 0, h: 0.5, a: 0, curl: 0 }));
      me = { u: 0, v: 0, tu: 0, tv: 0, show: 0, until: -9, down: -9 };
      cover.fill(0);
      t = rnd() * 60;
    };

    s.tick = () => {
      t += 1 / 60;
      for (const k of hands) {       // 왼손은 왼쪽 두 판, 오른손은 오른쪽 두 판 위를 주로 오간다
        const q = t * 0.11 * k.sp + k.ph;
        k.u = k.sd * (0.5 + 0.42 * Math.sin(q * 0.83)) + 0.18 * Math.sin(q * 1.9 + k.sd);
        k.v = 0.25 + 0.6 * Math.sin(q * 0.61 + k.sd * 2) + 0.12 * Math.sin(q * 2.3);
        k.h = 0.5 + 0.5 * Math.sin(q * 1.37 + k.ph);
        k.a = -k.sd * 0.3 + 0.18 * Math.sin(q * 0.97);
        k.curl = 0.5 + 0.5 * Math.sin(q * 2.9 + 1.3);
      }
      me.show += ((t < me.until ? 1 : 0) - me.show) * 0.08;
      me.u += (me.tu - me.u) * 0.25; me.v += (me.tv - me.v) * 0.25;
    };

    // 손 하나를 layer에 그린다 (손바닥 가운데가 0,0, 손가락이 위로, 단위는 판 한 변)
    function drawHand(sd, gx, gy, ang, sc, curl) {
      lg.setTransform(1, 0, 0, 1, 0, 0);
      lg.clearRect(0, 0, W, H);
      const k = side * sc, c = Math.cos(ang) * k, n = Math.sin(ang) * k;
      lg.setTransform(c, n, -n, c, gx, gy);
      lg.fillStyle = '#fff'; lg.strokeStyle = '#fff';
      lg.beginPath(); lg.ellipse(0, 0, 0.2, 0.23, 0, 0, Math.PI * 2); lg.fill();
      lg.lineWidth = 0.095;
      lg.beginPath();
      for (const [fx, L] of FING) { const x = fx * sd, l = L * (1 - 0.4 * curl); lg.moveTo(x, -0.14); lg.lineTo(x * 1.2, -0.14 - l); }
      lg.moveTo(-sd * 0.15, 0.02); lg.lineTo(-sd * 0.34, -0.16 + 0.05 * curl); // 엄지
      lg.stroke();
      lg.lineWidth = 0.26;
      lg.beginPath(); lg.moveTo(0, 0.15); lg.lineTo(sd * 0.22, 1.8); lg.stroke(); // 손목 · 팔
      lg.setTransform(1, 0, 0, 1, 0, 0);
    }
    // 손 모양을 화면 밖에 그리고 그 그림자만 화면에 떨어뜨린다 — 높이 뜰수록 크고 흐리게
    function cast(gx, gy, ang, sd, h, curl, alpha) {
      drawHand(sd, gx + side * 0.07 * h, gy + side * 0.05 * h, ang, 1 + 0.4 * h, curl);
      const g = sf.g;
      g.save();
      g.shadowColor = `rgba(0,0,0,${clamp01(alpha).toFixed(3)})`;
      g.shadowBlur = side * (0.035 + 0.12 * h);
      g.shadowOffsetX = W + 50;
      g.drawImage(layer, -W - 50, 0);
      g.restore();
    }
    // 판 하나가 손 그림자에 얼마나 덮였나 (조도 센서가 읽는 값)
    function coverOf(p, u, v, a, h, alpha) {
      const mu = u + Math.sin(a) * 0.12, mv = v - Math.cos(a) * 0.12, r = 0.34 * (1 + 0.4 * h);
      const du = PC[p][0] - mu, dv = PC[p][1] - mv;
      return alpha * Math.exp(-(du * du + dv * dv) / (r * r));
    }

    s.measure = () => {
      const g = sf.g;
      const dn = clamp01(1 - (t - me.down) / 1.6), mh = 0.35 * (1 - dn) + 0.02, ma = (0.72 - 0.35 * mh) * me.show;
      for (let p = 0; p < 4; p++) {
        let c = 0;
        for (const k of hands) c += coverOf(p, k.u, k.v, k.a, k.h, 0.72 - 0.35 * k.h);
        if (me.show > 0.02) c += coverOf(p, me.u, me.v, 0.1, mh, ma);
        cover[p] += (Math.min(1, c) - cover[p]) * 0.12;
      }

      sf.clear();
      g.globalCompositeOperation = 'source-over';
      g.lineWidth = 1;
      quad(g, -1.2, -1.2, 1.2, 1.2);                       // 컨트롤러 몸체 (사진 속 파란 테두리)
      g.fillStyle = white(0.07); g.fill();
      g.strokeStyle = white(0.2); g.stroke();
      for (const [pu, pv] of PC) {
        quad(g, pu - 0.5, pv - 0.5, pu + 0.5, pv + 0.5);
        g.fillStyle = white(BASE); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.16)';                 // 확산판 밑으로 비치는 LED 줄
        g.beginPath();
        for (let r = 1; r < 7; r++) {
          const vv = pv - 0.5 + r / 7, [x0, y0] = toG(pu - 0.47, vv), [x1, y1] = toG(pu + 0.47, vv);
          g.moveTo(x0, y0); g.lineTo(x1, y1);
        }
        g.stroke();
      }

      for (const k of hands) { const [gx, gy] = toG(k.u, k.v); cast(gx, gy, rot + k.a, k.sd, k.h, k.curl, 0.72 - 0.35 * k.h); }
      if (me.show > 0.02) { const [gx, gy] = toG(me.u, me.v); cast(gx, gy, rot + 0.1, 1, mh, 0.3, ma); }

      for (let p = 0; p < 4; p++) {
        const [pu, pv] = PC[p], c = cover[p];
        quad(g, pu - 0.5, pv - 0.5, pu + 0.5, pv + 0.5);
        g.strokeStyle = white(0.42 + 0.55 * c); g.lineWidth = 1 + c; g.stroke();
        if (c > 0.08) {
          const [x, y] = toG(pu, pv);
          g.strokeStyle = white(0.12 + 0.45 * c); g.lineWidth = 1;
          g.beginPath(); g.arc(x, y, side * (0.08 + 0.32 * c), 0, Math.PI * 2); g.stroke();
        }
      }
      sf.read(s.lvl);
    };

    // 마우스가 지나가면 그 자리에 손 그림자 (손끝이 마우스 자리에 오게)
    s.touch = (x, y) => {
      const [u, v] = fromG(x, y);
      me.tu = u; me.tv = v + 0.3;
      if (me.show < 0.05) { me.u = me.tu; me.v = me.tv; }
      me.until = Math.max(me.until, t + 0.2);
    };
    // 누르면 손이 판에 닿을 듯 내려왔다 올라간다
    s.poke = (x, y) => { s.touch(x, y); me.u = me.tu; me.v = me.tv; me.until = t + 3; me.down = t; };
    return s;
  }

  /* ── 빛과 운반자 — 〈燐: Phos(빛) 그리고 phorus(운반자)〉 ──────────
     빛을 든 손 몇이 허공에 궤적을 남긴다. 궤적은 천천히 사그라든다.
     첫 화면에서 글이 놓이는 쪽(넓으면 왼쪽, 좁으면 위쪽)은 검게 덮이니 손들은 그 반대쪽에서 움직인다. */
  function trails() {
    const s = { cells: 400000, coarse: 120000, W: 0, H: 0, lvl: null };
    let W, H, B, t = 0, bearers = [];
    const wide = () => W / H > 1.05;
    function bearer(x, y) {
      const f = () => 0.05 + rnd() * 0.25;
      return { fx: [f(), f(), f()], fy: [f(), f(), f()], px: [rnd() * 6, rnd() * 6, rnd() * 6], py: [rnd() * 6, rnd() * 6, rnd() * 6],
        ox: x ?? W * (wide() ? 0.45 + rnd() * 0.38 : 0.2 + rnd() * 0.6), oy: y ?? H * (wide() ? 0.25 + rnd() * 0.5 : 0.5 + rnd() * 0.32),
        lx: null, ly: null, life: x == null ? Infinity : 12 };
    }
    s.init = (w, h) => {
      W = s.W = w; H = s.H = h; s.lvl = new Float32Array(W * H); B = new Float32Array(W * H);
      bearers = [bearer(), bearer(), bearer(), bearer(), bearer(), bearer()];
      t = rnd() * 100;
      for (let i = 0; i < 420; i++) s.tick(); // 처음부터 궤적이 보이게
    };
    function dab(x, y, v) {
      const xi = x | 0, yi = y | 0;
      if (xi < 0 || yi < 0 || xi >= W - 1 || yi >= H - 1) return;
      const fx = x - xi, fy = y - yi, i = yi * W + xi;
      B[i] += v * (1 - fx) * (1 - fy); B[i + 1] += v * fx * (1 - fy); B[i + W] += v * (1 - fx) * fy; B[i + W + 1] += v * fx * fy;
    }
    s.tick = () => {
      t += 1 / 60;
      for (let i = 0; i < B.length; i++) B[i] *= 0.9965; // 반쯤 사그라드는 데 3초 남짓
      const u = Math.min(W, H);
      bearers = bearers.filter((b) => (b.life -= 1 / 60) > 0);
      for (const b of bearers) {
        let x = b.ox, y = b.oy;
        for (let k = 0; k < 3; k++) { x += Math.sin(t * b.fx[k] + b.px[k]) * u * 0.22 / (k + 1); y += Math.sin(t * b.fy[k] + b.py[k]) * u * 0.18 / (k + 1); }
        if (b.lx != null) {
          const dx = x - b.lx, dy = y - b.ly, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
          const fade = b.life === Infinity ? 1 : Math.min(1, b.life / 3);
          for (let k = 0; k < n; k++) dab(b.lx + (dx * k) / n, b.ly + (dy * k) / n, (0.5 / n) * 2 * fade);
        }
        b.lx = x; b.ly = y;
      }
    };
    s.measure = () => {
      const L = s.lvl;
      // 빠르게 지나간 자리(옅은 빛)도 보이게 — 옅은 쪽을 들어 올린다
      for (let i = 0; i < L.length; i++) { const v = B[i]; L[i] = v > 0.002 ? 1 - Math.exp(-2.6 * v) : 0; }
      for (const b of bearers) if (b.lx != null) { const i = (b.ly | 0) * W + (b.lx | 0); if (i >= 0 && i < L.length) { L[i] = 1; if (i + 1 < L.length) L[i + 1] = 1; } }
    };
    s.poke = (x, y) => { bearers.push(bearer(x, y)); if (bearers.length > 8) bearers.splice(4, 1); };
    return s;
  }

  /* ── 맞춰지는 사인파 — 〈귀맞춤〉 ──────────────────────────────
     두 사인파 무늬가 겹친 등고선. 둘의 진동수가 천천히 가까워졌다 멀어지며 맥놀이처럼 무늬가 숨쉰다. */
  function lines() {
    const s = { cells: 220000, coarse: 70000, W: 0, H: 0, lvl: null };
    let W, H, X, Y, t = 0, rings = [];
    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      X = new Float32Array(W); Y = new Float32Array(H); s.lvl = new Float32Array(W * H);
      const u = H / 2;
      for (let x = 0; x < W; x++) X[x] = (x - W / 2) / u;
      for (let y = 0; y < H; y++) Y[y] = (y - H / 2) / u;
      rings = [];
    };
    s.tick = () => {
      t += 0.8 / 60;
      if (rings.length && t - rings[0].t > 9) rings.shift();
    };
    s.measure = () => {
      const L = s.lvl;
      const detune = 0.5 + 0.5 * Math.sin(t * 0.07);         // 0이면 두 파가 같은 높이
      const k1 = 7, k2 = 7 * (1 + 0.35 * detune);
      const ax = -0.55 * (W / H), bx = 0.55 * (W / H), ay = 0.1 * Math.sin(t * 0.11), by = -0.1 * Math.sin(t * 0.09);
      const p1 = t * 1.4, p2 = t * 1.4 * (1 + 0.35 * detune);
      const rs = rings.map((g) => ({ x: X[Math.min(W - 1, g.x | 0)], y: Y[Math.min(H - 1, g.y | 0)], age: t - g.t }));
      const lw = 0.13;
      for (let y = 0; y < H; y++) {
        const yy = Y[y];
        let i = y * W;
        for (let x = 0; x < W; x++, i++) {
          const xx = X[x];
          const d1 = Math.sqrt((xx - ax) * (xx - ax) + (yy - ay) * (yy - ay)), d2 = Math.sqrt((xx - bx) * (xx - bx) + (yy - by) * (yy - by));
          let f = Math.sin(d1 * k1 - p1) + Math.sin(d2 * k2 - p2);
          for (const g of rs) {
            const ex = xx - g.x, ey = yy - g.y, d = Math.sqrt(ex * ex + ey * ey), fr = d - g.age * 0.5;
            f += 1.4 * Math.exp(-fr * fr * 5) * (1 - g.age / 9) * Math.sin(d * 14 - g.age * 6);
          }
          let v = 0;
          const q = f * 1.5, dq = Math.abs(q - Math.round(q));
          if (dq < lw && f < 1.6 && f > -1.6) v = 1 - dq / lw; // 꼭대기·골짜기의 작은 고리는 그리지 않는다
          L[i] = v * 0.72;
        }
      }
    };
    s.poke = (x, y) => { rings.push({ x, y, t }); if (rings.length > 5) rings.shift(); };
    return s;
  }

  /* ── 스펙트로그램 — 〈freq.hierarchy〉, 워크숍 ──────────────────
     오른쪽에서 새 시간 조각이 들어와 왼쪽으로 흘러간다. 위가 높은 소리, 아래가 낮은 소리(로그 눈금).
     voice  말하는 목소리: 음절, 모음 포먼트, 자음의 잡음
     field  현장 녹음: 바닥 소음, 지나가는 차, 새, 발소리 */
  function spectrum() {
    const FMIN = 55, FMAX = 9000, LOGR = Math.log(FMAX / FMIN);
    const VOWELS = [[800, 1200, 2600], [300, 2300, 3000], [350, 800, 2300], [500, 1900, 2600], [500, 900, 2400]];
    const s = { cells: 600000, coarse: 180000, W: 0, H: 0, lvl: null };
    let W, H, buf, col, head = 0, per = 1, dt = 1 / 60, mode = 'voice', st = {}, pokes = [];
    const yOf = (f) => (H - 1) * (1 - Math.log(f / FMIN) / LOGR);
    const fOf = (y) => FMIN * Math.exp((1 - y / (H - 1)) * LOGR);

    function tone(f, amp, wid) {
      if (f < FMIN || f > FMAX || amp <= 0) return;
      const yc = yOf(f), y0 = Math.max(0, Math.floor(yc - 3 * wid)), y1 = Math.min(H - 1, Math.ceil(yc + 3 * wid));
      for (let y = y0; y <= y1; y++) { const d = (y - yc) / wid; col[y] += amp * Math.exp(-d * d); }
    }
    function band(f0, f1, amp) {
      const y0 = Math.max(0, Math.floor(yOf(f1))), y1 = Math.min(H - 1, Math.ceil(yOf(f0)));
      for (let y = y0; y <= y1; y++) col[y] += amp * (0.4 + rnd() * 0.6);
    }

    const SYNTH = {
      voice() {
        for (let y = 0; y < H; y++) col[y] = rnd() * 0.045;
        if (!st.on) Object.assign(st, { on: 1, gap: 0.4, phrase: 7, left: 0, age: 0, dur: 0.2, base: 160, vowel: VOWELS[0], cons: false, accent: 0 });
        if (st.gap > 0) {
          st.gap -= dt;
          if (st.gap <= 0) {
            st.dur = 0.12 + rnd() * 0.26; st.left = st.dur; st.age = 0;
            st.vowel = VOWELS[(rnd() * VOWELS.length) | 0];
            st.cons = rnd() < 0.65;
            st.accent = rnd() < 0.3 ? 1 + rnd() : rnd() * 0.4 - 0.2;
            st.base = 118 + st.phrase * 7 + rnd() * 12; // 한 구절 안에서 점점 내려온다
          }
          return;
        }
        st.age += dt; st.left -= dt;
        const env = Math.min(1, st.age / 0.03) * Math.min(1, Math.max(0, st.left) / 0.05);
        if (st.cons && st.age < 0.05) band(2200, 7600, 0.4 * (1 - st.age / 0.05));
        const f0 = st.base * (1 + 0.12 * Math.sin((Math.PI * st.age) / st.dur) * st.accent);
        const fm = st.vowel;
        for (let h = 1; h * f0 < FMAX; h++) {
          const fh = h * f0;
          let g = 0;
          for (let j = 0; j < 3; j++) { const d = (fh - fm[j]) / (fm[j] * 0.12 + 60); g += [1, 0.7, 0.35][j] / (1 + d * d); }
          tone(fh, (env * g * 0.95) / Math.pow(h, 0.3), 0.8);
        }
        if (st.left <= 0) {
          st.phrase--;
          st.gap = st.phrase > 0 ? 0.04 + rnd() * 0.1 : 0.5 + rnd() * 0.7;
          if (st.phrase <= 0) st.phrase = 5 + ((rnd() * 9) | 0);
        }
      },
      field() {
        for (let y = 0; y < H; y++) col[y] = rnd() * (0.03 + 0.12 * Math.pow(y / H, 2.2));
        if (!st.on) Object.assign(st, { on: 1, birds: [], car: 0, carT: 2.5, carAge: 0, carDur: 3, walk: false, walkT: 4, stepT: 0 });
        st.carT -= dt;
        if (st.carT <= 0) { st.car = 1; st.carAge = 0; st.carDur = 2 + rnd() * 2.5; st.carT = 6 + rnd() * 9; }
        if (st.car) {
          st.carAge += dt;
          const p = st.carAge / st.carDur;
          if (p >= 1) st.car = 0;
          else band(60, 300 + 500 * Math.sin(Math.PI * p), 0.34 * Math.sin(Math.PI * p));
        }
        if (rnd() < dt * 0.8) {
          st.birds.push({ f: 2200 + rnd() * 3400, slope: (rnd() - 0.5) * 9, age: 0, dur: 0.05 + rnd() * 0.14, gap: 0.05 + rnd() * 0.07, reps: 1 + ((rnd() * 6) | 0) });
        }
        st.birds = st.birds.filter((b) => {
          b.age += dt;
          if (b.age < b.dur) { const f = b.f * Math.pow(2, b.slope * b.age); tone(f, 1, 1.1); tone(f * 2, 0.3, 0.9); }
          else if (b.age > b.dur + b.gap) { b.reps--; b.age = 0; b.f *= 0.96 + rnd() * 0.08; }
          return b.reps > 0;
        });
        st.walkT -= dt;
        if (st.walkT <= 0) { st.walk = !st.walk; st.walkT = st.walk ? 3 + rnd() * 4 : 6 + rnd() * 8; }
        if (st.walk) {
          st.stepT -= dt;
          if (st.stepT <= 0) st.stepT = 0.52 + rnd() * 0.06;
          if (st.stepT > 0.5) band(150, 2400, 0.2);
        }
      },
    };

    function push() {
      col = buf.subarray(head * H, head * H + H);
      SYNTH[mode]();
      if (pokes.length) {
        pokes = pokes.filter((p) => {
          p.age += dt;
          const env = 1 - p.age / 1.6;
          if (env <= 0) return false;
          for (let h = 1; h <= 6; h++) tone(p.f * h * (1 + 0.04 * p.age), (0.9 * env) / h, 0.9);
          return true;
        });
      }
      head = (head + 1) % W;
    }

    s.setMode = (m) => { if (SYNTH[m] && m !== mode) { mode = m; st = {}; } };
    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      buf = new Float32Array(W * H); s.lvl = new Float32Array(W * H);
      head = 0; per = Math.max(1, Math.round(W / 420)); dt = 1 / (60 * per); st = {}; pokes = [];
      for (let i = 0; i < W; i++) push(); // 처음부터 화면이 차 있게
    };
    s.tick = () => { for (let i = 0; i < per; i++) push(); };
    s.measure = () => {
      const L = s.lvl;
      for (let x = 0; x < W; x++) {
        const src = ((head + x) % W) * H;
        for (let y = 0; y < H; y++) { const v = buf[src + y]; L[y * W + x] = v > 1 ? 1 : v; }
      }
    };
    s.poke = (x, y) => { pokes.push({ f: fOf(Math.max(0, Math.min(H - 1, y))), age: 0 }); };
    return s;
  }

  /* ── 무너지는 더미 — 〈잔해들〉 ──────────────────────────────
     창이 난 벽 조각이 떨어져 부서지고, 모래처럼 쌓인다. 더미가 높아지면 바닥이 조금씩 빠진다. */
  function debris() {
    const s = { cells: 350000, coarse: 100000, W: 0, H: 0, lvl: null };
    let W, H, g, n = 0, next = 0, flip = 0, fill = 0;

    s.init = (w, h) => {
      W = s.W = w; H = s.H = h;
      g = new Uint8Array(W * H); s.lvl = new Float32Array(W * H);
      for (let x = 0; x < W; x++) {
        const hh = Math.round(H * (0.05 + 0.07 * (0.5 + 0.5 * Math.sin(x * 0.031 + 1)) + 0.02 * rnd()));
        for (let y = H - hh; y < H; y++) g[y * W + x] = 70 + rnd() * 90;
      }
      for (let k = 0; k < 3; k++) slab(W * (0.15 + rnd() * 0.7), H * (0.1 + rnd() * 0.3));
      next = 40;
    };
    function slab(cx, top) {
      const w = 10 + ((rnd() * 34) | 0), h = 8 + ((rnd() * 16) | 0), base = 110 + rnd() * 70;
      const x0 = Math.round(cx - w / 2), y0 = Math.max(0, Math.round(top));
      for (let dy = 0; dy < h; dy++) {
        const y = y0 + dy;
        if (y >= H) break;
        for (let dx = 0; dx < w; dx++) {
          const x = x0 + dx;
          if (x < 0 || x >= W) continue;
          const i = y * W + x;
          if (g[i]) continue;
          let v = base + (rnd() * 24 - 12);
          if (dy === 0 || dy === h - 1) v = Math.min(250, base + 70);            // 처마 · 바닥선
          else if (dx % 8 >= 2 && dx % 8 <= 5 && dy % 7 >= 2 && dy % 7 <= 4) v = 30; // 창
          g[i] = v;
        }
      }
    }
    function fall() {
      for (let y = H - 2; y >= 0; y--) {
        const row = y * W, below = row + W, ltr = (y + flip) & 1;
        for (let k = 0; k < W; k++) {
          const x = ltr ? k : W - 1 - k, i = row + x, v = g[i];
          if (!v) continue;
          if (!g[below + x]) { g[below + x] = v; g[i] = 0; continue; }
          const sd = rnd() < 0.5 ? -1 : 1;
          let nx = x + sd;
          if (nx >= 0 && nx < W && !g[below + nx] && !g[row + nx]) { g[below + nx] = v; g[i] = 0; continue; }
          nx = x - sd;
          if (nx >= 0 && nx < W && !g[below + nx] && !g[row + nx]) { g[below + nx] = v; g[i] = 0; }
        }
      }
      flip ^= 1;
    }
    s.tick = () => {
      fall(); fall();
      n++;
      if (--next <= 0) { slab(W * (0.06 + rnd() * 0.88), 0); next = 70 + ((rnd() * 120) | 0); }
      if (n % 30 === 0) { let c = 0; for (let i = 0; i < g.length; i += 7) if (g[i]) c++; fill = (c * 7) / g.length; }
      if (fill > 0.22 && n % 3 === 0) g.fill(0, (H - 1) * W, H * W); // 바닥이 빠진다
    };
    s.measure = () => {
      const L = s.lvl;
      for (let i = 0; i < L.length; i++) L[i] = g[i] * 0.0029; // 가장 밝아도 0.74
    };
    s.poke = (x, y) => slab(x, y - 6);
    return s;
  }

  window.Systems = { physarum, wave, score, tree, cell, wire, shadow, trails, lines, spectrum, debris };
})();
