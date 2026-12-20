import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { getCurrentUser } from './services/auth';
import { Link } from 'react-router-dom';
import './Movies.css';

interface Movie {
    tconst: string;
    title: string | null;
    titleType: string | null;
    released: string | null;
    poster: string | null;
}

function Lists() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadBookmarks() {
            try {
                const user = await getCurrentUser();

                if (!user) {
                    setError('You need to log in to view your bookmarks.');
                    return;
                }

                const data = await apiRequest<Movie[]>(
                    `/users/${user.user_id}/bookmarks/movies`
                );

                setMovies(data.reverse());
            } catch (error) {
                setError(error instanceof Error ? error.message : 'Something went wrong.');
            }
        }

        loadBookmarks();
    }, []);

    return (
        <main className="movies-section">

            <h2>My Bookmarks</h2>

            {error && <p className="error-message">{error}</p>}

            {!error && movies.length === 0 && (
                <p>You haven't bookmarked any movies yet.</p>
            )}

            <div className="movies-list">
                {movies.map(movie => (
                    <article className="movie-list-card" key={movie.tconst}>

                        <Link
                            className="movie-list-poster"
                            to={`/movie/${movie.tconst}`}
                        >
                            {movie.poster ? (
                                <img
                                    src={movie.poster}
                                    alt={`${movie.title ?? 'Unknown title'} poster`}
                                />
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
                                <span>
                                    Release date: {movie.released || 'Unknown'}
                                </span>

                                <span>
                                    Type: {movie.titleType || 'Unknown'}
                                </span>
                            </div>
                        </div>

                    </article>
                ))}
            </div>

        </main>
    );
}

export default Lists;