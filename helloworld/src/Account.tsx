import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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
            <p className="account-message">Loading…</p>
        </main>
    );
}

if (currentUser) {
    return (
        <main className="account-page">
            <div className="account-card">
                <h1>Manage account</h1>

                <p>Username: {currentUser.username}</p>
                <p>Email: {currentUser.email}</p>

                <button
                    type="button"
                    className="account-submit"
                    onClick={() => navigate(`/users/${currentUser.user_id}`)}
                >
                    View profile
                </button>

                <LogoutButton userId={currentUser.user_id} />
            </div>
        </main>
    );
}

    return (
        <main className="account-page">
            <div className="account-card">

                <div className="account-tabs" role="group" aria-label="Account">
                    {(['Log in', 'Register'] as Mode[]).map(name => (
                        <button
                            key={name}
                            type="button"
                            className={`account-tab${mode === name ? ' active' : ''}`}
                            aria-pressed={mode === name}
                            onClick={() => switchMode(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>

                <h1>{mode === 'Log in' ? 'Log in' : 'Create account'}</h1>

                {error && <p className="account-error" role="alert">{error}</p>}

                {mode === 'Log in' ? (
                    <form className="account-form" onSubmit={handleLogin}>
                        <label htmlFor="login-email">Email</label>
                        <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={loginEmail}
                            onChange={event => setLoginEmail(event.target.value)}
                        />

                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
                            value={loginPassword}
                            onChange={event => setLoginPassword(event.target.value)}
                        />

                        <button className="account-submit" type="submit" disabled={busy}>
                            {busy ? 'Logging in…' : 'Log in'}
                        </button>

                        <p className="account-switch">
                            No account yet?{' '}
                            <button type="button" onClick={() => switchMode('Register')}>
                                Register
                            </button>
                        </p>
                    </form>
                ) : (
                    <form className="account-form" onSubmit={handleRegister}>
                        <label htmlFor="register-username">Username</label>
                        <input
                            id="register-username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={event => setUsername(event.target.value)}
                        />

                        <label htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                        />
                        <span className="account-hint">Must end in .com or .dk</span>

                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                        />
                        <span className="account-hint">At least 8 characters</span>

                        <label htmlFor="register-confirm">Confirm password</label>
                        <input
                            id="register-confirm"
                            type="password"
                            autoComplete="new-password"
                            value={confirm}
                            onChange={event => setConfirm(event.target.value)}
                        />

                        <button className="account-submit" type="submit" disabled={busy}>
                            {busy ? 'Creating account…' : 'Create account'}
                        </button>

                        <p className="account-switch">
                            Already have an account?{' '}
                            <button type="button" onClick={() => switchMode('Log in')}>
                                Log in
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </main>
    );
}

export default Account;
