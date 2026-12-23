import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { canEdit } from './content'
import saved from './saved-edits.json'

const KEY = 'oz-site-v1'
type Values = Record<string, string>
const load = (): Values => { if (!canEdit) return {}; try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }

interface Api { editing: boolean; setEditing: (b: boolean) => void; values: Values; get: (id: string, start?: string) => string; set: (id: string, v: string) => void; full: boolean }
const Ctx = createContext<Api>(null!)
export const useEdit = () => useContext(Ctx)

export function EditProvider({ children }: { children: ReactNode }) {
  const [editing, setEditing] = useState(false)
  const [mine, setMine] = useState(load)
  const [full, setFull] = useState(false)
  const api = useMemo<Api>(() => {
    const values: Values = { ...(saved as Values), ...mine }
    return { editing, setEditing, values, full, get: (id, start = '') => (values[id] ?? start).trim(),
      set: (id, v) => { const next = { ...mine, [id]: v }; setMine(next); try { localStorage.setItem(KEY, JSON.stringify(next)); setFull(false) } catch { setFull(true) } } }
  }, [editing, mine, full])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

function Box({ id, label, hint, start, done }: { id: string; label: string; hint?: string; start: string; done: () => void }) {
  const { set, get } = useEdit()
  const [v, setV] = useState(get(id, start))
  const ref = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => { const t = ref.current!; t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px` }, [v])
  return <span className="box"><label htmlFor={`f-${id}`}>{label}</label><textarea id={`f-${id}`} ref={ref} rows={1} autoFocus value={v} placeholder={hint}
    onChange={(e) => { setV(e.target.value); set(id, e.target.value) }} onKeyDown={(e) => { if (e.key === 'Escape') done() }} /><button type="button" onClick={done}>Done</button></span>
}

/** Text you can click to change. Blank text shows as a labelled space while editing, and as nothing to visitors. */
export function T({ id, label, start = '', hint }: { id: string; label: string; start?: string; hint?: string }) {
  const { editing, get } = useEdit()
  const [open, setOpen] = useState(false)
  const v = get(id, start)
  if (!editing) return <>{v}</>
  if (open) return <Box id={id} label={label} hint={hint} start={start} done={() => setOpen(false)} />
  if (!v) return <button type="button" className="space" onClick={() => setOpen(true)}>{label}</button>
  return <span role="button" tabIndex={0} aria-label={`Edit ${label}: ${v}`} className="live" onClick={() => setOpen(true)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true) } }}>{v}</span>
}

/** A bullet list, edited as one box with one bullet per line. */
export function List({ id, label, start = [], hint = 'One point per line' }: { id: string; label: string; start?: string[]; hint?: string }) {
  const { editing, get } = useEdit()
  const [open, setOpen] = useState(false)
  const raw = get(id, start.join('\n')), items = raw.split('\n').map((s) => s.trim()).filter(Boolean)
  if (editing && open) return <Box id={id} label={`${label}, one per line`} hint={hint} start={start.join('\n')} done={() => setOpen(false)} />
  if (!items.length) return editing ? <button type="button" className="space" onClick={() => setOpen(true)}>{label}</button> : null
  return <ul className={`dots ${editing ? 'live' : ''}`} {...(editing ? { role: 'button', tabIndex: 0, 'aria-label': `Edit ${label}`, onClick: () => setOpen(true), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') setOpen(true) } } : {})}>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
}

/** Shows its children to visitors only when at least one of these ids has text. */
export function When({ ids, children }: { ids: [string, string?][]; children: ReactNode }) {
  const { editing, get } = useEdit()
  return editing || ids.some(([i, s]) => get(i, s)) ? <>{children}</> : null
}

export const web = (u: string) => (/^https?:\/\/\S+\.\S+$/.test(u) ? u : '')
/** A link button. While editing you type the address; visitors see it once the address is valid. */
export function Go({ id, label, start = '', name }: { id: string; label: string; start?: string; name: string }) {
  const { editing, get } = useEdit()
  const href = web(get(id, start))
  return <>{href && <a className="btn" href={href} target="_blank" rel="noreferrer">{name}</a>}{editing && (href ? <Small id={id} label={label} start={start} /> : <T id={id} label={label} start={start} hint="https://" />)}</>
}
function Small({ id, label, start }: { id: string; label: string; start: string }) {
  const [open, setOpen] = useState(false)
  return open ? <Box id={id} label={label} start={start} done={() => setOpen(false)} /> : <button type="button" className="small" onClick={() => setOpen(true)}>Change link</button>
}

/** A picture you choose from your computer. It is shrunk, then kept in this browser. */
export function Picture({ id, label, alt, className, start = '' }: { id: string; label: string; alt: string; className: string; start?: string }) {
  const { editing, get, set } = useEdit()
  const src = get(id, start)
  const pick = async (f?: File) => {
    if (!f) return
    const img = await createImageBitmap(f).catch(() => null)
    if (!img) return
    const k = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas')
    c.width = img.width * k; c.height = img.height * k
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height)
    set(id, c.toDataURL('image/jpeg', 0.82))
  }
  const input = <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
  if (!src) return editing ? <label className={`space picture ${className}`}><span>{label}</span>{input}</label> : null
  return <span className="relative block"><img src={src} alt={alt} className={className} />{editing && <span className="absolute bottom-3 left-3 flex gap-2"><label className="small cursor-pointer">Change picture{input}</label><button type="button" className="small" onClick={() => set(id, '')}>Remove</button></span>}</span>
}

/** One small button in the corner. It turns editing on and off. */
export function EditButton() {
  const { editing, setEditing, values, full } = useEdit()
  const [said, setSaid] = useState('')
  const [show, setShow] = useState(false)
  if (!canEdit) return null
  const words = JSON.stringify(Object.fromEntries(Object.entries(values).filter(([, v]) => !v.startsWith('data:'))), null, 2)
  const copy = async () => { try { await navigator.clipboard.writeText(words); setSaid('Copied. Paste it to Claude.') } catch { setSaid('Select and copy this text.'); setShow(true) } }
  const note = full ? 'This browser is out of space. Remove a picture.' : said || 'Click any text to change it.'
  return <aside className="corner" aria-label="Editing">{editing && show && <textarea readOnly value={words} aria-label="Your edits" onFocus={(e) => e.target.select()} />}{editing && <><p role="status">{note}</p><button type="button" onClick={copy}>Copy edits</button></>}<button type="button" className="main" onClick={() => { setEditing(!editing); setSaid(''); setShow(false) }}>{editing ? 'Done editing' : 'Edit'}</button></aside>
}
