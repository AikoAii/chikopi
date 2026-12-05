import { UPLOAD_FOLDERS, type UploadFolder } from "@chikopi/shared";
import sharp from "sharp";
import { env } from "../../config/env.js";
import { ValidationError } from "../../shared/errors.js";
import { type StorageService, storageService } from "../../shared/storage.js";

export type DetectedImageFormat = "jpeg" | "png" | "webp";

export function detectImageMagicBytes(buffer: Buffer): DetectedImageFormat | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export function isValidUploadFolder(folder: string): folder is UploadFolder {
  return (UPLOAD_FOLDERS as readonly string[]).includes(folder);
}

export const uploadsService = {
  async processAndSaveImage(
    file: File,
    folder: string,
    storage: StorageService = storageService,
  ) {
    if (!isValidUploadFolder(folder)) {
      throw new ValidationError("Folder upload tidak valid", [
        { field: "folder", message: `Harus salah satu dari: ${UPLOAD_FOLDERS.join(", ")}` },
      ]);
    }

    const maxBytes = env.MAX_UPLOAD_MB * 1024 * 1024;
    if (file.size === 0 || file.size > maxBytes) {
      throw new ValidationError(`Ukuran file harus antara 1 byte dan ${env.MAX_UPLOAD_MB} MB`, [
        { field: "file", message: `Maksimal ${env.MAX_UPLOAD_MB} MB` },
      ]);
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageMagicBytes(rawBuffer);
    if (!detected) {
      throw new ValidationError("Format gambar tidak valid. Hanya JPEG, PNG, dan WebP yang diizinkan.", [
        { field: "file", message: "File bukan gambar JPEG/PNG/WebP yang valid" },
      ]);
    }

    // Re-encode with sharp: auto-rotate, strip EXIF/metadata, resize max 1600px, convert to WebP
    const { data: webpBuffer, info } = await sharp(rawBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    const filename = `${crypto.randomUUID()}.webp`;
    const saved = await storage.save(folder, filename, webpBuffer);

    return {
      url: saved.url,
      width: info.width,
      height: info.height,
      sizeBytes: saved.sizeBytes,
    };
  },
};
