import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Github, 
  Search, 
  Loader2, 
  Users, 
  BookOpen, 
  Code2, 
  TrendingUp, 
  Lightbulb, 
  Share2, 
  Moon, 
  Sun,
  ExternalLink,
  ChevronRight,
  Award
} from "lucide-react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from "recharts";
import { cn } from "./lib/utils";
import { fetchGitHubData } from "./services/github";
import { analyzeProfile } from "./services/gemini";
import { GitHubProfile, GitHubRepo, AnalysisResult } from "./types";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function App() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setError(null);
    setProfile(null);
    setAnalysis(null);

    try {
      const data = await fetchGitHubData(username);
      setProfile(data.profile);
      setRepos(data.repos);
      
      const result = await analyzeProfile(data.profile, data.repos);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "GitHub Profile Analysis",
        text: `Check out my GitHub profile analysis! My predicted role is ${analysis?.predictedRole}.`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-500",
      "bg-gradient-to-b from-white to-blue-50/30 text-slate-900",
      "dark:from-slate-950 dark:to-slate-900 dark:text-slate-50"
    )}>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Github className="h-6 w-6" />
            <span className="hidden sm:inline">GitRole Analyzer</span>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!profile && !loading && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[75vh] text-center relative"
            >
              {/* Decorative Background Elements */}
              <div className="absolute -z-10 top-1/4 left-1/4 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -z-10 bottom-1/4 right-1/4 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl animate-pulse delay-700" />

              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="mb-8 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 p-5 text-white shadow-2xl shadow-blue-500/30"
              >
                <Github className="h-14 w-14" />
              </motion.div>
              
              <h1 className="mb-6 text-5xl font-black tracking-tight sm:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-400">
                GitHub Profile <br className="hidden sm:block" />
                <span className="text-blue-600">Job Role</span> Analyzer
              </h1>
              
              <p className="mb-10 max-w-2xl text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
                Discover your career potential. Our AI analyzes your repositories and contributions to find your perfect professional match.
              </p>
              
              <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-4 w-full max-w-2xl items-center">
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Enter GitHub username (e.g. torvalds)"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-5 pl-14 text-lg shadow-xl outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white"
                  />
                  <Search className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto rounded-2xl bg-blue-600 px-10 py-5 font-bold text-white shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
                >
                  Analyze Profile
                </button>
              </form>
              
              {error && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 text-red-500 font-semibold bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-full"
                >
                  {error}
                </motion.p>
              )}

              <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
                {[
                  { icon: Code2, title: "Skill Detection", desc: "Identify your core programming languages and frameworks." },
                  { icon: TrendingUp, title: "Activity Insights", desc: "Understand your contribution patterns and repo activity." },
                  { icon: Award, title: "Role Prediction", desc: "Get AI-powered career path recommendations." }
                ].map((feature, i) => (
                  <div key={i} className="flex flex-col items-center p-4">
                    <div className="mb-4 rounded-full bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30">
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mb-2 font-bold">{feature.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[70vh]"
            >
              <div className="relative">
                <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
                <Github className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-blue-600" />
              </div>
              <h2 className="mt-8 text-2xl font-bold animate-pulse">Analyzing GitHub profile...</h2>
              <p className="mt-2 text-slate-500">Fetching repositories and generating AI insights</p>
            </motion.div>
          )}

          {profile && analysis && !loading && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Profile Overview */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <div className="rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <div className="flex flex-col items-center text-center">
                      <img
                        src={profile.avatar_url}
                        alt={profile.name}
                        className="h-32 w-32 rounded-full border-4 border-blue-500/20 shadow-lg"
                        referrerPolicy="no-referrer"
                      />
                      <h2 className="mt-4 text-2xl font-bold">{profile.name || profile.login}</h2>
                      <p className="text-blue-600 font-medium">@{profile.login}</p>
                      <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm italic">
                        {profile.bio || "No bio available"}
                      </p>
                      
                      <div className="mt-6 grid w-full grid-cols-3 gap-4 border-t border-slate-100 pt-6 dark:border-slate-800">
                        <div className="flex flex-col items-center">
                          <BookOpen className="h-5 w-5 text-slate-400 mb-1" />
                          <span className="font-bold">{profile.public_repos}</span>
                          <span className="text-[10px] uppercase text-slate-500">Repos</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Users className="h-5 w-5 text-slate-400 mb-1" />
                          <span className="font-bold">{profile.followers}</span>
                          <span className="text-[10px] uppercase text-slate-500">Followers</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <TrendingUp className="h-5 w-5 text-slate-400 mb-1" />
                          <span className="font-bold">{profile.following}</span>
                          <span className="text-[10px] uppercase text-slate-500">Following</span>
                        </div>
                      </div>

                      <a
                        href={profile.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 font-bold transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                      >
                        View Profile <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                  {/* Prediction Card */}
                  <div className="relative overflow-hidden rounded-3xl bg-blue-600 p-8 text-white shadow-xl shadow-blue-500/20">
                    <div className="relative z-10">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">Predicted Job Role</p>
                          <h2 className="mt-1 text-4xl font-black">{analysis.predictedRole}</h2>
                        </div>
                        <div className="flex flex-col items-end">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                            <span className="text-xl font-bold">{analysis.confidence}%</span>
                          </div>
                          <p className="mt-2 text-blue-100 text-xs">Confidence Score</p>
                        </div>
                      </div>
                      
                      <div className="mt-8">
                        <p className="text-blue-100 text-sm mb-3">Detected Skills</p>
                        <div className="flex flex-wrap gap-2">
                          {analysis.skills.map((skill, i) => (
                            <span key={i} className="rounded-full bg-white/20 px-4 py-1 text-sm font-medium backdrop-blur-sm">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
                  </div>

                  {/* AI Suggestions */}
                  <div className="rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 mb-6">
                      <Lightbulb className="h-6 w-6 text-amber-500" />
                      <h3 className="text-xl font-bold">AI Career Insights</h3>
                    </div>
                    <div className="space-y-4">
                      {analysis.suggestions.map((suggestion, i) => (
                        <div key={i} className="flex gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                            {i + 1}
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <h3 className="mb-6 text-xl font-bold">Language Usage</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analysis.topLanguages}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {analysis.topLanguages.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            borderRadius: '12px', 
                            border: 'none', 
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            backgroundColor: darkMode ? '#1e293b' : '#fff',
                            color: darkMode ? '#fff' : '#000'
                          }} 
                        />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <h3 className="mb-6 text-xl font-bold">Repository Activity</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analysis.activityData}>
                        <XAxis dataKey="name" stroke={darkMode ? "#475569" : "#94a3b8"} fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke={darkMode ? "#475569" : "#94a3b8"} fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          cursor={{ fill: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                          contentStyle={{ 
                            borderRadius: '12px', 
                            border: 'none', 
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            backgroundColor: darkMode ? '#1e293b' : '#fff',
                            color: darkMode ? '#fff' : '#000'
                          }} 
                        />
                        <Bar dataKey="repos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-col items-center justify-center gap-4 pt-8 sm:flex-row">
                <button
                  onClick={() => {
                    setProfile(null);
                    setAnalysis(null);
                    setUsername("");
                  }}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-3 font-bold transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  Analyze Another Profile
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700"
                >
                  <Share2 className="h-5 w-5" /> Share Results
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-16 border-t border-slate-200 py-8 dark:border-slate-800">
        <div className="container mx-auto px-4 text-center text-slate-500">
          <p>© 2026 GitRole Analyzer. Powered by Rahi Suthar.</p>
        </div>
      </footer>
    </div>
  );
}
