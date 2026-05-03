# AI Pull Request Reviewer

Get an **instant, AI-powered code review** on every Pull Request — right inside Azure DevOps.

---

## What it does

The **AI Review** tab appears on every Pull Request. One click triggers a full analysis using Claude, Anthropic's frontier AI model:

- **Plain-English summary** — understand the PR intent without reading every line
- **Bug & logic detection** — catches off-by-one errors, null dereferences, incorrect conditions
- **Security scanning** — flags SQL injection, XSS, hardcoded secrets, insecure auth
- **Performance hints** — spots N+1 queries, unnecessary allocations, slow patterns
- **Actionable fixes** — each issue includes a concrete suggestion, not just a complaint

Reviews are colour-coded by severity (Critical / Warning / Suggestion / Info) and filter by category, so reviewers can triage quickly.

---

## Features

| Feature | Free | Pro | Team |
|---|---|---|---|
| AI reviews per month | 10 | 500 | 5,000 |
| Severity filtering | ✓ | ✓ | ✓ |
| Post comments to PR | — | ✓ | ✓ |
| Auto-review on PR create | — | ✓ | ✓ |
| Priority support | — | — | ✓ |
| Price | Free | £8/user/mo | £50/org/mo |

---

## Getting started

1. Install the extension from the Visual Studio Marketplace
2. Visit **Project Settings → AI PR Reviewer** to add your API key
3. Get a free API key at [ai-pr-reviewer.com](https://ai-pr-reviewer.com)
4. Open any Pull Request and click the **AI Review** tab

---

## Privacy

Your code diffs are sent to our API, processed by Claude, and discarded. We do not store code. See our [Privacy Policy](https://ai-pr-reviewer.com/privacy).
