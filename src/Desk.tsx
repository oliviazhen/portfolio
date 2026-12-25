import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Close } from './Browser'
import tall from './cafe-tall.webp'
import wide from './cafe.webp'
import { Cafes } from './Cafes'
import { desk, profile } from './content'
import { Laptop, MiniScreen } from './Laptop'

type Id = keyof typeof desk.tags

/* What can be opened, and where it sits: left, top, width, height as parts of the photo.
   wide is src/cafe.webp, for computers. tall is src/cafe-tall.webp, for phones and narrow windows. glass is the laptop's screen. */
type Box = [number, number, number, number]
const glass: { wide: Box; tall: Box } = { wide: [.3648, .4909, .2703, .3086], tall: [.1092, .4909, .5277, .3086] }
const spots: { id: Id; wide: Box; tall: Box }[] = [
  { id: 'laptop', wide: [.3161, .4688, .3670, .4844], tall: [.0142, .4688, .7163, .4844] },
  { id: 'coffee', wide: [.6657, .6250, .1352, .2292], tall: [.6965, .6250, .2638, .2292] },
  { id: 'phone', wide: [.6977, .8555, .1148, .1445], tall: [.7589, .8555, .2241, .1445] },
]
const vars = (w: Box, t: Box) => Object.fromEntries(['x', 'y', 'w', 'h'].flatMap((k, i) => [[`--w${k}`, w[i]], [`--t${k}`, t[i]]])) as CSSProperties
const inside = ([x, y, w, h]: Box, [X, Y, W, H]: Box): Box => [(x - X) / W, (y - Y) / H, w / W, h / H]

/* The white outlines, traced on the photo (1376 by 768): the laptop's screen, the cup with its handle and saucer, and the phone's screen.
   at: where the name sits. The phone's name leans with the phone. */
const marks: { id: Id; d: string; at: string; lines?: string[] }[] = [
  { id: 'laptop', d: 'M507 377H870L874 614H502Z', at: 'translate(688 507)' },
  { id: 'coffee', d: 'M961 601C960.5 599.5 958.9 595.8 958.0 592.0C957.1 588.2 956.0 582.8 955.5 578.0C955.0 573.2 955.2 566.7 955.0 563.0C954.8 559.3 953.7 557.9 954.0 556.0C954.3 554.1 954.3 552.8 957.0 551.5C959.7 550.2 963.2 549.2 970.0 548.5C976.8 547.8 988.3 547.0 998.0 547.0C1007.7 547.0 1019.0 547.6 1028.0 548.5C1037.0 549.4 1046.2 551.1 1052.0 552.5C1057.8 553.9 1060.8 555.6 1063.0 557.0C1065.2 558.4 1064.8 558.5 1065.0 561.0C1065.2 563.5 1064.6 570.2 1064.5 572.0C1066.1 571.9 1070.8 571.0 1074.0 571.3C1077.2 571.5 1081.2 572.0 1084.0 573.5C1086.8 575.0 1089.3 577.4 1091.0 580.0C1092.7 582.6 1093.8 586.0 1094.0 589.0C1094.2 592.0 1093.7 595.2 1092.5 598.0C1091.3 600.8 1089.0 603.8 1087.0 606.0C1085.0 608.2 1081.6 610.2 1080.5 611.0C1082.2 611.5 1088.1 612.5 1091.0 614.0C1093.9 615.5 1096.7 618.0 1098.0 620.0C1099.3 622.0 1099.7 624.0 1099.0 626.0C1098.3 628.0 1096.8 629.8 1094.0 632.0C1091.2 634.2 1086.7 636.8 1082.0 639.0C1077.3 641.2 1072.7 643.8 1066.0 645.5C1059.3 647.2 1051.3 648.7 1042.0 649.5C1032.7 650.3 1020.0 650.7 1010.0 650.5C1000.0 650.3 990.3 649.9 982.0 648.5C973.7 647.1 967.0 645.0 960.0 642.0C953.0 639.0 945.8 633.9 940.0 630.5C934.2 627.1 928.4 624.2 925.0 621.5C921.6 618.8 920.0 616.2 919.5 614.0C919.0 611.8 919.6 609.8 922.0 608.0C924.4 606.2 929.7 604.6 934.0 603.5C938.3 602.4 943.5 601.7 948.0 601.3C952.5 600.9 958.8 601.0 961.0 601.0ZM1061 592C1061.8 590.6 1063.8 585.6 1066.0 583.5C1068.2 581.4 1071.4 579.6 1074.0 579.5C1076.6 579.4 1079.6 581.2 1081.5 583.0C1083.4 584.8 1085.2 587.2 1085.5 590.0C1085.8 592.8 1084.7 597.0 1083.0 600.0C1081.3 603.0 1078.3 606.2 1075.5 608.0C1072.7 609.8 1069.0 610.5 1066.0 611.0C1063.0 611.5 1058.9 611.0 1057.5 611.0Z', at: 'translate(1009 590)', lines: ['My favourite', 'spots'] },
  { id: 'phone', d: 'M1017 661L1105 669.500Q1112.500 670.500 1110.500 677L1093 732.500Q1090.500 739.500 1083 738.500L973.500 725Q965.500 723.500 969.500 717.500L1006.500 666Q1010.500 660.500 1017 661Z', at: 'matrix(.992 .118 -.3 .954 1040 699)', lines: ['Contact', 'me'] },
]

