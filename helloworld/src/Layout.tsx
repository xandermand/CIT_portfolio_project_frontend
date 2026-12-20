import { Link, Outlet, useNavigate, useSearchParams,useLocation } from 'react-router-dom';
import './Homepage.css';
import { useEffect, useState, type FormEvent } from 'react';
import { getCurrentUser } from './services/auth';

function Layout() {
    const [darkMode, setDarkMode] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const location = useLocation();

    useEffect(() => {
    getCurrentUser()
        .then(user => setIsLoggedIn(user !== null))
        .catch(() => setIsLoggedIn(false));
}, [location.pathname]);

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
        if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
    }

    return (
        <div className="page">
            <header className="site-header">
                <Link className="logo" to="/" aria-label="MovieList home">
                    MovieList
                </Link>

                <form className="search-form" onSubmit={handleSearch}>
                    <input
                        className="search-bar"
                        type="search"
                        name="q"
                        value={searchText}
                        onChange={event => setSearchText(event.target.value)}
                        placeholder="Search movies and people..."
                        aria-label="Search movies and people"
                    />
                </form>

                <nav className="header-nav" aria-label="Main navigation">
                    <Link className="nav-all" to="/movies">All</Link>
                    <Link to="/people">People</Link>
                    <Link to="/settings" aria-label="Settings">⚙</Link>
                    <Link to="/lists" aria-label="Lists">☰</Link>
                </nav>

                <Link className="account-link" to="/account">
                {isLoggedIn ? 'Manage account' : 'Create account / Sign in'}
                </Link>
            </header>

            <Outlet context={{ darkMode, setDarkMode }} />
        </div>
    );
}

export default Layout;
