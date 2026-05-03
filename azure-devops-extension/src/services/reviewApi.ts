import { PRReviewResult, ExtensionSettings } from "../types";

export class ReviewApiClient {
  private settings: ExtensionSettings;

  constructor(settings: ExtensionSettings) {
    this.settings = settings;
  }

  async getReview(
    organization: string,
    project: string,
    repoId: string,
    pullRequestId: number
  ): Promise<PRReviewResult> {
    const url = `${this.settings.apiEndpoint}/review`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.settings.apiKey}`,
      },
      body: JSON.stringify({ organization, project, repoId, pullRequestId }),
    });

    if (!response.ok) {
      if (response.status === 402) {
        throw new Error("subscription_required");
      }
      const err = await response.json().catch(() => ({ message: "Request failed" }));
      throw new Error(err.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async postReviewComments(
    organization: string,
    project: string,
    repoId: string,
    pullRequestId: number,
    review: PRReviewResult
  ): Promise<void> {
    const url = `${this.settings.apiEndpoint}/review/post-comments`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.settings.apiKey}`,
      },
      body: JSON.stringify({ organization, project, repoId, pullRequestId, review }),
    });

    if (!response.ok) {
      throw new Error("Failed to post review comments");
    }
  }
}
