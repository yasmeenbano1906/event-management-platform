import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";
import { eventSchema } from "@/validations/event";

export async function POST(request: NextRequest) {
  try {
    // Verify organization session
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }
    // Validate request body
    const body = await request.json();
    const validation = eventSchema.safeParse(body);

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

    const data = validation.data;

    // Generate readable, unique slug
    const baseSlug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "event";

    const slugExists = await prisma.event.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });

    const slug = slugExists
      ? `${baseSlug}-${randomUUID().slice(0, 8)}`
      : baseSlug;

    // Create event under the logged-in organization
    const event = await prisma.event.create({
      data: {
        organizationId: organization.id,

        name: data.name,
        slug,
        description: data.description,
        category: data.category,

        startDate: data.startDate,
        endDate: data.endDate,

        venue: data.venue || null,
        mode: data.mode,

        organizerName: data.organizerName,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,

        registrationStart: data.registrationStart,
        registrationEnd: data.registrationEnd,

        capacity: data.capacity ?? null,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        startDate: true,
        endDate: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully.",
        event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Event creation error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create event." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const events = await prisma.event.findMany({
      where: {
        organizationId: organization.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        startDate: true,
        endDate: true,
        mode: true,
        status: true,
        registrationOpen: true,
        capacity: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      total: events.length,
      events,
    });
  } catch (error) {
    console.error("Fetch events error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch events." },
      { status: 500 }
    );
  }
}