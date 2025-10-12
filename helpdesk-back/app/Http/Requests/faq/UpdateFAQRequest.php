<?php

namespace App\Http\Requests\faq;

use Illuminate\Foundation\Http\FormRequest;

class UpdateFAQRequest extends FormRequest
{
     public function authorize(): bool
    {
        return true; // Authorization handled by middleware
    }

    public function rules(): array
    {
        return [
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string|min:10',
            'category' => 'sometimes|string|max:100',
            'is_published' => 'boolean',
        ];
    }
}
