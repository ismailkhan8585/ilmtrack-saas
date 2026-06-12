import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireAuth, checkRateLimit } from "@/lib/api-auth";
import { getCloudinaryFolder, uploadToCloudinary, type UploadFolder } from "@/lib/cloudinary";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth([
    UserRole.SCHOOL_ADMIN,
    UserRole.TEACHER,
    UserRole.SUPER_ADMIN,
  ]);
  if (error) return error;

  const rateLimited = checkRateLimit(`upload-${session!.user.id}`, "upload");
  if (rateLimited) return rateLimited;

  const schoolId = session!.user.schoolId;
  if (!schoolId) {
    return NextResponse.json({ error: "No school assigned" }, { status: 400 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const type = (formData.get("type") as UploadFolder) ?? "students";

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const folder = getCloudinaryFolder(schoolId, type);
  const resourceType = file.type === "application/pdf" ? "raw" : "image";
  const url = await uploadToCloudinary(buffer, folder, resourceType);

  return NextResponse.json({ secure_url: url });
}
