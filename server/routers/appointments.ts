import { adminProcedure, router } from "../_core/trpc";
import { z } from "zod";

/**
 * Mock data for appointments. In a real application, this would come from a database.
 */
const mockAppointments = [
  {
    appointment: {
      id: "1",
      appointmentDate: new Date().toISOString(),
      appointmentTime: "10:00",
      status: "confirmed",
      meetingLink: "https://meet.google.com/xyz-abc-def",
    },
    patient: {
      id: "p1",
      name: "João da Silva",
    },
  },
  {
    appointment: {
      id: "2",
      appointmentDate: new Date().toISOString(),
      appointmentTime: "11:00",
      status: "pending",
      meetingLink: null,
    },
    patient: {
      id: "p2",
      name: "Maria Oliveira",
    },
  },
  {
    appointment: {
      id: "3",
      appointmentDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(),
      appointmentTime: "09:00",
      status: "confirmed",
      meetingLink: "https://meet.google.com/ghi-jkl-mno",
    },
    patient: {
      id: "p3",
      name: "Carlos Souza",
    },
  },
];

/**
 * This is a mock implementation of the appointments router.
 * It returns static data to allow the frontend to render.
 * The original implementation likely queried the database and joined patient data.
 */
export const appointmentsRouter = router({
  getAll: adminProcedure.query(async () => {
    // In a real application, you would fetch this from your database, for example:
    // return await prisma.appointment.findMany({ include: { patient: true } });
    return mockAppointments;
  }),
});
