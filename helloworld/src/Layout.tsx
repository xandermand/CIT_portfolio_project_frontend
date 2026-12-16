
import { Link, Outlet } from 'react-router-dom';
import './Homepage.css';

function Layout() {
    return (
        <div className="page">
            <header className="site-header">
                <Link className="logo" to="/" aria-label="MovieList home">
                    MovieList
                </Link>

                <form className="search-form" action="/search" method="get">
                    <input
                        className="search-bar"
                        type="search"
                        name="q"
                        placeholder="Search movies..."
                        aria-label="Search movies"
                    />
                </form>

                <nav className="header-nav" aria-label="Main navigation">
                    <Link className="nav-all" to="/movies">All</Link>
                    <Link to="/people">People</Link>
                    <Link to="/settings" aria-label="Settings">⚙</Link>
                    <Link to="/lists" aria-label="Lists">☰</Link>
                </nav>

                <Link className="account-link" to="/account">
                    Create account / Manage account
                </Link>
            </header>

            <Outlet />
        </div>
    );
}

export default Layout;
