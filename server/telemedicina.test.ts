import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Dr. Admin",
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
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

function createPublicContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Dashboard Stats", () => {
  it("should return stats for admin user", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.dashboard.stats();
    
    expect(stats).toBeDefined();
    expect(typeof stats.totalPatients).toBe("number");
    expect(typeof stats.totalAppointments).toBe("number");
    expect(typeof stats.todayAppointments).toBe("number");
    expect(typeof stats.pendingAppointments).toBe("number");
  });
});

describe("Availability", () => {
  it("should get all availability slots for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const availability = await caller.availability.getAll();
    
    expect(Array.isArray(availability)).toBe(true);
  });

  it("should get availability by day for public users", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Monday = 1
    const availability = await caller.availability.getByDay({ dayOfWeek: 1 });
    
    expect(Array.isArray(availability)).toBe(true);
  });
});

describe("Blocked Dates", () => {
  it("should get all blocked dates for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const blockedDates = await caller.blockedDate.getAll();
    
    expect(Array.isArray(blockedDates)).toBe(true);
  });
});

describe("Blog", () => {
  it("should get published posts for public users", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const posts = await caller.blog.getPublished();
    
    expect(Array.isArray(posts)).toBe(true);
  });

  it("should get all posts for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const posts = await caller.blog.getAll();
    
    expect(Array.isArray(posts)).toBe(true);
  });
});

describe("Patients", () => {
  it("should get all patients for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const patients = await caller.patient.getAll();
    
    expect(Array.isArray(patients)).toBe(true);
  });
});

describe("Appointments", () => {
  it("should get all appointments for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const appointments = await caller.appointment.getAll();
    
    expect(Array.isArray(appointments)).toBe(true);
  });
});

describe("Auth", () => {
  it("should return user for authenticated context", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const me = await caller.auth.me();
    
    expect(me).toBeDefined();
    expect(me?.name).toBe("Dr. Admin");
    expect(me?.role).toBe("admin");
  });

  it("should return null for public context", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const me = await caller.auth.me();
    
    expect(me).toBeNull();
  });
});
