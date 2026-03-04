import { Octokit } from "octokit";

let instance: Octokit | null = null;

export function getOctokit(): Octokit {
  if (!instance) {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      throw new Error("GITHUB_TOKEN environment variable is not set");
    }
    instance = new Octokit({
      auth: token,
      throttle: { enabled: false },
    });
  }
  return instance;
}
