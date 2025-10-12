<?php

namespace App\Http\Controllers;

use App\Http\Requests\faq\StoreFAQRequest;
use App\Http\Requests\faq\UpdateFAQRequest;
use App\Http\Resources\FAQResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

use App\Models\FAQ;

class FAQController extends Controller
{
    /**
     * Display a listing of the FAQs.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = FAQ::query();

        // Filter by category if provided
        // if ($request->has('category')) {
        //     $query->category($request->category);
        // }

        // Filter by published status if provided (admin only)
        // if ($request->has('is_published') && auth()->user()?->can('viewUnpublished', FAQ::class)) {
        //     $query->where('is_published', $request->boolean('is_published'));
        // } else {
        //     // For non-admin users, only show published FAQs
        //     $query->published();
        // }

        // Search if query parameter provided
        if ($request->has('search')) {
            $query->search($request->search);
        }

        $faqs = $query->latest()->paginate(20);

        return FAQResource::collection($faqs);
    }

    /**
     * Store a newly created FAQ.
     */
    public function store(StoreFAQRequest $request): JsonResponse
    {
        $faq = FAQ::create($request->validated());

        return response()->json([
            'message' => 'FAQ created successfully',
            'data' => new FAQResource($faq)
        ], Response::HTTP_CREATED);
    }

    /**
     * Display the specified FAQ.
     */
    public function show(FAQ $faq): FAQResource
    {
        // Check if user can view unpublished FAQ
        if (!$faq->is_published && !auth()->user()?->can('viewUnpublished', FAQ::class)) {
            abort(404);
        }

        return new FAQResource($faq);
    }

    /**
     * Update the specified FAQ.
     */
    public function update(UpdateFAQRequest $request, FAQ $faq): JsonResponse
    {
        $faq->update($request->validated());

        return response()->json([
            'message' => 'FAQ updated successfully',
            'data' => new FAQResource($faq->fresh())
        ]);
    }

    /**
     * Remove the specified FAQ.
     */
    public function destroy(FAQ $faq): JsonResponse
    {
        $faq->delete();

        return response()->json([
            'message' => 'FAQ deleted successfully'
        ], Response::HTTP_NO_CONTENT);
    }

    /**
     * Get all FAQ categories.
     */
    public function categories(): JsonResponse
    {
        $categories = FAQ::published()->distinct()->pluck('category')->sort()->values();

        return response()->json([
            'data' => $categories
        ]);
    }

    /**
     * Toggle FAQ published status.
     */
    public function togglePublish(FAQ $faq): JsonResponse
    {

        $faq->update([
            'is_published' => !$faq->is_published
        ]);

        return response()->json([
            'message' => 'FAQ ' . ($faq->is_published ? 'published' : 'unpublished') . ' successfully',
            'data' => new FAQResource($faq)
        ]);
    }
}
