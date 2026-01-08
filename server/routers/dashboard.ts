import { adminProcedure, router } from "../_core/trpc";
import { getAllPatients, getAllAppointments } from "../db";
import { startOfDay, endOfDay } from 'date-fns';

/**
 * This router is for the admin dashboard.
 * It provides statistics about the clinic.
 */
export const dashboardRouter = router({
  stats: adminProcedure.query(async () => {
    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);

    const patients = await getAllPatients();
    const totalPatients = patients.length;

    const allAppointments = await getAllAppointments();
    
    const todayAppointments = allAppointments.filter(appt => {
      const apptDate = new Date(appt.appointmentDate);
      return apptDate >= startOfToday && apptDate <= endOfToday;
    }).length;

    const pendingAppointments = allAppointments.filter(appt => appt.status === 'pending').length;

    const totalAppointments = allAppointments.length;

    return {
      totalPatients,
      todayAppointments,
      pendingAppointments,
      totalAppointments,
    };
  }),
});
