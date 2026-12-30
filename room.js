// The room: my banner, asleep. Each object wakes with its own little animation. Drawn in the banner's own pixels (1537 x 512).
export const W = 1537, H = 512
export const OBJ = {
  chalk: { light: [348, 158, 175], tag: [348, 264], cam: [348, 164, 215] },
  jar:   { light: [513, 225, 120], tag: [540, 302], cam: [540, 222, 215] },
  tv:    { light: [990, 205, 215], tag: [985, 286], cam: [990, 205, 290] },
  drum:  { light: [1180, 215, 130], tag: [1174, 286], cam: [1172, 218, 200] },
  cubes: { light: [800, 235, 120], tag: [797, 178], cam: [806, 232, 185] },
  lab:   { light: [660, 300, 300], tag: [662, 458], cam: [660, 290, 330] } }
const G = '...KKKKKK....|..KKKKKKKKK..|.KKKKKKKKKKK.|.KKKKKKKKKKKK|.KKKKKKKKKKKK|.KKKKKKKKKKKK|.KKKKKKKKKKKK|..KKKKKKKKKK.|...KKKKKKKK..|....KKKKKKK..|...KKKKKKK...|..KgKKKKKKK..|.KgGGGGGGGGK.|KgGGGGGGGGGGK|KGGGGGGGGKWGG|KGGGGGGGGGGGG'.split('|')
const COL = { K: '#050308', G: '#4a7506', g: '#2b4703', W: '#fff' }, CELLS = G.flatMap((r, y) => [...r].map((c, x) => ({ c, x, y }))).filter(o => COL[o.c])
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = p => 1 - (1 - cl(p)) ** 3, rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16)

