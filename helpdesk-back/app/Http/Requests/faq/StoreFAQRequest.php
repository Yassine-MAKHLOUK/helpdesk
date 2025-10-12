<?php

namespace App\Http\Requests\faq;

use Illuminate\Foundation\Http\FormRequest;

class StoreFAQRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorization handled by middleware
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'content' => 'required|string|min:10',
            'category' => 'required|string|max:100',
            'is_published' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'The FAQ title is required.',
            'title.max' => 'The title may not be greater than 255 characters.',
            'content.required' => 'The FAQ content is required.',
            'content.min' => 'The content must be at least 10 characters.',
            'category.required' => 'The FAQ category is required.',
        ];
    }
}
