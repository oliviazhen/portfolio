import { useState, type ReactNode } from 'react'
import { blankProject, projects } from './content'
import { Box, Go, List, Picture, T, useEdit } from './edit'

const TOKENS = /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#.*)|\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b(\d[\d_.]*(?:e[+-]?\d+)?)\b/g
/** Colours Python: strings, comments, keywords and numbers. */
function colour(src: string) {
  const out: ReactNode[] = []; let at = 0
  for (const m of src.matchAll(TOKENS)) { out.push(src.slice(at, m.index), <span key={m.index} className={m[1] ? 'py-s' : m[2] ? 'py-c' : m[3] ? 'py-k' : 'py-n'}>{m[0]}</span>); at = m.index + m[0].length }
  return [...out, src.slice(at)]
}

function Python({ id, start }: { id: string; start: string }) {
  const { editing, get } = useEdit()
  const [open, setOpen] = useState(false), [said, setSaid] = useState('Copy code')
  const src = get(id, start)
  if (editing && open) return <Box id={id} label="Paste your Python here" start={start} code done={() => setOpen(false)} />
  const copy = async () => { try { await navigator.clipboard.writeText(src); setSaid('Copied') } catch { setSaid('Select the code to copy it') } setTimeout(() => setSaid('Copy code'), 2000) }
  return <>{src && <pre className="code" tabIndex={0} aria-label="Python code"><code>{colour(src)}</code></pre>}<p className="mt-2 flex gap-6">{editing && <button type="button" className="txt min-h-11 font-medium" onClick={() => setOpen(true)}>{src ? 'Replace this Python' : 'Add Python'}</button>}{src && <button type="button" className="txt min-h-11 text-soft" onClick={copy}>{said}</button>}</p></>
}

function Project({ n }: { n: number }) {
  const { get, editing } = useEdit()
  const [view, setView] = useState<'text' | 'python'>('text')
  const p = projects[n - 1] ?? blankProject, x = (k: string) => `p${n}-${k}`, name = get(x('name'), p.name), hasPython = editing || get(x('python'), p.python)
  const now = hasPython ? view : 'text'
  return <li className="border-t border-line pt-8"><h2 className="text-[26px]"><T id={x('name')} label="Project title" start={p.name} /></h2><p className="mt-1 text-soft"><T id={x('date')} label="Date and status" start={p.date} /></p>
    {hasPython && <div className="mt-3 flex gap-6" role="group" aria-label={`Show ${name} as`}>{(['text', 'python'] as const).map((v) => <button key={v} type="button" aria-pressed={now === v} onClick={() => setView(v)} className={`tab min-h-11 underline-offset-8 hover:text-ink ${now === v ? 'text-ink underline' : 'text-soft'}`}>{v === 'text' ? 'Text' : 'Python'}</button>)}</div>}
    <div className="mt-4">{now === 'python' ? <Python id={x('python')} start={p.python} /> : <div className="grid gap-6">
      <Picture id={x('picture')} label="Add picture" alt={`Preview of ${name}`} className="min-h-40 w-full rounded-[14px]" />
      <p className="max-w-[66ch]"><T id={x('summary')} label="Description" start={p.text} /></p>
      <div className="grid gap-x-10 gap-y-6 sm:grid-cols-[1fr_200px]"><div><h3 className="mb-2 text-lg">What I did</h3><List id={x('did')} label="What I did" start={p.did} /></div><div><h3 className="mb-2 text-lg">Built with</h3><T id={x('stack')} label="Tools" start={p.stack} /></div></div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 empty:hidden"><Go id={x('live')} label="Add project link" name="Open project" /><Go id={x('code')} label="Add code link" name="View code" /></div></div>}</div></li>
}

/** Projects, one under the other. */
export function Projects() {
  const { get, set, editing } = useEdit()
  const count = Math.max(projects.length, Number(get('projects-shown', '0')))
  return <><h1 className="text-[clamp(32px,4.4vw,42px)]">Projects</h1><ol className="mt-8 grid gap-14">{Array.from({ length: count }, (_, i) => <Project key={i} n={i + 1} />)}</ol>{editing && <button type="button" className="btn mt-12" onClick={() => set('projects-shown', String(count + 1))}>Add another project</button>}</>
}
