import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';
import './Movies.css';
import Pagination from 'react-bootstrap/Pagination';
import Alert from 'react-bootstrap/Alert';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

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

const SORT_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'popular', label: 'Popular' },
    { value: 'rating', label: 'Rating' },
];

function Movies() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('new');
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loadedKey, setLoadedKey] = useState('');
    const loading = loadedKey !== `${sortBy}:${page}`;

    const sortLabel = SORT_OPTIONS.find(option => option.value === sortBy)?.label;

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
                <DropdownButton
                    id="sort-movies"
                    variant="light"
                    title={`Sort by: ${sortLabel}`}
                    onSelect={key => key && changeSort(key)}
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

            <nav aria-label="Movie pages">
                <Pagination className="justify-content-center mt-4">
                    <Pagination.Prev
                        disabled={page === 1 || loading}
                        onClick={() => goToPage(page - 1)}
                    />
                    <Pagination.Item active>{page}</Pagination.Item>
                    <Pagination.Next
                        disabled={!hasNext || loading}
                        onClick={() => goToPage(page + 1)}
                    />
                </Pagination>
            </nav>

        </main>
    );
}

export default Movies;
