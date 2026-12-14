import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { data, useParams } from 'react-router-dom';

interface Movie {
    tconst: string;
    title: string;
    titleType: string;
    released: string;
    poster: string;
}

function MovieDetail() {
    const { id } = useParams<{ id: string}>();

    const [movie, setMovie] = useState<Movie>();
    const [error, setError] = useState('');

    useEffect(()=>{
        apiRequest<Movie>(`/movies/${id}`)
        .then(data => setMovie(data))
        .catch(error => setError(error.message));
    }, [id]);
    return (
        <div>
            {error && <p>Error: {error}</p>}
            <h1>{movie?.title}</h1>
            <p>Released: {movie?.released}</p>
            <p>{movie?.titleType}</p>
        </div>
    )
}