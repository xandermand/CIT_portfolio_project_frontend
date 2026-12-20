import { useNavigate } from 'react-router-dom';
import { getTokenUserId, logout } from './services/auth';
import './Account.css';

function LogoutButton({ userId }: { userId?: string }) {
    const navigate = useNavigate();

    if (!userId || getTokenUserId() !== String(userId)) return null;

    return (
        <button
            className="logout-button"
            type="button"
            onClick={() => {
                logout();
                navigate('/account');
            }}
        >
            Log out
        </button>
    );
}

export default LogoutButton;
