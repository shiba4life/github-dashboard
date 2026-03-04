import { NextRequest, NextResponse } from "next/server";
import { fetchPRDetail } from "@/lib/github/queries";
import { findRepo } from "@/lib/config";

export async function GET(request: NextRequest) {
  const repoParam = request.nextUrl.searchParams.get("repo");
  const numberParam = request.nextUrl.searchParams.get("number");

  if (!repoParam || !numberParam) {
    return NextResponse.json(
      { error: "Missing repo or number parameter" },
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

  const prNumber = parseInt(numberParam, 10);
  if (isNaN(prNumber)) {
    return NextResponse.json(
      { error: "Invalid PR number" },
      { status: 400 }
    );
  }

  try {
    const detail = await fetchPRDetail(
      repoConfig.owner,
      repoConfig.name,
      prNumber
    );
    return NextResponse.json(detail);
  } catch (error) {
    console.error("Failed to fetch PR detail:", error);
    return NextResponse.json(
      { error: "Failed to fetch PR detail" },
      { status: 500 }
    );
  }
}
