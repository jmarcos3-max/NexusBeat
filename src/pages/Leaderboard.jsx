import { useState } from "react";
import { Trophy, Medal, Crown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import { cn } from "@/lib/utils";

const rankColors = ["text-yellow-400", "text-slate-300", "text-amber-600"];
const rankIcons = [Crown, Medal, Medal];

export default function Leaderboard() {
  const [selectedTrack, setSelectedTrack] = useState("all");

  const { data: scores = [], isLoading } = useQuery({
    queryKey: ["scores", selectedTrack],
    queryFn: () =>
      selectedTrack === "all"
        ? base44.entities.Score.list("-score", 50)
        : base44.entities.Score.filter({ track_id: selectedTrack }, "-score", 20),
  });

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Trophy className="w-7 h-7 text-yellow-400" />
        <h1 className="font-space font-bold text-3xl">Leaderboard</h1>
      </div>
      <p className="text-muted-foreground mb-8">Top scores from the community</p>

      {/* Track filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedTrack("all")}
          className={cn(
            "px-4 py-2 rounded-xl text-sm font-medium transition-all",
            selectedTrack === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          )}
        >
          All Tracks
        </button>
        {MOCK_TRACKS.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTrack(t.id)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              selectedTrack === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* Scores */}
      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="glass rounded-xl h-16 animate-pulse" />
          ))}
        </div>
      ) : scores.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No scores yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {scores.map((s, idx) => {
            const RankIcon = rankIcons[idx] || Medal;
            return (
              <div key={s.id} className="glass rounded-xl p-4 flex items-center gap-4">
                <div className={cn("w-8 text-center font-space font-bold text-lg flex-shrink-0", rankColors[idx] || "text-muted-foreground")}>
                  {idx < 3 ? <RankIcon className="w-5 h-5 mx-auto" /> : idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{s.username || s.user_email}</div>
                  <div className="text-xs text-muted-foreground">{s.track_name} · {s.difficulty}</div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="font-space font-bold text-primary">{s.score?.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{s.accuracy}% · {s.combo}x combo</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}