import { Outlet, NavLink, useLocation } from "react-router-dom";
import { Music, Gamepad2, Search, ListMusic, User, Trophy, GitBranch, Music2 } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: Music, label: "Home" },
  { to: "/discover", icon: Search, label: "Discover" },
  { to: "/play", icon: Gamepad2, label: "Play" },
  { to: "/leaderboard", icon: Trophy, label: "Scores" },
  { to: "/playlists", icon: ListMusic, label: "Playlists" },
  { to: "/profile", icon: User, label: "Profile" },
  { to: "/github", icon: GitBranch, label: "GitHub" },
  { to: "/audiotool", icon: Music2, label: "Audiotool" },
];

export default function Layout() {
  const location = useLocation();
  const isGamePage = location.pathname.startsWith("/game/");

  if (isGamePage) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top nav - desktop */}
      <header className="hidden md:flex items-center justify-between px-8 py-4 glass border-b border-border/50 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center glow-purple">
            <Gamepad2 className="w-5 h-5 text-primary" />
          </div>
          <span className="font-space font-bold text-xl text-glow-purple">NexusBeat</span>
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/20 text-primary glow-purple"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom nav - mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border/50 z-50">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 min-w-0",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}