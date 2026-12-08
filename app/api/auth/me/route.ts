import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";

export async function GET() {
    const organization = await getCurrentOrganization();

    if (!organization) {
        return NextResponse.json(
            {
                success: false,
                message: "Unauthorized. Please log in.",
            },
            { status: 401 }
        );
    }

    return NextResponse.json({
        success: true,
        organization,
    });
}