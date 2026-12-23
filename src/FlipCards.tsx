import { useState, type CSSProperties, type ReactNode } from 'react'
import { strengths } from './content'
import { T, useEdit } from './edit'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** The small scenes on the backs. Each plays once when its card turns over. */
const scenes: Record<string, { says: string; art: ReactNode }> = {
  // a forecast chases what really happened, then the misses are marked
  modelling: { says: 'Predict it, then check how close I got.', art: <>
    <path className="draw faint" pathLength={1} style={d(0.35)} d="M10 88 L34 70 L58 80 L82 52 L106 62 L130 34 L154 48 L178 24 L206 32" />
    <path className="draw" pathLength={1} style={d(1.1)} d="M10 80 L34 76 L58 72 L82 60 L106 54 L130 42 L154 40 L178 32 L206 26" />
    {[[34, 70, 76], [82, 52, 60], [130, 34, 42], [178, 24, 32]].map(([x, a, b], i) => <g key={x} className="pop" style={d(2 + i * 0.12)}><line x1={x} x2={x} y1={a} y2={b} /><circle className="solid" cx={x} cy={a} r="4.5" /></g>)}</> },
  // loose parts drop in and become a small dashboard
  building: { says: 'Loose parts in, a working tool out.', art: <>
    <rect className="drop" style={d(0.3)} x="18" y="8" width="180" height="96" rx="8" />
    <path className="drop" style={d(0.55)} d="M18 28 H198" />
    {[30, 40, 50].map((x, i) => <circle key={x} className="drop solid" style={d(0.7 + i * 0.08)} cx={x} cy="18" r="2.8" />)}
    {[[34, 26], [52, 42], [70, 34], [88, 54]].map(([x, h], i) => <rect key={x} className="grow solid" style={d(1.1 + i * 0.12)} x={x} y={94 - h} width="11" height={h} rx="2" />)}
    <circle className="drop" style={d(1.6)} cx="152" cy="56" r="17" /><path className="pop solid" style={d(1.95)} d="M152 56 V39 A17 17 0 0 1 167 64 Z" />
    <rect className="pop solid" style={d(2.2)} x="132" y="84" width="40" height="10" rx="5" /></> },
  // one person explains, and the room gets it
  communicating: { says: 'Explained until the whole room gets it.', art: <>
    <circle className="pop" style={d(0.3)} cx="34" cy="62" r="11" /><path className="pop" style={d(0.4)} d="M14 100 Q14 79 34 79 Q54 79 54 100" />
    <path className="pop" style={d(0.7)} d="M62 14 H112 Q120 14 120 22 V38 Q120 46 112 46 H72 L58 56 L62 44 Q56 42 56 36 V22 Q56 14 64 14 Z" />
    {[74, 88, 102].map((x, i) => <circle key={x} className="pop solid" style={d(1 + i * 0.16)} cx={x} cy="30" r="3.4" />)}
    {[128, 156, 184].map((x, i) => <g key={x} className="nod" style={d(1.6 + i * 0.18)}><circle cx={x} cy="78" r="8" /><path d={`M${x - 14} 104 Q${x - 14} 90 ${x} 90 Q${x + 14} 90 ${x + 14} 104`} /><path className="pop" style={d(1.9 + i * 0.18)} d={`M${x} 62 V54 M${x - 9} 64 L${x - 14} 58 M${x + 9} 64 L${x + 14} 58`} /></g>)}</> },
}

function Card({ s, hue }: { s: (typeof strengths)[number]; hue: string }) {
  const { get, editing } = useEdit()
  const [over, setOver] = useState(false)
  const name = get(`${s.id}-name`, s.name), text = get(`${s.id}-text`, s.text), scene = scenes[s.id]
  if (editing) return <div className="grid"><div className="face front"><h2 className="text-xl"><T id={`${s.id}-name`} label="Heading" start={s.name} /></h2><p className="mt-2"><T id={`${s.id}-text`} label={s.name} start={s.text} /></p></div></div>
  return <button type="button" className="flip" data-over={over} aria-pressed={over} aria-label={over ? `${name}. ${scene.says} Turn back.` : `${name}. ${text} Turn over.`} style={{ '--hue': hue } as CSSProperties} onClick={() => setOver(!over)}>
    <span className="turn"><span className="face front"><span className="font-serif text-xl font-medium">{name}</span><span className="mt-2">{text}</span><svg className="fold" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.6M20 5v6h-6" /></svg></span>
      <span className="face back">{over && <svg className="scene" viewBox="0 0 216 112" aria-hidden="true">{scene.art}</svg>}<span className="mt-auto pt-3 font-serif text-lg font-medium leading-snug">{scene.says}</span></span></span></button>
}

export const FlipCards = () => <section className="mt-14 grid gap-5 md:grid-cols-3" aria-label="What I do">{strengths.map((s, i) => <Card key={s.id} s={s} hue={`var(--b${i + 1})`} />)}</section>
