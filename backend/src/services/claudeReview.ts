import Anthropic from "@anthropic-ai/sdk";
import { PRReviewResult, ReviewComment } from "../types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert senior software engineer performing a thorough code review.
Your goal is to help developers ship high-quality, secure, maintainable code.

Analyse the provided pull request diff and return a JSON response with this exact structure:
{
  "summary": "Plain-English summary of what this PR does and its overall quality (2-4 sentences)",
  "riskLevel": "low" | "medium" | "high",
  "comments": [
    {
      "filePath": "relative/path/to/file.ts",
      "lineNumber": 42,
      "severity": "critical" | "warning" | "suggestion" | "info",
      "category": "security" | "bug" | "performance" | "style" | "maintainability",
      "message": "Clear description of the issue",
      "suggestion": "Concrete fix or improved code snippet (optional)"
    }
  ],
  "positives": ["List of things done well — be specific, not generic"]
}

Severity guide:
- critical: Security vulnerability, data loss risk, crash-causing bug
- warning: Logic error, likely bug, serious performance issue
- suggestion: Best practice improvement, cleaner approach available
- info: Minor style note, nice-to-have

Focus on: security (injection, auth, secrets), correctness (logic bugs, edge cases),
performance (N+1, unnecessary work), and maintainability (complexity, naming).
Return ONLY the JSON object. No markdown, no preamble.`;

interface FileDiff {
  path: string;
  diff: string;
  linesAdded: number;
  linesRemoved: number;
}

export async function reviewPullRequest(
  title: string,
  description: string,
  files: FileDiff[]
): Promise<PRReviewResult> {
  const totalAdded = files.reduce((s, f) => s + f.linesAdded, 0);
  const totalRemoved = files.reduce((s, f) => s + f.linesRemoved, 0);

  // Trim large diffs to stay within token limits
  const diffContent = files
    .map((f) => `### ${f.path}\n\`\`\`diff\n${f.diff.slice(0, 8000)}\n\`\`\``)
    .join("\n\n")
    .slice(0, 80000);

  const userMessage = `Pull Request: "${title}"

Description:
${description || "(no description provided)"}

Changed files (${files.length}):
${files.map((f) => `- ${f.path} (+${f.linesAdded}/-${f.linesRemoved})`).join("\n")}

Diffs:
${diffContent}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";

  let parsed: Omit<PRReviewResult, "stats" | "reviewedAt">;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Fallback if Claude wraps in markdown code block
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) {
      parsed = JSON.parse(match[1]);
    } else {
      throw new Error("Failed to parse AI review response");
    }
  }

  return {
    ...parsed,
    stats: {
      filesChanged: files.length,
      linesAdded: totalAdded,
      linesRemoved: totalRemoved,
    },
    reviewedAt: new Date().toISOString(),
  };
}
