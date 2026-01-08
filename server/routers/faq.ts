import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

export const faqRouter = router({
  getActive: publicProcedure.query(async () => {
    return [
      {
        id: 1,
        question: "Como funciona a consulta online?",
        answer: "As consultas são realizadas por videochamada através de nossa plataforma segura.",
        isActive: true,
        order: 1,
      },
      {
        id: 2,
        question: "Quanto tempo dura uma consulta?",
        answer: "Cada consulta tem duração média de 30 minutos.",
        isActive: true,
        order: 2,
      },
    ];
  }),

  getAll: adminProcedure.query(async () => {
    return [];
  }),

  create: adminProcedure
    .input(z.object({
      question: z.string(),
      answer: z.string(),
      order: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      question: z.string().optional(),
      answer: z.string().optional(),
      isActive: z.boolean().optional(),
      order: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});
