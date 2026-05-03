export interface ReviewComment {
  filePath: string;
  lineNumber: number;
  severity: "critical" | "warning" | "suggestion" | "info";
  category: "security" | "bug" | "performance" | "style" | "maintainability";
  message: string;
  suggestion?: string;
}

export interface PRReviewResult {
  summary: string;
  riskLevel: "low" | "medium" | "high";
  stats: {
    filesChanged: number;
    linesAdded: number;
    linesRemoved: number;
  };
  comments: ReviewComment[];
  positives: string[];
  reviewedAt: string;
}

export interface ReviewRequest {
  organization: string;
  project: string;
  repoId: string;
  pullRequestId: number;
}

export interface PostCommentsRequest extends ReviewRequest {
  review: PRReviewResult;
}

export interface Tenant {
  apiKey: string;
  plan: "free" | "pro" | "team";
  reviewsThisMonth: number;
  reviewLimit: number;
  stripeCustomerId?: string;
  organization: string;
}

export const PLAN_LIMITS: Record<Tenant["plan"], number> = {
  free: 10,
  pro: 500,
  team: 5000,
};
