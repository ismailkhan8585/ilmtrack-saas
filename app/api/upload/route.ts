import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireScope, checkRateLimit, demoBlocked } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/scope";
import { getCloudinaryFolder, uploadToCloudinary, type UploadFolder } from "@/lib/cloudinary";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export async function POST(req: NextRequest) {
  const blocked = demoBlocked();
  if (blocked) return blocked;
  const ctx = await requireScope([...ADMIN_ROLES, UserRole.TEACHER]);
  if ("error" in ctx) return ctx.error;
  const { scope } = ctx;

  const rateLimited = checkRateLimit(`upload-${scope.userId}`, "upload");
  if (rateLimited) return rateLimited;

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
  const folder = getCloudinaryFolder(scope.schoolId, type, scope.branchId);
  const resourceType = file.type === "application/pdf" ? "raw" : "image";
  const url = await uploadToCloudinary(buffer, folder, resourceType);

  return NextResponse.json({ secure_url: url });
}
