import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import TrackCard from "@/components/TrackCard";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const GENRES = ["All", "Electronic", "Synthwave", "Drum & Bass", "Lo-fi", "Trance", "House"];
const DIFFICULTIES = ["All", "easy", "medium", "hard"];

export default function Discover() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => base44.entities.Favorite.filter({ user_email: user?.email }),
    enabled: !!user?.email,
  });

  const addFavMutation = useMutation({
    mutationFn: (track) =>
      base44.entities.Favorite.create({
        user_email: user.email,
        track_id: track.id,
        track_name: track.name,
        artist_name: track.artist,
        bpm: track.bpm,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  const removeFavMutation = useMutation({
    mutationFn: (favId) => base44.entities.Favorite.delete(favId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  function handleFavorite(track) {
    if (!user) return;
    const existing = favorites.find((f) => f.track_id === track.id);
    if (existing) {
      removeFavMutation.mutate(existing.id);
    } else {
      addFavMutation.mutate(track);
    }
  }

  const filtered = MOCK_TRACKS.filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.artist.toLowerCase().includes(search.toLowerCase());
    const matchGenre = genre === "All" || t.genre === genre;
    const matchDiff = difficulty === "All" || t.difficulty === difficulty;
    return matchSearch && matchGenre && matchDiff;
  });

  const favSet = new Set(favorites.map((f) => f.track_id));

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-space font-bold text-3xl mb-2">Discover</h1>
      <p className="text-muted-foreground mb-8">Find tracks to play and add to your playlists</p>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tracks, artists..."
          className="w-full pl-11 pr-4 py-3 bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-medium">Genre:</span>
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                genre === g ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">Difficulty:</span>
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                difficulty === d ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filtered.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
            onFavorite={user ? handleFavorite : undefined}
            isFavorite={favSet.has(track.id)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-muted-foreground">No tracks found</div>
        )}
      </div>
    </div>
  );
}