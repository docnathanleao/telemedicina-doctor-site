import { adminProcedure, router } from "../_core/trpc";
import { PrismaClient } from '@prisma/client';
import { startOfDay, endOfDay } from 'date-fns';

const prisma = new PrismaClient();

/**
 * This router is for the admin dashboard.
 * It provides statistics about the clinic.
 */
export const dashboardRouter = router({
  stats: adminProcedure.query(async () => {
    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);

    const totalPatients = await prisma.patient.count();

    const todayAppointments = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    });

    const pendingAppointments = await prisma.appointment.count({
      where: {
        status: 'pending',
      },
    });

    const totalAppointments = await prisma.appointment.count();

    return {
      totalPatients,
      todayAppointments,
      pendingAppointments,
      totalAppointments,
    };
  }),
});
