import { ReviewComment, PRReviewResult } from "../types";

const ADO_BASE = "https://dev.azure.com";
const ADO_API_VERSION = "7.1";

function adoHeaders(pat: string) {
  const token = Buffer.from(`:${pat}`).toString("base64");
  return {
    Authorization: `Basic ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

export interface FileDiff {
  path: string;
  diff: string;
  linesAdded: number;
  linesRemoved: number;
}

export async function getPRDiffs(
  organization: string,
  project: string,
  repoId: string,
  pullRequestId: number,
  pat: string
): Promise<{ title: string; description: string; files: FileDiff[] }> {
  const base = `${ADO_BASE}/${organization}/${project}/_apis/git/repositories/${repoId}`;

  // Fetch PR metadata
  const prRes = await fetch(
    `${base}/pullRequests/${pullRequestId}?api-version=${ADO_API_VERSION}`,
    { headers: adoHeaders(pat) }
  );
  if (!prRes.ok) throw new Error(`ADO PR fetch failed: ${prRes.status}`);
  const pr = await prRes.json();

  // Fetch iteration diffs (gets the actual file changes)
  const iterRes = await fetch(
    `${base}/pullRequests/${pullRequestId}/iterations?api-version=${ADO_API_VERSION}`,
    { headers: adoHeaders(pat) }
  );
  if (!iterRes.ok) throw new Error(`ADO iterations fetch failed: ${iterRes.status}`);
  const { value: iterations } = await iterRes.json();
  const lastIteration = iterations[iterations.length - 1].id;

  const changesRes = await fetch(
    `${base}/pullRequests/${pullRequestId}/iterations/${lastIteration}/changes?api-version=${ADO_API_VERSION}`,
    { headers: adoHeaders(pat) }
  );
  if (!changesRes.ok) throw new Error(`ADO changes fetch failed: ${changesRes.status}`);
  const { changeEntries } = await changesRes.json();

  const files: FileDiff[] = [];

  // Fetch diffs for each changed file (limit to 20 files to stay within token budget)
  const filesToProcess = changeEntries
    .filter((c: any) => c.item?.isFolder === false)
    .slice(0, 20);

  await Promise.all(
    filesToProcess.map(async (change: any) => {
      const path: string = change.item?.path || "";
      const changeType: string = change.changeType || "";

      if (changeType === "delete") {
        files.push({ path, diff: `[File deleted]`, linesAdded: 0, linesRemoved: 0 });
        return;
      }

      try {
        const diffRes = await fetch(
          `${base}/diffs/commits?api-version=${ADO_API_VERSION}`,
          {
            method: "POST",
            headers: adoHeaders(pat),
            body: JSON.stringify({
              baseVersionDescriptor: {
                baseVersionType: "branch",
                baseVersion: pr.targetRefName.replace("refs/heads/", ""),
              },
              targetVersionDescriptor: {
                targetVersionType: "commit",
                targetVersion: pr.lastMergeSourceCommit.commitId,
              },
              originalFilePath: path,
              modifiedFilePath: path,
            }),
          }
        );

        if (diffRes.ok) {
          const diffData = await diffRes.json();
          const diffText = diffData.blocks
            ?.map((b: any) =>
              (b.mLines || []).map((l: string) => `+${l}`).join("\n") +
              (b.oLines || []).map((l: string) => `-${l}`).join("\n")
            )
            .join("\n") || "";

          const linesAdded = (diffText.match(/^\+/gm) || []).length;
          const linesRemoved = (diffText.match(/^-/gm) || []).length;
          files.push({ path, diff: diffText, linesAdded, linesRemoved });
        }
      } catch {
        files.push({ path, diff: `[Could not fetch diff for ${path}]`, linesAdded: 0, linesRemoved: 0 });
      }
    })
  );

  return {
    title: pr.title,
    description: pr.description || "",
    files,
  };
}

export async function postReviewThread(
  organization: string,
  project: string,
  repoId: string,
  pullRequestId: number,
  comment: ReviewComment,
  pat: string
): Promise<void> {
  const url = `${ADO_BASE}/${organization}/${project}/_apis/git/repositories/${repoId}/pullRequests/${pullRequestId}/threads?api-version=${ADO_API_VERSION}`;

  const emoji: Record<ReviewComment["severity"], string> = {
    critical: "🚨",
    warning: "⚠️",
    suggestion: "💡",
    info: "ℹ️",
  };

  const body = {
    comments: [
      {
        parentCommentId: 0,
        content: `${emoji[comment.severity]} **[${comment.severity.toUpperCase()}] ${comment.category}**\n\n${comment.message}${comment.suggestion ? `\n\n**Suggested fix:**\n\`\`\`\n${comment.suggestion}\n\`\`\`` : ""}`,
        commentType: 1,
      },
    ],
    status: "active",
    threadContext: {
      filePath: comment.filePath,
      rightFileStart: { line: comment.lineNumber, offset: 1 },
      rightFileEnd: { line: comment.lineNumber, offset: 1 },
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: adoHeaders(pat),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Failed to post comment on ${comment.filePath}:${comment.lineNumber}`);
  }
}

export async function postSummaryComment(
  organization: string,
  project: string,
  repoId: string,
  pullRequestId: number,
  review: PRReviewResult,
  pat: string
): Promise<void> {
  const url = `${ADO_BASE}/${organization}/${project}/_apis/git/repositories/${repoId}/pullRequests/${pullRequestId}/threads?api-version=${ADO_API_VERSION}`;

  const riskEmoji = { low: "🟢", medium: "🟡", high: "🔴" }[review.riskLevel];
  const criticalCount = review.comments.filter((c) => c.severity === "critical").length;
  const warningCount = review.comments.filter((c) => c.severity === "warning").length;

  const content = [
    `## 🤖 AI Code Review`,
    ``,
    `**Risk Level:** ${riskEmoji} ${review.riskLevel.toUpperCase()}  `,
    `**Files changed:** ${review.stats.filesChanged}  `,
    `**Lines:** +${review.stats.linesAdded} / -${review.stats.linesRemoved}  `,
    `**Issues found:** ${review.comments.length} (${criticalCount} critical, ${warningCount} warnings)`,
    ``,
    `### Summary`,
    review.summary,
    review.positives.length > 0 ? `\n### ✅ What looks good\n${review.positives.map((p) => `- ${p}`).join("\n")}` : "",
    ``,
    `---`,
    `*Reviewed by [AI PR Reviewer](https://ai-pr-reviewer.com) powered by Claude*`,
  ]
    .filter((l) => l !== undefined)
    .join("\n");

  await fetch(url, {
    method: "POST",
    headers: adoHeaders(pat),
    body: JSON.stringify({
      comments: [{ parentCommentId: 0, content, commentType: 1 }],
      status: "active",
    }),
  });
}
