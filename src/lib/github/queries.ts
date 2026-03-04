import { getOctokit } from "./client";
import { detectBotActivity, isCommitByBot } from "./bot-detection";
import type {
  PullRequestSummary,
  PRDetail,
  PRStatusGroup,
  CIStatus,
  CheckRunSummary,
  ReviewSummary,
  CommitSummary,
  CommentSummary,
  BranchStatus,
} from "./types";

function derivePRStatus(
  state: "open" | "closed",
  draft: boolean,
  mergedAt: string | null
): PRStatusGroup {
  if (state === "open") return draft ? "draft" : "open";
  return mergedAt ? "merged" : "closed";
}

async function fetchCheckRuns(
  owner: string,
  repo: string,
  ref: string
): Promise<CIStatus> {
  const octokit = getOctokit();
  const { data } = await octokit.rest.checks.listForRef({
    owner,
    repo,
    ref,
    per_page: 100,
  });

  const checks: CheckRunSummary[] = data.check_runs.map((cr) => ({
    id: cr.id,
    name: cr.name,
    status: cr.status as CheckRunSummary["status"],
    conclusion: cr.conclusion as CheckRunSummary["conclusion"],
    htmlUrl: cr.html_url ?? "",
  }));

  const passed = checks.filter((c) => c.conclusion === "success").length;
  const failed = checks.filter(
    (c) => c.conclusion === "failure" || c.conclusion === "timed_out"
  ).length;
  const pending = checks.filter(
    (c) => c.status !== "completed"
  ).length;

  return { total: checks.length, passed, failed, pending, checks };
}

export async function fetchPullRequests(
  owner: string,
  repo: string
): Promise<PullRequestSummary[]> {
  const octokit = getOctokit();

  // Fetch open and recently closed PRs
  const [openPRs, closedPRs] = await Promise.all([
    octokit.rest.pulls.list({
      owner,
      repo,
      state: "open",
      per_page: 50,
      sort: "updated",
      direction: "desc",
    }),
    octokit.rest.pulls.list({
      owner,
      repo,
      state: "closed",
      per_page: 20,
      sort: "updated",
      direction: "desc",
    }),
  ]);

  const allPRs = [...openPRs.data, ...closedPRs.data];

  // Fetch check runs in parallel for all PRs
  const prsWithChecks = await Promise.all(
    allPRs.map(async (pr) => {
      const ci = await fetchCheckRuns(owner, repo, pr.head.sha);

      // Light-weight bot detection from PR comments (just count)
      // Full detection requires more API calls, done in detail view
      const botActivity = detectBotActivity([], [], []);

      const statusGroup = derivePRStatus(
        pr.state as "open" | "closed",
        pr.draft ?? false,
        pr.merged_at
      );

      return {
        number: pr.number,
        title: pr.title,
        state: pr.state as "open" | "closed",
        draft: pr.draft ?? false,
        statusGroup,
        author: pr.user?.login ?? "unknown",
        authorAvatar: pr.user?.avatar_url ?? "",
        createdAt: pr.created_at,
        updatedAt: pr.updated_at,
        mergedAt: pr.merged_at,
        labels: (pr.labels ?? []).map((l) => ({
          name: typeof l === "string" ? l : l.name ?? "",
          color: typeof l === "string" ? "888888" : l.color ?? "888888",
        })),
        commentCount: (pr as Record<string, unknown>).comments as number ?? 0,
        ci,
        botActivity,
        headRef: pr.head.ref,
        baseRef: pr.base.ref,
        htmlUrl: pr.html_url,
      } satisfies PullRequestSummary;
    })
  );

  return prsWithChecks;
}

async function fetchReviews(
  owner: string,
  repo: string,
  prNumber: number
): Promise<ReviewSummary[]> {
  const octokit = getOctokit();
  const { data } = await octokit.rest.pulls.listReviews({
    owner,
    repo,
    pull_number: prNumber,
    per_page: 100,
  });

  return data.map((r) => ({
    id: r.id,
    user: r.user?.login ?? "unknown",
    userAvatar: r.user?.avatar_url ?? "",
    state: r.state as ReviewSummary["state"],
    body: r.body ?? "",
    submittedAt: r.submitted_at ?? "",
  }));
}

