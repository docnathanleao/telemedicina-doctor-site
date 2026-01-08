import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";

export const patientAuthRouter = router({
  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Mock authentication
      return {
        success: true,
        patient: {
          id: 1,
          name: "Paciente Teste",
          email: input.email,
        }
      };
    }),

  register: publicProcedure
    .input(z.object({
      name: z.string(),
      email: z.string().email(),
      password: z.string(),
      phone: z.string(),
    }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        patient: {
          id: 1,
          name: input.name,
          email: input.email,
        }
      };
    }),
});

export const adminAuthRouter = router({
  verify: publicProcedure.query(async ({ ctx }) => {
    // Check session cookie
    return { isAdmin: false };
  }),
});
