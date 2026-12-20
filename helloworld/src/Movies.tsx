import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';
import './Movies.css';

interface Movie {
    tconst: string;
    title: string | null;
    titleType: string | null;
    released: string | null;
    poster: string | null;
    rating: string | null;
    numvotes: string | null;
}


const PAGE_SIZE = 20;

function Movies() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('new');
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loadedKey, setLoadedKey] = useState('');
    const loading = loadedKey !== `${sortBy}:${page}`;


    useEffect(() => {
        let cancelled = false; 
        const key = `${sortBy}:${page}`;
        const offset = (page - 1) * PAGE_SIZE;

        let orderBy = 'release';

        if (sortBy === 'popular') {
            orderBy = 'numvotes';
        }

        if (sortBy === 'rating') {
            orderBy = 'rating';
        }

        apiRequest<Movie[]>(
            `/movies?limit=${PAGE_SIZE + 1}&offset=${offset}&orderBy=${orderBy}`
        )
            .then(data => {
                if (cancelled) return;
                setMovies(data.slice(0, PAGE_SIZE));
                setHasNext(data.length > PAGE_SIZE);
                setError('');
            })
            .catch(error => {
                if (!cancelled) setError(error.message);
            })
            .finally(() => {
                if (!cancelled) setLoadedKey(key);
            });

        return () => { cancelled = true; };
    }, [sortBy, page]);

    function changeSort(value: string) {
        setSortBy(value);
        setPage(1); 
    }

    function goToPage(next: number) {
        setPage(next);
        window.scrollTo({ top: 0 });
    }

    return (
        <main className="movies-section">

            <div className="movies-toolbar">
                <label htmlFor="sort-movies">Sort By</label>

                <select
                    id="sort-movies"
                    value={sortBy}
                    onChange={event => changeSort(event.target.value)}
                >
                    <option value="new">New</option>
                    <option value="popular">Popular</option>
                    <option value="rating">Rating</option>
                </select>
            </div>

            {error && <p className="error-message">Error: {error}</p>}

            <div className="movies-list">
                {movies.map(movie => (
                    <article className="movie-list-card" key={movie.tconst}>

                        <Link
                            className="movie-list-poster"
                            to={`/movie/${movie.tconst}`}
                        >
                            {movie.poster ? (
                                <img src={movie.poster} alt={`${movie.title ?? 'Unknown title'} poster`} />
                            ) : (
                                'No poster'
                            )}
                        </Link>

                        <div className="movie-list-details">
                            <Link
                                className="movie-list-title"
                                to={`/movie/${movie.tconst}`}
                            >
                                {movie.title ?? 'Unknown title'}
                            </Link>

                            <div className="movie-list-information">
                                <span>Release date: {movie.released || 'Unknown'}</span>
                                <span>Type: {movie.titleType || 'Unknown'}</span>
                              <span>Rating: {movie.rating != null ? Number(movie.rating).toFixed(2) : '—'}</span>

                            </div>
                        </div>

                    </article>
                ))}
            </div>

            <nav className="movies-pagination" aria-label="Movie pages">
                <button
                    className="movies-page-button"
                    type="button"
                    disabled={page === 1 || loading}
                    onClick={() => goToPage(page - 1)}
                >
                    Previous
                </button>

                <span>Page {page}</span>

                <button
                    className="movies-page-button"
                    type="button"
                    disabled={!hasNext || loading}
                    onClick={() => goToPage(page + 1)}
                >
                    Next
                </button>
            </nav>

        </main>
    );
}

export default Movies;
