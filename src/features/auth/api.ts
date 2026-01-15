import http from "@/lib/httpClient";
import { User } from "@/lib/storage";

interface LoginResponse {
    success: boolean;
    data: {
        access_token: string;
        refresh_token: string;
        token_type: string;
        expires_in: number;
        user: User;
    };
    message: string;
}

export async function login(username: string, password: string) {
    const response = await http.post<LoginResponse>('/auth/login', { username, password });
    return response.data;
}
