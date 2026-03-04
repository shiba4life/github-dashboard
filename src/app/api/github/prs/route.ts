import { NextRequest, NextResponse } from "next/server";
import { fetchPullRequests } from "@/lib/github/queries";
import { findRepo } from "@/lib/config";

export async function GET(request: NextRequest) {
  const repoParam = request.nextUrl.searchParams.get("repo");

  if (!repoParam) {
    return NextResponse.json(
      { error: "Missing repo parameter (e.g., ?repo=owner/name)" },
      { status: 400 }
    );
  }

  const repoConfig = findRepo(repoParam);
  if (!repoConfig) {
    return NextResponse.json(
      { error: `Repo ${repoParam} not found in config` },
      { status: 404 }
    );
  }

  try {
    const prs = await fetchPullRequests(repoConfig.owner, repoConfig.name);
    return NextResponse.json({
      repo: repoParam,
      prs,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch PRs:", error);
    return NextResponse.json(
      { error: "Failed to fetch pull requests" },
      { status: 500 }
    );
  }
}
