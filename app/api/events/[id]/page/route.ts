import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";
import { eventPageSchema } from "@/validations/event-page";
import { Prisma } from "../../../../../generated/prisma/client";

type RouteContext = {
    params: Promise<{ id: string }>;
};

const DEFAULT_SECTIONS = [
    {
        id: "about",
        type: "ABOUT",
        title: "About This Event",
        description: "Learn more about this event.",
        enabled: true,
        content: {},
    },
    {
        id: "schedule",
        type: "SCHEDULE",
        title: "Event Schedule",
        enabled: true,
        content: {},
    },
    {
        id: "speakers",
        type: "SPEAKERS",
        title: "Our Speakers",
        enabled: true,
        content: {},
    },
    {
        id: "sponsors",
        type: "SPONSORS",
        title: "Our Sponsors",
        enabled: true,
        content: {},
    },
    {
        id: "venue",
        type: "VENUE",
        title: "Event Venue",
        enabled: true,
        content: {},
    },
    {
        id: "faq",
        type: "FAQ",
        title: "Frequently Asked Questions",
        enabled: true,
        content: {},
    },
    {
        id: "contact",
        type: "CONTACT",
        title: "Contact Us",
        enabled: true,
        content: {},
    },
];

const DEFAULT_THEME = {
    primaryColor: "#2563EB",
    secondaryColor: "#111827",
    backgroundColor: "#FFFFFF",
    textColor: "#374151",
    fontFamily: "Inter",
};

export async function GET(
    request: Request,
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
            },
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const page = await prisma.eventPage.upsert({
            where: {
                eventId: event.id,
            },
            create: {
                eventId: event.id,
                template: "default",
                sections: DEFAULT_SECTIONS,
                theme: DEFAULT_THEME,
            },
            update: {},
        });

        return NextResponse.json({
            success: true,
            page,
        });
    } catch (error) {
        console.error("Fetch landing page error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch landing page." },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: Request,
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
            },
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const body = await request.json();

        const validation = eventPageSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid landing page data.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { template, sections, theme } = validation.data;

        const sectionsJson = JSON.parse(
            JSON.stringify(sections)
        ) as Prisma.InputJsonValue;

        const page = await prisma.eventPage.upsert({
            where: {
                eventId: event.id,
            },
            create: {
                eventId: event.id,
                template,
                sections: sectionsJson,
                theme,
            },
            update: {
                template,
                sections: sectionsJson,
                theme,
            },
        });


        return NextResponse.json({
            success: true,
            message: "Landing page saved successfully.",
            page,
        });
    } catch (error) {
        console.error("Update landing page error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to save landing page." },
            { status: 500 }
        );
    }
}