# AI PR Reviewer — Backend API

## Local development

```bash
cp .env.example .env
# Fill in ANTHROPIC_API_KEY and AZURE_DEVOPS_PAT
npm install
npm run dev
```

The server starts on http://localhost:3000. A demo API key `demo-key-123` is seeded automatically.

## Test a review locally

```bash
curl -X POST http://localhost:3000/review \
  -H "Authorization: Bearer demo-key-123" \
  -H "Content-Type: application/json" \
  -d '{"organization":"myorg","project":"myproject","repoId":"repo-id","pullRequestId":42}'
```

## Deployment

Any Node.js host works. Recommended: Railway, Render, or Fly.io (all have free tiers to start).

See `../MONETIZATION.md` for full deployment instructions.
