import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  patients,
  InsertPatient,
  Patient,
  appointments,
  InsertAppointment,
  Appointment,
  tcleDocuments,
  InsertTcleDocument,
  medicalDocuments,
  InsertMedicalDocument,
  doctorAvailability,
  InsertDoctorAvailability,
  blockedDates,
  InsertBlockedDate,
  blogPosts,
  InsertBlogPost,
  settings,
  InsertSetting,
  faqs,
  InsertFaq,
  reviews,
  InsertReview,
  emailReminders,
  InsertEmailReminder,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER QUERIES ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ PATIENT QUERIES ============
export async function createPatient(patient: InsertPatient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(patients).values(patient);
  return result[0].insertId;
}

export async function getPatientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(patients)
    .where(eq(patients.id, id))
    .limit(1);
  return result[0];
}

export async function getPatientByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(patients)
    .where(eq(patients.email, email))
    .limit(1);
  return result[0];
}

export async function getPatientByCpf(cpf: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(patients)
    .where(eq(patients.cpf, cpf))
    .limit(1);
  return result[0];
}

export async function getAllPatients() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(patients).orderBy(desc(patients.createdAt));
}

export async function updatePatient(id: number, data: Partial<InsertPatient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(patients).set(data).where(eq(patients.id, id));
}

export async function updatePatientPassword(
  patientId: number,
  passwordHash: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(patients)
    .set({
      passwordHash,
      isPasswordSet: true,
      lastLogin: new Date(),
    })
    .where(eq(patients.id, patientId));
}

export async function updatePatientLastLogin(patientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(patients)
    .set({ lastLogin: new Date() })
    .where(eq(patients.id, patientId));
}

// ============ APPOINTMENT QUERIES ============
export async function createAppointment(appointment: InsertAppointment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(appointments).values(appointment);
  return result[0].insertId;
}

export async function getAppointmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, id))
    .limit(1);
  return result[0];
}

export async function getAppointmentsByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(appointments)
    .where(eq(appointments.patientId, patientId))
    .orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsByDate(date: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(appointments)
    .where(sql`DATE(${appointments.appointmentDate}) = ${date}`)
    .orderBy(asc(appointments.appointmentTime));
}

export async function getAppointmentsByDateRange(
  startDate: string,
  endDate: string
) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(appointments)
    .where(
      sql`DATE(${appointments.appointmentDate}) >= ${startDate} AND DATE(${appointments.appointmentDate}) <= ${endDate}`
    )
    .orderBy(
      asc(appointments.appointmentDate),
      asc(appointments.appointmentTime)
    );
}

export async function getAllAppointments() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(appointments)
    .orderBy(
      desc(appointments.appointmentDate),
      desc(appointments.appointmentTime)
    );
}

export async function getUpcomingAppointments() {
  const db = await getDb();
  if (!db) return [];

  const today = new Date().toISOString().split("T")[0];
  return db
    .select()
    .from(appointments)
    .where(
      sql`DATE(${appointments.appointmentDate}) >= ${today} AND ${appointments.status} = 'confirmed'`
    )
    .orderBy(
      asc(appointments.appointmentDate),
      asc(appointments.appointmentTime)
    );
}

export async function updateAppointment(
  id: number,
  data: Partial<InsertAppointment>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(appointments).set(data).where(eq(appointments.id, id));
}

export async function getAppointmentWithPatient(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select({
      appointment: appointments,
      patient: patients,
    })
    .from(appointments)
    .innerJoin(patients, eq(appointments.patientId, patients.id))
    .where(eq(appointments.id, appointmentId))
    .limit(1);

  return result[0];
}

export async function getAllAppointmentsWithPatients() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      appointment: appointments,
      patient: patients,
    })
    .from(appointments)
    .innerJoin(patients, eq(appointments.patientId, patients.id))
    .orderBy(
      desc(appointments.appointmentDate),
      desc(appointments.appointmentTime)
    );
}

// ============ TCLE QUERIES ============
export async function createTcle(tcle: InsertTcleDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(tcleDocuments).values(tcle);
  return result[0].insertId;
}

export async function getTcleByAppointmentId(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(tcleDocuments)
    .where(eq(tcleDocuments.appointmentId, appointmentId))
    .limit(1);
  return result[0];
}

export async function getTclesByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(tcleDocuments)
    .where(eq(tcleDocuments.patientId, patientId))
    .orderBy(desc(tcleDocuments.signedAt));
}

// ============ MEDICAL DOCUMENTS QUERIES ============
export async function createMedicalDocument(doc: InsertMedicalDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(medicalDocuments).values(doc);
  return result[0].insertId;
}

