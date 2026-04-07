import { GoogleGenAI, Type } from "@google/genai";
import { GitHubProfile, GitHubRepo, AnalysisResult } from "../types";

export async function analyzeProfile(profile: GitHubProfile, repos: GitHubRepo[]): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const repoSummary = repos.map(r => ({
    name: r.name,
    lang: r.language,
    stars: r.stargazers_count,
    desc: r.description
  })).slice(0, 20);

  const prompt = `
    Analyze this GitHub profile and repositories to predict a job role and provide career insights.
    
    Profile: ${profile.name} (@${profile.login})
    Bio: ${profile.bio}
    Public Repos: ${profile.public_repos}
    Followers: ${profile.followers}
    
    Repositories:
    ${JSON.stringify(repoSummary)}
    
    Return a JSON object with the following structure:
    {
      "predictedRole": "string",
      "confidence": number (0-100),
      "skills": ["string"],
      "suggestions": ["string"],
      "topLanguages": [{"name": "string", "value": number}],
      "activityData": [{"name": "string", "repos": number}],
      "contributionLevel": "Low" | "Moderate" | "High" | "Very High"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedRole: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          topLanguages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.NUMBER }
              }
            }
          },
          activityData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                repos: { type: Type.NUMBER }
              }
            }
          },
          contributionLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High", "Very High"] }
        },
        required: ["predictedRole", "confidence", "skills", "suggestions", "topLanguages", "activityData", "contributionLevel"]
      }
    }
  });

  return JSON.parse(response.text);
}
