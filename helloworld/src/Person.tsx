import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import './Person.css';

interface KnownForTitle {
    tconst: string;
    title?: string;
    primarytitle?: string; // the backend sends this name for known-for titles
    year?: number | null;
    poster?: string | null;
}

interface Person {
    nconst: string;
    name: string;
    birthyear: number | null;
    deathyear: number | null;
    rating: number | null;
    professions?: string[] | null;
    bio?: string | null;
    knownFor?: KnownForTitle[];
}

// ["actor", "casting_director"] -> "Actor, Casting director"
function formatProfessions(professions?: string[] | null): string {
    if (!professions || professions.length === 0) return '—';

    return [...new Set(professions)]
        .map(p => p.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()))
        .join(', ');
}

function PersonDetail() {
    const { id } = useParams<{ id: string }>();
    const [person, setPerson] = useState<Person | null>(null);
    const [knownForMovies, setKnownForMovies] = useState<KnownForTitle[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        if (!id) return;

        setLoading(true);
        setError('');

        apiRequest<Person>(`/people/${id}`)
            .then(data => setPerson(data))
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));

        apiRequest<KnownForTitle[]>(`/people/${id}/movies`)
            .then(data => setKnownForMovies(data))
            .catch(error => setError(error.message));

    }, [id]);

    if (loading) {
        return <main className="person-detail"><p>Loading...</p></main>;
    }

    if (error || !person) {
        return (
            <main className="person-detail">
                <p className="error-message">Error: {error || 'Person not found'}</p>
                <Link to="/people">Back to people</Link>
            </main>
        );
    }

    return (
        <main className="person-detail">

            <div className="person-detail-sidebar">
                <div className="person-detail-picture">
                    Picture
                </div>

                <section className="person-detail-info">
                    <h2>Information</h2>
                    <dl>
                        <dt>Profession</dt>
                        <dd>{formatProfessions(person.professions)}</dd>

                        <dt>Birth year</dt>
                        <dd>{person.birthyear ?? 'Unknown'}</dd>

                        <dt>Death year</dt>
                        <dd>{person.deathyear ?? '—'}</dd>
                    </dl>
                </section>
            </div>

            <div className="person-detail-main">

                <header className="person-detail-header">
                    <div className="person-detail-score">
                        <span className="person-detail-score-label">Score</span>
                        <span className="person-detail-score-box">
                            <strong>
                                {person.rating != null
                                    ? Number(person.rating).toFixed(2)
                                    : '—'}
                            </strong>
                            <span className="person-detail-score-max"> / 10</span>
                        </span>
                    </div>

                    <button
                        className={`person-detail-favorite${isFavorite ? ' is-favorite' : ''}`}
                        type="button"
                        aria-pressed={isFavorite}
                        onClick={() => setIsFavorite(!isFavorite)}
                    >
                        <span className="person-detail-star" aria-hidden="true">
                            {isFavorite ? '★' : '☆'}
                        </span>
                        <span>Favorite</span>
                    </button>

                    <h1 className="person-detail-name">{person.name}</h1>
                </header>

                <section className="person-detail-bio">
                    <h2>Bio</h2>
                    <p>{person.bio ?? 'No biography available.'}</p>
                </section>

                <section className="person-detail-known-for">
                    <h2>Known for</h2>

                    {knownForMovies.length > 0 ? (
                        <div className="known-for-grid">
                            {knownForMovies.map(movie => (
                                <Link
                                    key={movie.tconst}
                                    to={`/movie/${movie.tconst}`}
                                    className="known-for-movie"
                                >
                                    {movie.poster ? (
                                        <img
                                            src={movie.poster}
                                            alt={`${movie.title ?? movie.primarytitle ?? 'Movie'} poster`}
                                        />
                                    ) : (
                                        <div className="known-for-no-poster">
                                            No poster
                                        </div>
                                    )}
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p>Nothing listed yet.</p>
                    )}
                </section>

            </div>
        </main>
    );
}

export default PersonDetail;
