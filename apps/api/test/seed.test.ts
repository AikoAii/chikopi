import { describe, expect, it } from "bun:test";

describe("apps/api database seed", () => {
  it("hashes owner passwords using Argon2id via Bun.password", async () => {
    const hash = await Bun.password.hash("SecurePassphrase123", { algorithm: "argon2id" });
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await Bun.password.verify("SecurePassphrase123", hash)).toBe(true);
    expect(await Bun.password.verify("WrongPassword", hash)).toBe(false);
  });
});
