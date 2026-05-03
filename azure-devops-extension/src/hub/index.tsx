import React, { useEffect, useState, useCallback } from "react";
import ReactDOM from "react-dom/client";
import * as SDK from "azure-devops-extension-sdk";
import { GitServiceIds, IGitApiService, PullRequestStatus } from "azure-devops-extension-api/Git";
import { PRReviewPanel } from "./PRReviewPanel";
import { ReviewApiClient } from "../services/reviewApi";
import { loadSettings } from "../services/settings";
import { ReviewStatus } from "../types";

function App() {
  const [status, setStatus] = useState<ReviewStatus>({ state: "idle" });
  const [context, setContext] = useState<{
    organization: string;
    project: string;
    repoId: string;
    pullRequestId: number;
  } | null>(null);
  const [canPostComments, setCanPostComments] = useState(false);

  useEffect(() => {
    async function init() {
      await SDK.init({ loaded: false });
      const config = SDK.getConfiguration();
      const pageContext = SDK.getPageContext();

      const org = pageContext.webContext.host.name;
      const project = pageContext.webContext.project?.name || "";
      const pullRequestId: number = config.pullRequest?.pullRequestId;
      const repoId: string = config.pullRequest?.repository?.id;

      setContext({ organization: org, project, repoId, pullRequestId });
      setCanPostComments(true);

      const settings = await loadSettings();
      // Auto-review if configured
      if (settings.autoReview && settings.apiKey) {
        triggerReview(org, project, repoId, pullRequestId, settings.apiKey, settings.apiEndpoint);
      }

      await SDK.notifyLoadSucceeded();
    }
    init().catch(console.error);
  }, []);

  const triggerReview = useCallback(
    async (
      org: string,
      project: string,
      repoId: string,
      pullRequestId: number,
      apiKey: string,
      apiEndpoint: string
    ) => {
      setStatus({ state: "loading" });
      try {
        const client = new ReviewApiClient({ apiEndpoint, apiKey, autoReview: false, postComments: false, severityThreshold: "all" });
        const result = await client.getReview(org, project, repoId, pullRequestId);
        setStatus({ state: "success", result, cachedAt: new Date().toISOString() });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setStatus({ state: "error", error: message });
      }
    },
    []
  );

  const handleRequestReview = useCallback(async () => {
    if (!context) return;
    const settings = await loadSettings();
    if (!settings.apiKey) {
      setStatus({
        state: "error",
        error: "No API key configured. Visit Project Settings > AI PR Reviewer to set up.",
      });
      return;
    }
    triggerReview(
      context.organization,
      context.project,
      context.repoId,
      context.pullRequestId,
      settings.apiKey,
      settings.apiEndpoint
    );
  }, [context, triggerReview]);

  const handlePostComments = useCallback(async () => {
    if (!context || status.state !== "success" || !status.result) return;
    const settings = await loadSettings();
    try {
      const client = new ReviewApiClient(settings);
      await client.postReviewComments(
        context.organization,
        context.project,
        context.repoId,
        context.pullRequestId,
        status.result
      );
      alert("Review comments posted to PR successfully.");
    } catch {
      alert("Failed to post review comments. Please try again.");
    }
  }, [context, status]);

  return (
    <PRReviewPanel
      onRequestReview={handleRequestReview}
      onPostComments={handlePostComments}
      status={status}
      canPostComments={canPostComments}
    />
  );
}

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(<App />);
