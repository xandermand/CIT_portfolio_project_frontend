
import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';

interface Movie {
    tconst: string;
    title: string;
    titleType: string;
    released: string;
    poster: string;
}

function App() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest<Movie[]>('/movies?limit=10&offset=0')
            .then(data => setMovies(data))
            .catch(error => setError(error.message));
    }, []);
    return (
        <div>
            <h1>MovieList</h1>
            {error && <p>Error: {error}</p>}
            {movies.map(movie => (
                <div key={movie.tconst}>
                    <h3>{movie.title}</h3>
                    <p>{movie.released}</p>
                    <p>{movie.titleType}</p>
                </div>
            ))}
        </div>
    );
}
export default App;
