import { GitHubProfile, GitHubRepo } from "../types";

export async function fetchGitHubData(username: string) {
  const response = await fetch(`/api/github/${username}`);
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch GitHub data");
  }
  return await response.json() as { profile: GitHubProfile; repos: GitHubRepo[] };
}
