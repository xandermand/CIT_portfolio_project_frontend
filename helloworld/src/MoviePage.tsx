
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from './services/api';
import './Homepage.css';
import './MoviePage.css';
import { getCurrentUser, authenticatedRequest, type CurrentUser } from './services/auth';
import { recordVisit } from './services/history';
import Spinner from 'react-bootstrap/Spinner';


interface Bookmark {
    tconst: string;
}

interface UserRating {
    tconst: string;
    rating: number;
}

interface Movie {
    tconst: string;
    title: string | null;
    titleType: string | null;
    released: string | null;
    poster: string | null;
    rating: number | null;
    plot: string | null;
}
interface Episode {
    tconst: string;
    title: string;
    poster: string | null;
    season: number;
    episode: number;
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
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [yourRating, setYourRating] = useState<number | null>(null);
    const [selectedRating, setSelectedRating] = useState('10');
    const [actionError, setActionError] = useState('');

    useEffect(() => {
    let cancelled = false;

    async function loadUserData() {
        try {
            const user = await getCurrentUser();

            if (cancelled) return;

            setCurrentUser(user);

            if (!user || !id) return;

            const [bookmarks, ratings] = await Promise.all([
                apiRequest<Bookmark[]>(`/users/${user.user_id}/bookmarks/movies`),
                apiRequest<UserRating[]>(`/users/${user.user_id}/ratings`)
            ]);

            if (cancelled) return;

            setIsBookmarked(
                bookmarks.some(item => item.tconst === id)
            );

            const rating = ratings.find(item => item.tconst === id);

            if (rating) {
                setYourRating(Number(rating.rating));
                setSelectedRating(String(rating.rating));
            } else {
                setYourRating(null);
                setSelectedRating('10');
            }

        } catch (error) {
            if (!cancelled) {
                setActionError(
                    error instanceof Error ? error.message : 'Could not load account data.'
                );
            }
        }
    }

    loadUserData();

    return () => {
        cancelled = true;
    };
}, [id]);
    useEffect(() => {
    setMovie(null);
    setEpisodes([]);
    setSelectedSeason(null);

    apiRequest<Movie>(`/movies/${id}`)
        .then(data => {
            setMovie(data);
            recordVisit({
                id: data.tconst,
                type: 'movie',
                title: data.title ?? 'Unknown movie',
                poster: data.poster
            });

            if (data.titleType === 'tvSeries') {
                apiRequest<Episode[]>(`/movies/${id}/episodes`)
                    .then(episodeData => {
                        setEpisodes(episodeData);

                        if (episodeData.length > 0) {
                            setSelectedSeason(episodeData[0].season);
                        }
                    })
                    .catch(error => setError(error.message));
            }
        })
        .catch(error => setError(error.message));

    apiRequest<CastMember[]>(`/movies/${id}/people?limit=100&offset=0`)
        .then(data => setCast(data))
        .catch(() => setCast([]));
}, [id]);
async function toggleBookmark() {
    if (!id) return;

    try {
        setActionError('');

        if (isBookmarked) {
            await authenticatedRequest(
                `/users/me/bookmarks/movies/${id}`,
                { method: 'DELETE' }
            );

            setIsBookmarked(false);
        } else {
            await authenticatedRequest('/users/me/bookmark/movie', {
                method: 'POST',
                body: JSON.stringify({ tconst: id })
            });

            setIsBookmarked(true);
        }
    } catch (error) {
        setActionError(
            error instanceof Error ? error.message : 'Could not update bookmark.'
        );
    }
}
async function saveRating() {
    if (!id) return;

    try {
        setActionError('');

        if (yourRating === null) {
            await authenticatedRequest('/users/me/rating', {
                method: 'POST',
                body: JSON.stringify({
                    tconst: id,
                    score: Number(selectedRating)
                })
            });
        } else {
            await authenticatedRequest(`/users/me/ratings/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    score: Number(selectedRating)
                })
            });
        }

        setYourRating(Number(selectedRating));

    } catch (error) {
        setActionError(
            error instanceof Error ? error.message : 'Could not save rating.'
        );
    }
}
async function removeRating() {
    if (!id) return;

    try {
        setActionError('');

        await authenticatedRequest(`/users/me/ratings/${id}`, {
            method: 'DELETE'
        });

        setYourRating(null);
        setSelectedRating('10');

    } catch (error) {
        setActionError(
            error instanceof Error ? error.message : 'Could not remove rating.'
        );
    }
}

        const seasons = [...new Set(
        episodes.map(episode => episode.season)
    )].sort((a, b) => a - b);

    const filteredEpisodes = episodes.filter(
        episode => episode.season === selectedSeason
    );

    if (error) {
        return <p>Error: {error}</p>;
    }

    if (!movie) {
        return (
            <div className="text-center my-5">
                <Spinner animation="border" role="status" />
                <div>Loading movie…</div>
            </div>
        );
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

    {currentUser ? (
        <>
            <div className="your-score">
                Your Score: {yourRating ?? 'Not rated'}
            </div>

            <select
                value={selectedRating}
                onChange={event => setSelectedRating(event.target.value)}
            >
                {Array.from({ length: 10 }, (_, i) => i + 1).map(number => (
                    <option key={number} value={number}>
                        {number}
                    </option>
                ))}
            </select>

            <button type="button" onClick={saveRating}>
                {yourRating === null ? 'Rate movie' : 'Update rating'}
            </button>

            {yourRating !== null && (
                <button type="button" onClick={removeRating}>
                    Remove rating
                </button>
            )}

            <button
                type="button"
                className="movie-favorite"
                onClick={toggleBookmark}
            >
                {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </button>
        </>
    ) : (
        <p>
            <Link to="/account">Log in</Link> to rate or bookmark this movie.
        </p>
    )}

    {actionError && (
        <p className="error-message">{actionError}</p>
    )}
</div>

                    <div className="movie-tags">
                        <h1>{movie.title ?? 'Unknown title'}</h1>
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

                {movie.titleType === 'tvSeries' && (
    <section className="movie-episodes">
        <h3>Episodes</h3>

        <div className="season-buttons">
            {seasons.map(season => (
                <button
                    key={season}
                    className={selectedSeason === season ? 'active' : ''}
                    onClick={() => setSelectedSeason(season)}
                >
                    Season {season}
                </button>
            ))}
        </div>

        <div className="episode-list">
            {filteredEpisodes.map(episode => (
                <Link
                    to={`/movie/${episode.tconst}`}
                    className="episode-card"
                    key={episode.tconst}
                >
                    {episode.poster && (
                        <img
                            src={episode.poster}
                            alt={`${episode.title} poster`}
                        />
                    )}

                    <div className="episode-information">
                        <strong>
                            Episode {episode.episode}: {episode.title}                        </strong>
                        <span>
                            Season {episode.season}
                        </span>
                    </div>
                </Link>
            ))}
        </div>
    </section>
)}

            </div>
        </main>
    );
}

export default MoviePage;