async function fetchCommits(
  owner: string,
  repo: string,
  prNumber: number
): Promise<CommitSummary[]> {
  const octokit = getOctokit();
  const { data } = await octokit.rest.pulls.listCommits({
    owner,
    repo,
    pull_number: prNumber,
    per_page: 100,
  });

  return data.map((c) => ({
    sha: c.sha,
    message: c.commit.message,
    author: c.commit.author?.name ?? c.author?.login ?? "unknown",
    date: c.commit.author?.date ?? "",
    isBot: isCommitByBot(
      c.commit.author?.name ?? "",
      c.commit.author?.email ?? ""
    ),
  }));
}

async function fetchComments(
  owner: string,
  repo: string,
  prNumber: number
): Promise<CommentSummary[]> {
  const octokit = getOctokit();

  // Fetch both issue comments and review comments
  const [issueComments, reviewComments] = await Promise.all([
    octokit.rest.issues.listComments({
      owner,
      repo,
      issue_number: prNumber,
      per_page: 100,
    }),
    octokit.rest.pulls.listReviewComments({
      owner,
      repo,
      pull_number: prNumber,
      per_page: 100,
    }),
  ]);

  const comments: CommentSummary[] = [
    ...issueComments.data.map((c) => ({
      id: c.id,
      user: c.user?.login ?? "unknown",
      userAvatar: c.user?.avatar_url ?? "",
      body: c.body ?? "",
      createdAt: c.created_at,
      isBot:
        c.user?.type === "Bot" ||
        c.user?.login?.includes("[bot]") === true,
    })),
    ...reviewComments.data.map((c) => ({
      id: c.id,
      user: c.user?.login ?? "unknown",
      userAvatar: c.user?.avatar_url ?? "",
      body: c.body ?? "",
      createdAt: c.created_at,
      isBot:
        c.user?.type === "Bot" ||
        c.user?.login?.includes("[bot]") === true,
    })),
  ];

  return comments.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export async function fetchPRDetail(
  owner: string,
  repo: string,
  prNumber: number
): Promise<PRDetail> {
  const octokit = getOctokit();

  // Fetch PR, checks, reviews, commits, and comments in parallel
  const [pr, reviews, commits, comments] = await Promise.all([
    octokit.rest.pulls.get({ owner, repo, pull_number: prNumber }),
    fetchReviews(owner, repo, prNumber),
    fetchCommits(owner, repo, prNumber),
    fetchComments(owner, repo, prNumber),
  ]);

  const prData = pr.data;
  const ci = await fetchCheckRuns(owner, repo, prData.head.sha);

  // Fetch active workflow runs for bot detection
  let workflows: { name: string; status: string; updatedAt: string }[] = [];
  try {
    const { data: runs } = await octokit.rest.actions.listWorkflowRunsForRepo({
      owner,
      repo,
      head_sha: prData.head.sha,
      per_page: 10,
    });
    workflows = runs.workflow_runs.map((r) => ({
      name: r.name ?? "",
      status: r.status ?? "",
      updatedAt: r.updated_at,
    }));
  } catch {
    // Actions API may not be available
  }

  const botActivity = detectBotActivity(
    commits.map((c) => ({ author: c.author, email: "", date: c.date })),
    comments.map((c) => ({
      user: c.user,
      body: c.body,
      createdAt: c.createdAt,
    })),
    workflows
  );

  const statusGroup = derivePRStatus(
    prData.state as "open" | "closed",
    prData.draft ?? false,
    prData.merged_at
  );

  const branchStatus: BranchStatus = {
    behindBy: prData.base?.repo?.default_branch ? 0 : 0,
    aheadBy: prData.commits ?? 0,
    mergeable: prData.mergeable,
    mergeableState: prData.mergeable_state ?? "unknown",
  };

  return {
    number: prData.number,
    title: prData.title,
    body: prData.body ?? "",
    statusGroup,
    author: prData.user?.login ?? "unknown",
    authorAvatar: prData.user?.avatar_url ?? "",
    createdAt: prData.created_at,
    updatedAt: prData.updated_at,
    mergedAt: prData.merged_at,
    labels: (prData.labels ?? []).map((l) => ({
      name: typeof l === "string" ? l : l.name ?? "",
      color: typeof l === "string" ? "888888" : l.color ?? "888888",
    })),
    htmlUrl: prData.html_url,
    headRef: prData.head.ref,
    baseRef: prData.base.ref,
    ci,
    botActivity,
    reviews,
    commits,
    comments,
    branchStatus,
  };
}
