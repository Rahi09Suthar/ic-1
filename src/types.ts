export interface GitHubProfile {
  login: string;
  avatar_url: string;
  name: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

export interface GitHubRepo {
  name: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
  description: string;
  updated_at: string;
}

export interface AnalysisResult {
  predictedRole: string;
  confidence: number;
  skills: string[];
  suggestions: string[];
  topLanguages: { name: string; value: number }[];
  activityData: { name: string; repos: number }[];
  contributionLevel: "Low" | "Moderate" | "High" | "Very High";
}
