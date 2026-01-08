import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

// Mock data for now - you should connect to database later
export const blogRouter = router({
  getPublished: publicProcedure.query(async () => {
    // Return mock data for now
    return [];
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      return null;
    }),

  getAll: adminProcedure.query(async () => {
    return [];
  }),

  create: adminProcedure
    .input(z.object({
      title: z.string(),
      slug: z.string(),
      content: z.string(),
      excerpt: z.string().optional(),
      coverImage: z.string().optional(),
      published: z.boolean().default(false),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: 1 };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      content: z.string().optional(),
      published: z.boolean().optional(),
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
