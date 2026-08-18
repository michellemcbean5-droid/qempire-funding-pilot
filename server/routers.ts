import { TRPCError } from "@trpc/server";
import { stripeRouter as stripeFeatureRouter } from "./routers/stripe";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { storagePut, storageGetSignedUrl } from "./storage";
import {
  upsertUser,
  getUserByOpenId,
  getBusinessProfile,
  upsertBusinessProfile,
  getBusinessDocuments,
  insertBusinessDocument,
  getBusinessDocumentById,
  updateBusinessDocumentExtraction,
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
  getAutomationConsents,
  setAutomationConsent,
  insertAutomationActivity,
  getAutomationActivities,
  updateApplicationAuthorization,
  recordApplicationDeliveryEvidence,
  updateOutreachAuthorization,
  recordOutreachDeliveryEvidence,
  recordApplicationException,
  recordOutreachException,
} from "./db";
import {
  discoverFundingOpportunities,
  generateApplicationContent,
  generateOutreachEmail,
  generateBusinessSummary,
  extractBusinessCredentialsFromPdf,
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

        const documentId = await insertBusinessDocument({
          userId: ctx.user.id,
          businessProfileId: profile.id,
          fileName: input.fileName,
          fileKey: key,
          fileUrl: url,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          docType: input.docType,
        });

        await insertAutomationActivity({
          userId: ctx.user.id,
          businessDocumentId: documentId,
          category: "document",
          stage: "queued",
          title: "Credential document uploaded",
          detail: `${input.fileName} is ready for client-authorized extraction.`,
        });

        return { success: true, url, documentId };
      }),

    extractDocumentCredentials: protectedProcedure
      .input(z.object({ id: z.number(), aiProcessingConsent: z.literal(true) }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Save your business profile before extracting document credentials." });
        const document = await getBusinessDocumentById(input.id, ctx.user.id);
        if (!document) throw new TRPCError({ code: "NOT_FOUND", message: "Document not found." });

        await setAutomationConsent({
          userId: ctx.user.id,
          businessProfileId: profile.id,
          scope: "document_ai_processing",
          isGranted: true,
          attestation: "I authorize FundingPilot to use AI to extract non-sensitive business credentials from this document for my review.",
        });
        await updateBusinessDocumentExtraction(document.id, ctx.user.id, { parseStatus: "processing", aiProcessingConsent: true });
        await insertAutomationActivity({
          userId: ctx.user.id,
          businessDocumentId: document.id,
          category: "document",
          stage: "processing",
          title: "AI credential extraction started",
          detail: `Processing ${document.fileName}; sensitive identifiers are redacted before analysis.`,
        });

        const signedUrl = await storageGetSignedUrl(document.fileKey);
        const response = await fetch(signedUrl);
        if (!response.ok) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to retrieve the document securely." });
        const extraction = await extractBusinessCredentialsFromPdf(Buffer.from(await response.arrayBuffer()), document.fileName, document.mimeType);

        await updateBusinessDocumentExtraction(document.id, ctx.user.id, {
          parseStatus: extraction.status,
          aiProcessingConsent: true,
          extractedFields: extraction.fields,
          extractionConfidence: extraction.confidence,
          extractionNotes: extraction.notes,
          parsedAt: new Date(),
        });
        await insertAutomationActivity({
          userId: ctx.user.id,
          businessDocumentId: document.id,
          category: "document",
          stage: extraction.status === "ready" ? "awaiting_client_review" : "failed",
          title: extraction.status === "ready" ? "Credential fields ready for review" : "Document extraction needs attention",
          detail: extraction.notes,
        });

        return extraction;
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

        await insertAutomationActivity({
          userId: ctx.user.id,
          category: "research",
          stage: "complete",
          title: "Funding discovery complete",
          detail: `${discovered.length} matched opportunities were added to your review queue.`,
        });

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
              status: "draft" as const,
              authorizationStatus: "awaiting_client_review" as const,
            };
          })
        );

        await insertManyApplications(appData);

        const totalEstimated = appData.reduce((sum, a) => sum + parseFloat(a.estimatedValue), 0);

        await insertAutomationActivity({
          userId: ctx.user.id,
          category: "application",
          stage: "awaiting_client_review",
          title: "Application drafts ready for authorization",
          detail: `${appData.length} tailored draft applications are ready to review. No external application has been submitted.`,
        });

        await notifyOwner({
          title: "FundingPilot Application Drafts Ready",
          content: `${appData.length} application drafts were generated for ${profile.companyName}. They require client authorization and verifiable external delivery before being marked submitted. Estimated value: $${totalEstimated.toLocaleString()}.`,
        });

        return { drafted: appData.length, estimatedTotal: totalEstimated };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["draft", "submitted", "pending", "approved", "rejected"]),
      }))
      .mutation(async ({ ctx, input }) => {
        if (input.status === "submitted") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Record provider delivery evidence before marking an application submitted." });
        }
        await updateApplicationStatus(input.id, ctx.user.id, input.status);
        return { success: true };
      }),

    recordDeliveryEvidence: protectedProcedure
      .input(z.object({ id: z.number(), evidenceUrl: z.string().url().max(1024) }))
      .mutation(async ({ ctx, input }) => {
        const application = (await getApplications(ctx.user.id)).find(item => item.id === input.id);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application draft not found." });
        if (application.authorizationStatus !== "authorized") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Authorize this draft before recording an external delivery result." });
        }
        await recordApplicationDeliveryEvidence(input.id, ctx.user.id, input.evidenceUrl);
        await insertAutomationActivity({
          userId: ctx.user.id,
          applicationId: input.id,
          category: "application",
          stage: "sent_or_submitted",
          title: "Application delivery evidence recorded",
          detail: "A provider confirmation URL was recorded for this authorized application.",
          evidenceUrl: input.evidenceUrl,
        });
        return { success: true };
      }),

    recordException: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["blocked", "failed"]), exceptionReason: z.string().min(10).max(1200) }))
      .mutation(async ({ ctx, input }) => {
        const application = (await getApplications(ctx.user.id)).find(item => item.id === input.id);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application draft not found." });
        await recordApplicationException(input.id, ctx.user.id, input.status, input.exceptionReason);
        await insertAutomationActivity({
          userId: ctx.user.id,
          applicationId: input.id,
          category: "application",
          stage: "failed",
          title: `Application ${input.status}`,
          detail: input.exceptionReason,
        });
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
              status: "queued" as const,
              authorizationStatus: "awaiting_client_review" as const,
              followUpStep: input.followUpStep,
              nextFollowUpAt: nextFollowUp,
            };
          })
        );

        await insertManyOutreachEmails(emailData);

        await insertAutomationActivity({
          userId: ctx.user.id,
          category: input.followUpStep > 1 ? "follow_up" : "outreach",
          stage: "awaiting_client_review",
          title: "Outreach drafts ready for approval",
          detail: `${emailData.length} personalized email drafts are queued. No email has been sent externally.`,
        });

        await notifyOwner({
          title: "FundingPilot Outreach Drafts Ready",
          content: `${emailData.length} personalized outreach drafts are ready for ${profile.companyName} (Step ${input.followUpStep}). Client authorization and delivery evidence are required before marking them sent.`,
        });

        return { queued: emailData.length };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["queued", "sent", "opened", "replied", "bounced", "failed"]),
      }))
      .mutation(async ({ ctx, input }) => {
        if (input.status === "sent") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Record provider delivery evidence before marking outreach sent." });
        }
        await updateEmailStatus(input.id, ctx.user.id, input.status);
        if (input.status === "replied") {
          await notifyOwner({
            title: "Funder Replied!",
            content: `A funder has replied to your outreach email. Check your pipeline for updates.`,
          });
        }
        return { success: true };
      }),

    authorizeDraft: protectedProcedure
      .input(z.object({ id: z.number(), attestation: z.string().min(25).max(1200) }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Complete your profile first." });
        const email = (await getOutreachEmails(ctx.user.id)).find(item => item.id === input.id);
        if (!email) throw new TRPCError({ code: "NOT_FOUND", message: "Outreach draft not found." });
        await setAutomationConsent({ userId: ctx.user.id, businessProfileId: profile.id, scope: "outreach_sending", isGranted: true, attestation: input.attestation });
        await updateOutreachAuthorization(input.id, ctx.user.id, "authorized");
        await insertAutomationActivity({
          userId: ctx.user.id,
          outreachEmailId: input.id,
          category: email.followUpStep && email.followUpStep > 1 ? "follow_up" : "outreach",
          stage: "authorized",
          title: "Outreach draft authorized",
          detail: "The client authorized this outreach draft for the next supported delivery workflow.",
        });
        return { success: true };
      }),

    recordDeliveryEvidence: protectedProcedure
      .input(z.object({ id: z.number(), evidenceUrl: z.string().url().max(1024) }))
      .mutation(async ({ ctx, input }) => {
        const email = (await getOutreachEmails(ctx.user.id)).find(item => item.id === input.id);
        if (!email) throw new TRPCError({ code: "NOT_FOUND", message: "Outreach draft not found." });
        if (email.authorizationStatus !== "authorized") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Authorize this outreach draft before recording an external delivery result." });
        }
        await recordOutreachDeliveryEvidence(input.id, ctx.user.id, input.evidenceUrl);
        await insertAutomationActivity({
          userId: ctx.user.id,
          outreachEmailId: input.id,
          category: email.followUpStep && email.followUpStep > 1 ? "follow_up" : "outreach",
          stage: "sent_or_submitted",
          title: "Outreach delivery evidence recorded",
          detail: "A provider confirmation URL was recorded for this authorized outreach item.",
          evidenceUrl: input.evidenceUrl,
        });
        return { success: true };
      }),

    recordException: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["failed", "bounced"]), exceptionReason: z.string().min(10).max(1200) }))
      .mutation(async ({ ctx, input }) => {
        const email = (await getOutreachEmails(ctx.user.id)).find(item => item.id === input.id);
        if (!email) throw new TRPCError({ code: "NOT_FOUND", message: "Outreach draft not found." });
        await recordOutreachException(input.id, ctx.user.id, input.status, input.exceptionReason);
        await insertAutomationActivity({
          userId: ctx.user.id,
          outreachEmailId: input.id,
          category: email.followUpStep && email.followUpStep > 1 ? "follow_up" : "outreach",
          stage: "failed",
          title: `Outreach ${input.status}`,
          detail: input.exceptionReason,
        });
        return { success: true };
      }),
  }),

  // ── Consent and verifiable automation activity ───────────────────────────────
  automation: router({
    getConsents: protectedProcedure.query(async ({ ctx }) => getAutomationConsents(ctx.user.id)),

    setConsent: protectedProcedure
      .input(z.object({
        scope: z.enum(["document_ai_processing", "application_drafting", "outreach_sending", "external_submission"]),
        isGranted: z.boolean(),
        attestation: z.string().max(1200).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Complete your profile first." });
        await setAutomationConsent({ ...input, userId: ctx.user.id, businessProfileId: profile.id });
        await insertAutomationActivity({
          userId: ctx.user.id,
          category: "application",
          stage: input.isGranted ? "authorized" : "paused",
          title: input.isGranted ? "Automation consent granted" : "Automation consent paused",
          detail: `${input.scope.replace(/_/g, " ")} was ${input.isGranted ? "authorized" : "revoked"} by the client.`,
        });
        return { success: true };
      }),

    authorizeDrafts: protectedProcedure
      .input(z.object({ applicationIds: z.array(z.number()).min(1).max(50), attestation: z.string().min(25).max(1200) }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getBusinessProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Complete your profile first." });
        await setAutomationConsent({ userId: ctx.user.id, businessProfileId: profile.id, scope: "application_drafting", isGranted: true, attestation: input.attestation });
        await Promise.all(input.applicationIds.map(id => updateApplicationAuthorization(id, ctx.user.id, "authorized")));
        await insertAutomationActivity({
          userId: ctx.user.id,
          category: "application",
          stage: "authorized",
          title: "Application drafts authorized",
          detail: `${input.applicationIds.length} draft applications were authorized for the next approved workflow step.`,
        });
        return { success: true };
      }),

    getTimeline: protectedProcedure.query(async ({ ctx }) => {
      const [activities, apps, emails] = await Promise.all([
        getAutomationActivities(ctx.user.id, 30),
        getApplications(ctx.user.id),
        getOutreachEmails(ctx.user.id),
      ]);
      return { activities, applications: apps, emails };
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
