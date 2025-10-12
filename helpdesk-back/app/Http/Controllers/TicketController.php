<?php

namespace App\Http\Controllers;

use App\Http\Requests\tickets\StoreTicketRequest;
use App\Http\Requests\tickets\UpdateTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class TicketController extends Controller
{
    /**
     * Display a listing of the tickets.
     */
    public function index(): AnonymousResourceCollection
    {
        $tickets = Ticket::with(['user', 'assignedAgent'])
            ->latest()
            ->paginate(6);

        return TicketResource::collection($tickets);
    }
    /**
     * Display a listing of the tickets.
     */
    public function myTickets(): AnonymousResourceCollection
    {
        $tickets = Ticket::with(['user', 'assignedAgent'])
            ->where('user_id', auth()->id())
            ->latest()
            ->paginate(6);

        return TicketResource::collection($tickets);
    }

    /**
     * Store a newly created ticket.
     */
    public function store(StoreTicketRequest $request): JsonResponse
    {
        $ticket = Ticket::create([
            ...$request->validated(),
            'user_id' => auth()->id(),
        ]);

        return response()->json([
            'message' => 'Ticket created successfully',
            'data' => new TicketResource($ticket->load(['user', 'assignedAgent']))
        ], Response::HTTP_CREATED);
    }

    /**
     * Display the specified ticket.
     */
    public function show(Ticket $ticket): TicketResource
    {
        $ticket->load(['user', 'assignedAgent']);
        return new TicketResource($ticket);
    }

    public function showMyTicket($id)
    {
        $ticket = Ticket::with(['user', 'assignedAgent'])
            ->where('user_id', auth()->id())
            ->findOrFail($id);

        return new TicketResource($ticket);
    }

    /**
     * Update the specified ticket.
     */
    public function update(UpdateTicketRequest $request, Ticket $ticket): JsonResponse
    {
        $ticket->update($request->validated());

        return response()->json([
            'message' => 'Ticket updated successfully',
            'data' => new TicketResource($ticket->fresh(['user', 'assignedAgent']))
        ]);
    }

    /**
     * Remove the specified ticket.
     */
    public function destroy(Ticket $ticket): JsonResponse
    {

        $ticket->delete();

        return response()->json([
            'message' => 'Ticket deleted successfully'
        ]);
    }
}
