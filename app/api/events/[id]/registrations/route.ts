import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};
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
        const searchParams = request.nextUrl.searchParams;
        const search = searchParams.get("search")?.trim() || "";
        const ticketCategoryId =
            searchParams.get("ticketCategoryId") || "";
        const status = searchParams.get("status") || "";

        const page = Math.max(
            1,
            Number(searchParams.get("page")) || 1
        );
        const limit = Math.min(
            50,
            Math.max(1, Number(searchParams.get("limit")) || 10)
        );
        if (
            status &&
            !["CONFIRMED", "CANCELLED"].includes(status)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid registration status." },
                { status: 400 }
            );
        }
        const event = await prisma.event.findFirst({
            where: {
                id,
                organizationId: organization.id,
            },
            select: {
                id: true,
                name: true,
                capacity: true,
            },
        });
        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        const registrationWhere = {
            eventId: event.id,
            ...(status && {
                status: status as "CONFIRMED" | "CANCELLED",
            }),
            ...(ticketCategoryId && {
                ticketCategoryId,
            }),
            ...(search && {
                OR: [
                    {
                        name: {
                            contains: search,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        email: {
                            contains: search,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        registrationCode: {
                            contains: search,
                            mode: "insensitive" as const,
                        },
                    },
                ],
            }),
        };
        const [
            totalRegistrations,
            confirmedRegistrations,
            cancelledRegistrations,
            filteredTotal,
            registrations,
            ticketCategories,
        ] = await Promise.all([
            prisma.registration.count({
                where: { eventId: event.id },
            }),

            prisma.registration.count({
                where: {
                    eventId: event.id,
                    status: "CONFIRMED",
                },
            }),
            prisma.registration.count({
                where: {
                    eventId: event.id,
                    status: "CANCELLED",
                },
            }),
            prisma.registration.count({
                where: registrationWhere,
            }),
            prisma.registration.findMany({
                where: registrationWhere,
                orderBy: {
                    createdAt: "desc",
                },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    registrationCode: true,
                    name: true,
                    email: true,
                    phone: true,
                    answers: true,
                    status: true,
                    createdAt: true,
                    ticketCategory: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            }),
            prisma.ticketCategory.findMany({
                where: {
                    eventId: event.id,
                },
                orderBy: {
                    sortOrder: "asc",
                },
                select: {
                    id: true,
                    name: true,
                    quantity: true,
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
            }),
        ]);
        const ticketStats = ticketCategories.map((ticket) => ({
            id: ticket.id,
            name: ticket.name,
            quantity: ticket.quantity,
            registered: ticket._count.registrations,
            remaining: Math.max(
                0,
                ticket.quantity - ticket._count.registrations
            ),
        }));

        const totalPages = Math.ceil(filteredTotal / limit);
        return NextResponse.json({
            success: true,

            event: {
                id: event.id,
                name: event.name,
            },

            statistics: {
                totalRegistrations,
                confirmedRegistrations,
                cancelledRegistrations,
                eventCapacity: event.capacity,
                remainingSeats:
                    event.capacity === null
                        ? null
                        : Math.max(
                            0,
                            event.capacity - confirmedRegistrations
                        ),
            },
            ticketStats,
            registrations,
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages,
            },
        });
    } catch (error) {
        console.error("Fetch registrations error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch registrations.",
            },
            { status: 500 }
        );
    }
}