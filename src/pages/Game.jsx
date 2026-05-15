import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MOCK_TRACKS, generateBeatMap } from "@/lib/mockTracks";
import { ArrowLeft, Zap, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import GameCanvas from "@/components/game/GameCanvas";
import GameHUD from "@/components/game/GameHUD";
import GameOverlay from "@/components/game/GameOverlay";
import { speak, stopSpeaking, CALLOUTS } from "@/lib/voiceHost";

export default function Game() {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = MOCK_TRACKS.find((t) => t.id === trackId);

  const [gameState, setGameState] = useState("countdown"); // countdown | playing | paused | finished
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [beatMap, setBeatMap] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [floatingScores, setFloatingScores] = useState([]);
  const startTimeRef = useRef(null);
  const rafRef = useRef(null);

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  useEffect(() => {
    if (!track) return;
    setBeatMap(generateBeatMap(track, track.duration));
  }, [track]);

  // Countdown — speak intro when countdown hits 0
  useEffect(() => {
    if (gameState !== "countdown") return;
    if (countdown <= 0) {
      setGameState("playing");
      startTimeRef.current = performance.now();
      speak(CALLOUTS.gameStart(track.name, track.bpm));
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [gameState, countdown]);

  // Game loop
  useEffect(() => {
    if (gameState !== "playing") return;
    function tick() {
      const now = performance.now();
      const el = (now - startTimeRef.current) / 1000;
      setElapsed(el);
      if (el >= track.duration) {
        setGameState("finished");
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [gameState, track]);

  // Save score on finish + speak recap
  useEffect(() => {
    if (gameState !== "finished") return;
    const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;
    speak(CALLOUTS.gameOver(score, accuracy));
    if (!user) return;
    base44.entities.Score.create({
      user_email: user.email,
      username: user.full_name || user.email,
      track_id: trackId,
      track_name: track.name,
      score,
      accuracy,
      combo: maxCombo,
      bpm: track.bpm,
      difficulty: track.difficulty,
    });
  }, [gameState]);

  const handleHit = useCallback((lane, beatId, points) => {
    setScore((s) => s + points);
    setCombo((c) => {
      const newCombo = c + 1;
      setMaxCombo((m) => Math.max(m, newCombo));
      // Announce combo milestones
      if (newCombo === 10 || newCombo === 25 || newCombo === 50) {
        speak(CALLOUTS.highCombo(newCombo));
      }
      return newCombo;
    });
    setHits((h) => h + 1);

    const id = Date.now() + Math.random();
    setFloatingScores((fs) => [...fs, { id, points, lane }]);
    setTimeout(() => setFloatingScores((fs) => fs.filter((f) => f.id !== id)), 800);
  }, []);

  const handleMiss = useCallback(() => {
    setCombo(0);
    setMisses((m) => m + 1);
  }, []);

  if (!track) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Track not found</p>
          <Link to="/play" className="text-primary hover:opacity-80">← Back to tracks</Link>
        </div>
      </div>
    );
  }

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 100;

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden select-none">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 glass border-b border-border/50 z-20">
        <Link to="/play" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="text-center">
          <div className="font-space font-semibold text-sm">{track.name}</div>
          <div className="text-xs text-muted-foreground">{track.bpm} BPM</div>
        </div>
        <div className="flex items-center gap-1 text-primary text-sm font-semibold">
          <Zap className="w-4 h-4" /> {combo}x
        </div>
      </div>

      <GameHUD score={score} accuracy={accuracy} elapsed={elapsed} duration={track.duration} />

      <div className="flex-1 relative">
        <GameCanvas
          gameState={gameState}
          beatMap={beatMap}
          elapsed={elapsed}
          track={track}
          onHit={handleHit}
          onMiss={handleMiss}
          combo={combo}
        />

        {/* Floating scores */}
        {floatingScores.map((fs) => (
          <div
            key={fs.id}
            className="float-score absolute text-primary font-space font-bold text-xl pointer-events-none z-30"
            style={{
              left: `${12.5 + fs.lane * 25}%`,
              bottom: "30%",
            }}
          >
            +{fs.points}
          </div>
        ))}
      </div>

      <GameOverlay
        state={gameState}
        countdown={countdown}
        score={score}
        accuracy={accuracy}
        combo={maxCombo}
        hits={hits}
        misses={misses}
        track={track}
        onRestart={() => {
          setGameState("countdown");
          setCountdown(3);
          setScore(0);
          setCombo(0);
          setMaxCombo(0);
          setHits(0);
          setMisses(0);
          setElapsed(0);
          setBeatMap(generateBeatMap(track, track.duration));
          startTimeRef.current = null;
        }}
      />
    </div>
  );
}