export function makeRoom(dark, front, calm) {
  const d = dark.getContext('2d'), g = front.getContext('2d'), DW = dark.width = 384, DH = dark.height = 128, im = d.createImageData(DW, DH)
  front.width = W; front.height = H
  const born = {}, ptr = { x: 700, y: 250, on: false }; let lit = ''
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) }
  // Where a pair of eyes looks: at the pointer, or around the room when there is none.
  function look(x, y, t, s) {
    if (ptr.on) { const f = v => Math.abs(v) < 26 ? 0 : Math.sign(v); return [f(ptr.x - x), f(ptr.y - y)] }
    const i = Math.floor(t / 1.7 + s * 3.1); return calm ? [0, 0] : [Math.floor(rnd(i + s) * 3) - 1, rnd(i * 2 + s) > .75 ? 1 : 0]
  }
  const blink = (t, s) => !calm && (t + s * 1.37) % 4.3 < .13
  function eyes(x, y, s, t, seed, c = '#fff') { const [a, b] = look(x + 7 * s, y + 5 * s, t, seed), h = blink(t, seed) ? Math.max(1, s * .4) : 2 * s; for (const e of [5, 9]) R(x + (e + a) * s, y + (4 + b) * s + (2 * s - h) / 2, 2 * s, h, c) }
  function me(x, y, s, t, seed, o = {}) { for (const c of CELLS) if (!o.p || rnd(c.x * 7 + c.y * 31) < o.p) R(x + c.x * s, y + c.y * s, s, s, COL[c.c]); if (!o.p || o.p >= 1) eyes(x, y, s, t, seed) }

  function light(now) {
    const n = Object.keys(born).filter(k => k !== 'lab').length, amt = {}; for (const k in OBJ) amt[k] = born[k] === undefined ? 0 : ease((now - born[k]) / .9)
    const sweep = born.lab === undefined ? 0 : cl((now - born.lab) / 1.8), key = n + JSON.stringify(Object.values(amt).map(v => v.toFixed(2))) + sweep.toFixed(3)
    if (key === lit) return; lit = key
    const base = .44 - n * .04, L = Object.entries(OBJ).filter(([k]) => k !== 'lab' && amt[k] > 0)
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const X = x * 4, Y = y * 4; let a = base
      for (const [k, o] of L) { const q = 1 - Math.hypot(X - o.light[0], (Y - o.light[1]) * 1.15) / (o.light[2] * (.6 + .4 * amt[k])); if (q > 0) a = Math.min(a, base * (1 - amt[k] * Math.min(1, q * 2.2))) }
      if (sweep && X < sweep * (W + 200) - 200 * rnd(y)) a = 0
      const lv = a * 9, i = (y * DW + x) * 4, f = Math.floor(lv) + (lv % 1 > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0)
      im.data[i] = 9; im.data[i + 1] = 3; im.data[i + 2] = 40; im.data[i + 3] = f / 9 * 255
    }
    d.putImageData(im, 0, 0)
  }

  const draw = {
    chalk(p, t) { // the chalk hatches the wall behind him, then the shirt, then rubs in the eyes
      const x0 = 283, y0 = 80, s = 8, ox = 2, oy = 2, q = cl(p / 2.2), total = 17 * 19; let tip = null
      g.save(); g.beginPath(); g.rect(280, 77, 135, 156); g.clip(); g.lineWidth = 1.6
      for (let y = 0; y < 19; y++) for (let x = 0; x < 17; x++) {
        const c = G[y - oy]?.[x - ox], ch = COL[c] ? c : '.', order = ch === '.' ? (y * 17 + x) / total * .62 : ch === 'G' || ch === 'g' ? .64 + (y - 13) * .05 + x * .002 : -1
        if (order < 0 || q < order || y > 17) continue
        const X = x0 + x * s, Y = y0 + y * s; if (!tip || order > tip[2]) tip = [X, Y, order]
        g.strokeStyle = ch === '.' ? '#7446e6' : '#8fb62a'
        for (let i = 0; i < 4; i++) { const r = rnd(x * 91 + y * 17 + i); if (r < .12) continue; g.globalAlpha = .45 + r * .5; g.beginPath(); g.moveTo(X + i * 2.4 - 2 + r, Y + s); g.lineTo(X + i * 2.4 + 3 + r, Y); g.stroke() }
      }
      g.globalAlpha = 1
      if (q >= .9) { const [a, b] = look(350, 140, t, 1), h = blink(t, 1) ? 3 : 15; for (const e of [5, 9]) { g.globalAlpha = .22; R(x0 + (e + ox) * s - 3, y0 + (4 + oy) * s, 21, 16, '#cfc8e6'); g.globalAlpha = 1; R(x0 + (e + ox + a) * s, y0 + (4 + oy + b) * s + (15 - h) / 2, 15, h, '#f3f0ff') } R(x0 + 13 * s - 6, y0 + 16 * s, 7, 7, '#f3f0ff') }
      if (tip && q < 1) { g.translate(tip[0] + 6, tip[1] + 2); g.rotate(-.7); R(0, -3, 26, 6, '#f3f0ff') }
      g.restore()
    },
    jar(p, t) { // he climbs up from behind the base, then hops to see out
      const up = ease(p / .8), hop = !calm && (t % 5.3) < .5 ? Math.abs(Math.sin(t % 5.3 * Math.PI * 4)) * 4 : 0, x = 500, y = 229 + (1 - up) * 36 - hop
      g.save(); g.beginPath(); g.rect(490, 196, 46, 69); g.clip(); R(x + 6, y + 30, 5, 6 + hop, '#050308'); R(x + 16, y + 30, 5, 6 + hop, '#050308'); me(x, y, 2, t, 2); g.restore()
      g.globalAlpha = .55; R(495, 212, 2, 40, '#cdbcff'); R(499, 206, 2, 5, '#cdbcff'); g.globalAlpha = 1
    },
    tv(p, t) { // a dot, a line, snow, then him
      const x = 909, y = 160, w = 139, h = 84; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
      if (p < .5) { const q = ease(p / .5), lw = 4 + q * (w - 10); R(x + w / 2 - lw / 2, y + h / 2 - 1, lw, 3, '#fff'); g.restore(); return }
      R(x, y, w, h, '#4a1fc4'); for (let j = 0; j < 14; j++) for (let i = 0; i < 24; i++) if ((i + j) % 2 && rnd(i * 5 + j * 13) < .25 + j / 16) R(x + i * 6, y + j * 6, 6, 6, '#6a3df0')
      const near = !calm && p > 3 && t % 9 > 6.6 ? ease((t % 9 - 6.6) / .5) * (t % 9 < 8.5 ? 1 : 0) : 0, s = 5 + Math.round(near * 5); me(x + w / 2 - 6.8 * s, y + 9 - near * 24, s, t, 3)
      const snow = cl(1.9 - p, 0, 1) || (!calm && t % 7.3 < .12 ? .5 : 0); if (snow) for (let j = 0; j < 28; j++) for (let i = 0; i < 47; i++) if (Math.random() < snow) { const v = Math.random() * 255 | 0; R(x + i * 3, y + j * 3, 3, 3, `rgb(${v},${v},${v})`) }
      g.globalAlpha = .2; for (let j = 0; j < h; j += 4) R(x, y + j, w, 1, '#000'); g.globalAlpha = .12; R(x, y + (calm ? 20 : t * 30 % (h + 30) - 30), w, 22, '#fff'); g.globalAlpha = 1; g.restore()
    },
    drum(p, t) { // the strip gets up to speed and he runs
      const x = 1140, y = 187, w = 80, h = 42, sp = calm ? 0 : (p < 2 ? p * p / 4 : p - 1) * 34; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); R(x, y, w, h, '#d9c68f')
      for (let i = 0; i < 4; i++) {
        const u = ((i * 40 - sp) % 160 + 160) % 160 - 40, X = x + u + 6, a = calm ? 0 : Math.floor(t * 9) % 4, Y = y + 3 + (a % 2 ? 0 : 2)
        for (const c of CELLS) if (c.y < 9) R(X + c.x * 2, Y + c.y * 2, 2, 2, COL[c.c]); R(X + 14, Y + 8, 4, 4, '#fff'); R(X + 21, Y + 8, 4, 4, '#fff') // looking where he runs
        R(X + 8, Y + 18, 13, 9, '#4a7506'); R(X + (a < 2 ? 20 : 3), Y + 20, 7, 3, '#050308')
        for (const [m, n] of [[[-7, 0], [9, 6]], [[0, 4], [3, 8]], [[9, 6], [-7, 0]], [[3, 8], [0, 4]]][a]) { R(X + 12 + m / 2, Y + 26, 4, 5, '#050308'); R(X + 12 + m, Y + 26 + n * .7, 6, 4, '#050308') }
      }
      g.globalAlpha = .75; for (let i = 0; i < 3; i++) R(x + ((i * 40 + sp * 1.6) % 120 + 120) % 120 - 20, y, 4, h, '#140a2c'); g.globalAlpha = .4; R(x, y, 7, h, '#140a2c'); R(x + w - 7, y, 7, h, '#140a2c'); g.globalAlpha = 1; g.restore()
    },
    cubes(p, t) { // loose magnets climb into place, eyes last
      const x = 766, y = 220, s = 3
      CELLS.forEach((c, i) => {
        const r = rnd(i), sx = 752 + rnd(i + 400) * 66, sy = 263 + rnd(i + 800) * 5, st = p < 0 ? 0 : ease((p - (15 - c.y) * .09 - r * .4) / .35)
        if (p < 0 && i % 3) return; R(sx + (x + c.x * s - sx) * st, sy + (y + c.y * s - sy) * st - Math.sin(st * Math.PI) * 10, s, s, p < 0 ? '#120a26' : COL[c.c])
        if (st >= 1 && c.c === 'K' && (c.x + c.y) % 3 === 0) R(x + c.x * s, y + c.y * s, 1, 1, '#2b2140')
      })
      if (p > 2.1) eyes(x, y, s, t, 5)
    },
    lab(p, t) { // moonlight crosses the room and he is on the stool
      const x = 627, y = 229, q = cl((p - 1) / .8); if (q <= 0) return
      me(x, y, 5, t, 6, { p: q < 1 ? q : 0 }); if (q > .5) { for (const m of [10, 34]) { R(x + m, 307, 13, 30, '#050308'); R(x + m, 333, 18, 7, '#050308') } }
    }
  }
  return {
    ptr, wake(k, now) { born[k] = now }, awake: k => born[k] !== undefined,
    frame(now) {
      light(now); g.clearRect(0, 0, W, H); g.globalAlpha = 1
      if (born.lab === undefined) { const hide = Math.floor(now / 6.1) % 3, ex = [900, 1090, 990][hide]; if (now % 6.1 > .5) eyes(ex, 352, 6, now, 7 + hide, '#cfc4f5') } // somebody is under the bench
      if (born.cubes === undefined) draw.cubes(-1, now)
      for (const k in OBJ) if (born[k] !== undefined) draw[k](calm ? 99 : now - born[k], now)
    }
  }
}
