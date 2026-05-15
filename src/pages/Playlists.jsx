import { useState } from "react";
import { Plus, ListMusic, Lock, Globe, Trash2, Music } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import { cn } from "@/lib/utils";

export default function Playlists() {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [selected, setSelected] = useState(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: playlists = [], isLoading } = useQuery({
    queryKey: ["playlists"],
    queryFn: () => user ? base44.entities.Playlist.filter({ user_email: user.email }) : [],
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: () => base44.entities.Playlist.create({
      user_email: user.email,
      name: newName,
      description: newDesc,
      is_public: isPublic,
      track_ids: [],
      track_names: [],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playlists"] });
      setShowCreate(false);
      setNewName("");
      setNewDesc("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Playlist.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playlists"] });
      setSelected(null);
    },
  });

  const addTrackMutation = useMutation({
    mutationFn: ({ playlist, track }) =>
      base44.entities.Playlist.update(playlist.id, {
        track_ids: [...(playlist.track_ids || []), track.id],
        track_names: [...(playlist.track_names || []), track.name],
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["playlists"] }),
  });

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10 text-center">
        <ListMusic className="w-16 h-16 text-primary/30 mx-auto mb-4" />
        <h2 className="font-space font-bold text-2xl mb-2">Sign in to create playlists</h2>
        <p className="text-muted-foreground">You need an account to save and manage playlists.</p>
      </div>
    );
  }

  const selectedPlaylist = playlists.find((p) => p.id === selected);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-space font-bold text-3xl">Playlists</h1>
          <p className="text-muted-foreground mt-1">Your curated track collections</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> New Playlist
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="glass rounded-2xl p-6 mb-6">
          <h3 className="font-semibold mb-4">New Playlist</h3>
          <div className="space-y-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist name"
              className="w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50"
            />
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)"
              className="w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50"
            />
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setIsPublic((v) => !v)}
                className={cn("w-10 h-5 rounded-full transition-colors", isPublic ? "bg-primary" : "bg-secondary border border-border")}
              >
                <div className={cn("w-4 h-4 rounded-full bg-white shadow transition-transform m-0.5", isPublic ? "translate-x-5" : "translate-x-0")} />
              </div>
              <span className="text-sm text-muted-foreground">Make public</span>
            </label>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createMutation.mutate()}
              disabled={!newName.trim()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold disabled:opacity-40"
            >
              Create
            </button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-secondary rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(3).fill(0).map((_, i) => <div key={i} className="glass rounded-2xl h-28 animate-pulse" />)}
        </div>
      ) : playlists.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <ListMusic className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No playlists yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => setSelected(pl.id === selected ? null : pl.id)}
              className={cn(
                "glass rounded-2xl p-5 cursor-pointer transition-all duration-200",
                selected === pl.id ? "border-primary/40 bg-primary/5" : "hover:border-primary/20"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <ListMusic className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{pl.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {pl.track_ids?.length || 0} tracks · {pl.is_public ? <span className="text-emerald-400">Public</span> : "Private"}
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(pl.id); }}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Track list when selected */}
              {selected === pl.id && (
                <div className="mt-4 space-y-2">
                  {(pl.track_names || []).map((name, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Music className="w-3 h-3" /> {name}
                    </div>
                  ))}
                  <div className="mt-3">
                    <p className="text-xs text-muted-foreground mb-2">Add track:</p>
                    <div className="flex flex-wrap gap-2">
                      {MOCK_TRACKS.filter((t) => !pl.track_ids?.includes(t.id)).map((t) => (
                        <button
                          key={t.id}
                          onClick={(e) => { e.stopPropagation(); addTrackMutation.mutate({ playlist: pl, track: t }); }}
                          className="px-2 py-1 bg-secondary rounded-lg text-xs hover:bg-primary/20 hover:text-primary transition-colors"
                        >
                          + {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}