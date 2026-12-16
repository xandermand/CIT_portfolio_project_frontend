import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import './Homepage.css';


interface Movie {
    tconst: string;
    title: string;
    titleType: string;
    released: string;
    poster: string;
}

function App() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('New');
    const [brokenPosters, setBrokenPosters] = useState<string[]>([]);

    useEffect(() => {
        apiRequest<Movie[]>('/movies?limit=30&offset=0')
            .then(data => setMovies(data))
            .catch(error => setError(error.message));
    }, []);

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

                    {error && <p className="error-message">Error: {error}</p>}

                    <div className="movie-grid">
                        {movies
    .filter(movie => movie.poster && !brokenPosters.includes(movie.tconst))
    .slice(0, 14)
    .map(movie => (
                            <a className="movie-card" key={movie.tconst} href={`/movie/${movie.tconst}`} >
                                <img
    src={movie.poster}
    alt={`${movie.title} poster`}
    loading="lazy"
    onError={() => {
        setBrokenPosters(current => [...current, movie.tconst]);
    }}
/>
                            </a>
                        ))}
                    </div>
                </section>

                <aside className="sidebar">
                    <section className="sidebar-section">
                        <h2>History</h2>
                        <p className="sidebar-empty">
                            Movies you have recently viewed will appear here.
                        </p>
                    </section>

                    <section className="sidebar-section">
                        <h2>Bookmarks</h2>
                        <p className="sidebar-empty">
                            Movies you bookmark will appear here.
                        </p>
                    </section>
                </aside>
            </main>
        </div>
    );
}


export default App;


