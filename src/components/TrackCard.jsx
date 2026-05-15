import { Link } from "react-router-dom";
import { Play, Heart, Music } from "lucide-react";
import { cn } from "@/lib/utils";

const difficultyColors = {
  easy: "text-emerald-400 bg-emerald-400/10",
  medium: "text-yellow-400 bg-yellow-400/10",
  hard: "text-red-400 bg-red-400/10",
};

export default function TrackCard({ track, onFavorite, isFavorite }) {
  return (
    <div className="glass rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 group">
      {/* Cover */}
      <div className={cn("h-32 bg-gradient-to-br relative flex items-center justify-center", track.coverColor)}>
        <Music className="w-10 h-10 text-white/40" />
        <Link
          to={`/game/${track.id}`}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30"
        >
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
            <Play className="w-5 h-5 text-white ml-0.5" />
          </div>
        </Link>
        <span className={cn("absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded-full", difficultyColors[track.difficulty])}>
          {track.difficulty}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-space font-semibold text-sm truncate">{track.name}</h3>
            <p className="text-muted-foreground text-xs mt-0.5">{track.artist}</p>
          </div>
          {onFavorite && (
            <button
              onClick={() => onFavorite(track)}
              className="flex-shrink-0 p-1 rounded-lg hover:bg-secondary transition-colors"
            >
              <Heart className={cn("w-4 h-4", isFavorite ? "fill-red-400 text-red-400" : "text-muted-foreground")} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-muted-foreground">{track.bpm} BPM</span>
          <span className="text-xs text-muted-foreground">{track.genre}</span>
          <Link
            to={`/game/${track.id}`}
            className="flex items-center gap-1 text-xs text-primary font-medium hover:opacity-80 transition-opacity"
          >
            <Play className="w-3 h-3" /> Play
          </Link>
        </div>
      </div>
    </div>
  );
}