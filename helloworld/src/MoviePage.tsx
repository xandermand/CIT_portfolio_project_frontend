
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from './services/api';
import './Homepage.css';
import './MoviePage.css';

interface Movie {
    tconst: string;
    title: string | null;
    titleType: string | null;
    released: string | null;
    poster: string | null;
    rating: number | null;
}

function MoviePage() {
    const { id } = useParams<{ id: string }>();

    const [movie, setMovie] = useState<Movie | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest<Movie>(`/movies/${id}`)
            .then(data => setMovie(data))
            .catch(error => setError(error.message));
    }, [id]);

    if (error) {
        return <p>Error: {error}</p>;
    }

    if (!movie) {
        return <p>Loading movie...</p>;
    }

    return (
        <main className="movie-details">

            <div className="movie-left">
                <div className="movie-poster">
                    {movie.poster && (
                        <img src={movie.poster} alt={`${movie.title} poster`} />
                    )}
                </div>

                <div className="movie-information">
                    <h3>Information</h3>
                    <p>Type: {movie.titleType ?? 'Unknown'}</p>
                    <p>Release date: {movie.released ?? 'Unknown'}</p>
                </div>
            </div>

            <div className="movie-right">

                <div className="movie-top">
                    <div className="movie-scores">
                        <div className="movie-score">
    Score: {movie.rating != null
        ? Number(movie.rating).toFixed(2)
        : '—'}
</div>

                        <div className="your-score">
                            Your Score
                        </div>

                        <button className="movie-favorite">
                            ☆
                        </button>
                    </div>

                    <div className="movie-tags">
                        <h1>{movie.title ?? 'Unknown title'}</h1>
                        <div>Creator</div>
                        <div>Cast</div>
                    </div>
                </div>

                <section className="movie-synopsis">
                    Description
                </section>

                <section className="movie-episodes">
                    Episodes
                </section>

            </div>
        </main>
    );
}

export default MoviePage;
