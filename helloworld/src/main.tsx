import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import './index.css'
import App from './App.tsx'
import People from './People.tsx';
import Users from './Users.tsx';
import UserDetail from './User.tsx';
import PersonDetail from './Person.tsx';
import Layout from './Layout.tsx';

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<App />}/>
          <Route path="about" element={<p>By us</p>}/>
          <Route path="people" element={<People />}/>
          <Route path="people/:id" element={<PersonDetail />}/>
          <Route path="users" element={<Users />}/>
          <Route path="users/:id" element={<UserDetail />}/>
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)


