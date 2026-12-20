import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/db";
import { getSession } from "@/lib/getSession";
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

    let body: unknown = null;
    try {
      const text = await req.text();
      if (text.trim().length > 0) {
        body = JSON.parse(text);
      }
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
        { message: "Forbidden: cannot access another user's settings." },
        { status: 403 }
      );
    }

    await connectDb();
    const setting = await Settings.findOne({ ownerId: sessionUserId }).lean();

    return NextResponse.json(setting);
  } catch (error) {
    console.error("Failed to fetch settings:", error);
    return NextResponse.json(
      { message: "Unable to load settings. Please try again later." },
      { status: 500 }
    );
  }
}
