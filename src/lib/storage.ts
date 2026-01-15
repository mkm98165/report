export interface User {
    id?: number | string;
    username: string;
    role: string;
    email?: string;
    [key: string]: any;
}

const ACCESS_KEY = 'fabtrack_access_token';
const REFRESH_KEY = 'fabtrack_refresh_token';
const USER_KEY = 'fabtrack_user';

export const setToken = (accessToken: string, refreshToken?: string) => {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
};

export const getAccessToken = (): string | null => {
    return localStorage.getItem(ACCESS_KEY);
};

export const getRefreshToken = (): string | null => {
    return localStorage.getItem(REFRESH_KEY);
};

export const setUser = (user: User) => {
    try {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (err) {
        console.warn('Failed to serialize user for storage', err);
    }
};

export const getUser = (): User | null => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as User;
    } catch (err) {
        console.warn('Failed to parse user from storage', err);
        return null;
    }
};

export const clearTokens = () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
};
