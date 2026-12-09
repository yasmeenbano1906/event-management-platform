import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "../../../../../generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";
import { registrationFormSchema } from "@/validations/registration-form";

type RouteContext = {
    params: Promise<{ id: string }>;
};

const DEFAULT_FIELDS = [
    {
        id: "name",
        label: "Full Name",
        type: "SHORT_TEXT",
        placeholder: "Enter your full name",
        required: true,
    },
    {
        id: "email",
        label: "Email Address",
        type: "EMAIL",
        placeholder: "Enter your email",
        required: true,
    },
    {
        id: "phone",
        label: "Phone Number",
        type: "PHONE",
        placeholder: "Enter your phone number",
        required: true,
    },
];

// GET: Retrieve or create the default registration form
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
            },
        });
        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found." },
                { status: 404 }
            );
        }

        const form = await prisma.registrationForm.upsert({
            where: {
                eventId: event.id,
            },
            create: {
                eventId: event.id,
                fields: DEFAULT_FIELDS,
            },
            update: {},
        });
        return NextResponse.json({
            success: true,
            form,
        });
    } catch (error) {
        console.error("Fetch registration form error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch registration form.",
            },
            { status: 500 }
        );
    }
}

// PATCH: Create or update registration form fields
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
        const validation = registrationFormSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid registration form.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }
        const { fields } = validation.data;

        // Field IDs must be unique.
        const fieldIds = fields.map((field) => field.id);

        if (new Set(fieldIds).size !== fieldIds.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Registration field IDs must be unique.",
                },
                { status: 400 }
            );
        }

        // Choice-based fields must have options.
        const invalidOptions = fields.some((field) => {
            const needsOptions = [
                "DROPDOWN",
                "RADIO",
                "CHECKBOX",
            ].includes(field.type);

            return needsOptions && (!field.options || field.options.length === 0);
        });

        if (invalidOptions) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Dropdown, radio and checkbox fields require options.",
                },
                { status: 400 }
            );
        }

        const fieldsJson = JSON.parse(
            JSON.stringify(fields)
        ) as Prisma.InputJsonValue;

        const form = await prisma.registrationForm.upsert({
            where: {
                eventId: event.id,
            },
            create: {
                eventId: event.id,
                fields: fieldsJson,
            },
            update: {
                fields: fieldsJson,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Registration form saved successfully.",
            form,
        });
    } catch (error) {
        console.error("Update registration form error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to save registration form.",
            },
            { status: 500 }
        );
    }
}