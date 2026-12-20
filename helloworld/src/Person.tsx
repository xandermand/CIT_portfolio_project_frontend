import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import './Person.css';
import { recordVisit } from './services/history';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';

interface KnownForTitle {
    tconst: string;
    title?: string;
    primarytitle?: string; 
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

interface TMDBPerson {
    profile_path: string | null;
}

interface TMDBFindResponse {
    person_results: TMDBPerson[];
}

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
    const [personImage, setPersonImage] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        setLoading(true);
        setError('');

        apiRequest<Person>(`/people/${id}`)
            .then(data => {
            setPerson(data);
            recordVisit({
                id: data.nconst,
                type: 'person',
                title: data.name
            });
        })
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));

        apiRequest<KnownForTitle[]>(`/people/${id}/movies`)
            .then(data => setKnownForMovies(data))
            .catch(error => setError(error.message));

    }, [id]);

    useEffect(() => {
    if (!person) return;

    async function loadPersonImage() {
        try {
            const apiKey = import.meta.env.VITE_TMDB_API_KEY;

            const response = await fetch(
                `https://api.themoviedb.org/3/find/${person!.nconst}?external_source=imdb_id&api_key=${apiKey}`
            );

            if (!response.ok) return;

            const data: TMDBFindResponse = await response.json();

            if (data.person_results.length > 0) {
                const profilePath = data.person_results[0].profile_path;

                if (profilePath) {
                    setPersonImage(
                        `https://image.tmdb.org/t/p/w500${profilePath}`
                    );
                }
            }
        } catch (error) {
            console.error('Could not load person image:', error);
        }
    }

    loadPersonImage();
}, [person]);

    if (loading) {
        return (
            <main className="person-detail">
                <div className="text-center my-5">
                    <Spinner animation="border" role="status" />
                    <div>Loading…</div>
                </div>
            </main>
        );
    }

    if (error || !person) {
        return (
            <main className="person-detail">
                <Alert variant="danger">Error: {error || 'Person not found'}</Alert>
                <Link to="/people">Back to people</Link>
            </main>
        );
    }

    return (
        <main className="person-detail">

            <div className="person-detail-sidebar">
                <div className="person-detail-picture">
    {personImage ? (
        <img
            src={personImage}
            alt={`${person.name} profile`}
        />
    ) : (
        'No picture'
    )}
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
