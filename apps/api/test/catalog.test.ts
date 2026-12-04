import { describe, expect, it } from "bun:test";
import { categoryInputSchema, productInputSchema } from "@chikopi/shared";
import { createApp } from "../src/app.js";

describe("apps/api catalog module", () => {
  const app = createApp();

  it("validates category and product input schemas", () => {
    const validCat = categoryInputSchema.safeParse({
      name: "Kopi Susu",
      slug: "kopi-susu",
      sortOrder: 1,
    });
    expect(validCat.success).toBe(true);

    const invalidCat = categoryInputSchema.safeParse({
      name: "Kopi",
      slug: "Invalid Slug!",
    });
    expect(invalidCat.success).toBe(false);

    const validProd = productInputSchema.safeParse({
      categoryId: 1,
      name: "Es Kopi Susu",
      slug: "es-kopi-susu",
      shortDescription: "Espresso dan susu segar",
      basePriceIdr: 25000,
      variants: [{ name: "Regular", priceIdr: 25000 }],
      images: [{ imageUrl: "/uploads/products/a.webp", altText: "Es Kopi Susu" }],
    });
    expect(validProd.success).toBe(true);
  });

  it("protects admin catalog routes with 401 when unauthenticated", async () => {
    const res1 = await app.handle(new Request("http://localhost/api/v1/admin/categories"));
    expect(res1.status).toBe(401);

    const res2 = await app.handle(new Request("http://localhost/api/v1/admin/products"));
    expect(res2.status).toBe(401);
  });
});
