import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const pictures = import.meta.glob<string>('./stickers/*.webp', { eager: true, import: 'default' })

/* The stickers, in the order they are thrown in.
   at: [across %, down %, size, lean in degrees] around the title on a computer; phone: the same on a phone.
   to and toPhone: where it settles beside "About me". Stickers without them scatter off the page instead.
   The plane leaves last: it flies from left to right and the words appear behind it.
   over: lies on top of the title instead of behind it.
   float: how far it drifts with the cursor. To swap one, add a .webp to src/stickers and change its name here. */
type Spot = [number, number, number, number]
const stickers: { name: string; at: Spot; phone: Spot; to?: Spot; toPhone?: Spot; float: number; over?: boolean }[] = [
  { name: 'phone-box', at: [35.7, 21.4, 148, -6], phone: [13, 25, 82, -6], float: 14 },
  { name: 'city2surf', at: [36.0, 70.9, 214, -7], phone: [47, 69, 138, -7], to: [85, 71, 236, 5], toPhone: [76, 85, 138, 5], float: 18 },
  { name: 'gold-sun', at: [51.2, 13.1, 118, 10], phone: [60, 23, 52, 10], float: 10, over: true },
  { name: 'cowgirl-cow', at: [62.9, 30.7, 336, -5], phone: [66, 9, 196, -5], to: [14.500, 33, 226, -7], toPhone: [22, 87, 124, -7], float: 14 },
  { name: 'furry-hats', at: [77.8, 75.0, 430, 4], phone: [36, 90, 236, 4], float: 12 },
  { name: 'yoga-doodle', at: [17.9, 68.3, 252, -6], phone: [11, 66, 100, -6], to: [17, 77, 152, 6], toPhone: [14, 16, 74, -6], float: 18 },
  { name: 'little-olivia', at: [85.5, 23.0, 238, 6], phone: [85, 28, 112, 6], to: [50, 23, 176, -3], toPhone: [50, 21, 122, -3], float: 16 },
  { name: 'pressed-hibiscus', at: [45.1, 37.1, 104, 14], phone: [80, 53.5, 50, 14], float: 12, over: true },
  { name: 'disco-ball', at: [67.5, 58.9, 132, 6], phone: [88, 68, 70, 6], float: 20 },
  { name: 'paper-plane', at: [15.7, 25.0, 330, -5], phone: [19, 7, 148, -5], to: [83, 25, 236, -9], toPhone: [84, 13, 92, -9], float: 26 },
  { name: 'meditation-collage', at: [54.8, 65.3, 166, 5], phone: [84, 83, 112, 5], float: 16, over: true },
  { name: 'torn-map', at: [18.5, 39.1, 112, -10], phone: [38, 22, 60, 8], float: 8 },
]
/* off the page, straight out from the middle */
const away = ([x, y, w, r]: Spot): Spot => { const k = 62 / Math.max(Math.abs(x - 50), Math.abs(y - 50)) + .9; return [50 + (x - 50) * k, 50 + (y - 50) * k, w, r * 5] }
const vars = (p: string, [x, y, w, r]: Spot) => ({ [`--${p}x`]: `${x}%`, [`--${p}y`]: `${y}%`, [`--${p}w`]: w, [`--${p}r`]: `${r}deg` })
const STEP = 120 // how far the cursor travels before it brings in another sticker

