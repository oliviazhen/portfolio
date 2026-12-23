import { useEffect, useRef, useState } from 'react'

/** Draws every page of a PDF on the page, with selectable text. */
export function Pdf({ src, name }: { src: string; name: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  useEffect(() => {
    let off = false
    const run = async () => {
      const [lib] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.mjs')])
      const data = await (await fetch(src)).arrayBuffer()
      const doc = await lib.getDocument({ data, disableFontFace: true, verbosity: 0 }).promise
      const out: HTMLElement[] = []
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n), base = page.getViewport({ scale: 1 }), width = box.current?.clientWidth ?? 800
        const view = page.getViewport({ scale: width / base.width }), sharp = page.getViewport({ scale: 2000 / base.width })
        const sheet = document.createElement('div'), canvas = document.createElement('canvas'), words = document.createElement('div')
        sheet.className = 'sheet'; words.className = 'words'; canvas.width = sharp.width; canvas.height = sharp.height; canvas.setAttribute('aria-hidden', 'true')
        words.style.setProperty('--total-scale-factor', String(view.scale))
        await page.render({ canvas, viewport: sharp }).promise
        await new lib.TextLayer({ textContentSource: page.streamTextContent(), container: words, viewport: view }).render()
        words.style.width = `${view.width}px`; words.style.height = `${view.height}px`; words.dataset.w = String(view.width)
        sheet.append(canvas, words); out.push(sheet)
      }
      if (off) return
      box.current!.replaceChildren(...out); setState('ready')
    }
    run().catch((e) => { console.warn(e); if (!off) setState('failed') })
    // keep the selectable text lined up when the window changes size
    const fit = new ResizeObserver(() => box.current?.querySelectorAll<HTMLElement>('.words').forEach((w) => { w.style.transform = `scale(${w.parentElement!.clientWidth / Number(w.dataset.w)})` }))
    fit.observe(box.current!)
    return () => { off = true; fit.disconnect() }
  }, [src])
  return <><div ref={box} role="document" aria-label={name} className="grid gap-5" />{state === 'loading' && <p className="text-soft">Loading the PDF…</p>}{state === 'failed' && <p>The PDF couldn’t be shown here. <a className="txt" href={src}>Open it directly</a>.</p>}</>
}
