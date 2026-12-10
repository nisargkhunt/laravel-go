export type UserRole = 'admin' | 'user';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface SharedPageProps {
    name?: string;
    status?: string | null;
    auth?: {
        user: User | null;
    };
    flash?: {
        toast?: string;
    };
    [key: string]: unknown;
}
