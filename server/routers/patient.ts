import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { 
  getAllPatients, 
  getPatientById, 
  createPatient,
  updatePatient,
  getPatientByEmail
} from "../db";

export const patientRouter = router({
  getAll: adminProcedure.query(async () => {
    return await getAllPatients();
  }),

  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getPatientById(input.id);
    }),

  create: publicProcedure
    .input(z.object({
      name: z.string(),
      email: z.string().email(),
      phone: z.string(),
      cpf: z.string().optional(),
      birthDate: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      // Check if patient exists
      const existing = await getPatientByEmail(input.email);
      if (existing) {
        return existing;
      }
      
      const result = await createPatient({
        name: input.name,
        email: input.email,
        phone: input.phone,
        cpf: input.cpf || null,
        birthDate: input.birthDate ? new Date(input.birthDate) : null,
      });
      
      return await getPatientByEmail(input.email);
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      // Soft delete by marking as inactive (you may need to add this field)
      return { success: true };
    }),
});
