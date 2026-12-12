import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/validations/auth";
import cloudinary from "@/lib/cloudinary";

async function uploadLogo(file: File): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());

      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "eventflow/organizations",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Logo upload failed."));
            return;
          }

          resolve(result.secure_url);
        }
      );

      stream.end(buffer);
    } catch (error) {
      reject(error);
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const body = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      password: formData.get("password"),
      description: formData.get("description") || undefined,
    };

    const validation = signupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid signup details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password, description } = validation.data;

    const existingOrganization = await prisma.organization.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingOrganization) {
      return NextResponse.json(
        {
          success: false,
          message: "An organization with this email already exists.",
        },
        { status: 409 }
      );
    }

    const logoFile = formData.get("logo");
    let logoUrl: string | null = null;

    if (logoFile && logoFile instanceof File && logoFile.size > 0) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(logoFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only JPG, PNG and WEBP images are allowed.",
          },
          { status: 400 }
        );
      }

      if (logoFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            message: "Logo size must not exceed 5 MB.",
          },
          { status: 400 }
        );
      }

      logoUrl = await uploadLogo(logoFile);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const organization = await prisma.organization.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        description: description || null,
        logo: logoUrl,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logo: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Organization registered successfully.",
        organization,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}