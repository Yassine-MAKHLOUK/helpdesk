<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can view tickets
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return $user->id === $ticket->user_id || 
               $user->id === $ticket->assigned_to ||
               $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent'; 
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Ticket $ticket): bool
    {
        return $user->id === $ticket->user_id || 
               $user->id === $ticket->assigned_to ||
               $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }
}
