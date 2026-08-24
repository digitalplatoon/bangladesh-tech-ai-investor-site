import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createInvestorInquiry, getMarketDashboardRecords } from "./db";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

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
