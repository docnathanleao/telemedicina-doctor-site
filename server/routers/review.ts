import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

export const reviewRouter = router({
  getApproved: publicProcedure.query(async () => {
    return [];
  }),

  getStats: publicProcedure.query(async () => {
    return {
      average: 0,
      total: 0,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    };
  }),

  getByAppointment: publicProcedure
    .input(z.object({ appointmentId: z.number() }))
    .query(async ({ input }) => {
      return null;
    }),

  getAll: adminProcedure.query(async () => {
    return [];
  }),

  create: publicProcedure
    .input(z.object({
      appointmentId: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  approve: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),

  reject: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});
