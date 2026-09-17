import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { createInvestorInquiry, createPortfolioProject, getAllPortfolioProjects, getMarketDashboardRecords, getPublicPortfolioProjects, updatePortfolioProject } from "./db";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

const portfolioStatusSchema = z.enum(["live", "building", "pilot", "incubation", "paused", "archived"]);
const secureUrlSchema = z.string().url().max(500).refine((value) => value.startsWith("https://"), "Use an HTTPS URL");
const portfolioCoverImageSchema = z.string().max(500).regex(
  /^\/manus-storage\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/,
  "Use an uploaded /manus-storage image asset",
);
const portfolioProjectInput = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
  canonicalUrl: secureUrlSchema.nullable().optional(),
  category: z.string().trim().min(2).max(120),
  marketScope: z.string().trim().min(2).max(120),
  status: portfolioStatusSchema,
  shortDescription: z.string().trim().min(20).max(600),
  proofText: z.string().trim().max(600).nullable().optional(),
  evidenceUrl: secureUrlSchema.nullable().optional(),
  coverImageUrl: portfolioCoverImageSchema.nullable().optional(),
  sortOrder: z.number().int().min(0).max(999),
  isPublic: z.boolean(),
  featured: z.boolean(),
  verifiedAt: z.coerce.date().nullable().optional(),
}).superRefine((input, ctx) => {
  if (input.status === "live" && !input.canonicalUrl) {
    ctx.addIssue({ code: "custom", path: ["canonicalUrl"], message: "Live products require a validated HTTPS URL" });
  }
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  market: router({
    dashboard: publicProcedure.query(async () => {
      const { metrics, milestones } = await getMarketDashboardRecords();
      const metricByKey = new Map(metrics.map((metric) => [metric.metricKey, metric]));
      const ictExports = metricByKey.get("ict_exports");
      const startupFunding = metricByKey.get("startup_funding");

      if (!ictExports || !startupFunding) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Dashboard records are incomplete" });
      }

      return {
        ictExports,
        startupFunding,
        policyMilestones: milestones,
      };
    }),
  }),
  portfolio: router({
    list: publicProcedure.query(() => getPublicPortfolioProjects()),
    adminList: adminProcedure.query(() => getAllPortfolioProjects()),
    create: adminProcedure.input(portfolioProjectInput).mutation(async ({ input }) => {
      await createPortfolioProject({
        ...input,
        canonicalUrl: input.canonicalUrl ?? null,
        proofText: input.proofText ?? null,
        evidenceUrl: input.evidenceUrl ?? null,
        coverImageUrl: input.coverImageUrl ?? null,
        verifiedAt: input.verifiedAt ?? null,
      });
      return { success: true } as const;
    }),
    update: adminProcedure.input(portfolioProjectInput.safeExtend({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      const { id, ...project } = input;
      await updatePortfolioProject(id, {
        ...project,
        canonicalUrl: project.canonicalUrl ?? null,
        proofText: project.proofText ?? null,
        evidenceUrl: project.evidenceUrl ?? null,
        coverImageUrl: project.coverImageUrl ?? null,
        verifiedAt: project.verifiedAt ?? null,
      });
      return { success: true } as const;
    }),
    archive: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      await updatePortfolioProject(input.id, { status: "archived", isPublic: false, featured: false });
      return { success: true } as const;
    }),
    reorder: adminProcedure.input(z.object({ id: z.number().int().positive(), sortOrder: z.number().int().min(0).max(999) })).mutation(async ({ input }) => {
      await updatePortfolioProject(input.id, { sortOrder: input.sortOrder });
      return { success: true } as const;
    }),
  }),
  investor: router({
    requestMaterials: publicProcedure
      .input(z.object({
        fullName: z.string().trim().min(2).max(160),
        email: z.string().trim().email().max(320),
        organisation: z.string().trim().max(180).optional(),
        country: z.string().trim().max(120).optional(),
        investmentFocus: z.string().trim().min(2).max(120),
        message: z.string().trim().max(2000).optional(),
        requestedMaterials: z.array(z.enum(["full-deck", "case-study", "both"])).min(1).max(2),
        website: z.string().max(0).optional(),
      }))
      .mutation(async ({ input }) => {
        if (input.website) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid request" });
        }

        await createInvestorInquiry({
          fullName: input.fullName,
          email: input.email,
          organisation: input.organisation || null,
          country: input.country || null,
          investmentFocus: input.investmentFocus,
          message: input.message || null,
          requestedMaterials: input.requestedMaterials.join(","),
        });

        return { success: true } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
