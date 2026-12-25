import { useEffect, useRef, type CSSProperties } from 'react'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const HUES = ['var(--c1)', 'var(--c2)', 'var(--c3)']

/** Letters stretch, lean and thicken near the cursor or finger, then spring back. Click to make them jump. */
export function PlayfulName({ name, hand }: { name: string; hand?: { word: string; picture: string } }) {
  const words = (hand ? name.replace(hand.word, '') : name).split(' ') // `hand` shows the first word in Olivia's own handwriting
  const box = useRef<HTMLButtonElement>(null)
  const play = useRef<{ jump: (x?: number) => void }>({ jump: () => {} })
  useEffect(() => {
    const el = box.current!, spans = [...el.querySelectorAll<HTMLElement>('.letter')]
    const L = spans.map(() => ({ x: 0, y: 0, near: 0, nv: 0, up: 0, uv: 0, turn: 0, tv: 0, wait: -1 }))
    let mouse: { x: number; y: number } | null = null, raf = 0, last = 0, size = 60
    const measure = () => { if (raf) return; size = parseFloat(getComputedStyle(el).fontSize); spans.forEach((s, i) => { L[i].x = s.offsetLeft + s.offsetWidth / 2; L[i].y = s.offsetTop + s.offsetHeight / 2 }) }
    const draw = () => spans.forEach((s, i) => { const l = L[i], n = Math.max(0, Math.min(1.15, l.near))
      s.style.transform = `translateY(${(-l.up - l.near * 0.1).toFixed(3)}em) rotate(${l.turn.toFixed(2)}deg) scale(${(1 + l.near * 0.05).toFixed(3)}, ${(1 + l.near * 0.3).toFixed(3)})`
      s.style.fontVariationSettings = `'wght' ${Math.round(500 + n * 340)}`
      s.style.color = `color-mix(in oklab, ${HUES[i % 3]} ${Math.round(Math.min(1, n + Math.min(1, Math.abs(l.up) * 2)) * 100)}%, var(--ink))` })
    const tick = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016); last = t; let busy = false
      for (const l of L) {
        let near = 0, turn = 0
        if (mouse) { const dx = (l.x - mouse.x) / (size * 0.95), dy = (l.y - mouse.y) / (size * 1.1); near = Math.exp(-dx * dx - dy * dy); turn = Math.max(-1, Math.min(1, dx)) * near * 26 }
        if (l.wait >= 0) { l.wait -= dt; busy = true; if (l.wait < 0) { l.uv += 6.2; l.tv += (l.x > (mouse?.x ?? 0) ? 1 : -1) * 260 } }
        // springs: stiffness, then damping
        l.nv += ((near - l.near) * 190 - l.nv * 13) * dt; l.near += l.nv * dt
        l.uv += (-l.up * 170 - l.uv * 9) * dt; l.up += l.uv * dt
        l.tv += ((turn - l.turn) * 170 - l.tv * 9) * dt; l.turn += l.tv * dt
        if (Math.abs(near - l.near) + Math.abs(l.nv) + Math.abs(l.up) + Math.abs(l.uv) > 0.004 || Math.abs(turn - l.turn) + Math.abs(l.tv) > 0.1) busy = true
      }
      draw(); raf = busy ? requestAnimationFrame(tick) : 0
      if (!busy && !mouse) spans.forEach((s) => s.removeAttribute('style'))
    }
    const go = () => { if (!raf && !still()) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (x > -size && x < r.width + size && y > -size && y < r.height + size) { if (!mouse) measure(); mouse = { x, y }; go() } else if (mouse) leave() }
    const leave = () => { mouse = null; go() }
    const lift = (e: PointerEvent) => { if (e.pointerType !== 'mouse') leave() }
    play.current.jump = (x) => { if (still()) return; measure(); const from = x ?? 0; L.forEach((l) => { l.wait = (Math.abs(l.x - from) / size) * 0.055 }); go() }
    measure(); document.fonts?.ready.then(measure)
    // one small hello, so visitors notice it moves
    const hello = setTimeout(() => play.current.jump(), 500)
    addEventListener('pointermove', move); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('resize', measure); document.addEventListener('pointerleave', leave)
    return () => { clearTimeout(hello); cancelAnimationFrame(raf); raf = 0; removeEventListener('pointermove', move); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); removeEventListener('resize', measure); document.removeEventListener('pointerleave', leave) }
  }, [name])
  return <h1><button ref={box} type="button" className="playful" aria-label={name} onClick={(e) => play.current.jump(e.detail ? e.clientX - e.currentTarget.getBoundingClientRect().left : undefined)}>{words.map((word, w) => <span key={w}>{w > 0 && ' '}<span className="word">{hand && w === 0 && <span className="hand" aria-hidden="true" style={{ '--hand': `url("${hand.picture}")` } as CSSProperties} />}{[...word].map((c, i) => <span key={i} className="letter" aria-hidden="true">{c}</span>)}</span></span>)}</button></h1>
}
