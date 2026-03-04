import reposConfig from "../../config/repos.json";

export interface RepoConfig {
  owner: string;
  name: string;
  label: string;
}

export interface AppConfig {
  repos: RepoConfig[];
  refreshIntervalMs: number;
  defaultRepo: string;
}

export const config: AppConfig = reposConfig;

export function getRepoFullName(repo: RepoConfig): string {
  return `${repo.owner}/${repo.name}`;
}

export function findRepo(fullName: string): RepoConfig | undefined {
  return config.repos.find(
    (r) => `${r.owner}/${r.name}` === fullName
  );
}
