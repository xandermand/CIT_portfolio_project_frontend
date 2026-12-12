import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes } from 'react-router-dom'
{/*import './index.css'*/}
import App from './App.tsx'

const root = ReactDOM.createRoot();
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
