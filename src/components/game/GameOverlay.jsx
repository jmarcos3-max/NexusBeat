import { Link } from "react-router-dom";
import { Trophy, RotateCcw, Home, Star } from "lucide-react";
import { cn } from "@/lib/utils";

function getRank(accuracy) {
  if (accuracy >= 95) return { label: "S", color: "text-yellow-400" };
  if (accuracy >= 85) return { label: "A", color: "text-emerald-400" };
  if (accuracy >= 70) return { label: "B", color: "text-cyan-400" };
  if (accuracy >= 50) return { label: "C", color: "text-purple-400" };
  return { label: "D", color: "text-red-400" };
}

export default function GameOverlay({ state, countdown, score, accuracy, combo, hits, misses, track, onRestart }) {
  if (state === "countdown") {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50 pointer-events-none">
        <div className="text-center">
          <div className="font-space font-bold text-8xl text-primary text-glow-purple animate-ping-once">
            {countdown === 0 ? "GO!" : countdown}
          </div>
          <div className="text-muted-foreground mt-4">Get ready…</div>
        </div>
      </div>
    );
  }

  if (state === "finished") {
    const rank = getRank(accuracy);
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm z-50">
        <div className="glass rounded-3xl p-8 max-w-sm w-full mx-4 text-center">
          <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
          <h2 className="font-space font-bold text-2xl mb-1">Track Complete!</h2>
          <p className="text-muted-foreground text-sm mb-6">{track.name}</p>

          {/* Rank */}
          <div className={cn("font-space font-bold text-7xl mb-6", rank.color)}>
            {rank.label}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-secondary rounded-xl p-3">
              <div className="text-xs text-muted-foreground">Score</div>
              <div className="font-space font-bold text-xl text-primary">{score.toLocaleString()}</div>
            </div>
            <div className="bg-secondary rounded-xl p-3">
              <div className="text-xs text-muted-foreground">Accuracy</div>
              <div className={cn("font-space font-bold text-xl", accuracy >= 80 ? "text-emerald-400" : "text-yellow-400")}>
                {accuracy}%
              </div>
            </div>
            <div className="bg-secondary rounded-xl p-3">
              <div className="text-xs text-muted-foreground">Max Combo</div>
              <div className="font-space font-bold text-xl text-accent">{combo}x</div>
            </div>
            <div className="bg-secondary rounded-xl p-3">
              <div className="text-xs text-muted-foreground">Hits / Miss</div>
              <div className="font-space font-bold text-xl">
                <span className="text-emerald-400">{hits}</span>
                <span className="text-muted-foreground text-sm"> / </span>
                <span className="text-red-400">{misses}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onRestart}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-4 h-4" /> Retry
            </button>
            <Link
              to="/play"
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-foreground rounded-xl font-semibold text-sm hover:bg-secondary/80 transition-colors"
            >
              <Home className="w-4 h-4" /> Tracks
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}