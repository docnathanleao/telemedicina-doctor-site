import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  const cookies: Record<string, string> = {};
  
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: (name: string, value: string) => {
        cookies[name] = value;
      },
      clearCookie: (name: string) => {
        delete cookies[name];
      },
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("adminAuth.login", () => {
  it("should successfully login with correct admin credentials", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.adminAuth.login({
      email: process.env.ADMIN_EMAIL || "nathan_leao@outlook.com",
      password: process.env.ADMIN_PASSWORD || "96097579",
    });

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user.email).toBe(process.env.ADMIN_EMAIL || "nathan_leao@outlook.com");
    expect(result.user.role).toBe("admin");
  });

  it("should reject login with incorrect credentials", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.adminAuth.login({
        email: "wrong@email.com",
        password: "wrongpassword",
      })
    ).rejects.toThrow();
  });
});
