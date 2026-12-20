import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx'
import People from './People.tsx';
import Users from './Users.tsx';
import UserDetail from './User.tsx';
import PersonDetail from './Person.tsx';
import Layout from './Layout.tsx';
import Movies from './Movies.tsx';
import MoviePage from './MoviePage.tsx';
import Settings from './Settings.tsx';
import Search from './Search.tsx';
import Account from './Account.tsx';
import Lists from './Lists';
import 'bootstrap/dist/css/bootstrap.min.css';



const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<App />}/>
          <Route path="account" element={<Account />} />
          <Route path="movies" element={<Movies />} />
          <Route path="movie/:id" element={<MoviePage />} />
          <Route path="search" element={<Search />} />
          <Route path="about" element={<p>By us</p>}/>
          <Route path="people" element={<People />}/>
          <Route path="people/:id" element={<PersonDetail />}/>
          <Route path="lists" element={<Lists />} />
          <Route path="users" element={<Users />}/>
          <Route path="users/:id" element={<UserDetail />}/>
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)