export async function getMedicalDocumentsByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(medicalDocuments)
    .where(eq(medicalDocuments.patientId, patientId))
    .orderBy(desc(medicalDocuments.createdAt));
}

export async function getMedicalDocumentsByAppointmentId(
  appointmentId: number
) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(medicalDocuments)
    .where(eq(medicalDocuments.appointmentId, appointmentId))
    .orderBy(desc(medicalDocuments.createdAt));
}

export async function deleteMedicalDocument(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(medicalDocuments).where(eq(medicalDocuments.id, id));
}

// ============ DOCTOR AVAILABILITY QUERIES ============
export async function createAvailability(
  availability: InsertDoctorAvailability
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(doctorAvailability).values(availability);
  return result[0].insertId;
}

export async function getAvailabilityByDay(dayOfWeek: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(doctorAvailability)
    .where(
      and(
        eq(doctorAvailability.dayOfWeek, dayOfWeek),
        eq(doctorAvailability.isActive, true)
      )
    )
    .orderBy(asc(doctorAvailability.startTime));
}

export async function getAllAvailability() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(doctorAvailability)
    .orderBy(
      asc(doctorAvailability.dayOfWeek),
      asc(doctorAvailability.startTime)
    );
}

export async function updateAvailability(
  id: number,
  data: Partial<InsertDoctorAvailability>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(doctorAvailability)
    .set(data)
    .where(eq(doctorAvailability.id, id));
}

export async function deleteAvailability(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(doctorAvailability).where(eq(doctorAvailability.id, id));
}

// ============ BLOCKED DATES QUERIES ============
export async function createBlockedDate(blocked: InsertBlockedDate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(blockedDates).values(blocked);
  return result[0].insertId;
}

export async function getBlockedDatesByRange(
  startDate: string,
  endDate: string
) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(blockedDates)
    .where(
      sql`DATE(${blockedDates.blockedDate}) >= ${startDate} AND DATE(${blockedDates.blockedDate}) <= ${endDate}`
    )
    .orderBy(asc(blockedDates.blockedDate));
}

export async function getAllBlockedDates() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(blockedDates).orderBy(asc(blockedDates.blockedDate));
}

export async function deleteBlockedDate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(blockedDates).where(eq(blockedDates.id, id));
}

// ============ BLOG POSTS QUERIES ============
export async function createBlogPost(post: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(blogPosts).values(post);
  return result[0].insertId;
}

export async function getBlogPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);
  return result[0];
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);
  return result[0];
}

export async function getPublishedBlogPosts() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.status, "published"))
    .orderBy(desc(blogPosts.publishedAt));
}

export async function getAllBlogPosts() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
}

export async function updateBlogPost(
  id: number,
  data: Partial<InsertBlogPost>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(blogPosts).set(data).where(eq(blogPosts.id, id));
}

export async function deleteBlogPost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

export async function incrementBlogPostViews(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(blogPosts)
    .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
    .where(eq(blogPosts.id, id));
}

// ============ SETTINGS QUERIES ============
export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);
  return result[0]?.value;
}

export async function setSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .insert(settings)
    .values({ key, value })
    .onDuplicateKeyUpdate({ set: { value } });
}

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(settings);
}

// ============ DASHBOARD STATS ============
export async function getDashboardStats() {
  const db = await getDb();
  if (!db)
    return {
      totalPatients: 0,
      totalAppointments: 0,
      pendingAppointments: 0,
      todayAppointments: 0,
    };

  const today = new Date().toISOString().split("T")[0];

  const [patientsResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(patients);
  const [appointmentsResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(appointments);
  const [pendingResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(appointments)
    .where(eq(appointments.status, "pending"));
  const [todayResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(appointments)
    .where(sql`DATE(${appointments.appointmentDate}) = ${today}`);

  return {
    totalPatients: Number(patientsResult?.count || 0),
    totalAppointments: Number(appointmentsResult?.count || 0),
    pendingAppointments: Number(pendingResult?.count || 0),
    todayAppointments: Number(todayResult?.count || 0),
  };
}

// ============ FAQ QUERIES ============
export async function createFaq(faq: InsertFaq) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(faqs).values(faq);
  return result[0].insertId;
}

export async function getAllFaqs() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(faqs).orderBy(asc(faqs.order), asc(faqs.id));
}

export async function getActiveFaqs() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(faqs)
    .where(eq(faqs.isActive, true))
    .orderBy(asc(faqs.order), asc(faqs.id));
}

export async function updateFaq(id: number, data: Partial<InsertFaq>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(faqs).set(data).where(eq(faqs.id, id));
}

export async function deleteFaq(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(faqs).where(eq(faqs.id, id));
}

// ============ REVIEWS QUERIES ============
export async function createReview(review: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reviews).values(review);
  return result[0].insertId;
}

