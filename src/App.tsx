import { useEffect, useState } from 'react'
import { canEdit, hobbies, now, profile, resumePdf } from './content'
import { EditButton, Go, Picture, T, useEdit, web } from './edit'
import { FlipCards } from './FlipCards'
import { Pdf } from './Pdf'
import { PlayfulName } from './PlayfulName'
import { Projects } from './Projects'

const h1 = 'text-[clamp(32px,4.4vw,42px)]'

/* Addresses: #home, #projects, #resume */
function useAddress() {
  const read = () => { const page = location.hash.slice(1).split('-')[0]; return ['projects', 'resume'].includes(page) ? page : 'home' }
  const [page, setPage] = useState(read)
  useEffect(() => { const f = () => { setPage(read()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return page
}

function Theme() {
  const root = document.documentElement
  const now = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const [t, setT] = useState(now)
  useEffect(() => { try { const s = localStorage.getItem('oz-site-theme'); if (s) { root.dataset.theme = s; setT(s) } } catch { /* private browsing */ } }, [])
  const flip = () => { const n = now() === 'dark' ? 'light' : 'dark'; root.dataset.theme = n; setT(n); try { localStorage.setItem('oz-site-theme', n) } catch { /* private browsing */ } }
  return <button type="button" onClick={flip} aria-label={`Switch to ${t === 'dark' ? 'light' : 'dark'} colours`} className="-mr-3.5 grid size-11 place-items-center"><span className="size-4 rounded-full border border-ink" style={{ background: 'linear-gradient(90deg, var(--ink) 50%, transparent 50%)' }} /></button>
}

/** Three hobbies. An empty one is a space: click it to start editing. */
function Hobbies() {
  const { get, editing, setEditing } = useEdit()
  const list = hobbies.map((h, i) => ({ ...h, k: `hobby${i + 1}`, i })).filter((h) => canEdit || get(`${h.k}-name`, h.name))
  if (!list.length) return null
  return <section className="mt-16 border-t border-line pt-8"><h2 className="text-[26px]">Hobbies</h2><ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-3">{list.map((h) => { const name = get(`${h.k}-name`, h.name), text = get(`${h.k}-text`, h.text), pic = get(`${h.k}-picture`, h.picture)
    const cover = pic ? <img src={pic} alt="" className="hobby object-cover" /> : <span className="hobby bg-plane" />
    return <li key={h.k} className="tilt" style={{ '--hue': `var(--b${(h.i % 3) + 1})`, '--lean': `${h.i % 2 ? 2 : -2}deg` } as React.CSSProperties}>{editing ? <><Picture id={`${h.k}-picture`} label="Add picture" alt="" start={h.picture} className="hobby object-cover" /><div className="mt-3 font-serif text-xl font-medium"><T id={`${h.k}-name`} label="Hobby" start={h.name} /></div><div className="mt-1"><T id={`${h.k}-text`} label="One line about it" start={h.text} /></div></>
      : name ? <>{cover}<h3 className="mt-3 text-xl">{name}</h3>{text && <p className="mt-1 text-soft">{text}</p>}</> : <button type="button" className="block w-full" onClick={() => setEditing(true)}>{cover}<span className="mt-3 block font-serif text-xl font-medium text-soft">Hobby</span><span className="mt-1 block text-soft">One line about it</span></button>}</li> })}</ul></section>
}

function Home() {
  return <>
    <section className="flex flex-wrap-reverse items-end justify-between gap-7"><div className="flex-[1_1_400px]"><PlayfulName name={profile.name} /><p className="mt-4 font-serif text-[clamp(20px,2.6vw,24px)] leading-snug"><T id="tagline" label="Tagline" start={profile.tagline} /></p>
      <p className="mt-4 flex flex-wrap items-center gap-x-6"><a className="txt py-2" href={`mailto:${profile.email}`}>Email</a><a className="txt py-2" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><Go id="github" label="Add GitHub link" name="GitHub" start={profile.github} /></p></div><Picture id="photo" label="Photo" alt={profile.name} start={profile.photo} className="size-32 rounded-full object-cover" /></section>
    <FlipCards />
    <section className="mt-16 border-t border-line pt-8"><h2 className="text-[26px]">About me</h2><p className="mt-3 max-w-[62ch] text-lg"><T id="intro" label="About me" start={profile.intro} /></p>
      <h3 className="mt-7 text-xl">Future roles</h3><p className="mt-1.5 max-w-[62ch] text-lg"><T id="looking" label="What I’m looking for" start={profile.looking} /></p></section>
    <section className="mt-16 border-t border-line pt-8"><p className="text-soft">Experience</p><h2 className="mt-1 text-[26px]"><T id="now-title" label="Job title" start={now.title} /></h2><p className="text-soft"><T id="now-org" label="Organisation" start={now.org} />, <T id="now-dates" label="Dates" start={now.dates} /></p><p className="mt-3 max-w-[62ch]"><T id="now-text" label="Description" start={now.text} /></p></section>
    <Hobbies /></>
}

function Resume() {
  const framed = window.self !== window.top // Claude's preview can't open or download files; your own site can
  return <><header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6"><h1 className={h1}>Résumé</h1>{!framed && <p className="flex gap-6"><a className="txt py-2" href={resumePdf} target="_blank" rel="noreferrer">Open PDF</a><a className="txt py-2" href={resumePdf} download="Olivia Zhen Resume.pdf">Download</a></p>}</header><Pdf src={resumePdf} name={`${profile.name}’s résumé`} /></>
}

export function App() {
  const page = useAddress()
  const { get } = useEdit()
  const gh = web(get('github', profile.github))
  return <div className="mx-auto w-full max-w-[860px] px-5 pb-28">
    <header className="flex items-center justify-between pt-6"><nav aria-label="Main" className="flex gap-6">{[['home', 'Home'], ['projects', 'Projects'], ['resume', 'Résumé']].map(([v, n]) => <a key={v} href={`#${v}`} aria-current={page === v ? 'page' : undefined} className={`tab inline-flex min-h-11 items-center text-lg underline-offset-8 hover:text-ink ${page === v ? 'text-ink underline' : 'text-soft'}`}>{n}</a>)}</nav><Theme /></header>
    <main key={page} className="pt-14">{page === 'resume' ? <Resume /> : page === 'projects' ? <Projects /> : <Home />}</main>
    {page !== 'home' && <footer className="mt-20 flex gap-6 border-t border-line pt-5"><a className="txt" href={`mailto:${profile.email}`}>Email</a><a className="txt" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>{gh && <a className="txt" href={gh} target="_blank" rel="noreferrer">GitHub</a>}</footer>}
    <EditButton /></div>
}
