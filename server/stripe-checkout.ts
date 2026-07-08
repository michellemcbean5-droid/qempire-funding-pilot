import Stripe from "stripe";
import express from "express";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { notifyOwner } from "./_core/notification";
import { FUNDING_PLANS, type PlanKey } from "./products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-06-24.dahlia",
});

export const stripeRouter = express.Router();

// ─── Create Checkout Session ───────────────────────────────────────────────────
stripeRouter.post("/checkout", express.json(), async (req, res) => {
  try {
    const { planKey, userId, userEmail, userName } = req.body as {
      planKey: PlanKey;
      userId: number;
      userEmail: string;
      userName: string;
    };

    const plan = FUNDING_PLANS[planKey];
    if (!plan) {
      return res.status(400).json({ error: "Invalid plan" });
    }

    const origin = req.headers.origin ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: userEmail,
      allow_promotion_codes: true,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Q-Empire FundingPilot — ${plan.name} Plan`,
              description: plan.description,
            },
            unit_amount: plan.price,
            recurring: { interval: plan.interval },
          },
          quantity: 1,
        },
      ],
      client_reference_id: userId.toString(),
      metadata: {
        user_id: userId.toString(),
        customer_email: userEmail,
        customer_name: userName ?? "",
        plan_key: planKey,
      },
      success_url: `${origin}/dashboard?subscribed=true&plan=${planKey}`,
      cancel_url: `${origin}/#pricing`,
    });

    return res.json({ url: session.url });
  } catch (err: unknown) {
    console.error("[Stripe] Checkout error:", err);
    return res.status(500).json({ error: "Failed to create checkout session" });
  }
});

// ─── Webhook ───────────────────────────────────────────────────────────────────
stripeRouter.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET ?? ""
      );
    } catch (err) {
      console.error("[Stripe] Webhook signature error:", err);
      return res.status(400).send("Webhook signature verification failed");
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log(`[Stripe] Webhook received: ${event.type}`);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = parseInt(session.metadata?.user_id ?? "0");
      const planKey = session.metadata?.plan_key ?? "starter";
      const customerEmail = session.metadata?.customer_email ?? "";
      const customerName = session.metadata?.customer_name ?? "";

      if (userId) {
        try {
          const db = await getDb();
          if (db) {
            await db
              .update(users)
              .set({
                role: "user", // keep as user; plan tracked via subscription
              })
              .where(eq(users.id, userId));
          }

          await notifyOwner({
            title: `New FundingPilot Client — ${planKey.toUpperCase()} Plan`,
            content: `${customerName} (${customerEmail}) just subscribed to the ${planKey} plan. User ID: ${userId}`,
          });
        } catch (err) {
          console.error("[Stripe] Failed to process subscription:", err);
        }
      }
    }

    return res.json({ received: true });
  }
);