/** The title alone at first. Scrolling, or moving the cursor, throws the stickers in round it. Scrolling on lifts the title away, and a few stickers travel down to sit beside `about`. Each can be picked up, dragged and thrown. */
export function Stickers({ children, about }: { children: ReactNode; about: ReactNode }) {
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(0) // how many the scroll has brought in
  const [found, setFound] = useState<number[]>([]) // and the ones the cursor found
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const el = stage.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) setScrolled(stickers.length)
    // scroll: throw the stickers in, hold, then travel to "About me" (--go runs from 0 to 1)
    const ease = (t: number) => t * t * (3 - 2 * t), part = (p: number, a: number, b: number) => ease(Math.max(0, Math.min(1, (p - a) / (b - a))))
    const where = () => { const r = track.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))) }
    let p = where(), going = 0, wheel = 0
    const show = () => {
      if (!still) setScrolled(Math.max(0, Math.min(stickers.length, Math.floor((p - .015) / .3 * stickers.length + (p > .015 ? 1 : 0)))))
      going = still ? Number(p > .6) : part(p, .42, .64)
      const fly = still ? going : part(p, .54, .9), set = (k: string, v: number, unit = '') => el.style.setProperty(k, v.toFixed(4) + unit)
      el.dataset.arrived = String(fly > .97); el.dataset.flying = String(fly > 0)
      set('--go', going); set('--title', still ? going : part(p, .42, .56)); set('--fly', fly)
      set('--arc', Math.sin(Math.PI * fly)); set('--bank', Math.sin(2 * Math.PI * fly) * 20, 'deg') // swoop down, then climb away
      const words = el.querySelector<HTMLElement>('.about')!, plane = el.querySelector<HTMLElement>('.sticker-paper-plane')!
      set('--wipe', plane.offsetLeft - plane.offsetWidth / 2 * (1 - fly) + el.clientWidth * .3 * fly ** 3 - (words.offsetLeft - words.offsetWidth / 2), 'px')
      if (going > 0) S.forEach((s, i) => { if (held?.i !== i && (s.x || s.y)) { s.x *= .88; s.y *= .88; if (Math.abs(s.x) + Math.abs(s.y) < .5) s.x = s.y = 0; place(i) } }) // anything moved goes home first
    }
    const glide = () => { const to = where(); p = still ? to : p + (to - p) * .12; if (Math.abs(to - p) < .0005) { p = to; wheel = 0 } else wheel = requestAnimationFrame(glide); show() }
    const onScroll = () => { if (!wheel) wheel = requestAnimationFrame(glide) }

    // cursor: a little drift, and one more sticker near it every STEP pixels
    let last: { x: number; y: number } | null = null, gone = 0
    const seen = new Set<number>()
    const wander = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || held || going > .2) return
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (!still) { el.style.setProperty('--mx', `${(x / r.width - .5).toFixed(3)}px`); el.style.setProperty('--my', `${(y / r.height - .5).toFixed(3)}px`) }
      if (last) gone += Math.hypot(x - last.x, y - last.y)
      last = { x, y }
      if (gone < STEP) return
      gone = 0
      const next = stickers.map((s, i) => ({ i, d: Math.hypot(s.at[0] / 100 * r.width - x, s.at[1] / 100 * r.height - y) })).filter((s) => !seen.has(s.i) && spans[s.i].dataset.out !== 'true').sort((a, b) => a.d - b.d)[0]
      if (next) { seen.add(next.i); setFound([...seen]) }
    }

    // pick up, drag and throw
    const spans = [...el.querySelectorAll<HTMLElement>('.sticker')]
    const S = spans.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, live: false }))
    let held: { i: number; id: number; dx: number; dy: number; far: number; t: number } | null = null, raf = 0, then = 0, top = 20
    const place = (i: number) => { const s = S[i]; spans[i].style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`; spans[i].style.rotate = `${s.r.toFixed(2)}deg` }
    const tick = (now: number) => {
      const dt = Math.min(.032, (now - then) / 1000 || .016); then = now; let busy = false
      S.forEach((s, i) => {
        if (!s.live) return
        if (held?.i !== i) {
          s.x += s.vx * dt; s.y += s.vy * dt
          const slow = Math.exp(-2.6 * dt); s.vx *= slow; s.vy *= slow
          // bounce off the edges of the screen
          const n = spans[i], cx = n.offsetLeft + s.x, cy = n.offsetTop + s.y, w = n.offsetWidth * .32, h = n.offsetHeight * .32
          if (cx < w && s.vx < 0 || cx > el.clientWidth - w && s.vx > 0) { s.vx *= -.65; s.vr += s.vy * .12 }
          if (cy < h && s.vy < 0 || cy > el.clientHeight - h && s.vy > 0) { s.vy *= -.65; s.vr -= s.vx * .12 }
        }
        const lean = held?.i === i ? Math.max(-28, Math.min(28, s.vx * .02)) : 0
        s.vr += ((lean - s.r) * 95 - s.vr * 7) * dt; s.r += s.vr * dt
        if (held?.i !== i && Math.abs(s.vx) + Math.abs(s.vy) < 4 && Math.abs(s.r) + Math.abs(s.vr) < .6) { s.live = false; s.r = 0; s.vr = 0 } else busy = true
        place(i)
      })
      raf = busy ? requestAnimationFrame(tick) : 0
    }
    const wake = (i: number) => { S[i].live = true; if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick) } }
    const down = (e: PointerEvent) => {
      const n = (e.target as Element).closest<HTMLElement>('.sticker'), i = n ? spans.indexOf(n) : -1
      if (i < 0 || e.button || held) return
      if (e.pointerType === 'mouse') e.preventDefault()
      n!.setPointerCapture(e.pointerId); n!.dataset.held = 'true'; n!.style.zIndex = String(top = Math.max(top + 1, 41))
      Object.assign(S[i], { vx: 0, vy: 0 }); held = { i, id: e.pointerId, dx: e.clientX - S[i].x, dy: e.clientY - S[i].y, far: 0, t: e.timeStamp }; wake(i)
    }
    const drag = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return
      const s = S[held.i], x = e.clientX - held.dx, y = e.clientY - held.dy, dt = Math.max(.008, (e.timeStamp - held.t) / 1000)
      s.vx = s.vx * .55 + (x - s.x) / dt * .45; s.vy = s.vy * .55 + (y - s.y) / dt * .45
      held.far += Math.hypot(x - s.x, y - s.y); held.t = e.timeStamp; s.x = x; s.y = y; place(held.i)
    }
    const drop = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return
      const { i, far, t } = held, s = S[i], fast = Math.hypot(s.vx, s.vy); held = null; delete spans[i].dataset.held
      if (still || e.timeStamp - t > 90) s.vx = s.vy = 0
      else if (fast > 2200) { s.vx *= 2200 / fast; s.vy *= 2200 / fast }
      if (far < 6 && !still) s.vr = 620 // a tap makes it wobble
      wake(i)
    }
    show(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll)
    addEventListener('pointermove', wander); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', drag); el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop)
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(wheel); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); removeEventListener('pointermove', wander); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', drag); el.removeEventListener('pointerup', drop); el.removeEventListener('pointercancel', drop) }
  }, [])
  useEffect(() => { if (scrolled) setMoved(true) }, [scrolled])
  return <section ref={track} className="track"><div ref={stage} className="stage"><div aria-hidden="true" className="contents">{stickers.map((s, i) =>
    <span key={s.name} className={`sticker sticker-${s.name}`} data-out={i < scrolled || found.includes(i)} style={{ ...vars('a', s.at), ...vars('b', s.to ?? away(s.at)), ...vars('c', s.phone), ...vars('d', s.toPhone ?? away(s.phone)), '--f': s.float, '--fx': `${(s.at[0] - 50) * 7}px`, '--fy': `${(s.at[1] - 50) * 7}px`, zIndex: s.over ? 42 : i + 1 } as CSSProperties}><img src={pictures[`./stickers/${s.name}.webp`]} alt="" draggable={false} /></span>)}</div>
    <div className="stage-name">{children}</div><div className="about">{about}</div><p className="cue" data-gone={moved}>Keep scrolling. You can throw the stickers, too.</p></div></section>
}
