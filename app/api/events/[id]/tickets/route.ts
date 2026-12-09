import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

const ticketSchema = z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(500).optional(),
    quantity: z.number().int().positive(),
    sortOrder: z.number().int().min(0).optional(),
});

// GET: Fetch ticket categories
export async function GET(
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
        const { id } = await params;

        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            select: {
                id: true,
                capacity: true,
                ticketCategories: {
                    orderBy: { sortOrder: "asc" },
                    include: {
                        _count: {
                            select: {
                                registrations: {
                                    where: { status: "CONFIRMED" },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const tickets = event.ticketCategories.map((ticket) => ({
            id: ticket.id,
            name: ticket.name,
            description: ticket.description,
            quantity: ticket.quantity,
            sortOrder: ticket.sortOrder,
            registered: ticket._count.registrations,
            remaining: Math.max(
                0,
                ticket.quantity - ticket._count.registrations
            ),
        }));

        return NextResponse.json({
            success: true,
            tickets,
            eventCapacity: event.capacity,
        });
    } catch (error) {
        console.error("Fetch tickets error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch ticket categories." },
            { status: 500 }
        );
    }
}

// POST: Create a ticket category
export async function POST(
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
        const { id } = await params;

        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            select: {
                id: true,
                capacity: true,
                ticketCategories: {
                    select: {
                        quantity: true,
                    },
                },
            },
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const body = await request.json();
        const validation = ticketSchema.safeParse(body);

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

        const { name, description, quantity, sortOrder } = validation.data;
        const allocatedQuantity = event.ticketCategories.reduce(
            (total, ticket) => total + ticket.quantity,
            0
        );

        if (
            event.capacity !== null &&
            allocatedQuantity + quantity > event.capacity
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Ticket quantities exceed the event capacity.",
                    remainingCapacity: Math.max(
                        0,
                        event.capacity - allocatedQuantity
                    ),
                },
                { status: 400 }
            );
        }

        const ticket = await prisma.ticketCategory.create({
            data: {
                eventId: event.id,
                name,
                description,
                quantity,
                sortOrder: sortOrder ?? 0,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Ticket category created successfully.",
                ticket,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create ticket error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create ticket category." },
            { status: 500 }
        );
    }
}