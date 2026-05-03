import React, { useState, useEffect, useCallback } from "react";
import { PRReviewResult, ReviewComment, ReviewStatus } from "../types";

const SEVERITY_COLOR: Record<ReviewComment["severity"], string> = {
  critical: "#d73a49",
  warning: "#e36209",
  suggestion: "#0366d6",
  info: "#6a737d",
};

const SEVERITY_LABEL: Record<ReviewComment["severity"], string> = {
  critical: "Critical",
  warning: "Warning",
  suggestion: "Suggestion",
  info: "Info",
};

const RISK_COLOR: Record<PRReviewResult["riskLevel"], string> = {
  low: "#28a745",
  medium: "#e36209",
  high: "#d73a49",
};

interface Props {
  onRequestReview: () => void;
  onPostComments: () => void;
  status: ReviewStatus;
  canPostComments: boolean;
}

function Badge({ severity }: { severity: ReviewComment["severity"] }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 3,
        fontSize: 11,
        fontWeight: 600,
        color: "#fff",
        background: SEVERITY_COLOR[severity],
        marginRight: 6,
        textTransform: "uppercase",
      }}
    >
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

function CategoryBadge({ category }: { category: ReviewComment["category"] }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 3,
        fontSize: 11,
        color: "#586069",
        background: "#f1f8ff",
        border: "1px solid #c8e1ff",
        textTransform: "capitalize",
      }}
    >
      {category}
    </span>
  );
}

