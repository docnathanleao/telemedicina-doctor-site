import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

export const tcleRouter = router({
  create: publicProcedure
    .input(z.object({
      patientId: z.number(),
      documentUrl: z.string(),
      signedAt: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  getByPatient: adminProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }) => {
      return [];
    }),
});

export const documentRouter = router({
  upload: publicProcedure
    .input(z.object({
      patientId: z.number(),
      type: z.string(),
      url: z.string(),
      filename: z.string(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  getByPatient: adminProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }) => {
      return [];
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});

export const emailRouter = router({
  sendConfirmation: publicProcedure
    .input(z.object({
      to: z.string().email(),
      appointmentId: z.number(),
      appointmentDate: z.string(),
      appointmentTime: z.string(),
    }))
    .mutation(async ({ input }) => {
      console.log("Email sent (mock):", input);
      return { success: true };
    }),
});

export const emailReminderRouter = router({
  getPending: adminProcedure.query(async () => {
    return [];
  }),

  sendReminder: adminProcedure
    .input(z.object({
      appointmentId: z.number(),
    }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});
