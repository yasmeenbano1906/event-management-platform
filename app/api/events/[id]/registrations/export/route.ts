import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

function escapeCsv(value: unknown): string {
    const text =
        value === null || value === undefined
            ? ""
            : typeof value === "object"
                ? JSON.stringify(value)
                : String(value);

    return `"${text.replace(/"/g, '""')}"`;
}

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
                name: true,
            },
        });
        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }
        const registrations = await prisma.registration.findMany({
            where: {
                eventId: event.id,
            },
            include: {
                ticketCategory: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        const headers = [
            "Registration Code",
            "Name",
            "Email",
            "Phone",
            "Ticket Category",
            "Status",
            "Registration Date",
            "Custom Answers",
        ];
        const rows = registrations.map((registration) => [
            registration.registrationCode,
            registration.name,
            registration.email,
            registration.phone,
            registration.ticketCategory.name,
            registration.status,
            registration.createdAt.toISOString(),
            registration.answers,
        ]);
        const csv = [
            headers.map(escapeCsv).join(","),
            ...rows.map((row) => row.map(escapeCsv).join(",")),
        ].join("\r\n");

        const filename = `registrations-${event.id}.csv`;
        return new NextResponse(`\uFEFF${csv}`, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="${filename}"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Registration CSV export error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to export registrations." },
            { status: 500 }
        );
    }
}