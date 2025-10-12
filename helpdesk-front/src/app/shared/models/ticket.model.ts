import { User } from "./user.model";

export interface TicketModel {
  id: number;
  title: string;
  description: string;
  status: 'open' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_by: User;
  assigned_to: User | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}
