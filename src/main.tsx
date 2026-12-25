import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { EditProvider } from './edit'

createRoot(document.getElementById('root')!).render(<EditProvider><App /></EditProvider>)

// Show focus rings only while someone is using a keyboard
addEventListener('pointerdown', () => { document.documentElement.dataset.pointer = '' }, true)
addEventListener('keydown', (e) => { if (['Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) delete document.documentElement.dataset.pointer }, true)
