import { v2 as cloudinary } from "cloudinary";

import { config } from "dotenv";

config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const cloudinaryEnabled = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const MAX_INLINE_CHARS = 1.5 * 1024 * 1024; // ~1 MB image as base64

// Uploads a base64 data URL to Cloudinary when configured; otherwise keeps the (small) data URL as-is.
export const storeImage = async (dataUrl) => {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    throw Object.assign(new Error("Invalid image"), { status: 400 });
  }
  if (cloudinaryEnabled()) {
    const uploadResponse = await cloudinary.uploader.upload(dataUrl);
    return uploadResponse.secure_url;
  }
  if (dataUrl.length > MAX_INLINE_CHARS) {
    throw Object.assign(new Error("Image too large (max 1 MB)"), { status: 413 });
  }
  return dataUrl;
};

export default cloudinary;