/** Write a note here, and it opens ready to send in your own email app. */
function Contact() {
  const [note, setNote] = useState('')
  const link = `mailto:${profile.email}?subject=${encodeURIComponent('Hello from your website')}${note.trim() ? `&body=${encodeURIComponent(note.trim())}` : ''}`
  return <div className="opened-body"><p className="font-serif text-[22px] leading-snug">Want to talk about a project, a role or where to get a good coffee?</p>
    <label className="mt-6 block font-semibold" htmlFor="note">Your message</label><textarea id="note" className="note" rows={4} value={note} onChange={(e) => setNote(e.target.value)} />
    <p className="mt-5 flex flex-wrap gap-3"><a className="btn solid" href={link}>Send by email</a><a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">Message me on LinkedIn</a></p></div>
}

function Opened({ id, close }: { id: Id; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; d.showModal(); const was = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = was } }, [])
  return <dialog ref={ref} className={`opened opened-${id}`} aria-label={desk.tags[id]} onClose={close} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).matches('.opened-laptop .opened-in')) e.currentTarget.close() }}><div className="opened-in"><header><h2>{desk.tags[id]}</h2><Close label="Back to the café" onClick={() => ref.current!.close()} /></header>
    {id === 'laptop' ? <><div className="lid"><Laptop /></div><span className="base" aria-hidden="true" /></> : id === 'coffee' ? <Cafes /> : <Contact />}</div></dialog>
}

/** The café that ends the page. The title appears alone, then dissolves as the street comes into view. */
export function Desk() {
  const [open, setOpen] = useState<Id | null>(null)
  const [ready, setReady] = useState(false)
  const [hot, setHot] = useState<Id | null>(null)
  const track = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = track.current!
    const ease = (x: number, from: number, to: number) => { const t = Math.max(0, Math.min(1, (x - from) / (to - from))); return t * t * (3 - 2 * t) }
    // the words first, then the street, then the words leave and the labels arrive
    const show = (q: number) => { el.style.setProperty('--words', ease(q, -.45, -.1).toFixed(4)); el.style.setProperty('--street', ease(q, .06, .55).toFixed(4)); el.style.setProperty('--leave', ease(q, .3, .62).toFixed(4)); setReady(q > .6) }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { show(1); return }
    const where = () => { const r = el.getBoundingClientRect(); return Math.max(-1, Math.min(1, -r.top / (r.height - innerHeight))) }
    let q = where(), raf = 0
    const glide = () => { const to = where(); q += (to - q) * .1; if (Math.abs(to - q) < .0008) { q = to; raf = 0 } else raf = requestAnimationFrame(glide); show(q) }
    const go = () => { if (!raf) raf = requestAnimationFrame(glide) }
    show(q); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go) }
  }, [])
  // someone using a keyboard is taken to the finished scene
  const arrive = () => { const el = track.current!; if (!ready) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight }) }
  return <section ref={track} className="cafe-track" data-ready={ready}><div className="cafe-stage">
    <div className="cafe-frame"><div className="scene" data-hot={hot ?? undefined} onFocus={arrive}><picture><source media="(max-aspect-ratio: 1/1)" srcSet={tall} /><img src={wide} alt="A café table on a Sydney terrace street lined with jacarandas, with an open laptop, a coffee and a phone" /></picture>
      <svg className="steam" viewBox="0 0 60 80" aria-hidden="true"><path d="M20 78c-12-14 10-22 0-38s8-20 2-34" /><path d="M38 78c-12-14 10-22 0-38s8-20 2-34" /></svg>
      {spots.map((s) => <button key={s.id} type="button" className={`thing thing-${s.id}`} aria-label={desk.tags[s.id]} aria-haspopup="dialog" onClick={() => { setHot(null); setOpen(s.id) }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHot(s.id) }} onPointerLeave={() => setHot(null)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible') && document.documentElement.dataset.pointer === undefined) setHot(s.id) }} onBlur={() => setHot(null)} style={vars(s.wide, s.tall)}>{s.id === 'laptop' && <span className="glass" aria-hidden="true" style={vars(inside(glass.wide, s.wide), inside(glass.tall, s.tall))}><MiniScreen /></span>}</button>)}
      <svg className="outlines" viewBox="0 0 1376 768" aria-hidden="true">{marks.map((m) => <g key={m.id} className={`mark mark-${m.id}`} data-lit={hot === m.id}><path d={m.d} /><text transform={m.at}>{(m.lines ?? [desk.tags[m.id]]).map((l, i, all) => <tspan key={l} x="0" y={`${(i - (all.length - 1) / 2) * 1.12 + .34}em`}>{l}</tspan>)}</text></g>)}</svg></div></div>
    <div className="cafe-title"><h2>{desk.title}</h2></div></div>
    {open && <Opened key={open} id={open} close={() => setOpen(null)} />}</section>
}
