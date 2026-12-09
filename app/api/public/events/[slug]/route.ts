import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
    params: Promise<{ slug: string }>;
};

export async function GET(
    request: Request,
    { params }: RouteContext
) {
    try {
        const { slug } = await params;
        const event = await prisma.event.findFirst({
            where: {
                slug,
                status: "PUBLISHED",
            },
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
                category: true,
                startDate: true,
                endDate: true,
                venue: true,
                mode: true,
                organizerName: true,
                contactEmail: true,
                contactPhone: true,
                banner: true,
                logo: true,
                registrationStart: true,
                registrationEnd: true,
                capacity: true,
                registrationOpen: true,

                page: true,
                registrationForm: true,

                ticketCategories: {
                    orderBy: {
                        sortOrder: "asc",
                    },
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        quantity: true,
                        sortOrder: true,
                        _count: {
                            select: {
                                registrations: {
                                    where: {
                                        status: "CONFIRMED",
                                    },
                                },
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        registrations: {
                            where: {
                                status: "CONFIRMED",
                            },
                        },
                    },
                },
            },
        });
        if (!event) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event not found.",
                },
                { status: 404 }
            );
        }

        const now = new Date();

        const registrationStarted =
            !event.registrationStart ||
            now >= event.registrationStart;
        const registrationNotExpired =
            !event.registrationEnd ||
            now <= event.registrationEnd;

        const totalRegistrations = event._count.registrations;

        const capacityRemaining =
            event.capacity === null
                ? null
                : Math.max(0, event.capacity - totalRegistrations);
        const registrationAvailable =
            event.registrationOpen &&
            registrationStarted &&
            registrationNotExpired &&
            (capacityRemaining === null || capacityRemaining > 0);
        const ticketCategories = event.ticketCategories.map((ticket) => {
            const registered = ticket._count.registrations;
            const remaining = Math.max(0, ticket.quantity - registered);
            return {
                id: ticket.id,
                name: ticket.name,
                description: ticket.description,
                quantity: ticket.quantity,
                remaining,
                available: registrationAvailable && remaining > 0,
            };
        });
        return NextResponse.json({
            success: true,
            event: {
                ...event,
                _count: undefined,
                ticketCategories,
            },
            registration: {
                available: registrationAvailable,
                totalRegistrations,
                capacityRemaining,
            },
        });
    } catch (error) {
        console.error("Public event fetch error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch event.",
            },
            { status: 500 }
        );
    }
}