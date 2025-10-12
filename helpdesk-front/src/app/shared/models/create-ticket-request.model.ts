export interface CreateTicketRequest {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assigned_to?: number | null;
}