export async function getReviewById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(reviews)
    .where(eq(reviews.id, id))
    .limit(1);
  return result[0];
}

export async function getReviewsByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(eq(reviews.patientId, patientId))
    .orderBy(desc(reviews.createdAt));
}

export async function getReviewByAppointmentId(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(reviews)
    .where(eq(reviews.appointmentId, appointmentId))
    .limit(1);
  return result[0];
}

export async function getApprovedReviews() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.isApproved, true), eq(reviews.isPublic, true)))
    .orderBy(desc(reviews.createdAt));
}

export async function getAllReviews() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(reviews).orderBy(desc(reviews.createdAt));
}

export async function getAllReviewsWithPatients() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      review: reviews,
      patient: patients,
    })
    .from(reviews)
    .innerJoin(patients, eq(reviews.patientId, patients.id))
    .orderBy(desc(reviews.createdAt));
}

export async function updateReview(id: number, data: Partial<InsertReview>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(reviews).set(data).where(eq(reviews.id, id));
}

export async function deleteReview(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(reviews).where(eq(reviews.id, id));
}

export async function getReviewStats() {
  const db = await getDb();
  if (!db) return { totalReviews: 0, averageRating: 0, approvedReviews: 0 };

  const [totalResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(reviews);
  const [approvedResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(reviews)
    .where(eq(reviews.isApproved, true));
  const [avgResult] = await db
    .select({ avg: sql<number>`AVG(${reviews.rating})` })
    .from(reviews)
    .where(eq(reviews.isApproved, true));

  return {
    totalReviews: Number(totalResult?.count || 0),
    approvedReviews: Number(approvedResult?.count || 0),
    averageRating: Number(avgResult?.avg || 0),
  };
}

// ============ EMAIL REMINDERS QUERIES ============
export async function createEmailReminder(reminder: InsertEmailReminder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(emailReminders).values(reminder);
  return result[0].insertId;
}

export async function getEmailRemindersByAppointmentId(appointmentId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(emailReminders)
    .where(eq(emailReminders.appointmentId, appointmentId))
    .orderBy(desc(emailReminders.sentAt));
}

export async function updateEmailReminder(
  id: number,
  data: Partial<InsertEmailReminder>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(emailReminders).set(data).where(eq(emailReminders.id, id));
}

export async function getPendingReminders() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(emailReminders)
    .where(eq(emailReminders.status, "pending"))
    .orderBy(asc(emailReminders.sentAt));
}

export async function getAppointmentsNeedingReminder() {
  const db = await getDb();
  if (!db) return [];

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  // Get confirmed appointments for tomorrow that haven't received a 24h reminder
  const appointmentsWithReminders = await db
    .select({
      appointment: appointments,
      patient: patients,
    })
    .from(appointments)
    .innerJoin(patients, eq(appointments.patientId, patients.id))
    .where(
      and(
        sql`DATE(${appointments.appointmentDate}) = ${tomorrowStr}`,
        eq(appointments.status, "confirmed"),
        eq(appointments.reminderSent, false)
      )
    );

  return appointmentsWithReminders;
}

// ============ PATIENT AUTH QUERIES ============
export async function createPatientWithEmail(
  patientData: Omit<InsertPatient, "id" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(patients).values(patientData);
  return result[0].insertId;
}


// ============ DELETE QUERIES ============
export async function deleteAppointment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete related TCLE documents
  await db.delete(tcleDocuments).where(eq(tcleDocuments.appointmentId, id));
  
  // Delete related medical documents
  await db.delete(medicalDocuments).where(eq(medicalDocuments.appointmentId, id));
  
  // Delete related reviews
  await db.delete(reviews).where(eq(reviews.appointmentId, id));
  
  // Delete related email reminders
  await db.delete(emailReminders).where(eq(emailReminders.appointmentId, id));
  
  // Finally delete the appointment
  await db.delete(appointments).where(eq(appointments.id, id));
}

export async function deletePatient(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get all appointments for this patient
  const patientAppointments = await db
    .select({ id: appointments.id })
    .from(appointments)
    .where(eq(appointments.patientId, id));

  // Delete all related data for each appointment
  for (const appointment of patientAppointments) {
    await deleteAppointment(appointment.id);
  }

  // Delete medical documents
  await db.delete(medicalDocuments).where(eq(medicalDocuments.patientId, id));
  
  // Delete reviews
  await db.delete(reviews).where(eq(reviews.patientId, id));
  
  // Finally delete the patient
  await db.delete(patients).where(eq(patients.id, id));
}
