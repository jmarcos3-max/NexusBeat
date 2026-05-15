import { cn } from "@/lib/utils";

export default function GameHUD({ score, accuracy, elapsed, duration }) {
  const progress = Math.min(elapsed / duration, 1);
  const remaining = Math.max(duration - elapsed, 0);
  const mins = Math.floor(remaining / 60);
  const secs = String(Math.floor(remaining % 60)).padStart(2, "0");

  return (
    <div className="px-4 py-2 flex items-center gap-4 bg-background/80 border-b border-border/30 z-20">
      {/* Score */}
      <div className="flex-shrink-0">
        <div className="text-xs text-muted-foreground">Score</div>
        <div className="font-space font-bold text-xl text-primary tabular-nums">
          {score.toLocaleString()}
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex-1">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>{Math.floor(elapsed / 60)}:{String(Math.floor(elapsed % 60)).padStart(2, "0")}</span>
          <span>{mins}:{secs}</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-100 rounded-full"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Accuracy */}
      <div className="flex-shrink-0 text-right">
        <div className="text-xs text-muted-foreground">Accuracy</div>
        <div className={cn(
          "font-space font-bold text-xl tabular-nums",
          accuracy >= 90 ? "text-emerald-400" : accuracy >= 70 ? "text-yellow-400" : "text-red-400"
        )}>
          {accuracy}%
        </div>
      </div>
    </div>
  );
}