import { useState } from 'react'
import { cafes } from './content'
import map from './sydney.json'

const [west, east, south, north] = map.bounds
const place = ([lat, lon]: number[]) => [(lon - west) / (east - west) * map.w, (north - lat) / (north - south) * map.h]
const labels: [string, number, number][] = [['Sydney', -33.8675, 151.2075], ['Pyrmont', -33.8695, 151.1935], ['Glebe', -33.8775, 151.1845], ['Camperdown', -33.8885, 151.1785], ['Newtown', -33.8985, 151.179], ['Ultimo', -33.8812, 151.1977], ['Haymarket', -33.8815, 151.2045], ['Chippendale', -33.8882, 151.1995], ['Darlington', -33.8935, 151.1955], ['Redfern', -33.8935, 151.2055], ['Surry Hills', -33.8865, 151.2125], ['Annandale', -33.8815, 151.171], ['Marrickville', -33.911, 151.155], ['Balmain', -33.857, 151.18], ['Leichhardt', -33.883, 151.155], ['Paddington', -33.8845, 151.227], ['Bondi', -33.8935, 151.2665], ['Mosman', -33.834, 151.245], ['Manly', -33.808, 151.285], ['Randwick', -33.917, 151.24], ['North Sydney', -33.8375, 151.2065]]
/* The map zooms to fit whichever cafés are listed */
const spots = cafes.map((c) => place(c.at)), xs = spots.map((s) => s[0]), ys = spots.map((s) => s[1])
const size = Math.min(map.w, Math.max(150, (Math.max(...xs) - Math.min(...xs)) * 2.1, (Math.max(...ys) - Math.min(...ys)) * 2.1))
const view = [(Math.max(...xs) + Math.min(...xs) - size) / 2, (Math.max(...ys) + Math.min(...ys) - size) / 2 - size * .04, size, size]
const k = size / 700 // keeps pins and names the same size at any zoom

/** Favourite cafés beside a map of Sydney. Choosing one lights up its pin and its suburb. */
export function Cafes() {
  const [on, setOn] = useState(0)
  return <div className="cafes"><ol>{cafes.map((c, i) => <li key={c.name}><button type="button" aria-pressed={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOn(i) }}><span className="cafe-no">{i + 1}</span><span className="cafe-name">{c.name}</span><span className="cafe-suburb">{c.suburb}</span><span className="cafe-note">{c.note}</span></button></li>)}</ol>
    <figure><svg viewBox={view.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Map of Sydney showing ${cafes.map((c) => c.name).join(', ')}`}>{map.suburbs.map(([n, d]) => <path key={n} d={d} className="suburb" data-on={cafes[on]?.suburb === n} />)}
      {labels.map(([n, lat, lon]) => { const [x, y] = place([lat, lon]); return Math.abs(x - view[0] - size / 2) < size * .36 && Math.abs(y - view[1] - size / 2) < size * .47 && <text key={n} transform={`translate(${x} ${y}) scale(${k})`} className="suburb-name">{n}</text> })}
      {cafes.map((c, i) => ({ c, i })).sort((a, b) => Number(a.i === on) - Number(b.i === on)).map(({ c, i }) => { const [x, y] = place(c.at); return <g key={c.name} transform={`translate(${x} ${y}) scale(${k})`} className="pin" data-on={i === on} onClick={() => setOn(i)}><g><path d="M0 0C-7-14-19-20-19-34A19 19 0 0 1 19-34C19-20 7-14 0 0Z" /><text y="-27">{i + 1}</text></g></g> })}</svg>
      <figcaption>Suburb outlines: Geoscape Australia, CC BY 4.0, simplified</figcaption></figure></div>
}
