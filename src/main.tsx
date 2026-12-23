import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { EditProvider } from './edit'

createRoot(document.getElementById('root')!).render(<EditProvider><App /></EditProvider>)
