import { adminProcedure, router } from "../_core/trpc";
import { PrismaClient, Appointment, Patient } from '@prisma/client';

const prisma = new PrismaClient();

type AppointmentWithPatient = Appointment & { patient: Patient | null };

export const appointmentsRouter = router({
  getAll: adminProcedure.query(async () => {
    const appointments = await prisma.appointment.findMany({
      include: {
        patient: true,
      },
      orderBy: {
        appointmentDate: 'asc',
      },
    });

    return appointments
      .filter((appt): appt is Appointment & { patient: Patient } => appt.patient !== null)
      .map(appt => ({
        appointment: {
          id: appt.id,
          appointmentDate: appt.appointmentDate.toISOString(),
          appointmentTime: appt.appointmentTime,
          status: appt.status,
          meetingLink: appt.meetingLink,
        },
        patient: {
          id: appt.patient.id,
          name: appt.patient.name,
        },
      }));
  }),
});
