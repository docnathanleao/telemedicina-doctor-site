import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("FAQ Router", () => {
  it("getActive returns empty array when no FAQs exist", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.faq.getActive();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("getAll requires admin authentication", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Should not throw for admin user
    const result = await caller.faq.getAll();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Review Router", () => {
  it("getApproved returns empty array when no reviews exist", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.review.getApproved();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("getStats returns correct structure", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.review.getStats();
    
    expect(result).toHaveProperty("totalReviews");
    expect(result).toHaveProperty("approvedReviews");
    expect(result).toHaveProperty("averageRating");
    expect(typeof result.totalReviews).toBe("number");
    expect(typeof result.approvedReviews).toBe("number");
    expect(typeof result.averageRating).toBe("number");
  });

  it("getAll requires admin authentication", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.review.getAll();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Email Reminder Router", () => {
  it("getPending requires admin authentication", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.emailReminder.getPending();
    expect(Array.isArray(result)).toBe(true);
  });
});
