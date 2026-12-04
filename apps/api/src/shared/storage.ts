import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { UploadFolder } from "@chikopi/shared";
import { env } from "../config/env.js";

export interface SaveFileResult {
  url: string;
  sizeBytes: number;
}

export interface StorageService {
  save(folder: UploadFolder, filename: string, buffer: Buffer): Promise<SaveFileResult>;
  delete(publicUrl: string): Promise<void>;
  getPublicUrl(folder: UploadFolder, filename: string): string;
}

export class LocalDiskStorage implements StorageService {
  private readonly rootDir: string;

  constructor(rootDir = env.UPLOAD_DIR) {
    this.rootDir = resolve(rootDir);
  }

  getPublicUrl(folder: UploadFolder, filename: string): string {
    return `/uploads/${folder}/${filename}`;
  }

  async save(folder: UploadFolder, filename: string, buffer: Buffer): Promise<SaveFileResult> {
    const targetDir = resolve(this.rootDir, folder);
    if (!targetDir.startsWith(this.rootDir)) {
      throw new Error("Invalid storage folder path");
    }

    await mkdir(targetDir, { recursive: true });
    const targetPath = join(targetDir, filename);
    await writeFile(targetPath, buffer);

    return {
      url: this.getPublicUrl(folder, filename),
      sizeBytes: buffer.byteLength,
    };
  }

  async delete(publicUrl: string): Promise<void> {
    if (!publicUrl.startsWith("/uploads/")) return;
    const relative = publicUrl.slice("/uploads/".length);
    const targetPath = resolve(this.rootDir, relative);
    if (!targetPath.startsWith(this.rootDir)) return;
    try {
      await unlink(targetPath);
    } catch {
      // Ignore missing files
    }
  }
}

export const storageService: StorageService = new LocalDiskStorage();
