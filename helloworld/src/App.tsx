import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';
import { getCurrentUser } from './services/auth';
import { getHistory, type HistoryItem } from './services/history';
import './Homepage.css';
import Alert from 'react-bootstrap/Alert';


interface Movie {
    tconst: string;
    title: string;
    titleType: string;
    released: string;
    poster: string;
    rating: number | null;
    numvotes: number | null;
}

interface Bookmark {
    tconst: string;
    title: string;
    poster: string | null;
}

function App() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('New');
    const [brokenPosters, setBrokenPosters] = useState<string[]>([]);
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
    let cancelled = false;

    setHistory(getHistory().slice(0, 3));

    async function loadBookmarks() {
        try {
            const user = await getCurrentUser();

            if (!user || cancelled) return;

            const data = await apiRequest<Bookmark[]>(
                `/users/${user.user_id}/bookmarks/movies`
            );

            if (!cancelled) {
                setBookmarks(data.reverse().slice(0, 3));
            }
        } catch (error) {
            console.error('Could not load bookmarks:', error);
        }
    }

    loadBookmarks();

    return () => {
        cancelled = true;
    };
}, []);

    useEffect(() => {
    let orderBy = 'release';

    if (activeFilter === 'Popular') {
        orderBy = 'numvotes';
    }

    if (activeFilter === 'Highly Rated') {
        orderBy = 'rating';
    }

    apiRequest<Movie[]>(
        `/movies?limit=100&offset=0&orderBy=${orderBy}`
    )
        .then(data => setMovies(data))
        .catch(error => setError(error.message));

}, [activeFilter]);


    return (
        <div className="page">
            <main className="main-layout">
                <section className="movie-section" id="all-movies">
                    <div className="filter-tabs" aria-label="Movie categories">
                        {['New', 'Popular', 'Highly Rated'].map(filter => (
                            <button
                                key={filter}
                                type="button"
                                className={`filter-tab${activeFilter === filter ? ' active' : ''}`}
                                aria-pressed={activeFilter === filter}
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>

                    {error && <Alert variant="danger">Error: {error}</Alert>}
                    <div className="movie-grid">
                        {movies
    .filter(movie => movie.poster && !brokenPosters.includes(movie.tconst)&& movie.titleType && movie.titleType.toLowerCase() !== 'tvepisode') 
    
    .slice(0, 14)
    .map(movie => (
                            <Link
    className="movie-card"
    key={movie.tconst}
    to={`/movie/${movie.tconst}`}
>
                                <img
    src={movie.poster}
    alt={`${movie.title} poster`}
    loading="lazy"
    onError={() => {
        setBrokenPosters(current => [...current, movie.tconst]);
    }}
/>
                            </Link>
                        ))}
                    </div>
                </section>

                <aside className="sidebar">

    <section className="sidebar-section">
        <h2>History</h2>

        {history.length === 0 ? (
            <p className="sidebar-empty">
                Movies and people you visit will appear here.
            </p>
        ) : (
            <div className="sidebar-list">
                {history.map(item => (
                    <div className="sidebar-item" key={`${item.type}-${item.id}`}>
                        <Link to={
                            item.type === 'movie'
                                ? `/movie/${item.id}`
                                : `/people/${item.id}`
                        }>
                            {item.poster ? (
                                <img src={item.poster} alt={item.title} />
                            ) : (
                                <span>{item.title}</span>
                            )}
                        </Link>
                        <span className="rating">{item.title}</span>
                    </div>
                ))}
            </div>
        )}
    </section>

    <section className="sidebar-section">
        <h2>
            <Link to="/lists">Bookmarks</Link>
        </h2>

        {bookmarks.length === 0 ? (
            <p className="sidebar-empty">
                Your bookmarked movies will appear here.
                <br />
                <Link to="/lists">View bookmarks</Link>
            </p>
        ) : (
            <div className="sidebar-list">
                {bookmarks.map(item => (
                    <div className="sidebar-item" key={item.tconst}>
                        <Link to="/lists">
                            {item.poster ? (
                                <img src={item.poster} alt={item.title} />
                            ) : (
                                <span>{item.title}</span>
                            )}
                        </Link>
                        <span className="rating">{item.title}</span>
                    </div>
                ))}
            </div>
        )}
    </section>

</aside>
            </main>
        </div>
    );
}


export default App;


