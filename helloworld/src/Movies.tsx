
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

function Movies() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('new');

    useEffect(() => {
        apiRequest<Movie[]>('/movies?limit=194081&offset=0')
            .then(data => setMovies(data))
            .catch(error => setError(error.message));
    }, []);

    const sortedMovies = [...movies].sort((a, b) => {
    if (sortBy === 'new') {
        return (b.released ?? '').localeCompare(a.released ?? '');
    }

    if (sortBy === 'popular') {
        return Number(b.numvotes ?? -1) - Number(a.numvotes ?? -1);    }

    if (sortBy === 'rating') {
        return Number(b.rating ?? -1) - Number(a.rating ?? -1);    }

    return 0;
});

    return (
        <main className="movies-section">

            <div className="movies-toolbar">
                <label htmlFor="sort-movies">Sort By</label>

                <select
                    id="sort-movies"
                    value={sortBy}
                    onChange={event => setSortBy(event.target.value)}
                >
                    <option value="new">New</option>
                    <option value="popular">Popular</option>
                    <option value="rating">Rating</option>
                </select>
            </div>

            {error && <p className="error-message">Error: {error}</p>}

            <div className="movies-list">
                {sortedMovies.map(movie => (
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

        </main>
    );
}

export default Movies;
