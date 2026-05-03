# How to earn £100/month from this plugin

## The math

| Scenario | Customers | Price | Monthly Revenue |
|---|---|---|---|
| Conservative | 2 orgs | £50/org | £100 |
| Realistic (3 months in) | 5 orgs | £50/org | £250 |
| Scaled | 20 orgs + 50 pro users | £50 + £8 | £1,400 |

Running costs at 2 paying orgs:
- Render.com / Railway backend: ~£5/mo
- Claude API (100 reviews × ~£0.02): ~£2/mo
- Total costs: ~**£7/mo → ~£93 profit**

---

## Step-by-step launch plan

### 1. Create a publisher account (free, 30 mins)
1. Go to https://marketplace.visualstudio.com/manage
2. Sign in with a Microsoft account
3. Create a publisher — pick a professional name (e.g. `DevFlowAI`)
4. Verify your publisher identity

### 2. Deploy the backend (30 mins)

**Cheapest option — Railway.app:**
```bash
cd backend
npm install
# Push to GitHub, connect Railway, set env vars
```

Set these environment variables in Railway:
```
ANTHROPIC_API_KEY=sk-ant-...
AZURE_DEVOPS_PAT=...        # A PAT with Code (Read) scope
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
APP_URL=https://your-railway-app.up.railway.app
NODE_ENV=production
JWT_SECRET=<32 random chars>
ALLOWED_ORIGINS=https://dev.azure.com,https://aex.dev.azure.com
```

**Azure DevOps PAT setup:**
- Go to dev.azure.com → User Settings → Personal Access Tokens
- Create a token with `Code (Read)` and `Pull Request Threads (Read & Write)` scopes
- This is what lets the backend read PR diffs and post comments

### 3. Set up Stripe billing (1 hour)
1. Create account at stripe.com
2. Create two products:
   - **Pro Plan** — £8/user/month (recurring) → note the Price ID
   - **Team Plan** — £50/organisation/month (recurring) → note the Price ID
3. Set env vars `STRIPE_PRICE_PRO_MONTHLY` and `STRIPE_PRICE_TEAM_MONTHLY`
4. Add webhook endpoint: `https://your-backend/billing/webhook`
   - Listen for: `checkout.session.completed`, `customer.subscription.deleted`

### 4. Build and publish the extension (1 hour)

```bash
cd azure-devops-extension
npm install
# Edit vss-extension.json: set your publisher ID and API endpoint
npm run package   # creates a .vsix file
```

Publish to marketplace:
```bash
npm run publish
```

Or upload the `.vsix` manually at:
https://marketplace.visualstudio.com/manage

**Set pricing:** In the marketplace management portal, set the extension as paid
and point to your Stripe checkout (or use the built-in Azure Marketplace billing).

### 5. Get your first paying customer (the hard part — but doable)

**Quickest routes:**
- Post in r/azuredevops — "built an AI PR reviewer, first 3 teams free for feedback"
- Find Azure DevOps communities on LinkedIn/Slack
- Post on Hacker News "Show HN"
- Cold email 20 CTOs/dev leads at companies you know use Azure DevOps
- Your own employer — internal tools budget is often a quick yes

**Sales pitch (one sentence):** "Catches security bugs and saves your team 20 minutes per PR review, for less than one coffee per developer per month."

---

## Replacing the in-memory tenant store with a database

The backend's `src/middleware/auth.ts` uses an in-memory Map for tenants.
Before going to production, replace it with a proper database:

```bash
# Recommended: Postgres on Railway (free tier available)
npm install pg @types/pg
```

Update `auth.ts` to use SQL queries. Schema:

```sql
CREATE TABLE tenants (
  api_key TEXT PRIMARY KEY,
  plan TEXT NOT NULL DEFAULT 'free',
  reviews_this_month INT NOT NULL DEFAULT 0,
  review_limit INT NOT NULL DEFAULT 10,
  stripe_customer_id TEXT,
  organization TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## Month-by-month forecast

| Month | Action | Revenue |
|---|---|---|
| 1 | Launch free tier, get 20 free users | £0 |
| 2 | Convert 2 orgs to Team plan | £100 |
| 3 | Word-of-mouth, 2 more orgs | £200 |
| 6 | 8 orgs + 30 pro users | £640 |
| 12 | 20 orgs + 100 pro | £1,800 |

The extension is low-churn because it integrates into daily workflow.
Once a team relies on it for reviews, they don't cancel.
