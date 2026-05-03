import { Request, Response, NextFunction } from "express";
import { Tenant, PLAN_LIMITS } from "../types";

// In production, replace with a real database (e.g. Postgres, DynamoDB)
// This in-memory store resets on restart — fine for development.
const tenants = new Map<string, Tenant>();

export function seedDemoTenant() {
  tenants.set("demo-key-123", {
    apiKey: "demo-key-123",
    plan: "free",
    reviewsThisMonth: 0,
    reviewLimit: PLAN_LIMITS.free,
    organization: "*",
  });
}

export function getTenant(apiKey: string): Tenant | undefined {
  return tenants.get(apiKey);
}

export function upsertTenant(tenant: Tenant) {
  tenants.set(tenant.apiKey, tenant);
}

export function incrementUsage(apiKey: string) {
  const tenant = tenants.get(apiKey);
  if (tenant) {
    tenant.reviewsThisMonth += 1;
  }
}

// Reset usage counts at the start of each month
export function resetMonthlyUsage() {
  for (const tenant of tenants.values()) {
    tenant.reviewsThisMonth = 0;
  }
}

export function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || "";
  const apiKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!apiKey) {
    res.status(401).json({ error: "Missing API key" });
    return;
  }

  const tenant = getTenant(apiKey);
  if (!tenant) {
    res.status(401).json({ error: "Invalid API key" });
    return;
  }

  if (tenant.reviewsThisMonth >= tenant.reviewLimit) {
    res.status(402).json({
      error: "subscription_required",
      message: `You have used all ${tenant.reviewLimit} reviews on the ${tenant.plan} plan. Upgrade at https://ai-pr-reviewer.com/upgrade`,
    });
    return;
  }

  (req as any).tenant = tenant;
  next();
}
