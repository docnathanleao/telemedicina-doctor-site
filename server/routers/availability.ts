import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

export const availabilityRouter = router({
  getAll: publicProcedure.query(async () => {
    // Default availability - Segunda a Sexta, 9h às 18h
    return [
      { dayOfWeek: 1, startTime: "09:00", endTime: "18:00", isActive: true },
      { dayOfWeek: 2, startTime: "09:00", endTime: "18:00", isActive: true },
      { dayOfWeek: 3, startTime: "09:00", endTime: "18:00", isActive: true },
      { dayOfWeek: 4, startTime: "09:00", endTime: "18:00", isActive: true },
      { dayOfWeek: 5, startTime: "09:00", endTime: "18:00", isActive: true },
    ];
  }),

  update: adminProcedure
    .input(z.array(z.object({
      dayOfWeek: z.number(),
      startTime: z.string(),
      endTime: z.string(),
      isActive: z.boolean(),
    })))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});

export const blockedDateRouter = router({
  getAll: publicProcedure.query(async () => {
    return [];
  }),

  create: adminProcedure
    .input(z.object({
      date: z.string(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});
