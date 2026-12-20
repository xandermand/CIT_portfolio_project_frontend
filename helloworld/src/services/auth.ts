const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = 'token';

export interface CurrentUser {
    user_id: string;
    username: string;
    email?: string;
}

class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}


export function getToken(): string | null {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

function setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function logout() {
    localStorage.removeItem(TOKEN_KEY);
}

export function getTokenUserId(): string | null {
    const token = getToken();
    if (!token) return null;

    try {
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const data = JSON.parse(atob(payload));
        return data.user_id != null ? String(data.user_id) : null;
    } catch {
        return null;
    }
}


async function authRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, options);

    if (!response.ok) {
        let message = `Request failed: ${response.status}`;
        try {
            const body = await response.json();
            if (body?.error) message = body.error;
        } catch {

        }
        throw new ApiError(message, response.status);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

export async function authenticatedRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getToken();

    if (!token) {
        throw new Error('You must be logged in.');
    }

    return authRequest<T>(endpoint, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${token}`,
            ...(options.body ? JSON_HEADERS : {}),
        },
    });
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export async function login(email: string, password: string): Promise<void> {
    const { token } = await authRequest<{ token: string }>('/users/login', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ email, password }),
    });
    setToken(token);
}

export async function register(username: string, email: string, password: string): Promise<void> {
    await authRequest('/users/register', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ username, email, password }),
    });
}


export async function getCurrentUser(): Promise<CurrentUser | null> {
    const token = getToken();
    if (!token) return null;

    try {
        return await authRequest<CurrentUser>('/users/me', {
            headers: { Authorization: `Bearer ${token}` },
        });
    } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
            logout(); 
            return null;
        }
        throw err; 
    }
}

