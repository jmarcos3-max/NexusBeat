import { Link } from "react-router-dom";
import { Gamepad2, Music, Trophy, Zap, ChevronRight, Star } from "lucide-react";
import { MOCK_TRACKS } from "@/lib/mockTracks";
import TrackCard from "@/components/TrackCard";

export default function Home() {
  const featuredTracks = MOCK_TRACKS.slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative px-6 pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden">
        {/* Ambient circles */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8">
            <Zap className="w-4 h-4" />
            Powered by Audiotool Nexus SDK
          </div>

          <h1 className="font-space font-bold text-5xl md:text-7xl leading-tight mb-6">
            <span className="text-foreground">Feel the</span>{" "}
            <span className="text-primary text-glow-purple">Beat.</span>
            <br />
            <span className="text-foreground">Play the</span>{" "}
            <span className="text-accent text-glow-cyan">Music.</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            A rhythm game built on Audiotool — tap to the beat of real music from the community. 
            Discover tracks, build playlists, and compete on the leaderboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/play"
              className="flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold text-lg glow-purple hover:opacity-90 transition-all duration-200 w-full sm:w-auto justify-center"
            >
              <Gamepad2 className="w-5 h-5" />
              Start Playing
            </Link>
            <Link
              to="/discover"
              className="flex items-center gap-3 px-8 py-4 bg-secondary border border-border text-foreground rounded-xl font-semibold text-lg hover:bg-secondary/80 transition-all duration-200 w-full sm:w-auto justify-center"
            >
              <Music className="w-5 h-5" />
              Discover Tracks
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 pb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4">
          {[
            { icon: Music, value: "100+", label: "Tracks", color: "text-primary" },
            { icon: Trophy, value: "1K+", label: "Players", color: "text-accent" },
            { icon: Star, value: "∞", label: "Combos", color: "text-chart-3" },
          ].map(({ icon: Icon, value, label, color }) => (
            <div key={label} className="glass rounded-2xl p-6 text-center">
              <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
              <div className={`font-space font-bold text-2xl md:text-3xl ${color} mb-1`}>{value}</div>
              <div className="text-muted-foreground text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Tracks */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-space font-bold text-2xl">Featured Tracks</h2>
            <Link
              to="/discover"
              className="flex items-center gap-1 text-primary text-sm font-medium hover:opacity-80 transition-opacity"
            >
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}