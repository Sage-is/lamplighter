/* First-person castle drawn only with 8x8 tiles from a shared library (BX3D-style idea, own code and art).
   Build: draw the castle from many spots, dither, cut into tiles, merge similar ones into a library.
   Play: work out the current view, then replace every 8x8 cell with the closest library tile. */
const Castle = (() => {
  const W = 256, H = 192, TW = 32, TH = 24, F = 150, HOR = 100, EYE = 0.35, SPRING = 0.62, APEX = 1.35, COLR = 0.065;
  const COOL = 0, WARM = 1, GLASS = 2, RED = 3, DUSK = 4, AZURE = 5, R = 16;             // materials = palettes; R = light cells per bay
  /* the castle being shown; load() replaces all of this */
  let MW = 1, MH = 1, open = new Uint8Array(1), shut = new Uint8Array(1), carpet = new Uint8Array(1), faces = {}, mix = [], seed = 0, doors = [], column = new Uint8Array(4), light = new Float32Array(1), fmat = new Uint8Array(1), ao = new Float32Array(1), ambient = 0.29, bolt = new Float32Array(1), calmL, calmM, boltL, boltM;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const setDoors = o => doors.forEach(([x, z, k]) => shut[z * MW + x] = o[k] ? 0 : k + 1);      // x, z, key (0 silver, 1 gold)
  const solid = (x, z) => x < 0 || z < 0 || x >= MW || z >= MH || !open[z * MW + x] || shut[z * MW + x] > 0;
  const hash = (a, b) => { let n = Math.imul(a + 71, 374761393) ^ Math.imul(b + 13, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return (n ^ n >>> 16) >>> 0; };

  /* pointed-arch profile, 1 at the middle of a bay and 0 at its columns */
  const ARCH = Float32Array.from({ length: 257 }, (_, i) => { const d = Math.abs(i / 128 - 1), k = 0.7; return Math.sqrt(Math.max(0, (1 + k) ** 2 - (d + k) ** 2) / ((1 + k) ** 2 - k * k)); });
  const VT = new Float32Array(1 << 14);                              // one bay of the vault, height looked up instead of worked out
  for (let i = 0; i < 1 << 14; i++) VT[i] = SPRING + (APEX - SPRING) * Math.max(ARCH[(i & 127) * 2 + 1], ARCH[(i >> 7) * 2 + 1]);
  const vault = (x, z) => VT[(z * 128 & 127) << 7 | x * 128 & 127];

  /* what hangs on a wall: 0 stone, 1 torch, 2 stained glass, 3 banner, 4-5 locked doors, 6 glowing writing, 7 bone niche, 8 barred gate, 9 read writing, 10 open gate */
  const faceKind = (wx, wz, ox, oz) => { const c = wz * MW + wx; if (shut[c]) return 3 + shut[c]; const f = faces[c]; if (f) return f;
    let h = hash(wx * 3 + ox + seed, wz * 5 + oz) % 100; for (const [k, share] of mix) { if (h < share) return k; h -= share; } return 0; };
  const stone = m => m === GLASS || m === AZURE ? COOL : m;
  const sees = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 8); for (let i = 1; i < n; i++) if (solid(Math.floor(ax + (bx - ax) * i / n), Math.floor(az + (bz - az) * i / n))) return false; return true; };
  function load(l) {
    MW = l.w; MH = l.h; open = l.open; carpet = l.carpet; faces = l.faces; mix = l.mix; seed = l.seed; doors = l.doors; ambient = l.ambient ?? 0.29; setSight(l.sight ?? 3); shut = new Uint8Array(MW * MH);
    column = new Uint8Array((MW + 1) * (MH + 1)); for (let z = 0; z <= MH; z++) for (let x = 0; x <= MW; x++) column[z * (MW + 1) + x] = +[[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => !solid(x + a, z + b));
    const LW = MW * R, N = LW * MH * R, warm = new Float32Array(N), cool = new Float32Array(N); bolt = new Float32Array(N); light = new Float32Array(N); fmat = new Uint8Array(N); ao = new Float32Array(N).fill(1);
    const shine = (x, z, lx, lz, k, a, b, m) => { const B = R / 4;   // each lamp lights only the bays near it; shadows are worked out per quarter bay
      for (let qz = Math.max(0, (z - 3) * 4); qz < Math.min(MH, z + 4) * 4; qz++) for (let qx = Math.max(0, (x - 3) * 4); qx < Math.min(MW, x + 4) * 4; qx++) {
        const cx = (qx + 0.5) / 4, cz = (qz + 0.5) / 4; if ((cx - lx) ** 2 + (cz - lz) ** 2 > 9.5 || solid(cx | 0, cz | 0) || !sees(cx, cz, lx, lz)) continue;
        for (let j = qz * B; j < qz * B + B; j++) for (let i = qx * B; i < qx * B + B; i++) { const px = (i + 0.5) / R, pz = (j + 0.5) / R, d = (lx - px) ** 2 + (lz - pz) ** 2; if (d > 9) continue; const v = 1 / (1 + d * 3.2) - 0.033, c = j * LW + i;
          if (k === 1) warm[c] += v * 0.85; else if (k === 6) warm[c] += v * 0.5; else { cool[c] += v * 0.6; const out = -(a * (px - lx) + b * (pz - lz)), across = Math.abs(a ? pz - lz : px - lx); if (k === 2) bolt[c] += (1 / (1 + d * 0.9) - 0.11) * 0.9 + (out > 0 && out < 3 && across < 0.2 + out * 0.12 ? 0.55 * (1 - out / 3) : 0); if (k === 2 && out > 0.25 && out < 1.15 && across < 0.17 && across > 0.02) fmat[c] = m; } } } };
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) if (!solid(x, z)) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(x + a, z + b)) {
      const k = faceKind(x + a, z + b, -a, -b); if (k !== 1 && k !== 2 && k !== 6 && k !== 8) continue;
      shine(x, z, x + 0.5 + a * 0.42, z + 0.5 + b * 0.42, k, a, b, (x + a) * 31 + z + b & 1 ? AZURE : GLASS); }
    for (const q of l.candles || []) shine(q.x | 0, q.z | 0, q.x, q.z, 1, 0, 0, 0);                 // standing candelabra light the middle of great rooms
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) { if (solid(x, z)) continue; const t = l.tint[z * MW + x], W0 = solid(x - 1, z), E0 = solid(x + 1, z), N0 = solid(x, z - 1), S0 = solid(x, z + 1);
      for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) { const c = (z * R + j) * LW + x * R + i, w = warm[c], k = cool[c], fx = (i + 0.5) / R, fz = (j + 0.5) / R;
        light[c] = Math.min(0.82, ambient + w * 0.8 + k + (t < 255 ? 0.12 : 0)); if (t < 255) fmat[c] = t; else if (!fmat[c]) fmat[c] = w > 0.24 && w > k ? WARM : w > 0.11 && w > k * 0.6 ? DUSK : COOL;
        let gap = Math.hypot(Math.min(fx, 1 - fx), Math.min(fz, 1 - fz)) - COLR; if (W0) gap = Math.min(gap, fx); if (E0) gap = Math.min(gap, 1 - fx); if (N0) gap = Math.min(gap, fz); if (S0) gap = Math.min(gap, 1 - fz); ao[c] = 0.62 + 0.38 * Math.min(1, Math.max(0, gap) / 0.2); } }
    /* the same castle as a lightning flash shows it: white light through the windows, torches overpowered near them */
    calmL = light; calmM = fmat; boltL = new Float32Array(N); boltM = fmat.slice();
    for (let c = 0; c < N; c++) { const b = Math.min(1, bolt[c]); boltL[c] = Math.min(1, light[c] * (1 - b * 0.4) + b * 0.95 + 0.05); if (b > 0.16 && fmat[c] < 6) boltM[c] = COOL; }
  }
  const storm = on => { light = on ? boltL : calmL; fmat = on ? boltM : calmM; };
  const cellAt = (x, z) => Math.min(MH * R - 1, Math.max(0, z * R | 0)) * MW * R + Math.min(MW * R - 1, Math.max(0, x * R | 0));

  const shade = new Float32Array(W * H), mats = new Uint8Array(W * H), zbuf = new Float32Array(W), px = new Uint8Array(W * H);
  const BRICK = Float32Array.from({ length: 1 << 14 }, (_, i) => (hash(i >> 4, i & 15) % 5) * 0.06 - 0.06);
  let sMat = 0;
  /* wall picture at u (0-1 across the bay) and height y; returns brightness, sets sMat */
  function wall(kind, u, y, L, base, id, fine) {
    sMat = base; const d = Math.abs(u - 0.5);
    if (kind === 2) {
      const half = y < 0.3 ? 0 : y < 0.72 ? 0.22 : 0.22 * ARCH[Math.min(256, Math.round(128 + (y - 0.72) / 0.36 * 128))];
      if (d < half) { sMat = id & 1 ? AZURE : GLASS; if (d < 0.014 || Math.abs((y * 7) % 1 - 0.5) > 0.44) return 0.05;
        const q = hash((u * 12 | 0) + id * 7, y * 14 | 0) % 4; return [0.42, 0.66, 0.8, 0.98][q]; }
      if (d < half + 0.045 && y > 0.26) return Math.min(1, L + 0.3);
    }
    if (kind === 1) { const fy = y - 0.5;
      if (fy > 0 && fy < 0.17 && d < 0.045 * (1 - fy / 0.17) + 0.006) { sMat = WARM; return 1; }
      if (fy <= 0 && fy > -0.12 && d < 0.018) return 0.02;
      if (fy <= 0.0 && fy > -0.03 && d < 0.05) return 0.02;
      if (fy > 0 && fy < 0.2 && d < 0.075 * (1 - fy / 0.2) + 0.012) { sMat = WARM; return 0.1; }
      const gy = (fy - 0.08) * 0.8, g = Math.sqrt(d * d + gy * gy); if (g < 0.3) { sMat = WARM; L = Math.min(0.8, L + (0.3 - g) * 0.7); } }
    if (kind === 3 && d < 0.19 && y > 0.32 + d * 0.35 && y < 0.86) { sMat = RED; if (d > 0.16) return 0.95 * L + 0.3; return d + Math.abs(y - 0.62) < 0.1 && d + Math.abs(y - 0.62) > 0.05 ? 0.95 : L * 0.75 + 0.1; }
    if (kind === 6 || kind === 9) {                                  // letters of light on a dark slab
      if (d < 0.36 && y > 0.36 && y < 0.72) { if (d > 0.335 || y < 0.38 || y > 0.7) return Math.min(1, L + 0.35);
        const gx = (u - 0.17) / 0.165, g = gx | 0, fx = gx - g, fy = (y - 0.42) / 0.24; sMat = kind === 6 ? WARM : COOL; if (g < 4 && fy > 0 && fy < 1 && fx > 0.12 && fx < 0.88) { const h = hash(id * 5 + g, 77), px = (fx - 0.12) / 0.76, top = fy > 0.8 && px > (h & 1) * 0.2, leg = px > 0.76 && fy > (h >> 1 & 3) * 0.12, left = (h >> 3 & 1) && px < 0.24 && fy < 0.72, bar = (h >> 4 & 1) && fy < 0.18, dot = (h >> 5 & 1) && Math.abs(px - 0.45) < 0.13 && Math.abs(fy - 0.45) < 0.14; if (top || leg || left || bar || dot) return kind === 6 ? 1 : 0.62; }
        return 0.06; }
    }
    if (kind === 12) {                                               // bookcases: six shelves of spines, each run bound in one colour
      if (y < 0.05 || y > 0.98) return y < 0.05 || y < 1.01 ? Math.min(1, L * 0.7 + 0.12) : L * 0.8;
      const s = (y - 0.05) * 6.45, sh = s | 0, sy = s - sh, up = Math.abs((u * 2 + 0.5) % 1 - 0.5); sMat = DUSK; if (up < 0.03) return Math.min(1, L * 0.8 + 0.1); if (sy < 0.12) return Math.min(1, L * 0.95 + 0.14);
      const b = u * 30, n = b | 0, f = b - n, h = hash(n + id * 40, sh), run = hash((u * 6 | 0) + id * 7, sh + 3) % 8; if (sy > 0.72 + (h % 5) * 0.05 || h % 23 === 0) return 0.05;
      sMat = run < 3 ? WARM : run < 5 ? RED : run < 7 ? DUSK : COOL; const v = L * (0.72 + (h >> 4 & 3) * 0.13); return (f < 0.16 ? v * (1 - 0.65 * fine) : (h >> 7 & 3) === 0 && Math.abs(sy - 0.52) < 0.06 ? Math.min(1, v + 0.4 * fine) : v);
    }
    if (kind === 7) {                                                // catacomb shelves of skulls
      const s = y > 0.12 && y < 0.36 ? (y - 0.12) / 0.24 : y > 0.44 && y < 0.68 ? (y - 0.44) / 0.24 : -1;
      if (s >= 0 && d < 0.4) { const q = (u - 0.1) * 6.25, n = q | 0, fx = q - n - 0.5, w = hash(n + id * 3, y > 0.4 ? 5 : 9), r = Math.hypot(fx * 1.05, (s - 0.42) * 1.25); if (w % 5 && r < 0.42) { sMat = DUSK; const ex = Math.abs(Math.abs(fx) - 0.17), ey = Math.abs(s - 0.42); if (ex < 0.09 && ey < 0.08) return 0.02; if (Math.abs(fx) < 0.04 && s < 0.3 && s > 0.2) return 0.05; return Math.min(1, L * 1.1 + 0.42 - r * 0.7); } return s < 0.07 ? L * 0.8 : L * 0.14; }
      if (d < 0.43 && y > 0.09 && y < 0.71) return Math.min(1, L + 0.16);
    }
    if (kind === 8 || kind === 10) {                                 // the way onward: bars, or moonlight once they rise
      const half = y < 0.62 ? 0.36 : 0.36 * ARCH[Math.min(256, Math.round(128 + (y - 0.62) / 0.5 * 128))];
      if (d < half) { if (kind === 10) { sMat = AZURE; return Math.min(1, 0.45 + (0.36 - d) * 1.1 + y * 0.25); } sMat = COOL; const bx = Math.abs(u * 11 % 1 - 0.5), by = Math.abs(y * 7 % 1 - 0.5); return bx < 0.13 ? 0.75 : by < 0.1 ? 0.5 : 0.04; }
      if (d < half + 0.06) return Math.min(1, L + 0.32);
    }
    if (kind === 4 || kind === 5) {                                                  // oak door, iron bands, lock plate in the colour of its key
      const half = y < 0.62 ? 0.36 : 0.36 * ARCH[Math.min(256, Math.round(128 + (y - 0.62) / 0.5 * 128))];
      if (d < half) { sMat = DUSK; if (Math.hypot(d, y - 0.36) < 0.05) { sMat = kind === 4 ? COOL : WARM; return d < 0.012 && y < 0.37 ? 0 : 1; }
        if (d > half - 0.022 || Math.abs(y - 0.18) < 0.022 || Math.abs(y - 0.56) < 0.022) { const st = Math.abs(u * 12 % 1 - 0.5) < 0.12; return st ? L + 0.45 : 0.1; }
        const pl = u * 9 % 1; return pl < 0.09 ? 0.08 : L * (0.62 + (hash(u * 9 | 0, id) % 4) * 0.07 + 0.1 * Math.sin(y * 60 + u * 40) * fine); }
      if (d < half + 0.05) return Math.min(1, L + 0.2);
    }
    const ry = y * 8.6957, row = ry | 0, fy = ry - row, bu = u * 4 + (row & 1) * 0.5, fu = bu - (bu | 0);
    if (fy < 0.1 || fu < 0.045) return L * (0.9 - 0.42 * fine);
    return L * (0.9 + BRICK[((bu | 0) + id * 9 & 1023) << 4 | row] * fine + (fy > 0.8 ? 0.14 * fine : 0)) * (y > 0.7 ? 1 - (y - 0.7) * 0.5 : 1);
  }

  let cd = 0;
  /* distance from the middle of the carpet; bits 1 north, 2 east, 4 south, 8 west say which way it runs */
  const runner = (b, x, z) => { const a = Math.abs(x), c = Math.abs(z), v = a < 0.3 && (z < 0 ? b & 1 : b & 4), h = c < 0.3 && (x > 0 ? b & 2 : b & 8); if (v && h) return 0; return v ? (c < 0.3 && b & 10 ? Math.min(a, 0.2) : a) : h ? (a < 0.3 && b & 5 ? Math.min(c, 0.2) : c) : a < 0.3 && c < 0.3 ? Math.max(a, c) : 1; };
  /* ---------- dithering: ways to fake in-between shades with only four ----------
     map     a repeating grid of thresholds; each pixel is decided on its own
     spread  each pixel's rounding error is pushed onto its neighbours. Lovely in a still, but the specks jump about when the view moves,
             so the steady version leans each decision toward a fixed pattern of engraved lines */
  const blueNoise = n => {                                           // void and cluster: always fill the emptiest spot, so no clumps and no pattern
    const N = n * n, e = new Float32Array(N), rank = new Float32Array(N).fill(-1), bell = new Float32Array(N); for (let i = 0; i < N; i++) { const x = Math.min(i % n, n - i % n), y = Math.min(i / n | 0, n - (i / n | 0)); bell[i] = Math.exp(-(x * x + y * y) / 4.5); }
    for (let k = 0; k < N; k++) { let b = -1; for (let i = 0; i < N; i++) if (rank[i] < 0 && (b < 0 || e[i] < e[b] - 1e-6)) b = i; if (!k) b = 37; rank[b] = (k + 0.5) / N; for (let i = 0; i < N; i++) e[i] += bell[((i / n | 0) - (b / n | 0) + n) % n * n + (i % n - b % n + n) % n]; } return rank; };
  const order = m => m.map(v => (v + 0.5) / m.length), B2 = [0, 2, 3, 1], bayer = n => { let m = [0]; for (let k = 1; k < n; k *= 2) { const o = m; m = []; for (let y = 0; y < k * 2; y++) for (let x = 0; x < k * 2; x++) m.push(o[(y % k) * k + x % k] * 4 + B2[(y >= k) * 2 + (x >= k)]); } return order(m); };
  const LINES = order([0, 5, 10, 15, 4, 9, 14, 3, 8, 13, 2, 7, 12, 1, 6, 11]);
  const DITHERS = [
    { id: 'bayer4', name: 'Bayer 4×4', kind: 'map', n: 4, m: BAYER }, { id: 'bayer2', name: 'Bayer 2×2', kind: 'map', n: 2, m: bayer(2) }, { id: 'bayer8', name: 'Bayer 8×8', kind: 'map', n: 8, m: bayer(8) },
    { id: 'dots', name: 'Halftone dots', kind: 'map', n: 4, m: order([12, 5, 6, 13, 4, 0, 1, 7, 11, 3, 2, 8, 15, 10, 9, 14]) }, { id: 'lines', name: 'Engraved lines', kind: 'map', n: 4, m: LINES },
    { id: 'blue', name: 'Blue noise', kind: 'map', n: 32 }, { id: 'steady', name: 'Steady Atkinson', kind: 'spread', guide: 0.6 }, { id: 'atkinson', name: 'Atkinson', kind: 'spread', guide: 0 }, { id: 'floyd', name: 'Floyd–Steinberg', kind: 'spread', guide: 0 },
    { id: 'none', name: 'None', kind: 'map', n: 1, m: [0.5] }];
  let dither = DITHERS[0], blue = null; const grain = new Float32Array(1024), push = new Float32Array(260 * 3);
  /* grain is the threshold grid that moving figures use; the spreading methods borrow blue noise, since a figure can't pass its error to the wall behind it */
  function setDither(id) { dither = DITHERS.find(d => d.id === id) || DITHERS[0]; let d = dither; if (d.id === 'blue' || d.kind === 'spread') { blue ??= blueNoise(32); if (d.id === 'blue') d.m = blue; else d = d.guide ? { n: 4, m: LINES } : { n: 32, m: blue }; } for (let i = 0; i < 1024; i++) grain[i] = d.m[(i >> 5) % d.n * d.n + (i & 31) % d.n]; return dither.id; }
  setDither('bayer4');
  function speckle(q, W) {                                           // any method, full size, into px
    const L = q === 1 ? 0 : q === 2 ? 1 : 2; if (dither.kind === 'map') { for (let y = 0, p = 0; y < 192; y++) { const row = (y >> L) * W, g = (y & 31) << 5; for (let x = 0; x < 256; x++, p++) { const v = shade[row + (x >> L)] * 3 + grain[g | x & 31] | 0; px[p] = v < 0 ? 0 : v > 3 ? 3 : v; } } return; }
    const floyd = dither.id === 'floyd', lean = dither.guide; let a = push.subarray(0, 260), b = push.subarray(260, 520), c = push.subarray(520, 780); push.fill(0);   // a, b, c: this row and the two below
    for (let y = 0, p = 0; y < 192; y++) { const row = (y >> L) * W;
      for (let x = 0, i = 1; x < 256; x++, p++, i++) { const s = shade[row + (x >> L)], want = (s < 0 ? 0 : s > 1 ? 1 : s) * 3 + a[i]; let v = want + 0.5 + (lean && (LINES[(y & 3) << 2 | x & 3] - 0.5) * lean) | 0; v = v < 0 ? 0 : v > 3 ? 3 : v; px[p] = v;
        if (floyd) { const e = (want - v) / 16; a[i + 1] += e * 7; b[i - 1] += e * 3; b[i] += e * 5; b[i + 1] += e; }
        else { const e = (want - v) / 8; a[i + 1] += e; a[i + 2] += e; b[i - 1] += e; b[i] += e; b[i + 1] += e; c[i] += e; } }                    // Atkinson hands on only six eighths, which keeps darks dark and lights clean
      a.fill(0); const t = a; a = b; b = c; c = t; }
  }
  /* darkness with distance. Light is split in two: what lamps, windows and lightning put there carries a long way,
     while the faint ambient light of bare stone sinks smoothly to black. Your own lamp, dim or open, adds light around you. */
  const CARRY = new Float32Array(1024), SINK = new Float32Array(1024), LAMP = new Float32Array(1024);
  const setSight = far => { for (let i = 0; i < 1024; i++) { const t = i / 16; CARRY[i] = 1 / (1 + t * 0.045); SINK[i] = Math.exp(-((Math.max(0, t - 0.6) / far) ** 1.35)); } }; setSight(3);
  let lampNow = -1; const setLamp = v => { if (v === lampNow) return; lampNow = v; const amp = 0.04 + v * 0.44, far = 1.8 + v * 4; for (let i = 0; i < 1024; i++) LAMP[i] = amp * Math.max(0, 1 - i / 16 / far); }; setLamp(0);   // 0 dim, 1 wide open
  /* what share of the light at a spot reaches your eye from t bays away */
  const reach = (l, t) => { const i = t < 63.9 ? t * 16 | 0 : 1023, base = l < ambient ? l : ambient; return l > 0.01 ? Math.min(Math.max(1.35, 0.78 / l), ((l - base) * CARRY[i] + base * SINK[i] + LAMP[i]) / l) : 0; };
  /* one first-person view: brightness and material for each pixel */
  function render(cam, q = 1, keysOnly = false) {                       // q = 1 shades every pixel, 2 every second, 4 every fourth
    const W = 256 / q, H = 192 / q, F = 150 / q, HOR = 100 / q, two = q === 1 ? 2 : 1;
    const sa = Math.sin(cam.a), ca = Math.cos(cam.a), fx = sa, fz = -ca, rx = ca, rz = sa;
    for (let sx = 0; sx < W; sx++) {
      const s = (sx + 0.5 - W / 2) / F, dx = fx + rx * s, dz = fz + rz * s, dd = dx * dx + dz * dz;
      let cx = Math.floor(cam.x), cz = Math.floor(cam.z), stX = dx < 0 ? -1 : 1, stZ = dz < 0 ? -1 : 1;
      const ix = Math.abs(1 / (dx || 1e-9)), iz = Math.abs(1 / (dz || 1e-9));
      let tx = (dx < 0 ? cam.x - cx : cx + 1 - cam.x) * ix, tz = (dz < 0 ? cam.z - cz : cz + 1 - cam.z) * iz, side = 0, t = 0, colT = 1e9, colN = 0;
      for (let n = 0; n < 90; n++) {
        if (colT > 1e8) for (let q = 0; q < (n ? 2 : 4); q++) { const gx = !n ? cx + (q & 1) : side ? cx + q : cx + (stX > 0 ? 1 : 0), gz = !n ? cz + (q >> 1) : side ? cz + (stZ > 0 ? 1 : 0) : cz + q; if (!column[gz * (MW + 1) + gx]) continue;
          const ox = cam.x - gx, oz = cam.z - gz, b = ox * dx + oz * dz, disc = b * b - dd * (ox * ox + oz * oz - COLR * COLR);
          if (disc > 0) { const r = (-b - Math.sqrt(disc)) / dd; if (r > 0.02 && r < colT) { colT = r; colN = ((ox + dx * r) * rx + (oz + dz * r) * rz) / COLR; } } }
        if (tx < tz) { t = tx; tx += ix; cx += stX; side = 0; } else { t = tz; tz += iz; cz += stZ; side = 1; }
        if (solid(cx, cz)) break;
      }
      const hx = cam.x + dx * t, hz = cam.z + dz * t, u = side ? hx - Math.floor(hx) : hz - Math.floor(hz);
      const kind = faceKind(cx, cz, side ? 0 : -stX, side ? -stZ : 0), top = SPRING + (APEX - SPRING) * ARCH[u * 256 | 0];
      const lc = cellAt(hx - (side ? 0 : stX * 0.05), hz - (side ? stZ * 0.05 : 0)), far = reach(light[lc], t), glowing = CARRY[Math.min(1023, t * 16 | 0)], wl = light[lc] * (side ? 1 : 0.86), wm = stone(fmat[lc]), fine = Math.max(0, Math.min(1, 1.5 - t / 5)), id = cx * 31 + cz;
      const yT = Math.max(0, Math.ceil(HOR - (top - EYE) / t * F)), yB = Math.min(H, Math.ceil(HOR + EYE / t * F));
      if (wl * far < 0.03 && kind !== 1 && kind !== 2 && kind !== 6 && kind !== 8 && kind !== 10) { for (let y = yT, p = yT * W + sx; y < yB; y++, p += W) { shade[p] = 0; mats[p] = wm; } }   // too dark to see: skip the bricks
      else for (let y = yT; y < yB; y++) { const p = y * W + sx; const v = wall(kind, u, EYE + (HOR - y - 0.5) / F * t, wl, wm, id, fine); shade[p] = v * (sMat === GLASS || sMat === AZURE || v >= 0.99 && sMat === WARM ? glowing : far); mats[p] = sMat; }
      for (let y = yB; y < H; y++) {                                // floor: flagstones, carpet, light from windows
        const ft = EYE * F / (y + 0.5 - HOR), x = cam.x + dx * ft, z = cam.z + dz * ft, c = cellAt(x, z), p = y * W + sx, L = light[c] * ao[c], near = reach(light[c], ft), ff = Math.max(0, Math.min(1, 1.4 - ft / 4));
        const x3 = x * 3, z3 = z * 3, ix3 = x3 | 0, iz3 = z3 | 0,  gx = x3 - ix3, gz = z3 - iz3, cp = carpet[(z | 0) * MW + (x | 0)]; let v = gx < 0.06 || gz < 0.06 ? L * (0.83 - 0.4 * ff) : L * ((ix3 + iz3 & 1) ? 0.83 + 0.15 * ff : 0.83 - 0.15 * ff), m = fmat[c];
        if (cp && (cd = runner(cp, x - (x | 0) - 0.5, z - (z | 0) - 0.5)) < 0.3) { m = RED; v = cd > 0.24 && cd < 0.275 ? 0.95 : L * 0.8 + 0.12; } else if (m === GLASS || m === AZURE) v = 0.35 + L * 0.5;
        shade[p] = v * near; mats[p] = m;
      }
      if (two === 1 || !(sx & 1)) for (let y = 0, end = Math.min(H, two === 1 ? yT : H); y < end; y += two) {   // vaulted ceiling, at half detail when q = 1
        if (y >= yT + 2) break;
        const k = Math.max(0.004, (HOR - y - two / 2) / F), t0 = (SPRING - EYE) / k, t1 = Math.min((APEX - EYE) / k, t + 0.4), st = (t1 - t0) / 14; let ct = t0, i = 0;
        for (; i < 14; i++, ct += st) if (EYE + k * ct >= vault(cam.x + dx * ct, cam.z + dz * ct)) break;
        if (i) for (let q = 0, w = st / 2, sg = -1; q < 5; q++, w /= 2) { ct += sg * w; sg = EYE + k * ct >= vault(cam.x + dx * ct, cam.z + dz * ct) ? -1 : 1; }
        const x = cam.x + dx * ct, z = cam.z + dz * ct, qx = Math.abs(x - Math.floor(x) - 0.5), qz = Math.abs(z - Math.floor(z) - 0.5), h = EYE + k * ct, c = cellAt(x, z), L = light[c] || 0.24, up = reach(L, ct);
        const rib = Math.abs(qx - qz) < 0.035 || qx > 0.455 || qz > 0.455, rf = Math.max(0, Math.min(1, 1.6 - ct / 4)), pl = L * (0.76 - (h - SPRING) * 0.42), v = rib ? pl + (L * 0.4 + 0.12) * rf : pl, m = stone(fmat[c]);
        for (let b = 0; b < two; b++) for (let a = 0; a < two; a++) { const X = sx + a, Y = y + b; if (Y < H && X < W) { cshade[Y * W + X] = v * up; cmat[Y * W + X] = m; } }
      }
      for (let y = 0; y < yT; y++) { const p = y * W + sx; shade[p] = cshade[p]; mats[p] = cmat[p]; }
      if (colT < t) {
        const c = cellAt(cam.x + dx * (colT - 0.05), cam.z + dz * (colT - 0.05)), L = Math.max(0.24, light[c]), near = reach(L, colT), y0 = Math.max(0, Math.ceil(HOR - (SPRING + 0.05 - EYE) / colT * F)), y1 = Math.min(H, Math.ceil(HOR + EYE / colT * F));
        const lit = L * (1.08 - 0.75 * Math.abs(colN + 0.35)) * (Math.abs(colN * 3 % 1) < 0.16 ? 0.7 : 1), m = stone(fmat[c]);
        for (let y = y0; y < y1; y++) { const h = EYE + (HOR - y - 0.5) / F * colT, p = y * W + sx, band = h > SPRING - 0.05 || h < 0.05 || Math.abs(h - 0.5) < 0.012; shade[p] = (band ? lit + 0.22 : lit) * near; mats[p] = m; }
      }
      for (let k = 0, n = Math.min(t, colT); k < q; k++) zbuf[sx * q + k] = n;
    }
    const lv = 48;                                                    // dither: brightness in 48ths plus a 4x4 pattern
    if (dither.id !== 'bayer4') {                                    // other methods: speckle the whole picture, then read the tiles off it
      speckle(q, W); const L = q === 1 ? 0 : q === 2 ? 1 : 2; if (keysOnly) for (let ty = 0, c = 0; ty < 48; ty++) for (let tx = 0; tx < 64; tx++, c++) { keys[c] = cut4(tx, ty); const m = (x, y) => mats[(ty * 4 + y >> L) * W + (tx * 4 + x >> L)], a = m(0, 0), b = m(3, 0), d = m(0, 3), e = m(3, 3); pals4[c] = b === d || b === e ? b : d === e ? d : a; }
      else for (let y = 0, p = 0; y < 192; y++) for (let x = 0; x < 256; x++, p++) full[p] = mats[(y >> L) * W + (x >> L)];
    } else if (keysOnly) {                                           // the usual method, straight to 4x4 tile keys and palettes
      for (let ty = 0, c = 0; ty < 48; ty++) for (let tx = 0; tx < 64; tx++, c++) {
        let k = 0;
        if (q === 1) { let p = ty * 1024 + tx * 4; const m0 = mats[p];
          for (let i = 0; i < 16; i++) { const v = shade[p + (i >> 2) * 256 + (i & 3)] * lv + B16[i] >> 4; k = k << 2 | (v < 0 ? 0 : v > 3 ? 3 : v); }
          if (mats[p + 3] === m0 && mats[p + 768] === m0 && mats[p + 771] === m0 && mats[p + 258] === m0) pals4[c] = m0;
          else { votes.fill(0); for (let y = 0; y < 4; y++) for (let x = y & 1; x < 4; x += 2) votes[mats[p + y * 256 + x]]++; let b = 0; for (let i = 1; i < 13; i++) if (votes[i] > votes[b]) b = i; pals4[c] = b; }
        } else if (q === 2) { const p = ty * 256 + tx * 2, a = shade[p] * lv, b = shade[p + 1] * lv, d = shade[p + 128] * lv, e = shade[p + 129] * lv;
          for (let i = 0; i < 16; i++) { const v = (i < 8 ? i & 2 ? b : a : i & 2 ? e : d) + B16[i] >> 4; k = k << 2 | (v < 0 ? 0 : v > 3 ? 3 : v); }
          const m0 = mats[p], m1 = mats[p + 1], m2 = mats[p + 128]; pals4[c] = m1 === m2 ? m1 : m0;
        } else { const a = shade[c] * lv; for (let i = 0; i < 16; i++) { const v = a + B16[i] >> 4; k = k << 2 | (v < 0 ? 0 : v > 3 ? 3 : v); } pals4[c] = mats[c]; }
        keys[c] = k;
      }
    } else for (let y = 0, p = 0; y < 192; y++) for (let x = 0; x < 256; x++, p++) { const o = (y / q | 0) * W + (x / q | 0), v = shade[o] * lv + B16[(y & 3) << 2 | x & 3] >> 4; px[p] = v < 0 ? 0 : v > 3 ? 3 : v; full[p] = mats[o]; }
    return { zbuf };
  }
  const keys = new Int32Array(64 * 48), full = new Uint8Array(W * H), B16 = Int32Array.from(BAYER, v => v * 16);
  const cshade = new Float32Array(W * H), cmat = new Uint8Array(W * H), votes = new Uint8Array(13);

  const bits = n => { n -= n >>> 1 & 0x55555555; n = (n & 0x33333333) + (n >>> 2 & 0x33333333); return Math.imul(n + (n >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };
  const K = new Int32Array(6), Q = new Uint8Array(4), T = new Uint8Array(64);
  /* 3 bits per pixel: XOR + bit count gives the total shade difference. Q holds the four quarter sums, a cheap first test */
  function pack(t) { K.fill(0); Q.fill(0); for (let i = 0; i < 64; i++) { const v = t[i], w = i >> 5, b = 1 << (i & 31); Q[(i >> 5) * 2 + (i >> 2 & 1)] += v; if (v) { K[w] |= b; if (v > 1) { K[2 + w] |= b; if (v > 2) K[4 + w] |= b; } } } return Q[0] + Q[1] + Q[2] + Q[3]; }
  function cut(tx, ty) { for (let y = 0; y < 8; y++) { const p = (ty * 8 + y) * W + tx * 8; for (let x = 0; x < 8; x++) T[y * 8 + x] = px[p + x]; } }
  function dist(lib, e, best) { const k = lib.k, o = e * 6; let d = 0; for (let i = 0; i < 6 && d < best; i++) d += bits(K[i] ^ k[o + i]); return d; }
  function nearest(lib, sum, best, hit, good) {
    const q = lib.q;
    for (let d = 0; d < best && d < 9; d++) for (let s = 0; s < (d ? 2 : 1); s++) { const row = lib.bySum[s ? sum + d : sum - d]; if (!row) continue;
      for (let i = 0; i < row.length; i++) { const e = row[i], o = e * 4; if (Math.abs(q[o] - Q[0]) + Math.abs(q[o + 1] - Q[1]) + Math.abs(q[o + 2] - Q[2]) + Math.abs(q[o + 3] - Q[3]) >= best) continue;
        const n = dist(lib, e, best); if (n < best) { best = n; hit = e; if (best <= good) return hit; } } }
    return hit;
  }
  /* ---- 4x4 tiles: 16 pixels of 2 bits fit in one integer, so answers are remembered in a table ---- */
  const HX = 1 << 16, hk = new Int32Array(HX), hv = new Int32Array(HX), ids4 = new Uint32Array(64 * 48), pals4 = new Uint8Array(64 * 48);
  const cut4 = (tx, ty) => { let k = 0; for (let y = 0; y < 4; y++) { const p = (ty * 4 + y) * W + tx * 4; k = k << 8 | px[p] << 6 | px[p + 1] << 4 | px[p + 2] << 2 | px[p + 3]; } return k; };
  const flip4 = (k, f) => { if (f & 1) k = (k & 0x03030303) << 6 | (k & 0x0c0c0c0c) << 2 | k >>> 2 & 0x0c0c0c0c | k >>> 6 & 0x03030303; if (f & 2) k = k << 24 | (k & 0xff00) << 8 | k >>> 8 & 0xff00 | k >>> 24; return k | 0; };
  const sum4 = k => bits(k & 0x55555555) + 2 * bits(k & 0xaaaaaaaa);
  const thermo = k => { const hi = k >>> 1 & 0x55555555, lo = k & 0x55555555; return [(hi | lo) | hi << 1, hi & lo]; };   // XOR + bit count = shade distance
  function near4(lib, k, best) { const [a, b] = thermo(k), s = sum4(k); let hit = -1;
    if (lib.a) { const A = lib.a, B = lib.b, S = lib.start;         // finished library: flat arrays sorted by brightness; two steps off is close enough
      for (let d = 0; d < best && d < 49; d++) for (let q = 0; q < (d ? 2 : 1); q++) { const w = q ? s + d : s - d; if (w < 0 || w > 48) continue;
        for (let i = S[w], end = S[w + 1]; i < end; i++) { const x = bits(a ^ A[i]); if (x >= best) continue; const n = x + bits(b ^ B[i]); if (n < best) { best = n; hit = lib.from[i]; if (n <= 2) return hit; } } }
      return hit; }
    for (let d = 0; d < best && d < 49; d++) for (let q = 0; q < (d ? 2 : 1); q++) for (const e of lib.bySum[q ? s + d : s - d] || []) { const n = bits(a ^ e.a) + bits(b ^ e.b); if (n < best) { best = n; hit = e.from; } }
    return hit; }
  function survey4(seen) { for (let ty = 0; ty < 48; ty++) for (let tx = 0; tx < 64; tx++) { const k = cut4(tx, ty); seen.set(k, (seen.get(k) || 0) + 1); } }
  /* list = tiles as integers; tolerance < 0 means the list is already merged */
  function buildLibrary4(list, tolerance) {
    const lib = { size: 4, tiles: [], list: [], bySum: Array.from({ length: 49 }, () => []) }; hv.fill(-1);
    for (const k of list) { if (tolerance >= 0 && near4(lib, k, tolerance + 1) >= 0) continue;
      const id = lib.tiles.length, done = new Set(); lib.list.push(k); lib.tiles.push(Uint8Array.from({ length: 16 }, (_, i) => k >>> 30 - i * 2 & 3));
      for (let f = 0; f < 4; f++) { const m = flip4(k, f); if (done.has(m)) continue; done.add(m); const [a, b] = thermo(m); lib.bySum[sum4(m)].push({ a, b, from: id * 4 + f }); } }
    const all = lib.bySum.flat(); lib.start = [0]; for (const r of lib.bySum) lib.start.push(lib.start.at(-1) + r.length);
    lib.start = Int32Array.from(lib.start); lib.a = Int32Array.from(all, e => e.a); lib.b = Int32Array.from(all, e => e.b); lib.from = Uint32Array.from(all, e => e.from);
    return flatten(lib, 4);
  }
  const common = seen => [...seen].sort((a, b) => b[1] - a[1]).map(e => e[0]);
  function flatten(lib, n) { const nn = n * n, x = n - 1, y = nn - n; lib.flat = new Uint8Array(lib.tiles.length * 4 * nn); lib.tiles.forEach((t, id) => { for (let f = 0; f < 4; f++) for (let i = 0; i < nn; i++) lib.flat[(id * 4 + f) * nn + i] = t[i ^ (f & 1 ? x : 0) ^ (f & 2 ? y : 0)]; }); return lib; }
  function match4(lib) {                                              // each key's answer is remembered, so most cells cost one look-up
    for (let c = 0; c < 3072; c++) { const k = keys[c], h = Math.imul(k, 0x9e3779b1) >>> 16; if (hv[h] < 0 || hk[h] !== k) { hk[h] = k; hv[h] = near4(lib, k, 99); } ids4[c] = hv[h]; }
    return { ids: ids4, pals: pals4 };
  }
  /* copy tiles to the screen buffer, one tile at a time */
  function blit(out, lib, ids, pals, pal32, n) {
    const cols = 256 / n, rows = 192 / n, flat = lib.flat, nn = n * n;
    for (let ty = 0, c = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++, c++) { let s = ids[c] * nn; const p = pals[c] << 2; for (let y = 0, o = ty * n * 256 + tx * n; y < n; y++, o += 256) for (let x = 0; x < n; x++) out[o + x] = pal32[p | flat[s++]]; }
  }
  /* collect tiles from one build-time view */
  function survey(seen, cam) { render(cam); for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) { cut(tx, ty); pack(T); const key = K.join(), s = seen.get(key); if (s) s.n++; else seen.set(key, { t: T.slice(), n: 1 }); } }
  /* entry = one tile in one of four orientations; from[entry] = tile * 4 + flip (1 = left-right, 2 = up-down) */
  function buildLibrary(seen, tolerance) {
    const max = seen.size * 4, lib = { k: new Int32Array(max * 6), q: new Uint8Array(max * 4), from: new Uint32Array(max), n: 0, tiles: [], bySum: Array.from({ length: 193 }, () => []) }, m = new Uint8Array(64);
    for (const { t } of [...seen.values()].sort((a, b) => b.n - a.n)) {
      const sum = pack(t); if (nearest(lib, sum, tolerance + 1, -1, tolerance) >= 0) continue;
      const id = lib.tiles.length, first = lib.n; lib.tiles.push(t);
      for (let f = 0; f < 4; f++) { for (let i = 0; i < 64; i++) m[i] = t[i ^ (f & 1 ? 7 : 0) ^ (f & 2 ? 56 : 0)]; pack(m);
        let same = false; for (let e = first; e < lib.n; e++) if (!dist(lib, e, 1)) same = true; if (same) continue;
        lib.k.set(K, lib.n * 6); lib.q.set(Q, lib.n * 4); lib.from[lib.n] = id * 4 + f; lib.bySum[sum].push(lib.n++); }
    }
    lib.k = lib.k.slice(0, lib.n * 6); lib.q = lib.q.slice(0, lib.n * 4); return flatten(lib, 8);
  }
  const last = new Uint32Array(TW * TH), ids = new Uint32Array(TW * TH), pals = new Uint8Array(TW * TH);
  /* play: swap each 8x8 cell for the closest library tile; last frame's tile is the first guess */
  function match(lib, good) {
    for (let ty = 0, c = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++, c++) {
      cut(tx, ty); const sum = pack(T), g = last[c] < lib.n ? last[c] : 0, e = dist(lib, g, 999);
      last[c] = e <= good ? g : nearest(lib, sum, e, g, good); ids[c] = lib.from[last[c]];
      votes.fill(0); for (let i = 0; i < 64; i += 3) votes[full[(ty * 8 + (i >> 3)) * W + tx * 8 + (i & 7)]]++;
      let b = 0; for (let i = 1; i < 13; i++) if (votes[i] > votes[b]) b = i; pals[c] = b;
    }
    return { ids, pals };
  }
  function* poses(n) { let s = 5; const r = () => (s = Math.imul(s, 1103515245) + 12345 >>> 0, (s >>> 8) / 16777216); while (n > 0) { const x = r() * MW, z = r() * MH; if (blocked(x, z)) continue; n--; yield { x, z, a: r() * Math.PI * 2 }; } }
  function blocked(x, z, r = 0.13) { for (const [a, b] of [[r, r], [-r, r], [r, -r], [-r, -r]]) if (solid(Math.floor(x + a), Math.floor(z + b))) return true;
    const gx = Math.round(x), gz = Math.round(z); return Math.hypot(x - gx, z - gz) < r + COLR; }
  const forget = () => hv.fill(-1);                                    // the table of remembered answers belongs to one library at a time
  return { setSight, setLamp, reachAt: (x, z, t) => { const l = light[cellAt(x, z)]; return l * reach(l, t); }, forget, px, get shade() { return shade; }, DITHERS, setDither, grain, load, storm, stormAt: (x, z) => Math.min(1, bolt[cellAt(x, z)]), setDoors, setFace: (c, k) => faces[c] = k, faceAt: c => faces[c], get doors() { return doors; }, get MW() { return MW; }, get MH() { return MH; }, isOpen: c => open[c], lightAt: (x, z) => light[cellAt(x, z)], W, H, TW, TH, F, HOR, EYE, solid, sees, blocked, render, survey, buildLibrary, match, survey4, buildLibrary4, match4, common, blit, poses };
})();
if (typeof module !== 'undefined') module.exports = Castle;
