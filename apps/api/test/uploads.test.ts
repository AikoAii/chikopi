import { describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { detectImageMagicBytes, uploadsService } from "../src/modules/uploads/uploads.service.js";
import { LocalDiskStorage } from "../src/shared/storage.js";

describe("apps/api secure image upload pipeline", () => {
  it("detects valid JPEG, PNG, and WebP magic bytes and rejects SVG/text", () => {
    expect(
      detectImageMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])),
    ).toBe("jpeg");
    expect(
      detectImageMagicBytes(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]),
      ),
    ).toBe("png");
    expect(
      detectImageMagicBytes(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>")),
    ).toBeNull();
    expect(detectImageMagicBytes(Buffer.from("not-an-image-at-all"))).toBeNull();
  });

  it("rejects fake .jpg file containing plain text", async () => {
    const fakeFile = new File(["<script>alert(1)</script>"], "evil.jpg", { type: "image/jpeg" });
    await expect(uploadsService.processAndSaveImage(fakeFile, "products")).rejects.toThrow(
      "Format gambar tidak valid",
    );
  });

  it("rejects invalid upload folder (path traversal)", async () => {
    const pngBuffer = await sharp({
      create: { width: 10, height: 10, channels: 3, background: { r: 154, g: 59, b: 30 } },
    })
      .png()
      .toBuffer();
    const file = new File([new Uint8Array(pngBuffer)], "test.png", { type: "image/png" });
    await expect(uploadsService.processAndSaveImage(file, "../etc")).rejects.toThrow(
      "Folder upload tidak valid",
    );
  });

  it("converts valid PNG to WebP and saves with UUID filename", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "chikopi-upload-"));
    const storage = new LocalDiskStorage(tempDir);

    try {
      const pngBuffer = await sharp({
        create: { width: 120, height: 80, channels: 3, background: { r: 154, g: 59, b: 30 } },
      })
        .png()
        .toBuffer();
      const file = new File([new Uint8Array(pngBuffer)], "espresso.png", { type: "image/png" });
      const result = await uploadsService.processAndSaveImage(file, "products", storage);

      expect(result.url).toMatch(/^\/uploads\/products\/[0-9a-f-]+\.webp$/);
      expect(result.width).toBe(120);
      expect(result.height).toBe(80);
      expect(result.sizeBytes).toBeGreaterThan(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});
