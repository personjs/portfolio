import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import manifest from './generated/manifest.json'
import '@fontsource-variable/roboto'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App manifest={manifest} />
    </BrowserRouter>
  </StrictMode>,
)
