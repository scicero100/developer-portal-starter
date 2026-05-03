import { Router, Request, Response } from "express";
import Stripe from "stripe";
import { upsertTenant, getTenant, PLAN_LIMITS } from "../middleware/auth";
import { Tenant } from "../types";
import { v4 as uuid } from "uuid";

const router = Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-06-20",
});

// Pricing table (Stripe price IDs — create these in your Stripe dashboard)
const PRICE_IDS: Record<string, string> = {
  pro_monthly: process.env.STRIPE_PRICE_PRO_MONTHLY || "price_pro_monthly",
  team_monthly: process.env.STRIPE_PRICE_TEAM_MONTHLY || "price_team_monthly",
};

// Create a new API key and redirect to Stripe Checkout
router.post("/subscribe", async (req: Request, res: Response): Promise<void> => {
  const { plan, organization, email } = req.body as {
    plan: "pro" | "team";
    organization: string;
    email: string;
  };

  if (!plan || !organization || !email) {
    res.status(400).json({ error: "Missing plan, organization, or email" });
    return;
  }

  const priceId = PRICE_IDS[`${plan}_monthly`];
  if (!priceId) {
    res.status(400).json({ error: "Unknown plan" });
    return;
  }

  const apiKey = `aipr_${uuid().replace(/-/g, "")}`;

  const customer = await stripe.customers.create({ email, metadata: { organization, apiKey } });

  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    mode: "subscription",
    success_url: `${process.env.APP_URL}/billing/success?apiKey=${apiKey}`,
    cancel_url: `${process.env.APP_URL}/billing/cancel`,
    metadata: { apiKey, organization, plan },
  });

  // Pre-create tenant — will activate on webhook
  upsertTenant({
    apiKey,
    plan,
    reviewsThisMonth: 0,
    reviewLimit: 0, // 0 = inactive until payment confirmed
    stripeCustomerId: customer.id,
    organization,
  });

  res.json({ checkoutUrl: session.url, apiKey });
});

// Stripe webhook — activates/updates subscriptions
router.post("/webhook", async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers["stripe-signature"] as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Webhook error";
    res.status(400).send(`Webhook Error: ${msg}`);
    return;
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const { apiKey, plan, organization } = session.metadata || {};
      if (apiKey && plan && organization) {
        upsertTenant({
          apiKey,
          plan: plan as Tenant["plan"],
          reviewsThisMonth: 0,
          reviewLimit: PLAN_LIMITS[plan as Tenant["plan"]],
          stripeCustomerId: session.customer as string,
          organization,
        });
      }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const customer = await stripe.customers.retrieve(sub.customer as string);
      const apiKey = (customer as Stripe.Customer).metadata?.apiKey;
      if (apiKey) {
        const tenant = getTenant(apiKey);
        if (tenant) {
          upsertTenant({ ...tenant, plan: "free", reviewLimit: PLAN_LIMITS.free });
        }
      }
      break;
    }
  }

  res.json({ received: true });
});

// Get current usage (for the dashboard page)
router.get("/usage", async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers.authorization || "";
  const apiKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const tenant = getTenant(apiKey);

  if (!tenant) {
    res.status(401).json({ error: "Invalid API key" });
    return;
  }

  res.json({
    plan: tenant.plan,
    reviewsThisMonth: tenant.reviewsThisMonth,
    reviewLimit: tenant.reviewLimit,
    remaining: Math.max(0, tenant.reviewLimit - tenant.reviewsThisMonth),
  });
});

export default router;
