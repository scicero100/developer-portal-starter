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

export interface ReviewStatus {
  state: "idle" | "loading" | "success" | "error";
  result?: PRReviewResult;
  error?: string;
  cachedAt?: string;
}

export interface ExtensionSettings {
  apiEndpoint: string;
  apiKey: string;
  autoReview: boolean;
  postComments: boolean;
  severityThreshold: "all" | "warning" | "critical";
}
