import { useEffect, useRef, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';
import './People.css';
import Pagination from 'react-bootstrap/Pagination';
import Alert from 'react-bootstrap/Alert';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

interface Person {
    nconst: string;
    name: string;
    birthyear: number | null;
    deathyear: number | null;
    rating: number | null;
}
interface TMDBPerson {
    profile_path: string | null;
}

interface TMDBFindResponse {
    person_results: TMDBPerson[];
}

const PAGE_SIZE = 20;

const SORT_OPTIONS = [
    { value: 'name', label: 'Name' },
    { value: 'birthyear', label: 'Birth year' },
    { value: 'rating', label: 'Rating' },
];

function People() {
    const [people, setPeople] = useState<Person[]>([]);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('rating');
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loadedKey, setLoadedKey] = useState('');
    const [favorites, setFavorites] = useState<string[]>([]);
    const [personImages, setPersonImages] = useState<Record<string, string>>({});

    const triedImages = useRef<Set<string>>(new Set());

    const loading = loadedKey !== `${sortBy}:${page}`;

    const sortLabel = SORT_OPTIONS.find(option => option.value === sortBy)?.label;

    useEffect(() => {
        let cancelled = false;
        const key = `${sortBy}:${page}`;
        const offset = (page - 1) * PAGE_SIZE;

        apiRequest<Person[]>(`/people?limit=${PAGE_SIZE + 1}&offset=${offset}&orderBy=${sortBy}`)
            .then(data => {
                if (cancelled) return;
                setPeople(data.slice(0, PAGE_SIZE));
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

    useEffect(() => {
        const apiKey = import.meta.env.VITE_TMDB_API_KEY;

        const missing = people.filter(person => !triedImages.current.has(person.nconst));
        if (missing.length === 0) {
            return;
        }
        missing.forEach(person => triedImages.current.add(person.nconst));

        async function loadPersonImages() {
            const images: Record<string, string> = {};

            await Promise.all(
                missing.map(async person => {
                    try {
                        const response = await fetch(
                            `https://api.themoviedb.org/3/find/${person.nconst}?external_source=imdb_id&api_key=${apiKey}`
                        );

                        if (!response.ok) {
                            return;
                        }

                        const data: TMDBFindResponse = await response.json();

                        if (data.person_results.length > 0) {
                            const profilePath = data.person_results[0].profile_path;

                            if (profilePath) {
                                images[person.nconst] =
                                    `https://image.tmdb.org/t/p/w185${profilePath}`;
                            }
                        }
                    } catch (error) {
                        console.error(`Could not load image for ${person.name}`, error);
                    }
                })
            );

            setPersonImages(current => ({ ...current, ...images }));
        }

        loadPersonImages();
    }, [people]);

    function changeSort(value: string) {
        setSortBy(value);
        setPage(1);
    }

    function goToPage(next: number) {
        setPage(next);
        window.scrollTo({ top: 0 });
    }

    function toggleFavorite(nconst: string) {
        if (favorites.includes(nconst)) {
            setFavorites(favorites.filter(id => id !== nconst));
        } else {
            setFavorites([...favorites, nconst]);
        }
    }

    return (
        <main className="people-section">

            <div className="people-toolbar">
                <DropdownButton
                    id="sort-people"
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
            <div className="people-list">
                {people.map(person => (
                    <article className="person-card" key={person.nconst}>

                        <Link
                            className="person-image"
                            to={`/people/${person.nconst}`}
                        >
                            {personImages[person.nconst] ? (
                                <img
                                    src={personImages[person.nconst]}
                                    alt={`${person.name} profile`}
                                />
                            ) : (
                                'No image'
                            )}
                        </Link>

                        <div className="person-details">
                            <Link
                                className="person-name"
                                to={`/people/${person.nconst}`}
                            >
                                {person.name}
                            </Link>

                            <div className="person-information">
                                <div className="person-basic-information">
                                    <span>Profession: —</span>
                                    <span>Birth year: {person.birthyear ?? 'Unknown'}</span>
                                    <span>Death year: {person.deathyear ?? '—'}</span>
                                </div>

                                <span>Rating: {person.rating != null ? Number(person.rating).toFixed(2) : '—'}</span>
                            </div>
                        </div>

                        <button
                            className="favorite-button"
                            type="button"
                            onClick={() => toggleFavorite(person.nconst)}
                        >
                            {favorites.includes(person.nconst)
                                ? 'Remove favorite'
                                : 'Add to favorites'}
                        </button>

                    </article>
                ))}
            </div>

            <nav aria-label="People pages">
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

export default People;