function CommentCard({ comment }: { comment: ReviewComment }) {
  return (
    <div
      style={{
        border: "1px solid #e1e4e8",
        borderLeft: `4px solid ${SEVERITY_COLOR[comment.severity]}`,
        borderRadius: 4,
        padding: "12px 16px",
        marginBottom: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <Badge severity={comment.severity} />
        <CategoryBadge category={comment.category} />
        <code style={{ fontSize: 12, color: "#586069", marginLeft: "auto" }}>
          {comment.filePath}:{comment.lineNumber}
        </code>
      </div>
      <p style={{ fontSize: 14, color: "#24292e", marginBottom: comment.suggestion ? 8 : 0 }}>
        {comment.message}
      </p>
      {comment.suggestion && (
        <div
          style={{
            background: "#f6f8fa",
            border: "1px solid #e1e4e8",
            borderRadius: 3,
            padding: "8px 12px",
            fontSize: 13,
            color: "#24292e",
            fontFamily: "monospace",
            marginTop: 6,
          }}
        >
          <span style={{ color: "#6a737d", fontSize: 11, display: "block", marginBottom: 4 }}>
            SUGGESTION
          </span>
          {comment.suggestion}
        </div>
      )}
    </div>
  );
}

function ReviewResults({ result, onPostComments, canPostComments }: {
  result: PRReviewResult;
  onPostComments: () => void;
  canPostComments: boolean;
}) {
  const [filter, setFilter] = useState<ReviewComment["severity"] | "all">("all");

  const filtered = filter === "all"
    ? result.comments
    : result.comments.filter((c) => c.severity === filter);

  const counts = result.comments.reduce(
    (acc, c) => ({ ...acc, [c.severity]: (acc[c.severity] || 0) + 1 }),
    {} as Record<string, number>
  );

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Summary header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "16px 20px",
          background: "#f6f8fa",
          border: "1px solid #e1e4e8",
          borderRadius: 6,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 12, color: "#6a737d", textTransform: "uppercase", fontWeight: 600 }}>
            Risk Level
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: RISK_COLOR[result.riskLevel],
              textTransform: "capitalize",
            }}
          >
            {result.riskLevel}
          </div>
        </div>
        <div style={{ width: 1, background: "#e1e4e8", alignSelf: "stretch" }} />
        <div>
          <div style={{ fontSize: 12, color: "#6a737d", textTransform: "uppercase", fontWeight: 600 }}>
            Files
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#24292e" }}>
            {result.stats.filesChanged}
          </div>
        </div>
        <div style={{ width: 1, background: "#e1e4e8", alignSelf: "stretch" }} />
        <div>
          <div style={{ fontSize: 12, color: "#6a737d", textTransform: "uppercase", fontWeight: 600 }}>
            Changes
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            <span style={{ color: "#28a745" }}>+{result.stats.linesAdded}</span>
            {" / "}
            <span style={{ color: "#d73a49" }}>-{result.stats.linesRemoved}</span>
          </div>
        </div>
        <div style={{ width: 1, background: "#e1e4e8", alignSelf: "stretch" }} />
        <div>
          <div style={{ fontSize: 12, color: "#6a737d", textTransform: "uppercase", fontWeight: 600 }}>
            Issues
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#24292e" }}>
            {result.comments.length}
          </div>
        </div>
        {canPostComments && result.comments.length > 0 && (
          <button
            onClick={onPostComments}
            style={{
              marginLeft: "auto",
              padding: "8px 16px",
              background: "#0366d6",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Post Comments to PR
          </button>
        )}
      </div>

      {/* Summary text */}
      <div
        style={{
          padding: "16px",
          background: "#fff",
          border: "1px solid #e1e4e8",
          borderRadius: 6,
          marginBottom: 20,
          lineHeight: 1.6,
          fontSize: 14,
          color: "#24292e",
        }}
      >
        <div style={{ fontSize: 12, color: "#6a737d", fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>
          Summary
        </div>
        {result.summary}
      </div>

      {/* Positives */}
      {result.positives.length > 0 && (
        <div
          style={{
            padding: "16px",
            background: "#f0fff4",
            border: "1px solid #c3e6cb",
            borderRadius: 6,
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 12, color: "#155724", fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>
            What looks good
          </div>
          <ul style={{ paddingLeft: 20 }}>
            {result.positives.map((p, i) => (
              <li key={i} style={{ fontSize: 14, color: "#155724", marginBottom: 4 }}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Issue filter */}
      {result.comments.length > 0 && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "#6a737d", fontWeight: 600 }}>Filter:</span>
            {(["all", "critical", "warning", "suggestion", "info"] as const).map((sev) => {
              const count = sev === "all" ? result.comments.length : counts[sev] || 0;
              if (sev !== "all" && count === 0) return null;
              return (
                <button
                  key={sev}
                  onClick={() => setFilter(sev)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 20,
                    border: "1px solid",
                    borderColor: filter === sev ? (sev === "all" ? "#0366d6" : SEVERITY_COLOR[sev] ?? "#0366d6") : "#e1e4e8",
                    background: filter === sev ? (sev === "all" ? "#0366d6" : SEVERITY_COLOR[sev] ?? "#0366d6") : "#fff",
                    color: filter === sev ? "#fff" : "#24292e",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    textTransform: "capitalize",
                  }}
                >
                  {sev === "all" ? "All" : SEVERITY_LABEL[sev]} ({count})
                </button>
              );
            })}
          </div>
          <div>
            {filtered.map((comment, i) => (
              <CommentCard key={i} comment={comment} />
            ))}
          </div>
        </>
      )}

      {result.comments.length === 0 && (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            background: "#f0fff4",
            border: "1px solid #c3e6cb",
            borderRadius: 6,
            color: "#155724",
            fontSize: 16,
          }}
        >
          No issues found — this PR looks clean!
        </div>
      )}

      <div style={{ fontSize: 11, color: "#6a737d", marginTop: 16, textAlign: "right" }}>
        Reviewed at {new Date(result.reviewedAt).toLocaleString()}
      </div>
    </div>
  );
}

export function PRReviewPanel({ onRequestReview, onPostComments, status, canPostComments }: Props) {
  return (
    <div style={{ padding: "0 20px 20px", maxWidth: 900 }}>
      {status.state === "idle" && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#24292e", marginBottom: 8 }}>
            AI Pull Request Review
          </h2>
          <p style={{ color: "#6a737d", fontSize: 14, marginBottom: 24, maxWidth: 400, margin: "0 auto 24px" }}>
            Get an instant AI-powered code review — bug detection, security checks,
            performance hints, and a plain-English summary.
          </p>
          <button
            onClick={onRequestReview}
            style={{
              padding: "10px 24px",
              background: "#0366d6",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Start AI Review
          </button>
        </div>
      )}

      {status.state === "loading" && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: "3px solid #e1e4e8",
              borderTop: "3px solid #0366d6",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: "#6a737d", fontSize: 14 }}>
            Analysing your pull request…
          </p>
        </div>
      )}

      {status.state === "error" && (
        <div style={{ padding: "20px 0" }}>
          <div
            style={{
              padding: "16px",
              background: "#ffeef0",
              border: "1px solid #ffc0c5",
              borderRadius: 6,
              color: "#86181d",
              marginBottom: 16,
            }}
          >
            {status.error === "subscription_required" ? (
              <>
                <strong>Subscription required.</strong> You have used your free reviews for this month.{" "}
                <a href="https://ai-pr-reviewer.com/upgrade" target="_blank" style={{ color: "#0366d6" }}>
                  Upgrade to Pro
                </a>{" "}
                to continue.
              </>
            ) : (
              <>
                <strong>Review failed:</strong> {status.error}
              </>
            )}
          </div>
          <button
            onClick={onRequestReview}
            style={{
              padding: "8px 16px",
              background: "#fff",
              color: "#24292e",
              border: "1px solid #e1e4e8",
              borderRadius: 4,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      )}

      {status.state === "success" && status.result && (
        <ReviewResults
          result={status.result}
          onPostComments={onPostComments}
          canPostComments={canPostComments}
        />
      )}
    </div>
  );
}
