import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/auth";
import { eventSchema } from "@/validations/event";
import cloudinary from "@/lib/cloudinary";

async function uploadBanner(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "eventflow/events",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Banner upload failed."));
            return;
          }

          resolve(result.secure_url);
        }
      )
      .end(buffer);
  });
}

export async function POST(request: NextRequest) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown>;
    let bannerFile: File | null = null;

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      body = {
        name: formData.get("name"),
        description: formData.get("description"),
        category: formData.get("category"),
        startDate: formData.get("startDate"),
        endDate: formData.get("endDate"),
        venue: formData.get("venue") || undefined,
        mode: formData.get("mode"),
        organizerName: formData.get("organizerName"),
        contactEmail: formData.get("contactEmail"),
        contactPhone: formData.get("contactPhone"),
        registrationStart:
          formData.get("registrationStart") || undefined,
        registrationEnd:
          formData.get("registrationEnd") || undefined,
        capacity: formData.get("capacity")
          ? Number(formData.get("capacity"))
          : null,
      };

      const banner = formData.get("banner");

      if (banner instanceof File && banner.size > 0) {
        bannerFile = banner;
      } else if (banner !== null && typeof banner !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid banner file." },
          { status: 400 }
        );
      }
    } else {
      body = await request.json();
    }

    // Validate event details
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

    // Validate banner
    if (bannerFile) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(bannerFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Banner must be JPG, PNG, or WEBP.",
          },
          { status: 400 }
        );
      }

      if (bannerFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            message: "Banner size must not exceed 5 MB.",
          },
          { status: 400 }
        );
      }
    }

    const data = validation.data;

    // Upload banner to Cloudinary
    let bannerUrl: string | null = null;

    if (bannerFile) {
      bannerUrl = await uploadBanner(bannerFile);
    }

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

    // Create event under logged-in organization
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
        banner: bannerUrl,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        banner: true,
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