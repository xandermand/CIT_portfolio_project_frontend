import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "./services/api";
import LogoutButton from './LogoutButton.tsx';


interface User {
    user_id: string;
    username: string;
}

function UserDetail() {
    const { id } = useParams<{ id: string}>();

    const [user, setUser] = useState<User>();
    const [error, setError] = useState('');

    useEffect(()=>{
        apiRequest<User>(`/users/${id}`)
        .then(data => setUser(data))
        .catch(error => setError(error.message));
    }, [id]);
    return (
        <div>
            <h1>{user?.username}</h1>
            {error && <p>Error: {error}</p>}
            <p>User ID: {user?.user_id}</p>
        </div>
    );
}
export default UserDetail;