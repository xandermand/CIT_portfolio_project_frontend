import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from './services/api';


interface User{
    user_id: string;
    username: string;
}

function Users(){
    const [users, setUsers] = useState<User[]>([]);
    const [error, setError] = useState('');
    useEffect(()=>{
        apiRequest<User[]>('/users?limit=100&offset=0')
        .then(data => setUsers(data))
        .catch(error => setError(error.message));
      }, []);
    return (
        <div>
            <h1>User List</h1>
            {error && <p>Error: {error}</p>}
            {users.map(user => (
                <div key={user.user_id}>
                    <Link to={`/users/${user.user_id}`}>
                        <h3>{user.username}</h3>
                    </Link>
                    <h1>{user?.username}</h1>
                </div>
            ))}
        </div>
    );
}
export default Users;