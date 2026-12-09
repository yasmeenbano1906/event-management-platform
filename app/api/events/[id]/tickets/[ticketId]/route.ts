import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string; ticketId: string }>;
};

const updateTicketSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    quantity: z.number().int().positive().optional(),
    sortOrder: z.number().int().min(0).optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
});

// PATCH: Update a ticket category
export async function PATCH(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const organization = await getCurrentOrganization();

        if (!organization) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { id, ticketId } = await params;
        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            include: {
                ticketCategories: true,
            },
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        const ticket = event.ticketCategories.find(
            (item) => item.id === ticketId
        );
        if (!ticket) {
            return NextResponse.json(
                { success: false, message: "Ticket category not found." },
                { status: 404 }
            );
        }

        const body = await request.json();
        const validation = updateTicketSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid ticket details.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }
        const changes = validation.data;
        const registered = await prisma.registration.count({
            where: {
                ticketCategoryId: ticketId,
                status: "CONFIRMED",
            },
        });
        if (
            changes.quantity !== undefined &&
            changes.quantity < registered
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Quantity cannot be lower than confirmed registrations.",
                    registered,
                },
                { status: 400 }
            );
        }
        const allocatedQuantity = event.ticketCategories.reduce(
            (total, item) => total + item.quantity,
            0
        );
        const newTotal =
            allocatedQuantity - ticket.quantity +
            (changes.quantity ?? ticket.quantity);

        if (event.capacity !== null && newTotal > event.capacity) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Ticket quantities exceed event capacity.",
                    remainingCapacity: Math.max(
                        0,
                        event.capacity - allocatedQuantity
                    ),
                },
                { status: 400 }
            );
        }

        const updatedTicket = await prisma.ticketCategory.update({
            where: { id: ticketId },
            data: changes,
        });

        return NextResponse.json({
            success: true,
            message: "Ticket category updated successfully.",
            ticket: updatedTicket,
        });
    } catch (error) {
        console.error("Update ticket error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update ticket category." },
            { status: 500 }
        );
    }
}

// DELETE: Delete a ticket category
export async function DELETE(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const organization = await getCurrentOrganization();

        if (!organization) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }
        const { id, ticketId } = await params;
        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            select: { id: true },
        });
        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        const ticket = await prisma.ticketCategory.findFirst({
            where: {
                id: ticketId,
                eventId: id,
            },
            include: {
                _count: {
                    select: {
                        registrations: true,
                    },
                },
            },
        });
        if (!ticket) {
            return NextResponse.json(
                { success: false, message: "Ticket category not found." },
                { status: 404 }
            );
        }
        if (ticket._count.registrations > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cannot delete a ticket category with registrations.",
                },
                { status: 409 }
            );
        }
        await prisma.ticketCategory.delete({
            where: { id: ticketId },
        });

        return NextResponse.json({
            success: true,
            message: "Ticket category deleted successfully.",
        });
    } catch (error) {
        console.error("Delete ticket error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete ticket category." },
            { status: 500 }
        );
    }
}