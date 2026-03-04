import type { BotActivity } from "./types";

const BOT_AUTHORS = ["claude[bot]", "github-actions[bot]"];
const BOT_EMAILS = ["claude@anthropic.com"];
const BOT_COMMIT_AUTHORS = ["Claude Code", "Claude"];
const CLAUDE_WORKFLOW_NAMES = ["Claude Code", "Auto-Fix Failing Tests", "auto-fix"];
const CLAUDE_MENTIONS = ["claude", "Claude Code", "auto-fix"];

interface CommitInfo {
  author: string;
  email: string;
  date: string;
}

interface CommentInfo {
  user: string;
  body: string;
  createdAt: string;
}

interface WorkflowInfo {
  name: string;
  status: string;
  updatedAt: string;
}

export function detectBotActivity(
  commits: CommitInfo[],
  comments: CommentInfo[],
  workflows: WorkflowInfo[]
): BotActivity {
  let lastActivity: string | null = null;
  let activityType: BotActivity["activityType"] = null;

  // Check commits by Claude Code
  for (const commit of commits) {
    if (
      BOT_COMMIT_AUTHORS.some((a) => commit.author.includes(a)) ||
      BOT_EMAILS.includes(commit.email)
    ) {
      if (!lastActivity || commit.date > lastActivity) {
        lastActivity = commit.date;
        activityType = "commit";
      }
    }
  }

  // Check comments from bots mentioning Claude
  for (const comment of comments) {
    const isBot = BOT_AUTHORS.includes(comment.user);
    const mentionsClaude = CLAUDE_MENTIONS.some((m) =>
      comment.body.toLowerCase().includes(m.toLowerCase())
    );
    if (isBot || mentionsClaude) {
      if (!lastActivity || comment.createdAt > lastActivity) {
        lastActivity = comment.createdAt;
        activityType = "comment";
      }
    }
  }

  // Check active Claude workflows
  for (const wf of workflows) {
    const isClaude = CLAUDE_WORKFLOW_NAMES.some((n) =>
      wf.name.toLowerCase().includes(n.toLowerCase())
    );
    if (isClaude && (wf.status === "in_progress" || wf.status === "queued")) {
      if (!lastActivity || wf.updatedAt > lastActivity) {
        lastActivity = wf.updatedAt;
        activityType = "workflow";
      }
    }
  }

  return {
    isActive: activityType !== null,
    lastActivity,
    activityType,
  };
}

export function isCommitByBot(authorName: string, email: string): boolean {
  return (
    BOT_COMMIT_AUTHORS.some((a) => authorName.includes(a)) ||
    BOT_EMAILS.includes(email)
  );
}
