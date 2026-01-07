import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { createHash } from "crypto";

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

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

describe("patientAuth", () => {
  let testPatientEmail: string;
  let testPatientId: number;
  const testPassword = "TestPass123456";

  beforeAll(async () => {
    // Create a test patient
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    
    testPatientEmail = `test-patient-${Date.now()}@example.com`;
    
    const result = await caller.patient.create({
      name: "Test Patient",
      email: testPatientEmail,
      phone: "11999999999",
    });
    
    testPatientId = result.id;
    
    // Set password for the test patient
    await caller.patientAuth.setPassword({
      email: testPatientEmail,
      password: testPassword,
    });
  });

  it("should successfully login with correct patient credentials", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.patientAuth.login({
      email: testPatientEmail,
      password: testPassword,
    });

    expect(result.success).toBe(true);
    expect(result.patient).toBeDefined();
    expect(result.patient.email).toBe(testPatientEmail);
  });

  it("should reject login with incorrect password", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.patientAuth.login({
        email: testPatientEmail,
        password: "wrongpassword",
      })
    ).rejects.toThrow();
  });

  it("should reject login with non-existent email", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.patientAuth.login({
        email: "nonexistent@example.com",
        password: "anypassword",
      })
    ).rejects.toThrow();
  });

  it("should successfully set/update patient password", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const newPassword = "NewPassword789";
    
    const result = await caller.patientAuth.setPassword({
      email: testPatientEmail,
      password: newPassword,
    });

    expect(result.success).toBe(true);

    // Verify can login with new password
    const loginResult = await caller.patientAuth.login({
      email: testPatientEmail,
      password: newPassword,
    });

    expect(loginResult.success).toBe(true);
  });

  it("should hash passwords correctly before storing", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    // Get patient from database
    const patient = await caller.patient.getByEmail({
      email: testPatientEmail,
    });

    expect(patient).toBeDefined();
    expect(patient?.passwordHash).toBeDefined();
    
    // Verify it's a hash, not plain text
    expect(patient?.passwordHash).not.toBe(testPassword);
    expect(patient?.passwordHash?.length).toBe(64); // SHA-256 produces 64 hex characters
  });
});
