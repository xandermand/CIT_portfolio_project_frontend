import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Nav from 'react-bootstrap/Nav';
import Spinner from 'react-bootstrap/Spinner';
import { getCurrentUser, login, register, type CurrentUser } from './services/auth';
import LogoutButton from './LogoutButton';
import './Account.css';

type Mode = 'Log in' | 'Register';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.(com|dk)$/;

function messageOf(err: unknown): string {
    return err instanceof Error ? err.message : 'Something went wrong';
}

function Account() {
    const navigate = useNavigate();

    const [checking, setChecking] = useState(true);
    const [mode, setMode] = useState<Mode>('Log in');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');

    useEffect(() => {
        let cancelled = false;

        getCurrentUser()
            .then(user => {
                if (cancelled) return;

                setCurrentUser(user);
                setChecking(false);
            })
            .catch(err => {
                if (cancelled) return;
                setError(messageOf(err));
                setChecking(false);
            });

        return () => { cancelled = true; };
    }, []);

    async function goToProfile() {
        const user = await getCurrentUser();
        if (user) {
            navigate(`/users/${user.user_id}`);
        } else {
            setError('Logged in, but your profile could not be loaded.');
        }
    }

    function switchMode(next: Mode) {
        setMode(next);
        setError('');
        setLoginPassword('');
        setPassword('');
        setConfirm('');
    }

    async function handleLogin(event: FormEvent) {
        event.preventDefault();
        setError('');

        if (!loginEmail.trim() || !loginPassword) {
            setError('Enter your email and password.');
            return;
        }

        setBusy(true);
        try {
            await login(loginEmail.trim(), loginPassword);
            await goToProfile();
        } catch (err) {
            setError(messageOf(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleRegister(event: FormEvent) {
        event.preventDefault();
        setError('');

        if (!username.trim()) {
            setError('Choose a username.');
            return;
        }
        if (!EMAIL_REGEX.test(email.trim())) {
            setError('Enter a valid email address ending in .com or .dk.');
            return;
        }
        if (password.length < 8) {
            setError('The password must be at least 8 characters.');
            return;
        }
        if (password !== confirm) {
            setError('The passwords do not match.');
            return;
        }

        setBusy(true);
        try {
            await register(username.trim(), email.trim(), password);
        } catch (err) {
            setError(messageOf(err));
            setBusy(false);
            return;
        }

        try {
            await login(email.trim(), password);
            await goToProfile();
        } catch {
            setMode('Log in');
            setLoginEmail(email.trim());
            setLoginPassword('');
            setError('Account created! Please log in.');
        } finally {
            setBusy(false);
        }
    }

    if (checking) {
        return (
            <main className="account-page">
                <div className="text-center my-5">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading…</span>
                    </Spinner>
                </div>
            </main>
        );
    }

    if (currentUser) {
        return (
            <main className="account-page">
                <Card className="account-card">
                    <Card.Body>
                        <h1 className="h3 mb-3">Manage account</h1>

                        <p className="mb-1"><strong>Username:</strong> {currentUser.username}</p>
                        <p className="mb-3"><strong>Email:</strong> {currentUser.email}</p>

                        <div className="d-flex gap-2">
                            <Button onClick={() => navigate(`/users/${currentUser.user_id}`)}>
                                View profile
                            </Button>

                            
                            <LogoutButton
                                userId={currentUser.user_id}
                                onLogout={() => setCurrentUser(null)}
                            />
                        </div>
                    </Card.Body>
                </Card>
            </main>
        );
    }

    return (
        <main className="account-page">
            <Card className="account-card">
                <Card.Body>

                    <Nav
                        variant="pills"
                        className="mb-3"
                        activeKey={mode}
                        onSelect={key => key && switchMode(key as Mode)}
                    >
                        <Nav.Item>
                            <Nav.Link eventKey="Log in">Log in</Nav.Link>
                        </Nav.Item>
                        <Nav.Item>
                            <Nav.Link eventKey="Register">Register</Nav.Link>
                        </Nav.Item>
                    </Nav>

                    <h1 className="h3 mb-3">{mode === 'Log in' ? 'Log in' : 'Create account'}</h1>

                    {error && <Alert variant="danger">{error}</Alert>}

                    {mode === 'Log in' ? (
                        <Form onSubmit={handleLogin}>
                            <Form.Group className="mb-3" controlId="login-email">
                                <Form.Label>Email</Form.Label>
                                <Form.Control
                                    type="email"
                                    autoComplete="email"
                                    value={loginEmail}
                                    onChange={event => setLoginEmail(event.target.value)}
                                />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="login-password">
                                <Form.Label>Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    autoComplete="current-password"
                                    value={loginPassword}
                                    onChange={event => setLoginPassword(event.target.value)}
                                />
                            </Form.Group>

                            <Button type="submit" className="w-100" disabled={busy}>
                                {busy && <Spinner as="span" animation="border" size="sm" className="me-2" />}
                                {busy ? 'Logging in…' : 'Log in'}
                            </Button>

                            <p className="text-center mt-3 mb-0">
                                No account yet?{' '}
                                <Button
                                    variant="link"
                                    className="p-0 align-baseline"
                                    onClick={() => switchMode('Register')}
                                >
                                    Register
                                </Button>
                            </p>
                        </Form>
                    ) : (
                        <Form onSubmit={handleRegister}>
                            <Form.Group className="mb-3" controlId="register-username">
                                <Form.Label>Username</Form.Label>
                                <Form.Control
                                    type="text"
                                    autoComplete="username"
                                    value={username}
                                    onChange={event => setUsername(event.target.value)}
                                />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="register-email">
                                <Form.Label>Email</Form.Label>
                                <Form.Control
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={event => setEmail(event.target.value)}
                                />
                                <Form.Text muted>Must end in .com or .dk</Form.Text>
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="register-password">
                                <Form.Label>Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={event => setPassword(event.target.value)}
                                />
                                <Form.Text muted>At least 8 characters</Form.Text>
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="register-confirm">
                                <Form.Label>Confirm password</Form.Label>
                                <Form.Control
                                    type="password"
                                    autoComplete="new-password"
                                    value={confirm}
                                    onChange={event => setConfirm(event.target.value)}
                                />
                            </Form.Group>

                            <Button type="submit" className="w-100" disabled={busy}>
                                {busy && <Spinner as="span" animation="border" size="sm" className="me-2" />}
                                {busy ? 'Creating account…' : 'Create account'}
                            </Button>

                            <p className="text-center mt-3 mb-0">
                                Already have an account?{' '}
                                <Button
                                    variant="link"
                                    className="p-0 align-baseline"
                                    onClick={() => switchMode('Log in')}
                                >
                                    Log in
                                </Button>
                            </p>
                        </Form>
                    )}

                </Card.Body>
            </Card>
        </main>
    );
}

export default Account;
