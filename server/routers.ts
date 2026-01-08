import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";
import { sendPatientEmail, generateAppointmentEmailTemplate } from "./_core/emailService";
import { storagePut } from "./storage";
import { createHash } from "crypto";

// Admin procedure - only allows admin users
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Acesso restrito a administradores",
    });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Patient routes (public for booking)
  patient: router({
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(2),
          email: z.string().email(),
          phone: z.string().min(10),
          cpf: z.string().optional(),
          birthDate: z.string().optional(),
          address: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Check if patient already exists by email
        const existingPatient = await db.getPatientByEmail(input.email);
        if (existingPatient) {
          return { id: existingPatient.id, existing: true };
        }

        const id = await db.createPatient({
          ...input,
          birthDate: input.birthDate ? new Date(input.birthDate) : undefined,
        });
        return { id, existing: false };
      }),

    getByEmail: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .query(async ({ input }) => {
        return db.getPatientByEmail(input.email);
      }),

    getByCpf: publicProcedure
      .input(z.object({ cpf: z.string().optional() }))
      .query(async ({ input }) => {
        if (!input.cpf) return null;
        return db.getPatientByCpf(input.cpf);
      }),

    getAll: adminProcedure.query(async () => {
      return db.getAllPatients();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getPatientById(input.id);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deletePatient(input.id);
        return { success: true };
      }),
  }),

  // Appointment routes
  appointment: router({
    create: publicProcedure
      .input(
        z.object({
          patientId: z.number(),
          appointmentDate: z.string(),
          appointmentTime: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Validate appointment date is not in the past
        const appointmentDateTime = new Date(`${input.appointmentDate}T${input.appointmentTime}`);
        const now = new Date();
        
        if (appointmentDateTime <= now) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Não é possível agendar consultas em horários passados",
          });
        }

        // Check if there's already an appointment at this time
        const existingAppointments = await db.getAppointmentsByDate(input.appointmentDate);
        const hasConflict = existingAppointments.some(
          apt => apt.appointmentTime === input.appointmentTime && apt.status !== "cancelled"
        );
        
        if (hasConflict) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Este horário já está ocupado. Por favor, escolha outro horário.",
          });
        }

        // Generate unique meeting link
        const meetingId = nanoid(10);
        const meetingLink = `https://meet.jit.si/telemedicina-${meetingId}`;

        const id = await db.createAppointment({
          ...input,
          appointmentDate: new Date(input.appointmentDate),
          meetingLink,
          status: "pending",
        });

        // Notify doctor about new appointment
        const patient = await db.getPatientById(input.patientId);
        await notifyOwner({
          title: "🗓️ Nova Consulta Agendada",
          content: `Paciente: ${patient?.name || "N/A"}\nData: ${input.appointmentDate}\nHorário: ${input.appointmentTime}\n\nAcesse o painel para confirmar.`,
        });

        return { id, meetingLink };
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getAppointmentWithPatient(input.id);
      }),

    getAll: adminProcedure.query(async () => {
      return db.getAllAppointmentsWithPatients();
    }),

    getByDate: adminProcedure
      .input(z.object({ date: z.string() }))
      .query(async ({ input }) => {
        return db.getAppointmentsByDate(input.date);
      }),

    getByDateRange: adminProcedure
      .input(z.object({ startDate: z.string(), endDate: z.string() }))
      .query(async ({ input }) => {
        return db.getAppointmentsByDateRange(input.startDate, input.endDate);
      }),

    getUpcoming: adminProcedure.query(async () => {
      return db.getUpcomingAppointments();
    }),

    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateAppointment(input.id, { status: input.status });
        return { success: true };
      }),

    markWhatsappSent: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateAppointment(input.id, { whatsappSent: true });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAppointment(input.id);
        return { success: true };
      }),
  }),

  // TCLE routes
  tcle: router({
    create: publicProcedure
      .input(
        z.object({
          patientId: z.number(),
          appointmentId: z.number(),
          signatureData: z.string(), // Base64 signature
          ipAddress: z.string().optional(),
          userAgent: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Upload signature to S3
        const signatureBuffer = Buffer.from(
          input.signatureData.split(",")[1] || input.signatureData,
          "base64"
        );
        const fileKey = `tcle/${input.patientId}/${input.appointmentId}-${Date.now()}.png`;
        const { url } = await storagePut(fileKey, signatureBuffer, "image/png");

        const id = await db.createTcle({
          patientId: input.patientId,
          appointmentId: input.appointmentId,
          signedAt: new Date(),
          signatureData: input.signatureData,
          documentUrl: url,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
        });

        // Update appointment status to confirmed after TCLE signature
        await db.updateAppointment(input.appointmentId, {
          status: "confirmed",
        });

        return { id, documentUrl: url };
      }),

    getByAppointment: adminProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        return db.getTcleByAppointmentId(input.appointmentId);
      }),

    getByPatient: adminProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return db.getTclesByPatientId(input.patientId);
      }),
  }),

  // Medical documents routes
  document: router({
    upload: publicProcedure
      .input(
        z.object({
          patientId: z.number(),
          appointmentId: z.number().optional(),
          documentType: z.enum(["exam", "prescription", "report", "other"]),
          fileName: z.string(),
          fileData: z.string(), // Base64 file data
          mimeType: z.string(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const fileBuffer = Buffer.from(
          input.fileData.split(",")[1] || input.fileData,
          "base64"
        );
        const fileKey = `documents/${input.patientId}/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, fileBuffer, input.mimeType);

        const id = await db.createMedicalDocument({
          patientId: input.patientId,
          appointmentId: input.appointmentId,
          documentType: input.documentType,
          fileName: input.fileName,
          fileUrl: url,
          fileKey,
          mimeType: input.mimeType,
          fileSize: fileBuffer.length,
          description: input.description,
        });

        return { id, fileUrl: url };
      }),

    getByPatient: adminProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return db.getMedicalDocumentsByPatientId(input.patientId);
      }),

    getByAppointment: adminProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        return db.getMedicalDocumentsByAppointmentId(input.appointmentId);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMedicalDocument(input.id);
        return { success: true };
      }),
  }),

  // Doctor availability routes
  availability: router({
    create: adminProcedure
      .input(
        z.object({
          dayOfWeek: z.number().min(0).max(6),
          startTime: z.string(),
          endTime: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const id = await db.createAvailability(input);
        return { id };
      }),

    getAll: publicProcedure.query(async () => {
      return db.getAllAvailability();
    }),

    getByDay: publicProcedure
      .input(z.object({ dayOfWeek: z.number() }))
      .query(async ({ input }) => {
        return db.getAvailabilityByDay(input.dayOfWeek);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAvailability(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAvailability(input.id);
        return { success: true };
      }),
  }),

  // Blocked dates routes
  blockedDate: router({
    create: adminProcedure
      .input(
        z.object({
          blockedDate: z.string(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          reason: z.string().optional(),
          isFullDay: z.boolean().default(true),
        })
      )
      .mutation(async ({ input }) => {
        const id = await db.createBlockedDate({
          ...input,
          blockedDate: new Date(input.blockedDate),
        });
        return { id };
      }),

    getAll: publicProcedure.query(async () => {
      return db.getAllBlockedDates();
    }),

    getByRange: publicProcedure
      .input(z.object({ startDate: z.string(), endDate: z.string() }))
      .query(async ({ input }) => {
        return db.getBlockedDatesByRange(input.startDate, input.endDate);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBlockedDate(input.id);
        return { success: true };
      }),
  }),

  // Blog routes
  blog: router({
    create: adminProcedure
      .input(
        z.object({
          title: z.string().min(1),
          content: z.string().min(1),
          excerpt: z.string().optional(),
          coverImage: z.string().optional(),
          category: z.string().optional(),
          tags: z.string().optional(),
          status: z.enum(["draft", "published"]).default("draft"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const slug = input.title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

        const id = await db.createBlogPost({
          ...input,
          slug: `${slug}-${nanoid(6)}`,
          authorId: ctx.user.id,
          publishedAt: input.status === "published" ? new Date() : undefined,
        });

        return { id };
      }),

    getAll: adminProcedure.query(async () => {
      return db.getAllBlogPosts();
    }),

    getPublished: publicProcedure.query(async () => {
      return db.getPublishedBlogPosts();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getBlogPostById(input.id);
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await db.getBlogPostBySlug(input.slug);
        if (post) {
          await db.incrementBlogPostViews(post.id);
        }
        return post;
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          content: z.string().optional(),
          excerpt: z.string().optional(),
          coverImage: z.string().optional(),
          category: z.string().optional(),
          tags: z.string().optional(),
          status: z.enum(["draft", "published"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;

        // If publishing for the first time, set publishedAt
        if (data.status === "published") {
          const existing = await db.getBlogPostById(id);
          if (existing && !existing.publishedAt) {
            (data as any).publishedAt = new Date();
          }
        }

        await db.updateBlogPost(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBlogPost(input.id);
        return { success: true };
      }),
  }),

  // Dashboard stats
  dashboard: router({
    stats: adminProcedure.query(async () => {
      return db.getDashboardStats();
    }),
  }),

  // Settings routes
  settings: router({
    get: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return db.getSetting(input.key);
      }),

    set: adminProcedure
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        await db.setSetting(input.key, input.value);
        return { success: true };
      }),

    getAll: adminProcedure.query(async () => {
      return db.getAllSettings();
    }),
  }),

  // FAQ routes
  faq: router({
    create: adminProcedure
      .input(
        z.object({
          question: z.string().min(1),
          answer: z.string().min(1),
          category: z.string().optional(),
          order: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const id = await db.createFaq(input);
        return { id };
      }),

    getAll: adminProcedure.query(async () => {
      return db.getAllFaqs();
    }),

    getActive: publicProcedure.query(async () => {
      return db.getActiveFaqs();
    }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          question: z.string().optional(),
          answer: z.string().optional(),
          category: z.string().optional(),
          order: z.number().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateFaq(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteFaq(input.id);
        return { success: true };
      }),
  }),

  // Reviews routes
  review: router({
    create: publicProcedure
      .input(
        z.object({
          patientId: z.number(),
          appointmentId: z.number(),
          rating: z.number().min(1).max(5),
          comment: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Check if review already exists for this appointment
        const existing = await db.getReviewByAppointmentId(input.appointmentId);
        if (existing) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Avaliação já enviada para esta consulta",
          });
        }

        const id = await db.createReview(input);

        // Notify doctor about new review
        await notifyOwner({
          title: "⭐ Nova Avaliação Recebida",
          content: `Um paciente deixou uma avaliação de ${input.rating} estrelas.\n\nComentário: ${input.comment || "Sem comentário"}\n\nAcesse o painel para aprovar.`,
        });

        return { id };
      }),

    getApproved: publicProcedure.query(async () => {
      return db.getApprovedReviews();
    }),

    getAll: adminProcedure.query(async () => {
      return db.getAllReviewsWithPatients();
    }),

    getStats: publicProcedure.query(async () => {
      return db.getReviewStats();
    }),

    getByAppointment: publicProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        return db.getReviewByAppointmentId(input.appointmentId);
      }),

    approve: adminProcedure
      .input(z.object({ id: z.number(), isApproved: z.boolean() }))
      .mutation(async ({ input }) => {
        await db.updateReview(input.id, { isApproved: input.isApproved });
        return { success: true };
      }),

    togglePublic: adminProcedure
      .input(z.object({ id: z.number(), isPublic: z.boolean() }))
      .mutation(async ({ input }) => {
        await db.updateReview(input.id, { isPublic: input.isPublic });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteReview(input.id);
        return { success: true };
      }),
  }),

  // Email reminders routes
  emailReminder: router({
    sendReminder: adminProcedure
      .input(z.object({ appointmentId: z.number() }))
      .mutation(async ({ input }) => {
        const appointmentData = await db.getAppointmentWithPatient(
          input.appointmentId
        );
        if (!appointmentData) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Consulta não encontrada",
          });
        }

        const { appointment, patient } = appointmentData;

        // Create reminder record
        const reminderId = await db.createEmailReminder({
          appointmentId: input.appointmentId,
          reminderType: "24h",
          status: "sent",
        });

        // Mark appointment as reminder sent
        await db.updateAppointment(input.appointmentId, { reminderSent: true });

        return { success: true, reminderId };
      }),

    getPending: adminProcedure.query(async () => {
      return db.getAppointmentsNeedingReminder();
    }),

    getByAppointment: adminProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        return db.getEmailRemindersByAppointmentId(input.appointmentId);
      }),
  }),

  // Email routes
  email: router({
    sendConfirmation: publicProcedure
      .input(
        z.object({
          patientEmail: z.string().email(),
          patientName: z.string(),
          password: z.string(),
          appointmentDate: z.string(),
          appointmentTime: z.string(),
          meetingLink: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        // First, save the password hash to the database
        const patient = await db.getPatientByEmail(input.patientEmail);
        if (!patient) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Paciente não encontrado",
          });
        }

        const passwordHash = hashPassword(input.password);
        await db.updatePatientPassword(patient.id, passwordHash);

        // Then send the confirmation email
        const htmlContent = generateAppointmentEmailTemplate({
          patientName: input.patientName,
          email: input.patientEmail,
          password: input.password,
          appointmentDate: input.appointmentDate,
          appointmentTime: input.appointmentTime,
          doctorName: "Dr. Nathan L. G. Leão",
          meetingLink: input.meetingLink,
        });

        const success = await sendPatientEmail({
          to: input.patientEmail,
          subject: "Confirmação de Consulta - Dr. Nathan L. G. Leão",
          htmlContent,
        });

        if (!success) {
          console.warn("Email não foi enviado, mas a consulta foi agendada");
        }

        return { success };
      }),
  }),

  // Admin authentication routes
  adminAuth: router({
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // For now, use a simple hardcoded admin check
        // TODO: Replace with proper admin user management
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@telemedicina.com";
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
        
        if (input.email !== ADMIN_EMAIL || input.password !== ADMIN_PASSWORD) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha inválidos",
          });
        }

        // Create a simple session token
        const sessionToken = nanoid();
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("admin_session", sessionToken, {
          ...cookieOptions,
          maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year in milliseconds
        });

        return {
          success: true,
          user: {
            email: ADMIN_EMAIL,
            role: "admin",
            name: "Administrador",
          },
        };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie("admin_session", { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    me: publicProcedure.query(({ ctx }) => {
      // Check if admin session cookie exists
      const cookies = ctx.req.headers.cookie;
      if (cookies && cookies.includes("admin_session=")) {
        return {
          email: process.env.ADMIN_EMAIL || "admin@telemedicina.com",
          role: "admin",
          name: "Administrador",
        };
      }
      return null;
    }),
  }),

  // Patient authentication routes
  patientAuth: router({
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
        })
      )
      .mutation(async ({ input }) => {
        const patient = await db.getPatientByEmail(input.email);
        if (!patient || !patient.passwordHash) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha inválidos",
          });
        }

        const passwordHash = hashPassword(input.password);
        if (passwordHash !== patient.passwordHash) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha inválidos",
          });
        }

        await db.updatePatientLastLogin(patient.id);

        return {
          success: true,
          patient: {
            id: patient.id,
            name: patient.name,
            email: patient.email,
            phone: patient.phone,
          },
        };
      }),

    setPassword: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
        })
      )
      .mutation(async ({ input }) => {
        const patient = await db.getPatientByEmail(input.email);
        if (!patient) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Paciente não encontrado",
          });
        }

        const passwordHash = hashPassword(input.password);
        await db.updatePatientPassword(patient.id, passwordHash);

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Helper function
function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}
