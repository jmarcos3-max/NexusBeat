import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { GitBranch, Star, GitFork, Eye, Clock, Code, AlertCircle, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  default: "#8b949e",
};

function LangBar({ languages }) {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (!total) return null;
  return (
    <div className="space-y-3">
      <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
        {Object.entries(languages).map(([lang, bytes]) => (
          <div
            key={lang}
            style={{ width: `${(bytes / total) * 100}%`, backgroundColor: LANG_COLORS[lang] || LANG_COLORS.default }}
            title={lang}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {Object.entries(languages).map(([lang, bytes]) => (
          <div key={lang} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: LANG_COLORS[lang] || LANG_COLORS.default }}
            />
            <span>{lang}</span>
            <span className="text-muted-foreground/60">{((bytes / total) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GitHub() {
  const [repoInput, setRepoInput] = useState("NexusBeat/nexus-beat");
  const [repoPath, setRepoPath] = useState("NexusBeat/nexus-beat");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["github-stats", repoPath],
    queryFn: async () => {
      const res = await base44.functions.invoke("githubStats", { repo: repoPath });
      return res.data;
    },
  });

  const repo = data?.repo;
  const commits = data?.commits || [];
  const languages = data?.languages || {};

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <GitBranch className="w-6 h-6 text-primary" />
        <h1 className="font-space font-bold text-3xl">GitHub</h1>
      </div>
      <p className="text-muted-foreground mb-8">Repository info, commits & language stats</p>

      {/* Repo selector */}
      <div className="flex gap-2 mb-8">
        <input
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          placeholder="owner/repo"
          className="flex-1 px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50 transition-colors"
          onKeyDown={(e) => e.key === "Enter" && setRepoPath(repoInput)}
        />
        <button
          onClick={() => setRepoPath(repoInput)}
          className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Load
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="glass rounded-2xl p-6 flex items-center gap-3 text-destructive">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error.message}</p>
        </div>
      )}

      {data?.error && (
        <div className="glass rounded-2xl p-6 flex items-center gap-3 text-destructive">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{data.error}</p>
        </div>
      )}

      {repo && (
        <div className="space-y-6">
          {/* Repo card */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                {repo.owner?.avatar_url && (
                  <img src={repo.owner.avatar_url} alt={repo.owner.login} className="w-10 h-10 rounded-full" />
                )}
                <div>
                  <h2 className="font-space font-bold text-xl">{repo.full_name}</h2>
                  {repo.description && <p className="text-muted-foreground text-sm mt-0.5">{repo.description}</p>}
                </div>
              </div>
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-primary hover:opacity-80 transition-opacity flex-shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" /> View on GitHub
              </a>
            </div>

            <div className="flex flex-wrap gap-6">
              {[
                { icon: Star, label: "Stars", value: repo.stargazers_count?.toLocaleString() },
                { icon: GitFork, label: "Forks", value: repo.forks_count?.toLocaleString() },
                { icon: Eye, label: "Watchers", value: repo.watchers_count?.toLocaleString() },
                { icon: GitBranch, label: "Default Branch", value: repo.default_branch },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2 text-sm">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{label}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>

            {repo.topics?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {repo.topics.map((t) => (
                  <span key={t} className="px-2.5 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Languages */}
          {Object.keys(languages).length > 0 && (
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Code className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-space font-semibold">Languages</h3>
              </div>
              <LangBar languages={languages} />
            </div>
          )}

          {/* Commits */}
          {commits.length > 0 && (
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-space font-semibold">Recent Commits</h3>
              </div>
              <div className="space-y-3">
                {commits.map((c) => (
                  <div key={c.sha} className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
                    {c.author?.avatar_url && (
                      <img src={c.author.avatar_url} alt={c.author.login} className="w-7 h-7 rounded-full flex-shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{c.commit.message.split("\n")[0]}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{c.commit.author?.name}</span>
                        <span className="text-xs text-muted-foreground/50">·</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(c.commit.author?.date), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <a
                      href={c.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                    >
                      {c.sha.slice(0, 7)}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}