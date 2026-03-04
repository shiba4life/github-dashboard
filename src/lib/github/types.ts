export type PRStatusGroup = "open" | "draft" | "merged" | "closed";

export interface CheckRunSummary {
  id: number;
  name: string;
  status: "queued" | "in_progress" | "completed";
  conclusion:
    | "success"
    | "failure"
    | "neutral"
    | "cancelled"
    | "skipped"
    | "timed_out"
    | "action_required"
    | null;
  htmlUrl: string;
}

export interface CIStatus {
  total: number;
  passed: number;
  failed: number;
  pending: number;
  checks: CheckRunSummary[];
}

export interface BotActivity {
  isActive: boolean;
  lastActivity: string | null;
  activityType: "commit" | "comment" | "workflow" | null;
}

export interface PullRequestSummary {
  number: number;
  title: string;
  state: "open" | "closed";
  draft: boolean;
  statusGroup: PRStatusGroup;
  author: string;
  authorAvatar: string;
  createdAt: string;
  updatedAt: string;
  mergedAt: string | null;
  labels: { name: string; color: string }[];
  commentCount: number;
  ci: CIStatus;
  botActivity: BotActivity;
  headRef: string;
  baseRef: string;
  htmlUrl: string;
}

export interface ReviewSummary {
  id: number;
  user: string;
  userAvatar: string;
  state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED" | "PENDING";
  body: string;
  submittedAt: string;
}

export interface CommitSummary {
  sha: string;
  message: string;
  author: string;
  date: string;
  isBot: boolean;
}

export interface CommentSummary {
  id: number;
  user: string;
  userAvatar: string;
  body: string;
  createdAt: string;
  isBot: boolean;
}

export interface BranchStatus {
  behindBy: number;
  aheadBy: number;
  mergeable: boolean | null;
  mergeableState: string;
}

export interface PRDetail {
  number: number;
  title: string;
  body: string;
  statusGroup: PRStatusGroup;
  author: string;
  authorAvatar: string;
  createdAt: string;
  updatedAt: string;
  mergedAt: string | null;
  labels: { name: string; color: string }[];
  htmlUrl: string;
  headRef: string;
  baseRef: string;
  ci: CIStatus;
  botActivity: BotActivity;
  reviews: ReviewSummary[];
  commits: CommitSummary[];
  comments: CommentSummary[];
  branchStatus: BranchStatus;
}

export interface DashboardData {
  repo: string;
  prs: PullRequestSummary[];
  fetchedAt: string;
}
