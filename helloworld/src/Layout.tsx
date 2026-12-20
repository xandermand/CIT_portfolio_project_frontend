import { Link, NavLink, Outlet, useNavigate, useSearchParams,useLocation } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import './Homepage.css';
import { useEffect, useState, type FormEvent } from 'react';
import { getCurrentUser } from './services/auth';

function Layout() {
    const [darkMode, setDarkMode] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const [searchType, setSearchType] = useState<'movie' | 'people'>('movie');

    useEffect(() => {
    getCurrentUser()
        .then(user => setIsLoggedIn(user !== null))
        .catch(() => setIsLoggedIn(false));
}, [location.pathname]);

useEffect(() => {
    setSearchText(searchParams.get('q') ?? '');
    setSearchType(searchParams.get('type') === 'people' ? 'people' : 'movie');
}, [searchParams]);

    useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    document.documentElement.setAttribute('data-bs-theme', darkMode ? 'dark' : 'light');
}, [darkMode]);

    useEffect(() => {
        setSearchText(searchParams.get('q') ?? '');
    }, [searchParams]);

    function handleSearch(event: FormEvent) {
    event.preventDefault();

    const q = searchText.trim();

    if (q) {
        navigate(`/search?q=${encodeURIComponent(q)}&type=${searchType}`);
        setMenuOpen(false);
    }
}

    return (
        <div className="page">
            <Navbar
                expand="lg"
                className="site-navbar mb-4"
                expanded={menuOpen}
                onToggle={setMenuOpen}
            >
                <Navbar.Brand as={Link} to="/" aria-label="MovieList home">
                    MovieList
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="main-navbar" />

                <Navbar.Collapse id="main-navbar">
                    <Form
    className="flex-grow-1 my-2 my-lg-0 mx-lg-3"
    role="search"
    onSubmit={handleSearch}
>
    <div className="d-flex gap-2">
        <Form.Select
            aria-label="Search category"
            value={searchType}
            onChange={event =>
                setSearchType(event.target.value as 'movie' | 'people')
            }
            style={{ maxWidth: '120px' }}
        >
            <option value="movie">Movies</option>
            <option value="people">People</option>
        </Form.Select>

        <Form.Control
            type="search"
            name="q"
            value={searchText}
            onChange={event => setSearchText(event.target.value)}
            placeholder={`Search ${searchType}...`}
            aria-label="Search"
        />
    </div>
</Form>

                    <Nav aria-label="Main navigation">
                        <Nav.Link as={NavLink} to="/movies" onClick={() => setMenuOpen(false)}>
                            Movies
                        </Nav.Link>
                        <Nav.Link as={NavLink} to="/people" onClick={() => setMenuOpen(false)}>
                            People
                        </Nav.Link>
                        <Nav.Link as={NavLink} to="/lists" onClick={() => setMenuOpen(false)}>
                            Lists
                        </Nav.Link>
                        <Nav.Link as={NavLink} to="/settings" onClick={() => setMenuOpen(false)}>
                            Settings
                        </Nav.Link>
                        <Nav.Link as={NavLink} to="/account" onClick={() => setMenuOpen(false)}>
                            {isLoggedIn ? 'Manage account' : 'Create account / Sign in'}
                        </Nav.Link>
                    </Nav>
                </Navbar.Collapse>
            </Navbar>

            <Outlet context={{ darkMode, setDarkMode }} />
        </div>
    );
}

export default Layout;
