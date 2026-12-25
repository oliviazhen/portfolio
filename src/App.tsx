import { useEffect, useState } from 'react'
import olivia from './olivia.webp'
import { profile, resumePdf } from './content'
import { EditButton, Go, T, useEdit, web } from './edit'
import { Desk } from './Desk'
import { NameTag } from './NameTag'
import { Pdf } from './Pdf'
import { PlayfulName } from './PlayfulName'
import { Stickers } from './Stickers'

const h1 = 'text-[clamp(32px,4.4vw,42px)]'

/* Addresses: #home, #resume */
function useAddress() {
  const read = () => { const page = location.hash.slice(1).split('-')[0]; return page === 'resume' ? page : 'home' }
  const [page, setPage] = useState(read)
  useEffect(() => { const f = () => { setPage(read()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return page
}

/** Home opens on the title alone, so the menu waits for the first scroll. */
function useScrolled() {
  const [past, setPast] = useState(false)
  useEffect(() => { const f = () => setPast(scrollY > 24); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  return past
}

function Home() {
  return <>
    <Stickers about={<><h2>About me</h2><p><T id="intro" label="About me" start={profile.intro} /></p></>}><PlayfulName name={profile.title} hand={{ word: 'Olivia', picture: olivia }} /></Stickers>
    <section className="tag-row"><NameTag /><div className="tag-words"><h2 className="text-[clamp(30px,4.4vw,42px)]">Hi, I’m Olivia</h2><p className="mt-4 font-serif text-[clamp(19px,2.3vw,22px)] leading-snug"><T id="tagline" label="Tagline" start={profile.tagline} /></p>
      <p className="mt-5 flex flex-wrap items-center gap-x-6"><a className="txt py-2" href={`mailto:${profile.email}`}>Email</a><a className="txt py-2" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><Go id="github" label="Add GitHub link" name="GitHub" start={profile.github} /></p></div></section>
    <Desk /></>
}

function Resume() {
  const framed = window.self !== window.top // Claude's preview can't open or download files; your own site can
  return <><header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6"><h1 className={h1}>Résumé</h1>{!framed && <p className="flex gap-6"><a className="txt py-2" href={resumePdf} target="_blank" rel="noreferrer">Open PDF</a><a className="txt py-2" href={resumePdf} download="Olivia Zhen Resume.pdf">Download</a></p>}</header><Pdf src={resumePdf} name={`${profile.name}’s résumé`} /></>
}

export function App() {
  const page = useAddress(), scrolled = useScrolled()
  const { get } = useEdit()
  const gh = web(get('github', profile.github))
  return <div className={`mx-auto w-full max-w-[860px] px-5 ${page === 'home' ? '' : 'pb-28'}`}>
    <header className="relative z-50 flex min-h-[68px] items-center justify-between pt-6"><nav aria-label="Main" className={page === 'home' ? 'site-menu' : 'flex gap-6'} data-shown={scrolled}>{[['home', 'Home'], ['resume', 'Résumé']].map(([v, n]) => <a key={v} href={`#${v}`} aria-current={page === v ? 'page' : undefined} className={`tab inline-flex min-h-11 items-center text-lg underline-offset-8 hover:text-ink ${page === v ? 'text-ink underline' : 'text-soft'}`}>{n}</a>)}</nav></header>
    <main key={page} className={page === 'home' ? 'pt-2' : 'pt-14'}>{page === 'resume' ? <Resume /> : <Home />}</main>
    {page !== 'home' && <footer className="mt-20 flex gap-6 border-t border-line pt-5"><a className="txt" href={`mailto:${profile.email}`}>Email</a><a className="txt" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>{gh && <a className="txt" href={gh} target="_blank" rel="noreferrer">GitHub</a>}</footer>}
    <EditButton /></div>
}
