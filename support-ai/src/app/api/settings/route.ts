import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/db";
import { getSession } from "@/lib/getSession";
import { validateSettingsInput } from "@/lib/validation";
import Settings from "@/model/settings.model";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const sessionUserId = session?.user?.id;

    if (!sessionUserId) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      body &&
      typeof body === "object" &&
      "ownerId" in body &&
      typeof (body as { ownerId?: unknown }).ownerId === "string" &&
      (body as { ownerId: string }).ownerId.trim() !== "" &&
      (body as { ownerId: string }).ownerId.trim() !== sessionUserId
    ) {
      return NextResponse.json(
        { message: "Forbidden: cannot modify another user's settings." },
        { status: 403 }
      );
    }

    const validation = validateSettingsInput(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error, fieldErrors: validation.fieldErrors },
        { status: 400 }
      );
    }

    await connectDb();
    const settings = await Settings.findOneAndUpdate(
      { ownerId: sessionUserId },
      {
        $set: {
          ownerId: sessionUserId,
          businessName: validation.data.businessName,
          supportEmail: validation.data.supportEmail,
          knowledge: validation.data.knowledge,
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Failed to save settings:", error);
    return NextResponse.json(
      { message: "Unable to save settings. Please try again later." },
      { status: 500 }
    );
  }
}
