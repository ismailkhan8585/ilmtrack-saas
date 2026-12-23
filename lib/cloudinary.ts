import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (cloudName && apiKey && apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export type UploadFolder =
  | "students"
  | "teachers"
  | "logo"
  | "notices"
  | "receipts";

export function getCloudinaryFolder(
  schoolId: string,
  type: UploadFolder,
  branchId?: string | null
): string {
  return branchId
    ? `school/${schoolId}/branch/${branchId}/${type}`
    : `school/${schoolId}/${type}`;
}

export async function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  resourceType: "image" | "raw" = "image"
): Promise<string> {
  if (!cloudName || !apiKey || !apiSecret) {
    return `https://placehold.co/400x400?text=Upload+Disabled`;
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        strip_metadata: true,
      },
      (error, result) => {
        if (error || !result) reject(error ?? new Error("Upload failed"));
        else resolve(result.secure_url);
      }
    );
    uploadStream.end(buffer);
  });
}

export { cloudinary };
