/* Seeded castles, grown by Wave Function Collapse. The same seed, chapter and size always give the same halls.
   1. The plan is a grid of 5x5 pieces that share their borders. Every square starts out as "could be any piece".
   2. The most certain square is settled at random, and every neighbour drops the pieces whose edge no longer matches. Repeat.
      Rooms therefore share walls. Which pieces exist depends on the building: a castle, a cathedral and a library fill their
      whole plot, while catacombs are tunnels and caves with real rock left between them.
   3. The finished rooms are split into three zones with one locked door between each, and everything is placed by what can be
      reached before each door opens, so no castle can lock you out. */
const Levels = (() => {
  const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  /* ---------- the pieces. # wall, + doorway; letters are floor, and a letter on an edge only fits the same letter ---------- */
  const PIECES = (() => {
    const list = [], ids = {}, edgeId = e => ids[e] ??= Object.keys(ids).length, turn = r => r.map((_, y) => r.map((_, x) => r[4 - x][y]).join(''));
    const add = (type, weight, rows, turns) => { let r = rows; for (let k = 0; k < turns; k++) {
      const col = x => r.map(q => q[x]).join(''), key = r.join('/'); if (!list.some(p => p.key === key)) list.push({ type, key, weight, rows: r, e: [r[0], col(4), r[4], col(0)].map(edgeId) }); r = turn(r); } };
    /* ? = an outside edge that may be plain wall or a doorway */
    const each = (type, weight, rows, turns) => { const flat = rows.join(''), n = [...flat].filter(c => c === '?').length; for (let m = 0; m < 1 << n; m++) { let k = 0, doors = 0; const s = flat.replace(/\?/g, () => { const d = m >> k++ & 1; doors += d; return d ? '+' : '#'; }); if (n === 4 && !doors) continue; add(type, weight * 0.62 ** Math.abs(doors - n / 2), [0, 5, 10, 15, 20].map(i => s.slice(i, i + 5)), turns); } };
    each('chamber', 1, ['##?##', '#rrr#', '?rrr?', '#rrr#', '##?##'], 4);
    each('pillar', 0.2, ['##?##', '#rrr#', '?r#r?', '#rrr#', '##?##'], 4);                   // a chamber round one great pier
    each('crossing', 0.12, ['##?##', '##r##', '?rrr?', '##r##', '##?##'], 4);                // a narrow vestibule with deep niches
    each('nave', 1.5, ['#nnn#', '#nnn#', '?nnn?', '#nnn#', '#nnn#'], 2); each('nave', 1.1, ['##?##', '#nnn#', '?nnn?', '#nnn#', '#nnn#'], 4); each('nave', 0.12, ['#nnn#', 'nnnnn', 'nnnnn', 'nnnnn', '#nnn#'], 1); each('nave', 0.2, ['##?##', '#nnn#', 'nnnnn', 'nnnnn', '#nnn#'].map((r, y) => ['##?##', 'nnnnn', 'nnnnn', 'nnnnn', '#nnn#'][y]), 4);
    each('hall', 1.6, ['##?##', '#hhhh', '?hhhh', '#hhhh', '#hhhh'], 4); each('hall', 0.35, ['##?##', 'hhhhh', 'hhhhh', 'hhhhh', 'hhhhh'], 4);
    each('cloister', 2.2, ['##?##', '#cccc', '?cccc', '#cc##', '#cc##'], 4);                 // four of these ring a garden
    /* library: long halls whose bookcases (solid cells) make aisles. Mirrored, not turned, so the cases line up */
    const flipX = p => p.map(q => [...q].reverse().join('')), flipY = p => p.slice().reverse(), swap = p => p.map((_, y) => p.map(q => q[y]).join(''));
    for (const base of [['##?##', '#llll', '?l###', '#llll', '#llll']]) for (const a of [base, swap(base)]) for (const b of [a, flipX(a)]) for (const c of [b, flipY(b)]) each('stacks', 0.55, c, 1);
    for (const a of [['#mmm#', '#mmm#', '?m#m?', '#mmm#', '#mmm#']]) { each('stacks', 0.5, a, 2); each('stacks', 0.4, ['##?##', '#mmm#', '?m#m?', '#mmm#', '#mmm#'], 4); }
    each('study', 0.5, ['##?##', '#rrr#', '?r##?', '#rrr#', '##?##'].map((q, y) => y === 2 ? '?rrr?' : q), 4);
    /* catacombs: solid rock, tunnels that bend, caves with worn corners, burial cells */
    add('rock', 1, ['#####', '#####', '#####', '#####', '#####'], 1);
    for (const [w, p, t] of [[0.8, ['##+##', '##r##', '##r##', '##r##', '##+##'], 2], [0.9, ['##+##', '#rr##', '#r###', '#rr##', '##+##'], 4], [0.9, ['##+##', '##rr#', '###r#', '##rr#', '##+##'], 4], [1.5, ['##+##', '##r##', '##rr+', '#####', '#####'], 4], [1, ['##+##', '##r##', '##rr+', '##r##', '##+##'], 4], [0.25, ['##+##', '##r##', '+rrr+', '##r##', '##+##'], 1], [0.5, ['##+##', '##r##', '#rrr#', '#####', '#####'], 4]]) add('tunnel', w, p, t);
    each('cave', 0.7, ['##?##', '##rr#', '?rrr?', '#rr##', '##?##'], 4); each('cave', 0.6, ['##?##', '#rr##', '?rrr?', '#rrr#', '##?##'], 4);
    return { list, ids, edgeId };
  })();
  const WALL = PIECES.edgeId('#####'), DOOR = PIECES.edgeId('##+##');

  /* how often each kind of piece is offered, by building; anything not named is left out */
  const STYLES = { castle: { chamber: 1, pillar: 1, crossing: 1, nave: 1, hall: 1, cloister: 1 }, cathedral: { chamber: 0.8, pillar: 0.6, nave: 0.7, cloister: 2.6, hall: 0.3 }, library: { stacks: 3, study: 0.8, chamber: 0.35, nave: 0.35, pillar: 0.3 }, catacomb: { rock: 2.4, tunnel: 1, cave: 0.55, chamber: 0.18, pillar: 0.35 } };
  const setFor = {}, piecesFor = style => setFor[style] ??= PIECES.list.filter(p => STYLES[style][p.type]).map(p => ({ ...p, weight: p.weight * STYLES[style][p.type] }));

  /* settle a K x K plan. fixed: squares already decided, as rows. Returns the rows for every square, or null on a dead end */
  function collapse(K, fixed, rand, style) {
    const P = piecesFor(style), n = P.length, can = Array.from({ length: K * K }, () => new Uint8Array(n).fill(1)), done = new Array(K * K).fill(null), queue = [];
    const allow = (c, side, mask) => { if (done[c]) return true; const a = can[c]; let left = 0, cut = false; for (let i = 0; i < n; i++) if (a[i]) { if (mask >> P[i].e[side] & 1) left++; else { a[i] = 0; cut = true; } } if (cut) queue.push(c); return left > 0; };
    const spread = () => { while (queue.length) { const c = queue.pop(), x = c % K, y = c / K | 0; for (let s = 0; s < 4; s++) { const X = x + N4[s][0], Y = y + N4[s][1]; if (X < 0 || Y < 0 || X >= K || Y >= K) continue; let mask = 0; if (done[c]) mask = done[c].mask[s]; else { const a = can[c]; for (let i = 0; i < n; i++) if (a[i]) mask |= 1 << P[i].e[s]; } if (!allow(Y * K + X, s + 2 & 3, mask)) return false; } } return true; };
    for (const f of fixed) { done[f.c] = f; queue.push(f.c); }
    for (let i = 0; i < K; i++) if (!allow(i, 0, 1 << WALL) || !allow((K - 1) * K + i, 2, 1 << WALL) || !allow(i * K, 3, 1 << WALL) || !allow(i * K + K - 1, 1, 1 << WALL)) return null;
    if (!spread()) return null;
    for (;;) {
      let best = -1, low = 1e9; for (let c = 0; c < K * K; c++) { if (done[c]) continue; let w = 0, wl = 0; const a = can[c]; for (let i = 0; i < n; i++) if (a[i]) { w += P[i].weight; wl += P[i].weight * Math.log(P[i].weight); } const h = Math.log(w) - wl / w + rand() * 0.01; if (h < low) { low = h; best = c; } }
      if (best < 0) return done; const a = can[best]; let sum = 0; for (let i = 0; i < n; i++) if (a[i]) sum += P[i].weight; let r = rand() * sum, k = -1; for (let i = 0; i < n; i++) if (a[i]) { k = i; if ((r -= P[i].weight) <= 0) break; }
      done[best] = { rows: P[k].rows, type: P[k].type, mask: P[k].e.map(e => 1 << e) }; queue.push(best); if (!spread()) return null;
    }
  }

  function attempt(rand, o) {
    const n = o.size, K = (n - 1) / 4, ri = (a, b) => a + Math.floor(rand() * (b - a + 1)), at = (x, z) => z * n + x, either = 1 << WALL | 1 << DOOR, wall = 1 << WALL;
    /* fixed squares: a porch at the bottom, and a throne room of 11 x 7 on the same axis at the top */
    const style = o.style || 'castle', mid = K >> 1, axis = style === 'cathedral' ? mid : Math.max(1, Math.min(K - 2, mid + ri(-1, 1))), fixed = [{ c: (K - 1) * K + mid, type: 'porch', rows: ['##+##', '#ppp#', '#ppp#', '#ppp#', '#####'], mask: [1 << DOOR, either, wall, either] }];
    /* a great room made of whole squares: open wherever two of its squares touch */
    const mass = (cells, q, type, edge) => { const has = (x, y) => cells.some(([a, b]) => a === x && b === y); for (const [x, y] of cells) { const side = [has(x, y - 1), has(x + 1, y), has(x, y + 1), has(x - 1, y)], corner = (dx, dy) => has(x + dx, y) && has(x, y + dy) && has(x + dx, y + dy) ? q : '#', g = v => v ? q : '#', bar = v => (v ? q : '#').repeat(3);
      fixed.push({ c: y * K + x, type, rows: [corner(-1, -1) + bar(side[0]) + corner(1, -1), ...[1, 2, 3].map(() => g(side[3]) + q.repeat(3) + g(side[1])), corner(-1, 1) + bar(side[2]) + corner(1, 1)], mask: side.map((v, k) => v ? 0 : edge(x, y, k)) }); } };
    const block = (x0, y0, w, h) => Array.from({ length: w * h }, (_, i) => [x0 + i % w, y0 + (i / w | 0)]);
    mass(block(axis - 1, 0, 3, 2), 't', 'throne', (x, y, k) => k === 2 && x === axis ? 1 << DOOR : style === 'cathedral' && y && k % 2 ? either : wall); { const f = fixed.find(q => q.c === K + axis); f.rows[4] = '##+##'; }
    /* a cathedral is a cross: a nave three squares wide, and a transept from wall to wall below the choir */
    if (style === 'cathedral') { const naveTop = 2, cells = [...block(0, naveTop, K, 1), ...block(mid - 1, naveTop + 1, 3, K - 2 - naveTop)]; mass(cells, 'x', 'nave', (x, y, k) => k === 0 && y === naveTop && x === axis || k === 2 && y === K - 2 && x === mid ? 1 << DOOR : k === 0 && y === naveTop && Math.abs(x - axis) < 2 ? wall : (k === 3 && !x) || (k === 1 && x === K - 1) ? wall : either); }
    const plan = collapse(K, fixed, rand, style); if (!plan) return null;

    /* stamp the pieces onto the floor plan and gather the rooms */
    const open = new Uint8Array(n * n), kind = new Array(n * n).fill('#'), garden = new Uint8Array(n * n), types = {};
    plan.forEach((p, c) => p.rows.forEach((r, y) => [...r].forEach((q, x) => { const i = at(c % K * 4 + x, (c / K | 0) * 4 + y); if (q !== '#' && q !== '+') { open[i] = 1; kind[i] = q; types[i] = p.type; } })));
    const roomOf = new Int16Array(n * n).fill(-1), rooms = []; const gather = s => { const id = rooms.length, cells = [s]; roomOf[s] = id; for (let i = 0; i < cells.length; i++) for (const [a, b] of N4) { const k = cells[i] + a + b * n; if (open[k] && roomOf[k] < 0) { roomOf[k] = id; cells.push(k); } } rooms.push({ id, cells, type: types[s], links: [] }); };
    const start = at(mid * 4 + 2, n - 2), throne = at(axis * 4 + 2, 1); gather(start); gather(throne); for (let i = 0; i < n * n; i++) if (open[i] && roomOf[i] < 0) gather(i);
    for (let z = 1; z < K; z++) for (let x = 1; x < K; x++) if (plan[(z - 1) * K + x - 1].type === 'cloister' && !open[at(x * 4, z * 4)] && !open[at(x * 4 - 1, z * 4 - 1)] && !open[at(x * 4 + 1, z * 4 + 1)] && !open[at(x * 4 - 1, z * 4 + 1)] && !open[at(x * 4 + 1, z * 4 - 1)]) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) garden[at(x * 4 + a, z * 4 + b)] = 2;   // the middle of a cloister

    /* every shared wall could hold a door in its middle; those the pieces asked for come first. The throne room has one way in,
       except that a cathedral's choir also opens onto its sacristies */
    const doorsAt = []; for (let z = 0; z < K; z++) for (let x = 0; x < K; x++) for (const s of [1, 2]) { if (s === 1 ? x === K - 1 : z === K - 1) continue; const i = s === 1 ? at(x * 4 + 4, z * 4 + 2) : at(x * 4 + 2, z * 4 + 4), a = roomOf[s === 1 ? i - 1 : i - n], b = roomOf[s === 1 ? i + 1 : i + n]; if (open[i] || a < 0 || b < 0 || a === b) continue;
      const p = plan[z * K + x].rows, want = (s === 1 ? p[2][4] : p[4][2]) === '+'; const screen = i === at(axis * 4 + 2, 8); if ((a === 1 || b === 1) && !screen && (style !== 'cathedral' || s === 2 || z !== 1)) continue; const d = { i, a, b, cost: (want ? 0 : 2) + rand() - (screen || style === 'cathedral' && i === at(mid * 4 + 2, (K - 1) * 4) ? 9 : 0) }; doorsAt.push(d); rooms[a].links.push(d); rooms[b].links.push(d); }
    /* pockets that nothing leads to are filled back in: only the catacombs ever have any */
    const reached = new Set([0]); for (const r of reached) for (const d of rooms[r].links) reached.add(d.a === r ? d.b : d.a); if (!reached.has(1)) return null; const kept = r => reached.has(r.id); for (const r of rooms) if (!kept(r)) { for (const i of r.cells) { open[i] = 0; roomOf[i] = -1; } r.cells = []; r.links = []; }
    const total0 = rooms.reduce((s, r) => s + r.cells.length, 0), zoneOf = Int8Array.from(rooms, r => kept(r) ? 0 : -1), sizeOf = z => rooms.reduce((s, r) => s + (zoneOf[r.id] === z ? r.cells.length : 0), 0), other = (d, r) => d.a === r ? d.b : d.a;
    const nave = style === 'cathedral' ? roomOf[at(mid * 4 + 2, (K - 2) * 4 + 2)] : -1;
    /* grow a zone of rooms from a seed; rooms it cuts off from the porch join it */
    const grow = (seed, z, share) => { zoneOf[seed] = z; let guard = 99; while (sizeOf(z) < total0 * share && guard--) { const next = rooms.filter(r => zoneOf[r.id] === z).flatMap(r => r.links.map(d => other(d, r.id))).filter(q => !zoneOf[q] && q && q !== nave && (z === 2 || q !== 1)); if (!next.length) break; zoneOf[next[ri(0, next.length - 1)]] = z; }
      const seen = new Set([0]); for (const r of seen) for (const d of rooms[r].links) { const q = other(d, r); if (!zoneOf[q]) seen.add(q); } rooms.forEach(r => { if (!zoneOf[r.id] && !seen.has(r.id)) zoneOf[r.id] = z; }); };
    grow(1, 2, 0.3); const far = rooms.filter(r => !zoneOf[r.id] && r.id && r.id !== nave && !r.links.some(d => !other(d, r.id))); if (!far.length) return null; grow(far[ri(0, far.length - 1)].id, 1, 0.27);
    if (sizeOf(0) < total0 * 0.24 || sizeOf(1) < total0 * 0.13 || sizeOf(2) < total0 * 0.13 || sizeOf(2) > total0 * 0.52) return null;
    /* doors: one lock between zones; inside a zone, enough to join every room plus some loops */
    const join = rooms.map(r => r.id), root = r => join[r] === r ? r : join[r] = root(join[r]), used2 = new Set(), take = d => { open[d.i] = 1; used2.add(Math.min(d.a, d.b) * 999 + Math.max(d.a, d.b)); };
    for (const d of doorsAt.slice().sort((p, q) => p.cost - q.cost)) if (zoneOf[d.a] >= 0 && zoneOf[d.a] === zoneOf[d.b] && root(d.a) !== root(d.b)) { join[root(d.a)] = root(d.b); take(d); }
    for (const d of doorsAt) if (d.cost < (style === 'catacomb' ? 0.6 : 0.42) && zoneOf[d.a] === zoneOf[d.b] && !open[d.i] && !used2.has(Math.min(d.a, d.b) * 999 + Math.max(d.a, d.b)) && d.a !== 1 && d.b !== 1) take(d);
    const lock = (z, from) => { const l = doorsAt.filter(d => [zoneOf[d.a], zoneOf[d.b]].includes(z) && from.includes(zoneOf[d.a] === z ? zoneOf[d.b] : zoneOf[d.a])).sort((p, q) => p.cost - q.cost); return l[0]; };
    const silver = lock(1, [0]), gold = lock(2, rand() < 0.65 ? [1] : [0, 1]) || lock(2, [0, 1]); if (!silver || !gold) return null; open[silver.i] = open[gold.i] = 1;

    const flood = (from, shut) => { const d = new Int16Array(n * n).fill(-1), q = [from]; d[from] = 0; for (let i = 0; i < q.length; i++) for (const [a, b] of N4) { const k = q[i] + a + b * n; if (open[k] && d[k] < 0 && !shut.includes(k)) { d[k] = d[q[i]] + 1; q.push(k); } } return d; };
    const all = flood(start, []), r0 = flood(start, [silver.i, gold.i]), r1 = flood(start, [gold.i]), zone = new Uint8Array(n * n).fill(9); let total = 0;
    for (let i = 0; i < n * n; i++) if (open[i]) { if (all[i] < 0) return null; total++; if (i !== silver.i && i !== gold.i) zone[i] = r0[i] >= 0 ? 0 : r1[i] >= 0 ? 1 : 2; }

    /* placing: used cells keep a gap; far = prefer distance from the start */
    const used = [start], gap = (i, d) => used.every(u => Math.abs(u % n - i % n) + Math.abs((u / n | 0) - (i / n | 0)) >= d), inRoom = i => roomOf[i] >= 0 && roomOf[i] !== 1 && rooms[roomOf[i]].cells.length > 4;
    const pick = (test, d = 2, far = 0) => { for (let g = d; g >= 1; g--) { const list = []; for (let i = 0; i < n * n; i++) if (open[i] && inRoom(i) && test(i) && gap(i, g)) list.push(i); if (!list.length) continue; if (far) list.sort((p, q) => all[q] - all[p]); const i = list[Math.floor(rand() * list.length * (far || 1))]; used.push(i); return { x: i % n + 0.5, z: (i / n | 0) + 0.5 }; } throw 0; };
    const Z = (...z) => i => z.includes(zone[i]), spots = {}, spot = i => { used.push(i); return { x: i % n + 0.5, z: (i / n | 0) + 0.5 }; };
    spots.guide = pick(i => zone[i] === 0 && all[i] > 1 && all[i] < 9, 2);
    spots.silver = pick(Z(0), 3, 0.4);
    /* puzzle pieces share a room; coloured lamps get a room each */
    const tint = new Uint8Array(n * n).fill(255), inner = rooms.slice(2).filter(r => r.cells.length).map(r => ({ ...r, z: zone[r.cells[0]] })).filter(r => r.z < 2); spots.set = [];
    if (o.colours) { const rs = inner.filter(r => r.type !== 'cloister' && r.cells.length > 4 && r.cells.length < 40); if (rs.length < 7) return null; for (let k = 0; k < 7; k++) { const r = rs.splice(ri(0, rs.length - 1), 1)[0]; let mx = 0, mz = 0; for (const i of r.cells) { tint[i] = 6 + k; mx += i % n / r.cells.length; mz += (i / n | 0) / r.cells.length; } spots.set.push(spot(r.cells.slice().sort((p, q) => Math.hypot(p % n - mx, (p / n | 0) - mz) - Math.hypot(q % n - mx, (q / n | 0) - mz))[0])); } }
    else { const fit = z => inner.filter(r => r.z === z && r.cells.length >= 6 && !r.cells.some(i => used.includes(i))).sort((p, q) => (q.type !== 'chamber') - (p.type !== 'chamber')), r = [...fit(1), ...fit(0)][0]; if (!r) return null; const cs = r.cells.slice(); for (let k = 0; k < o.set; k++) spots.set.push(spot(cs.splice(ri(0, cs.length - 1), 1)[0])); }
    /* wall writing: a room cell with solid wall beside it */
    const faces = {}, wallAt = i => N4.map(([x, z]) => i + x + z * n).find(k => !open[k] && k % n > 0 && k % n < n - 1 && k > n && k < n * n - n && !faces[k]);
    spots.main = [0, 1, 2].map(z => { const p = pick(i => zone[i] === z && (!o.words || wallAt(i) !== undefined), 3, 0.5); if (o.words) { const w = wallAt(Math.floor(p.z) * n + Math.floor(p.x)); faces[w] = 6; p.wall = w; } return p; });
    spots.side = pick(Z(0, 1), 3); spots.sideItem = pick(Z(0, 1), 3, 0.7);
    spots.pages = [pick(Z(0), 2), pick(Z(0), 2), pick(Z(0, 1, 2), 2), pick(Z(1, 2), 2)];
    spots.cups = Array.from({ length: o.cups }, () => pick(Z(0, 1, 2), 2)); spots.foes = Array.from({ length: o.foes }, () => pick(i => zone[i] < 9 && all[i] > 5, 2));
    const tx = axis * 4 + 2, gate = at(tx, 0); spots.boss = { x: tx + 0.5, z: 2.5 }; faces[gate] = 8; spots.gate = { x: tx + 0.5, z: 1.5, wall: gate };
    /* the red carpet runs from the door to the throne */
    const carpet = new Uint8Array(n * n), route = new Set(); { let i = throne, d = all[i], way = 0; carpet[i] |= 1; while (d > 0) { for (const k of [way, 0, 1, 2, 3]) { const j = i + N4[k][0] + N4[k][1] * n; if (all[j] === d - 1 && open[j]) { carpet[i] |= 1 << k; carpet[j] |= 1 << (k + 2 & 3); i = j; d--; way = k; route.add(j); break; } } } }
    /* dressing by design, not by chance: every stretch of wall gets one centred feature on plain stone, doors on the carpet get a pair of torches */
    const PLAIN = 11, mix = o.mix.length ? o.mix : [[1, 30], [2, 20], [3, 12]], choose = edge => { const w = mix.map(([k, s]) => [k, k === 2 ? s * (edge ? 2.4 : 0.5) : s]), sum = w.reduce((s, q) => s + q[1], 0); let r = rand() * Math.max(sum, sum * 0.6 + 26); for (const [k, s] of w) if ((r -= s) <= 0) return k; return PLAIN; };
    const face = (i, k) => { if (!open[i]) faces[i] ??= k; };
    for (const z of [2, 6]) for (const x of [tx - 6, tx + 6]) face(at(x, z), 1); for (const x of [tx - 4, tx + 4]) face(at(x, 8), 3);   // the throne room: torches down the sides, banners facing the gate
    const beside = (i, t) => [1, -1, n, -n].some(d => types[i + d] === t && open[i + d]), SHELF = 12;
    const dress = (m, edge) => style === 'library' ? edge && rand() < 0.7 ? 2 : beside(m, 'stacks') || beside(m, 'study') || rand() < 0.55 ? SHELF : choose(edge) : style === 'cathedral' && beside(m, 'nave') ? rand() < 0.75 ? 2 : 3 : choose(edge);
    if (style === 'library') for (let i = 0; i < n * n; i++) if (!open[i] && i % 4 && beside(i, 'stacks') && (i % n % 4 && (i / n | 0) % 4 || rand() < 0.8)) face(i, SHELF);      // cases and lined walls
    if (style === 'catacomb') for (let i = 0; i < n * n; i++) if (!open[i] && (beside(i, 'tunnel') || beside(i, 'cave'))) { const q = rand(); if (q < 0.46) face(i, q < 0.36 ? 7 : 1); }      // shelves of bones, and the odd torch
    for (let z = 0; z < K; z++) for (let x = 0; x < K; x++) for (const [s, X, Z, dx, dz] of [[0, 2, 0, 1, 0], [1, 4, 2, 0, 1], [2, 2, 4, 1, 0], [3, 0, 2, 0, 1]]) { const m = at(x * 4 + X, z * 4 + Z), step = dx + dz * n, edge = m < n || m >= n * n - n || m % n === 0 || m % n === n - 1; if (m in faces && !faces[m]) continue;
      if (open[m]) { const lit = route.has(m) || m === silver.i || m === gold.i || rand() < 0.22; face(m - step, lit ? 1 : PLAIN); face(m + step, lit ? 1 : PLAIN); } else { face(m, dress(m, edge)); face(m - step, PLAIN); face(m + step, PLAIN); } }
    for (let i = 0; i < n * n; i++) { if (open[i]) continue; if (garden[i] === 2) faces[i] = faces[i] === 6 ? 6 : 2; else faces[i] ??= PLAIN; }
    for (const c of [tx - 4, tx + 4]) faces[at(c, 0)] = 2; for (const c of [tx - 1, tx + 1]) faces[at(c, 0)] = 1;
    /* candelabra stand in the middle of big rooms, beside the carpet if there is one */
    const candles = []; for (let z = 0; z < K; z++) for (let x = 0; x < K; x++) { const c = at(x * 4 + 2, z * 4 + 2), q = roomOf[c]; if (q < 0 || rooms[q].cells.length < 15 || rand() > (style === 'catacomb' ? 0.5 : 0.85)) continue; const i = carpet[c] ? [c + 1, c - 1, c + n, c - n].find(k => open[k] && !carpet[k] && !used.includes(k)) : c; if (i !== undefined && !used.includes(i)) candles.push({ x: i % n + 0.5, z: (i / n | 0) + 0.5 }); }
    const cell = i => [i % n, i / n | 0];
    return { w: n, h: n, candles, open, tint, faces, carpet, garden, doors: [[...cell(silver.i), 0], [...cell(gold.i), 1]], start: { x: mid * 4 + 2.5, z: n - 1.5 }, spots, style, rooms: reached.size, types: rooms.filter(kept).map(r => r.type), cells: total, zone };
  }
  function generate(seed, o) { const base = seedOf(seed), size = 4 * Math.max(o.style === 'catacomb' || o.style === 'cathedral' ? 6 : 5, Math.round((o.size - 2) / 4)) + 1; for (let t = 0; t < 900; t++) { const rand = rng(base + t * 7919); let l = null; try { l = attempt(rand, { ...o, size }); } catch (e) { if (e !== 0) throw e; } if (l) return { ...l, seed: base & 0xffff, mix: o.mix, tries: t + 1 }; } throw new Error('no castle for ' + seed); }
  return { generate, seedOf, rng, PIECES, piecesFor };
})();
if (typeof module !== 'undefined') module.exports = Levels;
