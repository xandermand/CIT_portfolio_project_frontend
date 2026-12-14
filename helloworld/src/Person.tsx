import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { useParams } from 'react-router';

interface Person{
    nconst: string;
    name: string;
    birthyear: number;
    deathyear: number;
    rating: number;
}

function PersonDetail(){
    const { id } = useParams<{ id: string}>();

    const [person, setPerson] = useState<Person>();
    const [error, setError] = useState('');

    useEffect(()=>{
        apiRequest<Person>(`/people/${id}`)
        .then(data => setPerson(data))
        .catch(error => setError(error.message));
    }, [id]);
    return(
        <div>
            <h1>{person?.name}</h1>
            {error && <p>Error: {error}</p>}
            <p>Born: {person?.birthyear}. Dead: {person?.deathyear}</p>
            <p>Rating: {person?.rating != null ? Number(person.rating).toFixed(2): 'N/A'}</p>
        </div>
    );
}
export default PersonDetail;