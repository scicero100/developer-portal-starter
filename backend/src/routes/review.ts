import { Router, Request, Response } from "express";
import { requireApiKey, incrementUsage } from "../middleware/auth";
import { reviewPullRequest } from "../services/claudeReview";
import { getPRDiffs, postReviewThread, postSummaryComment } from "../services/adoClient";
import { ReviewRequest, PostCommentsRequest, Tenant } from "../types";

const router = Router();

router.post("/", requireApiKey, async (req: Request, res: Response): Promise<void> => {
  const { organization, project, repoId, pullRequestId } = req.body as ReviewRequest;
  const tenant = (req as any).tenant as Tenant;
  const pat = process.env.AZURE_DEVOPS_PAT;

  if (!organization || !project || !repoId || !pullRequestId) {
    res.status(400).json({ error: "Missing required fields: organization, project, repoId, pullRequestId" });
    return;
  }

  if (!pat) {
    res.status(500).json({ error: "Server misconfiguration: AZURE_DEVOPS_PAT not set" });
    return;
  }

  try {
    const { title, description, files } = await getPRDiffs(
      organization, project, repoId, pullRequestId, pat
    );

    if (files.length === 0) {
      res.status(400).json({ error: "No file changes found in this pull request" });
      return;
    }

    const result = await reviewPullRequest(title, description, files);

    incrementUsage(tenant.apiKey);

    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("Review error:", err);
    res.status(500).json({ error: message });
  }
});

router.post("/post-comments", requireApiKey, async (req: Request, res: Response): Promise<void> => {
  const { organization, project, repoId, pullRequestId, review } = req.body as PostCommentsRequest;
  const pat = process.env.AZURE_DEVOPS_PAT;

  if (!organization || !project || !repoId || !pullRequestId || !review) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  if (!pat) {
    res.status(500).json({ error: "Server misconfiguration: AZURE_DEVOPS_PAT not set" });
    return;
  }

  try {
    // Post the summary thread first
    await postSummaryComment(organization, project, repoId, pullRequestId, review, pat);

    // Post inline comment threads (critical + warning only by default)
    const commentsToPost = review.comments.filter(
      (c) => c.severity === "critical" || c.severity === "warning"
    );

    await Promise.allSettled(
      commentsToPost.map((comment) =>
        postReviewThread(organization, project, repoId, pullRequestId, comment, pat)
      )
    );

    res.json({ posted: commentsToPost.length + 1 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("Post comments error:", err);
    res.status(500).json({ error: message });
  }
});

export default router;
