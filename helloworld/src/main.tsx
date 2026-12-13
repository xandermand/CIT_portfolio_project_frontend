import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import './index.css'
import App from './App.tsx'
import People from './People.tsx';
import Users from './Users.tsx';
import UserDetail from './User.tsx';

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}/>
        <Route path="about" element={<p>By us</p>}/>
        <Route path="people" element={<People />}/>
        <Route path="users" element={<Users />}/>
        <Route path="users/:id" element={<UserDetail />}/>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)


