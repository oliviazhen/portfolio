import { useEffect, useState, type ReactNode } from 'react'


/** The live date and time in Sydney, wherever the visitor is. */
export function useSydney() {
  const [at, setAt] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setAt(new Date()), 1000); return () => clearInterval(t) }, [])
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', ...o }).format(at)
  return { clock: `${part({ weekday: 'short' })} ${part({ day: 'numeric' })} ${part({ month: 'short' })}  ${part({ hour: 'numeric', minute: '2-digit' })}`, weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }) }
}

/* The dock is a picture, so nothing in it opens: one matching set of line icons, in the order of Olivia's own dock. */
const apps: { id: string; phone?: boolean; art: ReactNode }[] = [
  { id: 'files', phone: true, art: <path d="M4 8.500A1.500 1.500 0 0 1 5.500 7h5l2 2.500h7A1.500 1.500 0 0 1 21 11v7.500a1.500 1.500 0 0 1-1.500 1.500h-14A1.500 1.500 0 0 1 4 18.500Z" /> },
  { id: 'settings', phone: true, art: <path d="M4 8h9M17.500 8H21M4 17h3.500M12 17h9M15.200 5.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400ZM9.800 14.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400Z" /> },
  { id: 'calendar', art: null },
  { id: 'mail', phone: true, art: <path d="M4 7.500A1.500 1.500 0 0 1 5.500 6h14A1.500 1.500 0 0 1 21 7.500v10a1.500 1.500 0 0 1-1.500 1.500h-14A1.500 1.500 0 0 1 4 17.500ZM4.500 7.500l8 6 8-6" /> },
  { id: 'web', phone: true, art: <path d="M12.500 4a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17ZM4 12.500h17M12.500 4c-5 5-5 12 0 17M12.500 4c5 5 5 12 0 17" /> },
  { id: 'notes', phone: true, art: <path d="M19 12.500V19a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19V7.500A1.500 1.500 0 0 1 6 6h6.500M10 15l.7-3L18 4.700 20.300 7 13 14.300Z" /> },
  { id: 'todo', art: <path d="M4.500 7.500 6 9l3-3.500M4.500 16.500 6 18l3-3.500M12.500 7.500H21M12.500 16.500H21" /> },
  { id: 'chat', art: <path d="M5.500 5h10A1.500 1.500 0 0 1 17 6.500v5a1.500 1.500 0 0 1-1.500 1.500H9.500L6 16v-3h-.5A1.500 1.500 0 0 1 4 11.500v-5A1.500 1.500 0 0 1 5.500 5ZM20 9.500a1.500 1.500 0 0 1 1 1.500v5a1.500 1.500 0 0 1-1.500 1.500H19v3l-3.500-3H11" /> },
  { id: 'sheet', phone: true, art: <path d="M4 6.500A1.500 1.500 0 0 1 5.500 5h14A1.500 1.500 0 0 1 21 6.500v12a1.500 1.500 0 0 1-1.500 1.500h-14A1.500 1.500 0 0 1 4 18.500ZM4 10h17M4 15h17M9.700 10v10M15.300 10v10" /> },
  { id: 'code', art: <path d="m9 7.500-5 5 5 5M16 7.500l5 5-5 5M14 5.500l-3 14" /> },
  { id: 'ai', art: <path d="M12.500 4.500c.8 5 3 7.200 8 8-5 .8-7.200 3-8 8-.8-5-3-7.200-8-8 5-.8 7.200-3 8-8Z" /> },
  { id: 'bin', art: <path d="M4.500 7.500h16M9.500 7.500V5h6v2.500M6.500 7.500l1 12A1.500 1.500 0 0 0 9 21h7a1.500 1.500 0 0 0 1.500-1.500l1-12M10.500 11v6.500M14.500 11v6.500" /> },
]
const Day = () => { const { weekday, day } = useSydney(); return <><b>{weekday}</b><i>{day}</i></> }

export const Dock = ({ className }: { className: string }) => <span className={className} aria-hidden="true">{apps.map((a) => <span key={a.id} className={`app app-${a.id}`} data-phone={a.phone}>{a.art ? <svg viewBox="0 0 25 25">{a.art}</svg> : <Day />}</span>)}</span>
