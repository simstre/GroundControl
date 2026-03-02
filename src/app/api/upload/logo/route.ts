import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { writeFile, unlink } from "fs/promises";
import path from "path";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/svg+xml",
  "image/webp",
]);
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { activeClubId: true },
    });
    if (!user?.activeClubId) {
      return NextResponse.json({ error: "No active club" }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Allowed: PNG, JPG, SVG, WebP" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 2MB" },
        { status: 400 }
      );
    }

    // Determine file extension from MIME type
    const extMap: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/svg+xml": "svg",
      "image/webp": "webp",
    };
    const ext = extMap[file.type];
    const filename = `${user.activeClubId}-${Date.now()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "logos");
    const filePath = path.join(uploadDir, filename);

    // Delete old logo file if it exists
    const club = await prisma.club.findUnique({
      where: { id: user.activeClubId },
      select: { logoUrl: true },
    });
    if (club?.logoUrl?.startsWith("/uploads/logos/")) {
      const oldPath = path.join(process.cwd(), "public", club.logoUrl);
      try {
        await unlink(oldPath);
      } catch {
        // Old file may not exist, ignore
      }
    }

    // Write the new file
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/logos/${filename}`;

    // Update club record
    await prisma.club.update({
      where: { id: user.activeClubId },
      data: { logoUrl: publicUrl },
    });

    return NextResponse.json({ url: publicUrl });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 }
    );
  }
}
