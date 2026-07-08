import { TRPCError } from "@trpc/server";
import { stripeRouter as stripeFeatureRouter } from "./routers/stripe";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { storagePut } from "./storage";
import {
  upsertUser,
  getUserByOpenId,
  getBusinessProfile,
  upsertBusinessProfile,
  getBusinessDocuments,
  insertBusinessDocument,
  deleteBusinessDocument,
  getFundingOpportunities,
  insertManyFundingOpportunities,
  updateOpportunityStatus,
  getApplications,
  insertManyApplications,
  updateApplicationStatus,
  getApplicationStats,
  getOutreachEmails,
  insertManyOutreachEmails,
  updateEmailStatus,
  getEmailStats,
  getApplicationBatches,
  insertApplicationBatch,
  updateBatchStatus,
  getDashboardStats,
  getAdminOverview,
  getAllUsers,
  getAllBusinessProfiles,
  getAllFundingOpportunities,
} from "./db";
import {
  discoverFundingOpportunities,
  generateApplicationContent,
  generateOutreachEmail,
  generateBusinessSummary,
} from "./ai";

// ─── Admin Guard ───────────────────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
  }
  return next({ ctx });
});

// ─── App Router ────────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  // ── Auth ────────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── Business Profile ────────────────────────────────────────────────────────
  business: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return getBusinessProfile(ctx.user.id);
    }),

    upsertProfile: protectedProcedure
      .input(
        z.object({
          companyName: z.string().min(1),
          industry: z.string().optional(),
          businessType: z.string().optional(),
          description: z.string().optional(),
          website: z.string().optional(),
          yearFounded: z.number().optional(),
          employeeCount: z.string().optional(),
          annualRevenue: z.string().optional(),
          location: z.string().optional(),
          ein: z.string().optional(),
          fundingNeed: z.string().optional(),
          fundingPurpose: z.string().optional(),
          fundingTypes: z.array(z.string()).optional(),
          creditScore: z.string().optional(),
          isOnboarded: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await upsertBusinessProfile({ ...input, userId: ctx.user.id });
        if (input.isOnboarded) {
          await notifyOwner({
            title: `🎉 New Client Onboarded — ${input.companyName}`,
            content: `A new client has completed onboarding on Q-Empire FundingPilot!\n\nCompany: ${input.companyName}\nIndustry: ${input.industry ?? 'N/A'}\nFunding Need: ${input.fundingNeed ?? 'N/A'}\nLocation: ${input.location ?? 'N/A'}\nRevenue: ${input.annualRevenue ?? 'N/A'}\n\nLog in to the Admin Panel to view their full profile and manage their funding journey.`,
          });
        }
        return profile;
      }),

    generateSummary: protectedProcedure.mutation(async ({ ctx }) => {
      const profile = await getBusinessProfile(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Complete your business profile first." });
      const summary = await generateBusinessSummary(profile);
      return { summary };
    }),

    // Document upload
    getDocuments: protectedProcedure.query(async ({ ctx }) => {
      return getBusinessDocuments(ctx.user.id);
    }),

    uploadDocument: protectedProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileData: z.string(), // base64
          mimeType: z.string(),
          fileSize: z.number(),
          docType: z.enum(["business_plan", "tax_return", "financial_statement", "bank_statement", "articles_of_incorporation", "pitch_deck", "other"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Complete your business profile first." });

        const buffer = Buffer.from(input.fileData, "base64");
        const fileKey = `documents/${ctx.user.id}/${Date.now()}-${input.fileName}`;
        const { key, url } = await storagePut(fileKey, buffer, input.mimeType);

        await insertBusinessDocument({
          userId: ctx.user.id,
          businessProfileId: profile.id,
          fileName: input.fileName,
          fileKey: key,
          fileUrl: url,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          docType: input.docType,
        });

        return { success: true, url };
      }),

    deleteDocument: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteBusinessDocument(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ── Funding Discovery ────────────────────────────────────────────────────────
  funding: router({
    getOpportunities: protectedProcedure.query(async ({ ctx }) => {
      return getFundingOpportunities(ctx.user.id);
    }),

    discover: protectedProcedure
      .input(z.object({ count: z.number().min(5).max(50).default(20) }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile || !profile.isOnboarded) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Complete your business onboarding first." });
        }

        const discovered = await discoverFundingOpportunities(profile, input.count);

        const toInsert = discovered.map(opp => ({
          userId: ctx.user.id,
          name: opp.name,
          organization: opp.organization,
          type: opp.type,
          description: opp.description,
          amount: opp.amount,
          deadline: opp.deadline,
          requirements: opp.requirements,
          website: opp.website,
          contactEmail: opp.contactEmail,
          contactName: opp.contactName,
          matchScore: opp.matchScore,
          matchReason: opp.matchReason,
          industry: opp.industry,
          status: "discovered" as const,
        }));

        await insertManyFundingOpportunities(toInsert);

        await notifyOwner({
          title: "Funding Discovery Complete",
          content: `Discovered ${discovered.length} funding opportunities for ${profile.companyName}.`,
        });

        return { count: discovered.length, opportunities: toInsert };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["discovered", "applied", "pending", "approved", "rejected", "withdrawn"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateOpportunityStatus(input.id, ctx.user.id, input.status);
        return { success: true };
      }),
  }),

  // ── Applications ─────────────────────────────────────────────────────────────
  applications: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return getApplications(ctx.user.id);
    }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      return getApplicationStats(ctx.user.id);
    }),

    getBatches: protectedProcedure.query(async ({ ctx }) => {
      return getApplicationBatches(ctx.user.id);
    }),

    // Bulk apply — up to 50 at a time
    bulkApply: protectedProcedure
      .input(z.object({
        opportunityIds: z.array(z.number()).min(1).max(50),
        batchName: z.string().default("Batch Application"),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Business profile not found." });

        const allOpps = await getFundingOpportunities(ctx.user.id);
        const selectedOpps = allOpps.filter(o => input.opportunityIds.includes(o.id));

        if (selectedOpps.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "No valid opportunities found." });
        }

        // Insert batch record
        await insertApplicationBatch({
          userId: ctx.user.id,
          businessProfileId: profile.id,
          name: input.batchName,
          totalApplications: selectedOpps.length,
          submittedCount: 0,
          status: "running",
        });

        // Generate AI applications for each opportunity
        const appData = await Promise.all(
          selectedOpps.map(async opp => {
            const content = await generateApplicationContent(profile, {
              name: opp.name,
              organization: opp.organization ?? "",
              type: opp.type,
              description: opp.description ?? "",
              requirements: opp.requirements ?? "",
              amount: opp.amount ?? "",
            });
            return {
              userId: ctx.user.id,
              opportunityId: opp.id,
              businessProfileId: profile.id,
              applicationContent: content.applicationContent,
              coverLetter: content.coverLetter,
              estimatedValue: String(content.estimatedValue),
              status: "submitted" as const,
              submittedAt: new Date(),
            };
          })
        );

        await insertManyApplications(appData);

        // Update opportunity statuses to applied
        await Promise.all(
          selectedOpps.map(opp => updateOpportunityStatus(opp.id, ctx.user.id, "applied"))
        );

        const totalEstimated = appData.reduce((sum, a) => sum + parseFloat(a.estimatedValue), 0);

        await notifyOwner({
          title: "Bulk Applications Submitted",
          content: `${appData.length} applications submitted for ${profile.companyName}. Estimated value: $${totalEstimated.toLocaleString()}.`,
        });

        return { submitted: appData.length, estimatedTotal: totalEstimated };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["draft", "submitted", "pending", "approved", "rejected"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateApplicationStatus(input.id, ctx.user.id, input.status);
        return { success: true };
      }),
  }),

  // ── Outreach Emails ──────────────────────────────────────────────────────────
  outreach: router({
    getEmails: protectedProcedure.query(async ({ ctx }) => {
      return getOutreachEmails(ctx.user.id);
    }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      return getEmailStats(ctx.user.id);
    }),

    generateAndSend: protectedProcedure
      .input(z.object({
        opportunityIds: z.array(z.number()).min(1).max(50),
        followUpStep: z.number().default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Business profile not found." });

        const allOpps = await getFundingOpportunities(ctx.user.id);
        const selectedOpps = allOpps.filter(o => input.opportunityIds.includes(o.id));

        const emailData = await Promise.all(
          selectedOpps.map(async opp => {
            const email = await generateOutreachEmail(profile, {
              name: opp.name,
              organization: opp.organization ?? "",
              type: opp.type,
              contactName: opp.contactName ?? "Funding Team",
            }, input.followUpStep);

            const nextFollowUp = new Date();
            nextFollowUp.setDate(nextFollowUp.getDate() + 3); // 3-day follow-up interval

            return {
              userId: ctx.user.id,
              opportunityId: opp.id,
              subject: email.subject,
              body: email.body,
              recipientEmail: opp.contactEmail ?? "",
              recipientName: opp.contactName ?? "",
              status: "sent" as const,
              sentAt: new Date(),
              followUpStep: input.followUpStep,
              nextFollowUpAt: nextFollowUp,
            };
          })
        );

        await insertManyOutreachEmails(emailData);

        await notifyOwner({
          title: "Outreach Emails Sent",
          content: `${emailData.length} personalized emails sent for ${profile.companyName} (Step ${input.followUpStep}).`,
        });

        return { sent: emailData.length };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["queued", "sent", "opened", "replied", "bounced", "failed"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateEmailStatus(input.id, ctx.user.id, input.status);
        if (input.status === "replied") {
          await notifyOwner({
            title: "Funder Replied!",
            content: `A funder has replied to your outreach email. Check your pipeline for updates.`,
          });
        }
        return { success: true };
      }),
  }),

  // ── Dashboard ────────────────────────────────────────────────────────────────
  dashboard: router({
    getStats: protectedProcedure.query(async ({ ctx }) => {
      return getDashboardStats(ctx.user.id);
    }),
  }),

  // ── Stripe ───────────────────────────────────────────────────────────────
  stripe: stripeFeatureRouter,

  // ── Admin ────────────────────────────────────────────────────────────────────
  admin: router({
    getOverview: adminProcedure.query(async () => {
      return getAdminOverview();
    }),

    getAllUsers: adminProcedure.query(async () => {
      return getAllUsers();
    }),

    getAllProfiles: adminProcedure.query(async () => {
      return getAllBusinessProfiles();
    }),

    getAllOpportunities: adminProcedure.query(async () => {
      return getAllFundingOpportunities();
    }),

    updateUserRole: adminProcedure
      .input(z.object({ userId: z.number(), role: z.enum(["user", "admin"]) }))
      .mutation(async ({ input }) => {
        const { updateUserRole } = await import("./db");
        await updateUserRole(input.userId, input.role);
        return { success: true };
      }),

    updateApplicationStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        userId: z.number(),
        status: z.enum(["draft", "submitted", "pending", "approved", "rejected"]),
      }))
      .mutation(async ({ input }) => {
        await updateApplicationStatus(input.id, input.userId, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
