import { resolve } from "node:path";
import { Elysia, t } from "elysia";
import { env } from "../../config/env.js";
import { requireAdminAuth } from "../../middleware/auth.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { uploadsService } from "./uploads.service.js";

export const uploadsRoutes = new Elysia()
  .post(
    "/api/v1/admin/uploads",
    async ({ body, request }) => {
      const admin = await requireAdminAuth(request);
      requireRole(admin.role, ["owner", "editor"]);

      if (!body.file) {
        throw new ValidationError("File gambar wajib disertakan", [
          { field: "file", message: "File wajib diisi" },
        ]);
      }

      const result = await uploadsService.processAndSaveImage(body.file, body.folder);
      return ok(result);
    },
    {
      body: t.Object({
        file: t.File(),
        folder: t.String(),
      }),
    },
  )
  .get("/uploads/*", async ({ params, set }) => {
    const relPath = params["*"];
    const rootDir = resolve(env.UPLOAD_DIR);
    const targetPath = resolve(rootDir, relPath);
    if (!targetPath.startsWith(rootDir)) {
      set.status = 403;
      return "Forbidden";
    }

    const file = Bun.file(targetPath);
    if (!(await file.exists())) {
      set.status = 404;
      return "Not Found";
    }

    set.headers["X-Content-Type-Options"] = "nosniff";
    set.headers["Cache-Control"] = "public, max-age=31536000, immutable";
    return file;
  });
