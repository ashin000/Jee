import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Root } from './account.jsx'
import App from './App.jsx'
import './style.css'
import './practice.css'
import './responsive.css'
import './v2.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root App={App} />
  </StrictMode>,
)
