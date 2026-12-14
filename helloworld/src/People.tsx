import { useEffect, useState } from 'react';
import { apiRequest } from './services/api';
import { Link } from 'react-router-dom';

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
  useEffect(()=>{
    apiRequest<Person[]>('/people?limit=100&offset=0')
    .then(data => setPeople(data))
    .catch(error => setError(error.message));
  }, []);
  return (
    <div>
      <h1>People List</h1>
      {error && <p>Error: {error}</p>}
      {people.map(person => (
        <div key={person.nconst}>
          <Link to={`/people/${person.nconst}`}>
            <h3>{person.name}</h3>
            <p>Born: {person.birthyear}. Dead: {person.deathyear}</p>
            <p>Rating: {person.rating != null ? Number(person.rating).toFixed(2): 'N/A'}</p>
          </Link>
        </div>
      ))}
    </div>
  );
}
export default People;