<?php

namespace App\Http\Requests\tickets;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'required|string|min:10',
            'category' => 'required|string|max:100',
            'priority' => 'required|in:low,medium,high,urgent',
            'assigned_to' => 'nullable|exists:users,id',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'The ticket title is required.',
            'description.required' => 'The ticket description is required.',
            'description.min' => 'The description must be at least 10 characters.',
            'priority.in' => 'The selected priority is invalid.',
            'assigned_to.exists' => 'The selected agent does not exist.',
        ];
    }
}
