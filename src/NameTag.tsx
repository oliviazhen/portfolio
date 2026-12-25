import { useEffect, useRef, useState } from 'react'
import { profile, tag } from './content'
import { Picture, useEdit } from './edit'

const HANG = 190 // strap length, from the top of the section to the clip
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A name tag on a strap. Drag it and it bounces back; click it (or press Enter) and it turns over. */
export function NameTag() {
  const { get, editing } = useEdit()
  const photo = get('photo', profile.photo)
  const box = useRef<HTMLDivElement>(null), card = useRef<HTMLButtonElement>(null), strap = useRef<SVGPathElement>(null), stars = useRef<SVGPathElement>(null)
  const kick = useRef<(x: number, y: number) => void>(() => {})
  const moved = useRef(false)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const el = card.current!, area = box.current!
    // x, y: how far the clip is from rest. a: lean of the card in degrees. v-: speeds.
    const s = { x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }
    let hold: { id: number; dx: number; dy: number; sx: number; sy: number } | null = null, aim = { x: 0, y: 0 }, raf = 0, last = 0
    const draw = () => {
      const mid = area.offsetWidth / 2, x = mid + s.x, y = HANG + s.y, slack = Math.max(0, HANG - Math.hypot(s.x, y))
      // the strap bows sideways when the tag is lifted
      const d = `M${mid} 0 Q${mid + s.x * .35 + slack * .45} ${y * .55} ${x} ${y}`
      strap.current!.setAttribute('d', d); stars.current!.setAttribute('d', d)
      el.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${s.a.toFixed(2)}deg)`
    }
    const tick = (t: number) => {
      let left = Math.min(.04, (t - last) / 1000 || .016); last = t
      while (left > 0) { // small steps keep the springs steady on slow screens
        const dt = Math.min(.008, left); left -= dt
        const k = hold ? 420 : 46, c = hold ? 34 : 2.6, ky = hold ? 420 : 210, cy = hold ? 34 : 7
        const was = s.vx
        s.vx += ((aim.x - s.x) * k - s.vx * c) * dt; s.x += s.vx * dt
        s.vy += ((aim.y - s.y) * ky - s.vy * cy) * dt; s.y += s.vy * dt
        // the card follows the strap's angle and swings behind when the clip speeds up
        const lean = Math.max(-48, Math.min(48, -Math.atan2(s.x, HANG + Math.max(-90, s.y)) * 57.3 * .8))
        s.va += ((lean - s.a) * 90 - s.va * 5) * dt + (s.vx - was) * .12; s.a += s.va * dt
        s.a = Math.max(-70, Math.min(70, s.a))
      }
      draw()
      const busy = hold || Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.a) > .15 || Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.va) > .8
      if (busy) raf = requestAnimationFrame(tick)
      else { raf = 0; Object.assign(s, { x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }); draw() }
    }
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    kick.current = (x, y) => { if (calm()) return; s.vx += x; s.vy += y; go() }

    const down = (e: PointerEvent) => { if (e.button) return; moved.current = false; el.setPointerCapture(e.pointerId); hold = { id: e.pointerId, dx: e.clientX - s.x, dy: e.clientY - s.y, sx: e.clientX, sy: e.clientY }; aim = { x: s.x, y: s.y } }
    const move = (e: PointerEvent) => {
      if (!hold || e.pointerId !== hold.id) { if (!hold && e.pointerType === 'mouse' && Math.abs(e.movementX) > 6) kick.current(Math.max(-90, Math.min(90, e.movementX * 3)), 0); return } // a quick pass of the cursor nudges it
      if (Math.hypot(e.clientX - hold.sx, e.clientY - hold.sy) > 6) moved.current = true
      if (!moved.current || calm()) return
      const reach = area.offsetWidth / 2 + 60
      aim = { x: Math.max(-reach, Math.min(reach, e.clientX - hold.dx)), y: Math.max(-150, Math.min(130, e.clientY - hold.dy)) }; go()
    }
    const up = () => { if (!hold) return; hold = null; aim = { x: 0, y: 0 }; if (moved.current) go() }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    // it drops in the first time it is seen
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); if (!calm()) { s.y = -120; s.x = 70; go() } } }, { threshold: .35 })
    seen.observe(area); draw()
    const size = new ResizeObserver(draw); size.observe(area)
    return () => { cancelAnimationFrame(raf); raf = 0; seen.disconnect(); size.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [])

  return <div><div ref={box} className="tag-area">
    <svg className="strap" aria-hidden="true"><path ref={strap} className="strap-band" /><path ref={stars} className="strap-dots" /></svg><span className="stud" aria-hidden="true" />
    <button ref={card} type="button" className="tag" data-over={over} aria-label={`${profile.name}’s name tag. ${over ? `${tag.backTitle}: ${tag.facts.join('. ')}` : tag.role}. Press to turn it over.`} onClick={(e) => { if (e.detail) e.currentTarget.blur(); if (moved.current) { moved.current = false; return } setOver(!over); kick.current(over ? -160 : 160, -60) }}>
      <span className="tag-clip" aria-hidden="true" />
      <span className="tag-turn" aria-hidden="true">
        <span className="tag-face tag-front"><span className="tag-slot" /><span className="id-head" />
          {photo ? <img src={photo} alt="" draggable={false} className="id-photo" /> : <span className="id-photo" />}
          <span className="id-name">{profile.name}</span><span className="id-role">{tag.role}</span><span className="id-place">{tag.place}</span>
          <span className="id-strip">{tag.strip}</span></span>
        <span className="tag-face tag-back"><span className="tag-slot" /><span className="tag-name">{tag.backTitle}</span>{tag.facts.map((x, i) => <span key={i} className="tag-fact"><b>{i + 1}</b>{x}</span>)}</span>
      </span>
    </button></div>
    {editing && <Picture id="photo" label="Add your photo" alt="" start={profile.photo} className="h-32 w-full object-cover" />}</div>
}
