// Q-Empire FundingPilot — Stripe Subscription Plans
// Test card: 4242 4242 4242 4242

export const FUNDING_PLANS = {
  starter: {
    name: "Starter",
    description: "Up to 10 funding opportunities/month, 10 apps per batch, basic outreach",
    price: 9700, // $97.00 in cents
    interval: "month" as const,
    features: ["10 opportunities/month", "10 apps per batch", "Basic outreach", "Document vault (5 files)", "Pipeline dashboard"],
    maxOpportunities: 10,
    maxAppsPerBatch: 10,
  },
  growth: {
    name: "Growth",
    description: "Up to 30 funding opportunities/month, 30 apps per batch, personalized outreach + follow-ups",
    price: 29700, // $297.00 in cents
    interval: "month" as const,
    features: ["30 opportunities/month", "30 apps per batch", "Personalized outreach", "Follow-up automation", "Unlimited documents", "Priority support"],
    maxOpportunities: 30,
    maxAppsPerBatch: 30,
  },
  empire: {
    name: "Empire",
    description: "Unlimited discovery, 50 apps per batch, full autopilot + dedicated account manager",
    price: 59700, // $597.00 in cents
    interval: "month" as const,
    features: ["Unlimited discovery", "50 apps per batch", "Full AI outreach", "Follow-up automation", "White-glove onboarding", "Dedicated account manager"],
    maxOpportunities: 999,
    maxAppsPerBatch: 50,
  },
} as const;

export type PlanKey = keyof typeof FUNDING_PLANS;
