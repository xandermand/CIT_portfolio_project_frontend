
import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';
import './People.css';

interface Person {
    nconst: string;
    name: string;
    birthyear: number;
    deathyear: number | null;
    rating: number | null;
}

function People() {
    const [people, setPeople] = useState<Person[]>([]);
    const [error, setError] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [favorites, setFavorites] = useState<string[]>([]);

    useEffect(() => {
        apiRequest<Person[]>('/people?limit=100&offset=0')
            .then(data => setPeople(data))
            .catch(error => setError(error.message));
    }, []);

    const sortedPeople = [...people].sort((a, b) => {
        if (sortBy === 'name') {
            return a.name.localeCompare(b.name);
        }

        if (sortBy === 'birthyear') {
            return a.birthyear - b.birthyear;
        }

        if (sortBy === 'rating') {
            return (b.rating ?? 0) - (a.rating ?? 0);
        }

        return 0;
    });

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
                <label htmlFor="sort-people">Sort By</label>

                <select
                    id="sort-people"
                    value={sortBy}
                    onChange={event => setSortBy(event.target.value)}
                >
                    <option value="name">Name</option>
                    <option value="birthyear">Birth year</option>
                    <option value="rating">Rating</option>
                </select>
            </div>

            {error && <p className="error-message">Error: {error}</p>}

            <div className="people-list">
                {sortedPeople.map(person => (
                    <article className="person-card" key={person.nconst}>

                        <Link
                            className="person-image"
                            to={`/people/${person.nconst}`}
                        >
                            Person Image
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

        </main>
    );
}

export default People;
