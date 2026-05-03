import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import reviewRouter from "./routes/review";
import billingRouter from "./routes/billing";
import { seedDemoTenant, resetMonthlyUsage } from "./middleware/auth";

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

// Security headers
app.use(helmet());

// CORS — only allow requests from Azure DevOps domains
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "https://dev.azure.com")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.some((o) => origin.startsWith(o))) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
  })
);

// Rate limiting — 60 requests per minute per IP
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    message: { error: "Too many requests, please slow down." },
  })
);

// Stripe webhooks need raw body
app.use("/billing/webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "2mb" }));

// Routes
app.use("/review", reviewRouter);
app.use("/billing", billingRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", version: "1.0.0" });
});

// Reset monthly usage counts on the 1st of each month
function scheduleMonthlyReset() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
  const msUntilNext = next.getTime() - now.getTime();
  setTimeout(() => {
    resetMonthlyUsage();
    scheduleMonthlyReset();
  }, msUntilNext);
}

// Seed a demo tenant for local development
if (process.env.NODE_ENV !== "production") {
  seedDemoTenant();
  console.log("Demo API key: demo-key-123");
}

scheduleMonthlyReset();

app.listen(PORT, () => {
  console.log(`AI PR Reviewer backend running on port ${PORT}`);
});

export default app;
