export interface User {
    id: number; 
    name: string; 
    email: string; 
    email_verified_at: string | null;
    role: 'admin' | 'agent' | 'user';
    status: 'accepted' | 'pending' | 'rejected';
}
