import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "organization_session";

export async function getCurrentOrganization() {
  try {
    const token = (await cookies()).get(COOKIE_NAME)?.value;

    if (!token) return null;
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not configured.");
    }
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] }
    );

    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    const organization = await prisma.organization.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    if (!organization || !organization.isActive) {
      return null;
    }
    if (organization.email !== payload.email) {
      return null;
    }
    return organization;
  } catch {
    return null;
  }
}