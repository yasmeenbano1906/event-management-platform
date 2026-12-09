import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";
import { eventSchema } from "@/validations/event";

type RouteContext = {
    params: Promise<{ id: string }>;
};

const updateSchema = z.object({
    name: z.string().trim().min(3).max(150).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.string().trim().min(2).max(100).optional(),

    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),

    venue: z.string().trim().max(300).nullable().optional(),
    mode: z.enum(["ONLINE", "OFFLINE"]).optional(),

    organizerName: z.string().trim().min(2).max(100).optional(),
    contactEmail: z.string().trim().email().optional(),
    contactPhone: z.string().trim().min(10).max(15).optional(),

    registrationStart: z.coerce.date().nullable().optional(),
    registrationEnd: z.coerce.date().nullable().optional(),

    capacity: z.number().int().positive().nullable().optional(),

    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    registrationOpen: z.boolean().optional(),
});

// GET: Fetch one event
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
            include: {
                _count: {
                    select: {
                        registrations: true,
                    },
                },
                ticketCategories: true,
            },
        });
        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        return NextResponse.json({
            success: true,
            event,
        });
    } catch (error) {
        console.error("Fetch event error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch event." },
            { status: 500 }
        );
    }
}

// PATCH: Update event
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
        const { id } = await params;
        const existingEvent = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
        });
        if (!existingEvent) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        const body = await request.json();
        const validation = updateSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event details.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const changes = validation.data;

        // A landing page must exist before an event can be published.
        if (changes.status === "PUBLISHED") {
            const page = await prisma.eventPage.findUnique({
                where: {
                    eventId: existingEvent.id,
                },
                select: {
                    id: true,
                },
            });

            if (!page) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Create the event landing page before publishing.",
                    },
                    { status: 400 }
                );
            }
        }
        const mergedData = {
            name: changes.name ?? existingEvent.name,
            description: changes.description ?? existingEvent.description,
            category: changes.category ?? existingEvent.category,

            startDate: changes.startDate ?? existingEvent.startDate,
            endDate: changes.endDate ?? existingEvent.endDate,

            venue: changes.venue === undefined
                ? existingEvent.venue ?? undefined
                : changes.venue ?? undefined,

            mode: changes.mode ?? existingEvent.mode,

            organizerName: changes.organizerName ?? existingEvent.organizerName,
            contactEmail: changes.contactEmail ?? existingEvent.contactEmail,
            contactPhone: changes.contactPhone ?? existingEvent.contactPhone,

            registrationStart: changes.registrationStart === undefined
                ? existingEvent.registrationStart ?? undefined
                : changes.registrationStart ?? undefined,

            registrationEnd: changes.registrationEnd === undefined
                ? existingEvent.registrationEnd ?? undefined
                : changes.registrationEnd ?? undefined,

            capacity: changes.capacity === undefined
                ? existingEvent.capacity
                : changes.capacity,
        };

        const finalValidation = eventSchema.safeParse(mergedData);
        if (!finalValidation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event details are invalid.",
                    errors: finalValidation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }
        const updatedEvent = await prisma.event.update({
            where: {
                id: existingEvent.id,
            },
            data: {
                ...finalValidation.data,
                ...(changes.status !== undefined && {
                    status: changes.status,
                }),
                ...(changes.registrationOpen !== undefined && {
                    registrationOpen: changes.registrationOpen,
                }),
            },
        });
        return NextResponse.json({
            success: true,
            message: "Event updated successfully.",
            event: updatedEvent,
        });
    } catch (error) {
        console.error("Update event error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update event." },
            { status: 500 }
        );
    }
}

// DELETE: Delete an event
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
        const { id } = await params;
        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            include: {
                _count: {
                    select: {
                        registrations: true,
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
        if (event._count.registrations > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This event has registrations and cannot be deleted.",
                },
                { status: 409 }
            );
        }
        await prisma.event.delete({
            where: {
                id: event.id,
            },
        });
        return NextResponse.json({
            success: true,
            message: "Event deleted successfully.",
        });
    } catch (error) {
        console.error("Delete event error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete event." },
            { status: 500 }
        );
    }
}