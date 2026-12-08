import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";

export async function GET() {
    try {
        const organization = await getCurrentOrganization();

        if (!organization) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please log in." },
                { status: 401 }
            );
        }
        const now = new Date();

        const [
            totalEvents,
            publishedEvents,
            draftEvents,
            totalRegistrations,
            upcomingEvents,
            recentRegistrations,
        ] = await Promise.all([
            prisma.event.count({
                where: { organizationId: organization.id },
            }),

            prisma.event.count({
                where: {
                    organizationId: organization.id,
                    status: "PUBLISHED",
                },
            }),

            prisma.event.count({
                where: {
                    organizationId: organization.id,
                    status: "DRAFT",
                },
            }),

            prisma.registration.count({
                where: {
                    event: { organizationId: organization.id },
                    status: "CONFIRMED",
                },
            }),

            prisma.event.count({
                where: {
                    organizationId: organization.id,
                    status: "PUBLISHED",
                    startDate: { gte: now },
                },
            }),

            prisma.registration.findMany({
                where: {
                    event: { organizationId: organization.id },
                },
                select: {
                    id: true,
                    registrationCode: true,
                    name: true,
                    email: true,
                    status: true,
                    createdAt: true,
                    event: {
                        select: { name: true },
                    },
                    ticketCategory: {
                        select: { name: true },
                    },
                },
                orderBy: { createdAt: "desc" },
                take: 5,
            }),
        ]);

        return NextResponse.json({
            success: true,
            dashboard: {
                totalEvents,
                publishedEvents,
                draftEvents,
                totalRegistrations,
                upcomingEvents,
                recentRegistrations,
            },
        });
    } catch (error) {
        console.error("Dashboard API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load dashboard data.",
            },
            { status: 500 }
        );
    }
}