import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { 
  getAllAppointmentsWithPatients, 
  getAppointmentById,
  getAppointmentsByDate,
  createAppointment,
  updateAppointment
} from "../db";
import { z } from "zod";

export const appointmentsRouter = router({
  getAll: adminProcedure.query(async () => {
    const appointments = await getAllAppointmentsWithPatients();

    return appointments
      .filter(appt => appt.patient !== null)
      .map(appt => ({
        appointment: {
          id: appt.id,
          appointmentDate: appt.appointmentDate.toISOString(),
          appointmentTime: appt.appointmentTime,
          status: appt.status,
          meetingLink: appt.meetingLink,
        },
        patient: {
          id: appt.patient!.id,
          name: appt.patient!.name,
        },
      }));
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const appointment = await getAppointmentById(input.id);
      return appointment ? {
        id: appointment.id,
        appointmentDate: appointment.appointmentDate.toISOString(),
        appointmentTime: appointment.appointmentTime,
        status: appointment.status,
        meetingLink: appointment.meetingLink,
        patientId: appointment.patientId,
      } : null;
    }),

  getByDate: publicProcedure
    .input(z.object({ date: z.string() }))
    .query(async ({ input }) => {
      return await getAppointmentsByDate(input.date);
    }),

  create: publicProcedure
    .input(z.object({
      patientId: z.number(),
      appointmentDate: z.string(),
      appointmentTime: z.string(),
      meetingLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await createAppointment({
        patientId: input.patientId,
        appointmentDate: new Date(input.appointmentDate),
        appointmentTime: input.appointmentTime,
        status: "pending",
        meetingLink: input.meetingLink || null,
      });
      return result;
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]).optional(),
      meetingLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateAppointment(id, data);
      return { success: true };
    }),
});

