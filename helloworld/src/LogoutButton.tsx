import { useNavigate } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import { getTokenUserId, logout } from './services/auth';

interface LogoutButtonProps {
    userId?: string;
    onLogout?: () => void;
}

function LogoutButton({ userId, onLogout }: LogoutButtonProps) {
    const navigate = useNavigate();

    if (!userId || getTokenUserId() !== String(userId)) return null;

    return (
        <Button
            variant="outline-secondary"
            onClick={() => {
                logout();
                if (onLogout) {
                    onLogout();
                } else {
                    navigate('/account');
                }
            }}
        >
            Log out
        </Button>
    );
}

export default LogoutButton;
