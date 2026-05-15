import { Link } from "react-router-dom";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import { Gamepad2, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const difficultyColors = {
  easy: "text-emerald-400",
  medium: "text-yellow-400",
  hard: "text-red-400",
};

const difficultyBg = {
  easy: "bg-emerald-400/10 border-emerald-400/20",
  medium: "bg-yellow-400/10 border-yellow-400/20",
  hard: "bg-red-400/10 border-red-400/20",
};

export default function Play() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Gamepad2 className="w-7 h-7 text-primary" />
        <h1 className="font-space font-bold text-3xl">Choose Your Track</h1>
      </div>
      <p className="text-muted-foreground mb-10">Select a track and start playing. Tap circles to the beat!</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_TRACKS.map((track) => (
          <Link
            key={track.id}
            to={`/game/${track.id}`}
            className="glass rounded-2xl p-5 flex items-center gap-5 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 group"
          >
            {/* Cover thumbnail */}
            <div className={cn("w-16 h-16 rounded-xl bg-gradient-to-br flex-shrink-0 flex items-center justify-center", track.coverColor)}>
              <Gamepad2 className="w-7 h-7 text-white/50" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-space font-semibold truncate group-hover:text-primary transition-colors">
                  {track.name}
                </h3>
                <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0", difficultyBg[track.difficulty], difficultyColors[track.difficulty])}>
                  {track.difficulty}
                </span>
              </div>

              <p className="text-muted-foreground text-sm mt-0.5">{track.artist} · {track.genre}</p>

              <div className="flex items-center gap-4 mt-2">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Zap className="w-3 h-3" /> {track.bpm} BPM
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" /> {Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, "0")}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}