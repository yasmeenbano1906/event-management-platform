import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { Prisma } from "@/../generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { publicRegistrationSchema } from "@/validations/public-registration";
import { sendRegistrationConfirmation } from "@/lib/email";

type RouteContext = {
    params: Promise<{ slug: string }>;
};

export async function POST(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const { slug } = await params;

        const body = await request.json();
        const validation = publicRegistrationSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid registration details.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }
        const { ticketCategoryId, name, email, phone, answers } =
            validation.data;

        const event = await prisma.event.findUnique({
            where: { slug },
            include: {
                registrationForm: true,
                ticketCategories: true,
            },
        });
        if (!event || event.status !== "PUBLISHED") {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const now = new Date();
        if (!event.registrationOpen) {
            return NextResponse.json(
                { success: false, message: "Registration is closed." },
                { status: 400 }
            );
        }
        if (event.registrationStart && now < event.registrationStart) {
            return NextResponse.json(
                { success: false, message: "Registration has not started." },
                { status: 400 }
            );
        }
        if (event.registrationEnd && now > event.registrationEnd) {
            return NextResponse.json(
                { success: false, message: "Registration deadline has passed." },
                { status: 400 }
            );
        }
        const ticket = event.ticketCategories.find(
            (item) => item.id === ticketCategoryId
        );
        if (!ticket) {
            return NextResponse.json(
                { success: false, message: "Invalid ticket category." },
                { status: 400 }
            );
        }
        const fields = Array.isArray(event.registrationForm?.fields)
            ? event.registrationForm.fields as {
                id: string;
                label: string;
                type: string;
                required: boolean;
                options?: string[];
            }[]
            : [];

        // Reject answers for fields that do not exist.
        const allowedFieldIds = new Set(fields.map((field) => field.id));

        for (const answerId of Object.keys(answers)) {
            if (!allowedFieldIds.has(answerId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `Unknown registration field: ${answerId}`,
                    },
                    { status: 400 }
                );
            }
        }
        // Validate every configured field.
        for (const field of fields) {
            if (field.label.trim().toLowerCase() === "ticket category") {
                continue;
            }
            const value = answers[field.id];

            const isEmpty =
                value === undefined ||
                value === null ||
                (typeof value === "string" && value.trim() === "") ||
                (Array.isArray(value) && value.length === 0);
            if (field.required && isEmpty) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field.label} is required.`,
                    },
                    { status: 400 }
                );
            }
            if (isEmpty) continue;

            switch (field.type) {
                case "SHORT_TEXT":
                case "LONG_TEXT":
                    if (typeof value !== "string") {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be text.` },
                            { status: 400 }
                        );
                    }
                    break;
                case "EMAIL":
                    if (
                        typeof value !== "string" ||
                        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                    ) {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid email.` },
                            { status: 400 }
                        );
                    }
                    break;
                case "PHONE":
                    if (
                        typeof value !== "string" ||
                        !/^\+?[0-9\s()-]{7,20}$/.test(value)
                    ) {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid phone number.` },
                            { status: 400 }
                        );
                    }
                    break;
                case "NUMBER":
                    if (
                        typeof value !== "number" ||
                        !Number.isFinite(value)
                    ) {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid number.` },
                            { status: 400 }
                        );
                    }
                    break;
                case "DATE": {
                    if (typeof value !== "string") {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid date.` },
                            { status: 400 }
                        );
                    }

                    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

                    if (!match) {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid date.` },
                            { status: 400 }
                        );
                    }

                    const year = Number(match[1]);
                    const month = Number(match[2]);
                    const day = Number(match[3]);

                    const date = new Date(Date.UTC(year, month - 1, day));

                    const isValid =
                        date.getUTCFullYear() === year &&
                        date.getUTCMonth() === month - 1 &&
                        date.getUTCDate() === day;

                    if (!isValid) {
                        return NextResponse.json(
                            { success: false, message: `${field.label} must be a valid date.` },
                            { status: 400 }
                        );
                    }

                    break;
                }

                case "DROPDOWN":
                case "RADIO":
                    if (
                        typeof value !== "string" ||
                        !field.options?.includes(value)
                    ) {
                        return NextResponse.json(
                            { success: false, message: `Invalid option for ${field.label}.` },
                            { status: 400 }
                        );
                    }
                    break;

                case "CHECKBOX":
                    if (
                        !Array.isArray(value) ||
                        !value.every(
                            (item) =>
                                typeof item === "string" &&
                                field.options?.includes(item)
                        )
                    ) {
                        return NextResponse.json(
                            { success: false, message: `Invalid selection for ${field.label}.` },
                            { status: 400 }
                        );
                    }
                    break;
            }
        }
        const registration = await prisma.$transaction(
            async (tx) => {
                const existing = await tx.registration.findUnique({
                    where: {
                        eventId_email: {
                            eventId: event.id,
                            email,
                        },
                    },
                });
                if (existing) {
                    throw new Error("DUPLICATE_REGISTRATION");
                }
                const currentTicket = await tx.ticketCategory.findUnique({
                    where: { id: ticketCategoryId },
                });
                if (!currentTicket || currentTicket.eventId !== event.id) {
                    throw new Error("INVALID_TICKET");
                }
                const registered = await tx.registration.count({
                    where: {
                        ticketCategoryId,
                        status: "CONFIRMED",
                    },
                });
                if (registered >= currentTicket.quantity) {
                    throw new Error("TICKET_FULL");
                }
                const totalRegistered = await tx.registration.count({
                    where: {
                        eventId: event.id,
                        status: "CONFIRMED",
                    },
                });
                if (
                    event.capacity !== null &&
                    totalRegistered >= event.capacity
                ) {
                    throw new Error("EVENT_FULL");
                }
                const registrationCode =
                    `EVT-${randomBytes(4).toString("hex").toUpperCase()}`;

                return tx.registration.create({
                    data: {
                        registrationCode,
                        eventId: event.id,
                        ticketCategoryId,
                        name,
                        email,
                        phone,
                        answers: JSON.parse(
                            JSON.stringify(answers)
                        ) as Prisma.InputJsonValue,
                    },
                    select: {
                        id: true,
                        registrationCode: true,
                        name: true,
                        email: true,
                        createdAt: true,
                        ticketCategory: {
                            select: { name: true },
                        },
                    },
                });
            },
            {
                isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            }
        );
        let emailSent = false;

        try {
            await sendRegistrationConfirmation({
                name: registration.name,
                email: registration.email,
                eventName: event.name,
                eventDate: event.startDate.toLocaleDateString("en-IN", {
                    dateStyle: "long",
                    timeZone: "Asia/Kolkata",
                }),
                registrationCode: registration.registrationCode,
                ticketCategory: registration.ticketCategory.name,
            });

            emailSent = true;
        } catch (emailError) {
            console.error("Registration confirmation email failed:", emailError);
        }

        return NextResponse.json(
            {
                success: true,
                message: "Registration completed successfully.",
                registration,
                emailSent,
            },
            { status: 201 }
        );
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "DUPLICATE_REGISTRATION") {
                return NextResponse.json(
                    { success: false, message: "You are already registered for this event." },
                    { status: 409 }
                );
            }
            if (error.message === "TICKET_FULL") {
                return NextResponse.json(
                    { success: false, message: "This ticket category is sold out." },
                    { status: 409 }
                );
            }
            if (error.message === "EVENT_FULL") {
                return NextResponse.json(
                    { success: false, message: "This event is fully booked." },
                    { status: 409 }
                );
            }
            if (error.message === "INVALID_TICKET") {
                return NextResponse.json(
                    { success: false, message: "Invalid ticket category." },
                    { status: 400 }
                );
            }
        }

        console.error("Public registration error:", error);
        return NextResponse.json(
            { success: false, message: "Registration failed. Please try again." },
            { status: 500 }
        );
    }
}
function zodEmailIsValid(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}