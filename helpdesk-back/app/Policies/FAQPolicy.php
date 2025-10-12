<?php

namespace App\Policies;

use App\Models\FAQ;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class FAQPolicy
{
   /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true; // Everyone can view FAQs
    }

    /**
     * Determine whether the user can view unpublished FAQs.
     */
    public function viewUnpublished(User $user): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, FAQ $faq): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, FAQ $faq): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }

    /**
     * Determine whether the user can publish/unpublish the model.
     */
    public function publish(User $user, FAQ $faq): bool
    {
        return $user->getRoleNames()->first() === 'admin' || 
               $user->getRoleNames()->first() === 'agent';
    }
}
