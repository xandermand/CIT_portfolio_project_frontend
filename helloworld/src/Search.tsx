import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from './services/api';
import './Search.css';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

const PAGE_SIZE = 20;

interface MovieResult {
    tconst: string;
    title: string;
    titleType: string | null;
    released: string | null;
    poster: string | null;
    rating: number | string | null;
    numvotes: number | string | null;
}

interface PersonResult {
    nconst: string;
    name: string;
    birthyear: number | null;
    deathyear: number | null;
    rating: number | string | null;
    professions: string[] | null;
    
}

type Tab = 'Movie' | 'People';


function formatProfessions(professions: string[] | null): string {
    if (!professions || professions.length === 0) return '—';
    return [...new Set(professions)]
        .map(p => p.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()))
        .join(', ');
}

function MoviePoster({ movie }: { movie: MovieResult }) {
    const [failed, setFailed] = useState(false);

    return (
        <Link className="search-poster" to={`/movie/${movie.tconst}`}>
            {movie.poster && !failed ? (
                <img
                    src={movie.poster}
                    alt={`${movie.title} poster`}
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <span>Poster</span>
            )}
        </Link>
    );
}

const SORT_OPTIONS = [
    { value: 'rating', label: 'Rating' },
    { value: 'numvotes', label: 'Popularity' },
    { value: 'release', label: 'Newest' },
];

function Search() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const q = (searchParams.get('q') ?? '').trim();

    const [text, setText] = useState(q);
    const [tab] = useState<Tab>('Movie');
    const [movies, setMovies] = useState<MovieResult[]>([]);
    const [people, setPeople] = useState<PersonResult[]>([]);
    const [moreMovies, setMoreMovies] = useState(false);
    const [morePeople, setMorePeople] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('rating');

    const sortLabel = SORT_OPTIONS.find(option => option.value === sortBy)?.label;

    useEffect(() => {
        setText(q);
    }, [q]);

    useEffect(() => {
        if (!q) {
            setMovies([]);
            setPeople([]);
            setMoreMovies(false);
            setMorePeople(false);
            return;
        }

        let cancelled = false; 
        const term = encodeURIComponent(q);
        setLoading(true);
        setError('');

apiRequest<MovieResult[]>(`/movies/search?q=${term}&limit=${PAGE_SIZE}&offset=0&orderBy=${sortBy}`
)    .then(movieData => {
        if (cancelled) return;
        setMovies(movieData);
        setPeople([]);
        setMoreMovies(movieData.length === PAGE_SIZE);
        setMorePeople(false);
    })
            .catch(err => { if (!cancelled) setError(err.message); })
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
}, [q, sortBy]);

    function showMore() {
        const term = encodeURIComponent(q);

        if (tab === 'Movie') {
apiRequest<MovieResult[]>(
    `/movies/search?q=${term}&limit=${PAGE_SIZE}&offset=${movies.length}&orderBy=${sortBy}`
)                .then(data => {
                    setMovies(current => [...current, ...data]);
                    setMoreMovies(data.length === PAGE_SIZE);
                })
                .catch(err => setError(err.message));
        } else {
            apiRequest<PersonResult[]>(`/people/search?q=${term}&limit=${PAGE_SIZE}&offset=${people.length}`)
                .then(data => {
                    setPeople(current => [...current, ...data]);
                    setMorePeople(data.length === PAGE_SIZE);
                })
                .catch(err => setError(err.message));
        }
    }

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const next = text.trim();
        if (next) navigate(`/search?q=${encodeURIComponent(next)}`);
    }

    const hasMore = tab === 'Movie' ? moreMovies : morePeople;
    const resultCount = tab === 'Movie' ? movies.length : people.length;

    return (
        <main className="search-page">

            <form className="search-page-form" onSubmit={handleSubmit}>
                <input
                    className="search-page-bar"
                    type="search"
                    value={text}
                    onChange={event => setText(event.target.value)}
                    placeholder="Search"
                    aria-label="Search movies and people"
                />
            </form>

            <div className="search-toolbar">
                <DropdownButton
                    id="search-sort"
                    variant="light"
                    title={`Sort by: ${sortLabel}`}
                    onSelect={key => key && setSortBy(key)}
                >
                    {SORT_OPTIONS.map(option => (
                        <Dropdown.Item
                            key={option.value}
                            eventKey={option.value}
                            active={sortBy === option.value}
                        >
                            {option.label}
                        </Dropdown.Item>
                    ))}
                </DropdownButton>
            </div>

            {error && <Alert variant="danger">Error: {error}</Alert>}
            {!q && <p className="search-message">Type something in the search bar and press Enter.</p>}
            {q && loading && (
                <div className="text-center my-4">
                    <Spinner animation="border" role="status" />
                    <div>Searching…</div>
                </div>
            )}
            {q && !loading && !error && resultCount === 0 && (
                <p className="search-message">
                    No {tab === 'Movie' ? 'movies' : 'people'} found for “{q}”.
                </p>
            )}

            {resultCount > 0 && (
                <div className="search-results">
                    {tab === 'Movie' && movies.map(movie => (
                        <article className="search-row" key={movie.tconst}>
                            <MoviePoster movie={movie} />

                            <div className="search-row-text">
                                <Link className="search-title" to={`/movie/${movie.tconst}`}>
                                    {movie.title}
                                </Link>
                            </div>
                        </article>
                    ))}

                    {tab === 'People' && people.map(person => (
                        <article className="search-row" key={person.nconst}>
                            <Link className="search-poster" to={`/people/${person.nconst}`}>
                                <span>Picture</span>
                            </Link>

                            <div className="search-row-text">
                                <Link className="search-title" to={`/people/${person.nconst}`}>
                                    {person.name}
                                </Link>
                                <div className="search-info">
                                    <span>{formatProfessions(person.professions)}</span>
                                    <span>Born: {person.birthyear ?? 'Unknown'}</span>
                                    {person.deathyear != null && <span>Died: {person.deathyear}</span>}
                                    <span>
                                        Rating: {person.rating != null ? Number(person.rating).toFixed(2) : '—'}
                                    </span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {hasMore && !loading && (
                <button className="search-more" type="button" onClick={showMore}>
                    Show more
                </button>
            )}
        </main>
    );
}

export default Search;
