import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { FUNDING_PLANS, type PlanKey } from "../products";
import axios from "axios";

export const stripeRouter = router({
  createCheckout: protectedProcedure
    .input(z.object({ planKey: z.enum(["starter", "growth", "empire"]) }))
    .mutation(async ({ ctx, input }) => {
      const plan = FUNDING_PLANS[input.planKey as PlanKey];
      if (!plan) throw new Error("Invalid plan");

      // Call our own Express endpoint to create the Stripe session
      const origin = ctx.req.headers.origin ?? "http://localhost:3000";

      const response = await axios.post(
        `http://localhost:${process.env.PORT ?? 3000}/api/stripe/checkout`,
        {
          planKey: input.planKey,
          userId: ctx.user.id,
          userEmail: ctx.user.email ?? "",
          userName: ctx.user.name ?? "",
        }
      );

      return { url: response.data.url as string };
    }),

  getPlans: protectedProcedure.query(() => {
    return Object.entries(FUNDING_PLANS).map(([key, plan]) => ({
      key,
      name: plan.name,
      description: plan.description,
      price: plan.price,
      features: plan.features,
      maxAppsPerBatch: plan.maxAppsPerBatch,
    }));
  }),
});
