import { useState, useEffect } from "react";
import { getAudiotoolClient } from "@/lib/audiotoolClient";
import { Music2, LogIn, LogOut, Folder, Loader2, ExternalLink } from "lucide-react";

export default function Audiotool() {
  const [client, setClient] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | unauthenticated | authenticated
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAudiotoolClient().then(async (at) => {
      setClient(at);
      // Wait a tick for the SDK to process any OAuth callback in the URL
      const finalStatus = at.status;
      setStatus(finalStatus);
      if (finalStatus === "authenticated") {
        loadUserAndProjects(at);
      } else {
        // If there's a code in the URL, the SDK may still be processing it — poll briefly
        const hasCode = window.location.search.includes("code=");
        if (hasCode) {
          let attempts = 0;
          const poll = setInterval(async () => {
            attempts++;
            const fresh = await getAudiotoolClient();
            if (fresh.status === "authenticated") {
              clearInterval(poll);
              setStatus("authenticated");
              loadUserAndProjects(fresh);
            } else if (attempts > 10) {
              clearInterval(poll);
              setStatus("unauthenticated");
            }
          }, 300);
        }
      }
    }).catch((err) => {
      setError(err.message);
      setStatus("unauthenticated");
    });
  }, []);

  async function loadUserAndProjects(at) {
    setLoadingProjects(true);
    try {
      const [whoami, projectsRes] = await Promise.all([
        at.users.getWhoami({}),
        at.projects.listProjects({}),
      ]);
      setUser(whoami);
      setProjects(projectsRes.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingProjects(false);
    }
  }

  function handleLogin() {
    client?.login();
  }

  function handleLogout() {
    client?.logout?.();
    setStatus("unauthenticated");
    setUser(null);
    setProjects([]);
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Music2 className="w-7 h-7 text-primary" />
        <h1 className="font-space font-bold text-3xl">Audiotool</h1>
      </div>
      <p className="text-muted-foreground mb-8">Connect your Audiotool account to access your projects</p>

      {status === "loading" && (
        <div className="flex items-center gap-3 text-muted-foreground py-12 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Connecting to Audiotool...</span>
        </div>
      )}

      {status === "unauthenticated" && (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Music2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="font-space font-bold text-2xl mb-3">Connect your Audiotool account</h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Log in with your Audiotool account to access your projects, presets, and more directly in NexusBeat.
          </p>
          <button
            onClick={handleLogin}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-all glow-purple"
          >
            <LogIn className="w-4 h-4" />
            Login with Audiotool
          </button>
          {error && <p className="text-destructive text-sm mt-4">{error}</p>}
        </div>
      )}

      {status === "authenticated" && (
        <div className="space-y-6">
          {/* User card */}
          <div className="glass rounded-2xl p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="avatar" className="w-12 h-12 rounded-xl object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Music2 className="w-6 h-6 text-primary" />
                </div>
              )}
              <div>
                <div className="font-space font-semibold">{user?.displayName || user?.name || "Audiotool User"}</div>
                <div className="text-muted-foreground text-sm">{user?.username ? `@${user.username}` : "Connected"}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-muted-foreground hover:text-foreground text-sm transition-all"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </button>
          </div>

          {/* Projects */}
          <div>
            <h2 className="font-space font-semibold text-lg mb-4 flex items-center gap-2">
              <Folder className="w-5 h-5 text-accent" />
              Your Projects
            </h2>

            {loadingProjects ? (
              <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading projects...</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="glass rounded-xl p-8 text-center text-muted-foreground text-sm">
                No projects found. Create one on Audiotool first!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {projects.map((project) => (
                  <div key={project.name || project.id} className="glass rounded-xl p-4 flex items-center justify-between group hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Music2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{project.displayName || project.name || "Untitled"}</div>
                        {project.updatedAt && (
                          <div className="text-xs text-muted-foreground">
                            Updated {new Date(Number(project.updatedAt) || project.updatedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    {project.name && (
                      <a
                        href={`https://beta.audiotool.com/studio?project=${project.name}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-all ml-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}