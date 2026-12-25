import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Dock, useSydney } from './apps'
import { FolderIcon, Lights } from './Browser'
import { browser, featured, tools } from './content'
import wallpaper from './wallpaper.webp'

const out = { target: '_blank', rel: 'noreferrer' }
const all = browser.github.folders.flatMap((f) => f.projects.map((p) => ({ ...p, group: f.name })))
const projects = featured.map((name) => all.find((p) => p.name === name)!).filter(Boolean)

/** Her tech stack, printed in a terminal. */
const Stack = () => <><span className="term-top"><i /><i /><i /><em>olivia — zsh</em></span><span className="term"><span><u>olivia@sydney</u> <s>~</s> % stack --list</span>{tools.groups.map((g) => <span key={g.name} className="term-row"><s>{g.name}</s><span>{g.list.map((t) => <b key={t}>{t}</b>)}</span></span>)}<span><u>olivia@sydney</u> <s>~</s> % <i className="caret" /></span></span></>
const Tools = () => <section className="tools" aria-label={tools.title}><Stack /></section>
/* Olivia's wallpaper: replace src/wallpaper.webp to change it here and in the café photo. */
const Paper = () => <img className="wallpaper" src={wallpaper} alt="" />

/** The bar along the top of the screen, with the time in Sydney. */
function Bar() {
  const { clock } = useSydney()
  return <div className="menubar" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M3 7h11v5a4.500 4.500 0 0 1-4.500 4.500h-2A4.500 4.500 0 0 1 3 12ZM14 8.500h1.200a2 2 0 0 1 0 4H14M7 4.500c-.7-1 .7-1.500 0-2.500M10.500 4.500c-.7-1 .7-1.500 0-2.500" /></svg><b>Portfolio</b>{['File', 'Edit', 'View', 'Go', 'Window', 'Help'].map((m) => <span key={m} className="menu">{m}</span>)}
    <span className="status"><svg viewBox="0 0 28 14"><rect x="1" y="1.500" width="22" height="11" rx="3.200" /><path d="M25.500 5.200v3.600" /><rect x="3.200" y="3.700" width="15" height="6.600" rx="1.500" fill="currentColor" stroke="none" /></svg><svg viewBox="0 0 20 16"><path d="M2 6a11.500 11.500 0 0 1 16 0M5 9.300a7.200 7.200 0 0 1 10 0M8.200 12.300a2.600 2.600 0 0 1 3.600 0" /></svg><svg viewBox="0 0 18 18"><circle cx="7.500" cy="7.500" r="5" /><path d="m11.500 11.500 4 4" /></svg><span>{clock}</span></span></div>
}

/** A window that can be dragged by its top bar. */
function Win({ name, kind, close, children }: { name: string; kind: string; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLElement>(null), at = useRef({ x: 0, y: 0 }), from = useRef<{ x: number; y: number } | null>(null)
  const down = (e: PointerEvent) => { const t = e.target as Element; if (e.button || !t.closest('.win-top') || t.closest('button, a')) return; from.current = { x: e.clientX - at.current.x, y: e.clientY - at.current.y }; box.current!.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    if (!from.current) return
    const el = box.current!, room = el.parentElement!, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
    at.current = { x: clamp(e.clientX - from.current.x, 90 - el.offsetLeft - el.offsetWidth, room.clientWidth - el.offsetLeft - 90), y: clamp(e.clientY - from.current.y, -el.offsetTop, room.clientHeight - el.offsetTop - 44) }
    el.style.translate = `${at.current.x}px ${at.current.y}px`
  }
  const up = () => { from.current = null }
  return <section ref={box} className={`window win-${kind}`} aria-label={name} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><div className="win-top files"><Lights label={`Close ${name}`} onClick={close} /><h3>{name}</h3></div>{children}</section>
}

/** Olivia's projects, one folder at a time, with the others listed at the side. */
function Finder({ at, go }: { at: number; go: (n: number) => void }) {
  const { github } = browser, p = projects[at], n = projects.length
  return <div className="finder"><nav aria-label="Projects"><b>Projects</b>{projects.map((x, i) => <button key={x.name} type="button" aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}><FolderIcon />{x.name}</button>)}</nav>
    <div className="finder-body" key={at}><p className="text-soft">{p.group}</p><p className="ask">{p.asks}</p><h4>What I found</h4><p>{p.found}</p>
      <p className="mt-6 flex flex-wrap gap-3">{p.page && <a className="btn solid" href={`${github.pages}/${p.page}`} {...out}>See the project</a>}{p.path && <a className="btn" href={`${github.code}/${p.path}`} {...out}>See the code</a>}</p>
      <p className="finder-foot"><button type="button" onClick={() => go((at + n - 1) % n)}>Previous</button><span>{at + 1} of {n}</span><button type="button" onClick={() => go((at + 1) % n)}>Next</button></p></div></div>
}

/** A tiny copy of the home screen, for the laptop in the photo. */
export const MiniScreen = () => <span className="mini"><Paper /><Bar /><span className="mini-tools"><Stack /></span><span className="mini-folders">{projects.map((p) => <span key={p.name}><FolderIcon />{p.name}</span>)}</span><Dock className="mini-dock" /></span>

/** Olivia's home screen: a folder for each of five projects and her tech stack, above a dock. */
export function Laptop() {
  const [open, setOpen] = useState(false), [at, setAt] = useState(0)
  const close = () => setOpen(false)
  return <div className="screen"><Paper /><Bar />
    <div className="desktop"><Tools /><ul className="icons">{projects.map((p, i) => <li key={p.name}><button type="button" onClick={() => { setAt(i); setOpen(true) }}><FolderIcon /><span>{p.name}</span></button></li>)}</ul></div>
    {open && <div className="over"><Win key="folder" name={projects[at].name} kind="files" close={close}><Finder at={at} go={setAt} /></Win></div>}
    <Dock className="dock" />
  </div>
}
