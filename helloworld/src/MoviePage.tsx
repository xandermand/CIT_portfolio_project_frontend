
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
    plot: string | null;
}

interface CastMember {
    nconst: string;
    primaryname: string;
}

function MoviePage() {
    const { id } = useParams<{ id: string }>();

    const [movie, setMovie] = useState<Movie | null>(null);
    const [cast, setCast] = useState<CastMember[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest<Movie>(`/movies/${id}`)
            .then(data => setMovie(data))
            .catch(error => setError(error.message));

        apiRequest<CastMember[]>(`/movies/${id}/people?limit=100&offset=0`)
            .then(data => setCast(data))
            .catch(() => setCast([]));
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
                        <div className="movie-cast">
                            <strong>Cast: </strong>
                            {cast.length === 0 ? (
                                'No cast listed'
                            ) : (
                                cast.map((person, index) => (
                                    <span key={person.nconst}>
                                        <Link to={`/people/${person.nconst}`}>
                                            {person.primaryname}
                                        </Link>
                                        {index < cast.length - 1 && ', '}
                                    </span>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <section className="movie-synopsis">
                    <h3>Description</h3>
                    <p>{movie.plot ?? 'No description available.'}</p>
                </section>

                <section className="movie-episodes">
                    Episodes
                </section>

            </div>
        </main>
    );
}

export default MoviePage;
