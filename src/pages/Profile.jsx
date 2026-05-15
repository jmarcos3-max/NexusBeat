import { User, Trophy, Heart, Music, LogOut, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import { cn } from "@/lib/utils";

export default function Profile() {
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: scores = [] } = useQuery({
    queryKey: ["my-scores"],
    queryFn: () => base44.entities.Score.filter({ user_email: user.email }, "-score", 10),
    enabled: !!user,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => base44.entities.Favorite.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const bestScore = scores[0];
  const totalScore = scores.reduce((acc, s) => acc + (s.score || 0), 0);
  const avgAccuracy = scores.length
    ? Math.round(scores.reduce((acc, s) => acc + (s.accuracy || 0), 0) / scores.length)
    : 0;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="glass rounded-3xl h-48 animate-pulse mb-6" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10 text-center">
        <User className="w-16 h-16 text-primary/30 mx-auto mb-4" />
        <h2 className="font-space font-bold text-2xl mb-2">Sign in to view your profile</h2>
        <p className="text-muted-foreground">Track your scores and favorites here.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      {/* Profile card */}
      <div className="glass rounded-3xl p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center glow-purple flex-shrink-0">
            <User className="w-8 h-8 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-space font-bold text-2xl truncate">{user.full_name || "Player"}</h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
          </div>
          <button
            onClick={() => base44.auth.logout()}
            className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-xl text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { icon: Trophy, value: totalScore.toLocaleString(), label: "Total Score", color: "text-yellow-400" },
            { icon: Star, value: `${avgAccuracy}%`, label: "Avg Accuracy", color: "text-primary" },
            { icon: Heart, value: favorites.length, label: "Favorites", color: "text-red-400" },
          ].map(({ icon: Icon, value, label, color }) => (
            <div key={label} className="bg-secondary rounded-xl p-3 text-center">
              <Icon className={cn("w-4 h-4 mx-auto mb-1", color)} />
              <div className={cn("font-space font-bold text-lg", color)}>{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent scores */}
      <div className="glass rounded-2xl p-5 mb-6">
        <h2 className="font-space font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" /> Recent Scores
        </h2>
        {scores.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">No scores yet — start playing!</p>
        ) : (
          <div className="space-y-2">
            {scores.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div>
                  <div className="text-sm font-medium">{s.track_name}</div>
                  <div className="text-xs text-muted-foreground">{s.difficulty} · {s.accuracy}% accuracy</div>
                </div>
                <div className="font-space font-bold text-primary">{s.score?.toLocaleString()}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Favorites */}
      <div className="glass rounded-2xl p-5">
        <h2 className="font-space font-semibold mb-4 flex items-center gap-2">
          <Heart className="w-4 h-4 text-red-400" /> Favorite Tracks
        </h2>
        {favorites.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">No favorites yet — heart tracks in Discover!</p>
        ) : (
          <div className="space-y-2">
            {favorites.map((f) => {
              const t = MOCK_TRACKS.find((t) => t.id === f.track_id);
              return (
                <div key={f.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                  {t && (
                    <div className={cn("w-8 h-8 rounded-lg bg-gradient-to-br flex-shrink-0", t.coverColor)} />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{f.track_name}</div>
                    <div className="text-xs text-muted-foreground">{f.artist_name} · {f.bpm} BPM</div>
                  </div>
                  <Heart className="w-4 h-4 fill-red-400 text-red-400 flex-shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}