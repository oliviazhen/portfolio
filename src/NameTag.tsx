import { useEffect, useRef, useState } from 'react'
import { profile, tag } from './content'
import { Picture, useEdit } from './edit'

const ROPE = 172 // lanyard length, from the pin to the ring
const LINK = 44 // from the ring to the top of the card
const CARD = { w: 240, h: 370 }
const WIDE = 34 // lanyard width
const NODES = 11
const PAD = 280 // room round the card for the lanyard and shadow to be drawn in
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k) }

/** One point of the lanyard. p-: where it was a step ago, which is how it keeps its speed. m: how easily it moves. */
type Dot = { x: number; y: number; z: number; px: number; py: number; pz: number; m: number }
const dot = (x: number, y: number, m: number): Dot => ({ x, y, z: 0, px: x, py: y, pz: 0, m })

/** The ID card on its lanyard. It hangs, swings and twists like the real thing: drag it, throw it, or click to turn it over. */
export function NameTag() {
  const { get, editing } = useEdit()
  const photo = get('photo', profile.photo)
  const box = useRef<HTMLDivElement>(null), card = useRef<HTMLButtonElement>(null), turn = useRef<HTMLSpanElement>(null)
  const band = useRef<HTMLCanvasElement>(null), shade = useRef<HTMLCanvasElement>(null)
  const flip = useRef<(over: boolean, side: number) => void>(() => {})
  const moved = useRef(false)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const el = card.current!, area = box.current!, body = turn.current!, still = calm()
    const front = band.current!.getContext('2d')!, back = shade.current!.getContext('2d')!
    const reach = LINK + CARD.h / 2 // from the ring to the middle of the card
    // the lanyard, ending in the ring, then the weight of the card
    const rope: Dot[] = Array.from({ length: NODES }, (_, i) => dot(0, ROPE * i / (NODES - 1), i ? 6 : 0))
    const ring = rope[NODES - 1]; ring.m = 3
    const mass = dot(0, ROPE + reach, 1), all = [...rope, mass], gap = ROPE / (NODES - 1)
    const spin = { a: 0, v: 0, to: 0 } // turning over
    const tilt = { x: 0, y: 0, vx: 0 , vy: 0, ax: 0, ay: 0 } // leaning towards the cursor
    let hold: { id: number; u: number; v: number; tx: number; ty: number; x: number; y: number; sx: number; sy: number } | null = null
    let raf = 0, last = 0, spare = 0, clock = 0, seen = false, w = 0, h = 0

    const step = (dt: number) => {
      clock += dt
      const drag = Math.exp(-dt * (hold ? 7 : 3.6)), air = still ? 0 : 30 * Math.sin(clock * .7) + 14 * Math.sin(clock * 1.13 + 1)
      for (const d of all) {
        if (!d.m) continue
        const vx = (d.x - d.px) * drag, vy = (d.y - d.py) * drag, vz = (d.z - d.pz) * drag
        d.px = d.x; d.py = d.y; d.pz = d.z
        d.x += vx + air * dt * dt; d.y += vy + 4300 * dt * dt; d.z += vz - d.z * 14 * dt * dt
      }
      if (hold) { // the hand is soft, so the card trails a little behind it
        const k = 1 - Math.exp(-dt * 26); hold.x += (hold.tx - hold.x) * k; hold.y += (hold.ty - hold.y) * k
        const ux = (mass.x - ring.x) / reach, uy = (mass.y - ring.y) / reach, a = hold.u / reach, b = 1 - a, s = 1 / (a * a + b * b)
        const dx = (hold.x - (ring.x + ux * hold.u - uy * hold.v)) * .3 * s, dy = (hold.y - (ring.y + uy * hold.u + ux * hold.v)) * .3 * s
        ring.x += dx * b; ring.y += dy * b; mass.x += dx * a; mass.y += dy * a
        mass.z += (34 - mass.z) * .03; ring.z += (18 - ring.z) * .03
      }
      for (let n = 0; n < 22; n++) {
        for (let i = 1; i < all.length; i++) {
          const a = all[i - 1], b = all[i], stiff = i === all.length - 1, len = stiff ? reach : gap
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1
          if (!stiff && d < len) continue // cloth can go slack, the card can't
          const f = (d - len) / d / (a.m + b.m)
          a.x += dx * f * a.m; a.y += dy * f * a.m; a.z += dz * f * a.m; b.x -= dx * f * b.m; b.y -= dy * f * b.m; b.z -= dz * f * b.m
        }
      }
      for (let i = 1; i < NODES - 1; i++) { // cloth resists sharp folds
        const a = rope[i - 1], b = rope[i], c = rope[i + 1]; b.x += ((a.x + c.x) / 2 - b.x) * .05; b.y += ((a.y + c.y) / 2 - b.y) * .05
      }
      const speed = (mass.x - mass.px) / dt
      spin.v += ((spin.to - clamp(speed * .00025, -.22, .22) - spin.a) * 34 - spin.v * 11) * dt; spin.a += spin.v * dt
      tilt.vx += ((tilt.ax - tilt.x) * 60 - tilt.vx * 13) * dt; tilt.x += tilt.vx * dt
      tilt.vy += ((tilt.ay - tilt.y) * 60 - tilt.vy * 13) * dt; tilt.y += tilt.vy * dt
    }

    /** The lanyard as a smooth curve, with how far it has twisted at each point. */
    const curve = () => {
      const out: { x: number; y: number; z: number; t: number; s: number }[] = [], n = 52
      for (let k = 0; k <= n; k++) {
        const f = k / n * (NODES - 1), i = Math.min(NODES - 2, Math.floor(f)), u = f - i
        const p = [rope[Math.max(0, i - 1)], rope[i], rope[i + 1], rope[Math.min(NODES - 1, i + 2)]]
        const mix = (g: (d: Dot) => number) => { const [a, b, c, d] = p.map(g); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u) }
        const s = k / n; out.push({ x: mix((d) => d.x), y: mix((d) => d.y), z: mix((d) => d.z), s, t: (spin.a + tilt.y) * smooth((s - .06) / .72) })
      }
      return out
    }
    type Strip = ReturnType<typeof curve>
    /** The two edges of the lanyard, moved by (dx, dy) for each point. */
    const edges = (c: Strip, shift: (p: Strip[0]) => [number, number]) => c.map((p, i) => {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const e = Math.cos(p.t), half = WIDE / 2 * Math.sign(e || 1) * Math.max(.07, Math.abs(e)), nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, [dx, dy] = shift(p)
      return { lx: p.x + nx * half + dx, ly: p.y + ny * half + dy, rx: p.x - nx * half + dx, ry: p.y - ny * half + dy, nx, ny, half, e }
    })

    const draw = () => {
      const roll = -Math.atan2(mass.x - ring.x, mass.y - ring.y), lift = Math.asin(clamp((mass.z - ring.z) / reach, -.9, .9)), yaw = spin.a + tilt.y
      const depth = (ring.z + mass.z) / 2
      el.style.transform = `translate3d(${ring.x.toFixed(2)}px, ${(ring.y - ROPE).toFixed(2)}px, 0) rotate(${roll.toFixed(4)}rad)`
      body.style.transform = `translateZ(${depth.toFixed(1)}px) rotateX(${(lift + tilt.x).toFixed(4)}rad) rotateY(${yaw.toFixed(4)}rad)`
      body.style.setProperty('--dark', (Math.abs(Math.sin(yaw)) * .3).toFixed(3))

      const c = curve(), dpr = Math.min(2, devicePixelRatio || 1)
      for (const g of [front, back]) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2, PAD / 2) }
      // shadows on the wall: further from the wall, further across and down
      const cast = (z: number): [number, number] => [z * .56, z * .74]
      const s = edges(c, (p) => cast(p.z + 5 + 35 * smooth(p.s * 1.15)))
      back.fillStyle = '#0a1026'; back.beginPath(); s.forEach((q, i) => i ? back.lineTo(q.lx, q.ly) : back.moveTo(q.lx, q.ly)); for (let i = s.length - 1; i >= 0; i--) back.lineTo(s[i].rx, s[i].ry); back.fill()
      const [cx, cy] = cast(depth + 42), thin = Math.max(.02, Math.abs(Math.cos(yaw))), tall = Math.cos(lift + tilt.x)
      back.save(); back.translate(ring.x + cx, ring.y + cy); back.rotate(roll); back.scale(thin * (1 + depth / 1500), tall * (1 + depth / 1500))
      back.fillRect(-5, -4, 10, LINK + 8); back.beginPath(); back.roundRect(-CARD.w / 2, LINK, CARD.w, CARD.h, 12); back.fill(); back.restore()

      // the lanyard itself: lit when it faces you, darker as it turns, deeper on its reverse
      const r = edges(c, () => [0, 0])
      for (let i = 0; i < r.length - 1; i++) {
        const a = r[i], b = r[i + 1], e = (a.e + b.e) / 2, light = .7 + .3 * Math.abs(e) + a.ny * .16, base = e >= 0 ? [241, 166, 195] : [222, 139, 171]
        front.fillStyle = front.strokeStyle = `rgb(${base.map((v) => Math.round(clamp(v * light, 0, 255))).join(' ')})`; front.lineWidth = .7
        front.beginPath(); front.moveTo(a.lx, a.ly); front.lineTo(b.lx, b.ly); front.lineTo(b.rx, b.ry); front.lineTo(a.rx, a.ry); front.closePath(); front.fill(); front.stroke()
      }
      front.lineWidth = 1; front.strokeStyle = 'rgb(255 255 255 / .38)'
      for (const side of [.82, -.82]) { front.beginPath(); c.forEach((p, i) => { const q = r[i], x = p.x + q.nx * q.half * side, y = p.y + q.ny * q.half * side; if (i) front.lineTo(x, y); else front.moveTo(x, y) }); front.stroke() }
    }

    const tick = (t: number) => {
      spare += Math.min(.05, (t - last) / 1000); last = t
      while (spare > 1 / 240) { step(1 / 240); spare -= 1 / 240 }
      draw(); raf = seen ? requestAnimationFrame(tick) : 0
    }
    const go = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const push = (x: number, y = 0, z = 0) => { mass.px -= x / 240; mass.py -= y / 240; mass.pz -= z / 240 }

    flip.current = (now, side) => {
      spin.to = now ? side * Math.PI : 0
      if (still) { spin.a = spin.to; draw() } else { push(side * 20, 0, 60); go() }
    }

    const place = (e: PointerEvent) => { const r = area.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top } }
    const down = (e: PointerEvent) => {
      if (e.button) return
      moved.current = false; if (still) return
      el.setPointerCapture(e.pointerId)
      const p = place(e), ux = (mass.x - ring.x) / reach, uy = (mass.y - ring.y) / reach, dx = p.x - ring.x, dy = p.y - ring.y
      hold = { id: e.pointerId, u: dx * ux + dy * uy, v: dy * ux - dx * uy, tx: p.x, ty: p.y, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY }
    }
    const move = (e: PointerEvent) => {
      if (still) return
      const p = place(e)
      if (hold && e.pointerId === hold.id) {
        if (Math.hypot(e.clientX - hold.sx, e.clientY - hold.sy) > 6) moved.current = true
        const far = Math.min(area.offsetWidth / 2 + 90, 260); hold.tx = clamp(p.x, -far, far); hold.ty = clamp(p.y, 40, ROPE + LINK + CARD.h + 40); return
      }
      if (e.pointerType !== 'mouse') return
      const x = p.x - mass.x, y = p.y - mass.y, near = Math.abs(x) < CARD.w * .75 && Math.abs(y) < CARD.h * .7
      tilt.ay = near ? clamp(x / CARD.w, -.6, .6) * .34 : 0; tilt.ax = near ? clamp(-y / CARD.h, -.6, .6) * .22 : 0
      if (Math.abs(x) < CARD.w / 2 && Math.abs(y) < CARD.h / 2 && Math.abs(e.movementX) > 5) push(clamp(e.movementX * 2, -45, 45)) // brushing past nudges it
    }
    const up = (e: PointerEvent) => { if (hold && e.pointerId === hold.id) hold = null }
    const leave = () => { tilt.ax = tilt.ay = 0 }
    let from = scrollY
    const scroll = () => { const d = scrollY - from; from = scrollY; if (seen) push(0, 0, clamp(-d, -30, 30)) } // it tips a little as the page moves

    const size = () => {
      w = area.offsetWidth + PAD * 2; h = area.offsetHeight + PAD; const dpr = Math.min(2, devicePixelRatio || 1)
      for (const c of [band.current!, shade.current!]) { c.width = w * dpr; c.height = h * dpr; c.style.width = `${w}px`; c.style.height = `${h}px` }
      draw()
    }
    let first = true
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && first && !still) { // it swings in the first time you see it
        first = false; const a = .3
        for (const d of all) { const l = Math.hypot(d.x, d.y); d.x = d.px = Math.sin(a) * l; d.y = d.py = Math.cos(a) * l }
        spin.a = -.35
      }
      if (seen) go()
    }, { threshold: .12 })
    size(); watch.observe(area); const sized = new ResizeObserver(size); sized.observe(area)
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('pointerleave', leave)
    return () => { seen = false; cancelAnimationFrame(raf); watch.disconnect(); sized.disconnect(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('scroll', scroll); document.removeEventListener('pointerleave', leave) }
  }, [])

  return <div><div ref={box} className="tag-area">
    <canvas ref={shade} className="tag-paint tag-shadow" aria-hidden="true" /><canvas ref={band} className="tag-paint" aria-hidden="true" /><span className="stud" aria-hidden="true" />
    <button ref={card} type="button" className="tag" aria-label={`${profile.name}’s name tag. ${over ? `${tag.backTitle}: ${tag.facts.join('. ')}` : tag.role}. Press to turn it over.`} onClick={(e) => {
      if (e.detail) e.currentTarget.blur(); if (moved.current) { moved.current = false; return }
      const r = e.currentTarget.getBoundingClientRect(); flip.current(!over, e.detail && e.clientX < r.left + r.width / 2 ? -1 : 1); setOver(!over)
    }}>
      <span ref={turn} className="tag-turn" aria-hidden="true">
        <span className="tag-link" /><span className="tag-side" /><span className="tag-side tag-side-right" />
        <span className="tag-face tag-front"><span className="tag-slot" />
          <span className="id-top">{tag.strip}</span>
          {photo ? <img src={photo} alt="" draggable={false} className="id-photo" /> : <span className="id-photo" />}
          <span className="id-name">{profile.name}</span><span className="id-role">{tag.role}</span>
          <span className="id-foot">{tag.place}</span><span className="tag-light" /></span>
        <span className="tag-face tag-back"><span className="tag-slot" /><span className="tag-name">{tag.backTitle}</span>{tag.facts.map((x, i) => <span key={i} className="tag-fact"><b>{i + 1}</b>{x}</span>)}<span className="tag-light" /></span>
      </span>
      <span className="tag-ring" aria-hidden="true" />
    </button><p className="tag-hint">Drag to swing it, click to turn it over</p></div>
    {editing && <Picture id="photo" label="Add your photo" alt="" start={profile.photo} className="h-32 w-full object-cover" />}</div>
}
