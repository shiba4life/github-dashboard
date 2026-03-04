import { PRBoard } from "@/components/dashboard/pr-board";
import { fetchPullRequests } from "@/lib/github/queries";
import { config } from "@/lib/config";
import type { DashboardData } from "@/lib/github/types";

export const dynamic = "force-dynamic";

async function getInitialData(): Promise<DashboardData | null> {
  try {
    const defaultRepo = config.repos[0];
    if (!defaultRepo) return null;
    const prs = await fetchPullRequests(defaultRepo.owner, defaultRepo.name);
    return {
      repo: `${defaultRepo.owner}/${defaultRepo.name}`,
      prs,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Failed to fetch initial data:", error);
    return null;
  }
}

export default async function Home() {
  const initialData = await getInitialData();
  return <PRBoard initialData={initialData} />;
}
