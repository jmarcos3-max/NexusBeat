import { useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

const LANE_COLORS = [
  { bg: "bg-primary/20", border: "border-primary/40", active: "bg-primary/60", note: "bg-primary shadow-[0_0_15px_hsl(262_83%_68%/0.8)]" },
  { bg: "bg-accent/20", border: "border-accent/40", active: "bg-accent/60", note: "bg-accent shadow-[0_0_15px_hsl(196_80%_60%/0.8)]" },
  { bg: "bg-chart-3/20", border: "border-chart-3/40", active: "bg-chart-3/60", note: "bg-chart-3 shadow-[0_0_15px_hsl(340_75%_65%/0.8)]" },
  { bg: "bg-chart-4/20", border: "border-chart-4/40", active: "bg-chart-4/60", note: "bg-chart-4 shadow-[0_0_15px_hsl(43_90%_60%/0.8)]" },
];

const LANE_KEYS = ["d", "f", "j", "k"];
const HIT_WINDOW = 0.25; // seconds
const NOTE_TRAVEL_TIME = 1.8; // seconds for note to fall to hit zone
const HIT_ZONE_BOTTOM = 15; // percent from bottom

export default function GameCanvas({ gameState, beatMap, elapsed, track, onHit, onMiss, combo }) {
  const activeLanesRef = useRef({});
  const containerRef = useRef(null);
  const hitBeatsRef = useRef(new Set());

  // Auto-miss beats that passed
  useEffect(() => {
    if (gameState !== "playing") return;
    beatMap.forEach((beat) => {
      if (hitBeatsRef.current.has(beat.id)) return;
      if (elapsed > beat.time + HIT_WINDOW) {
        hitBeatsRef.current.add(beat.id);
        onMiss();
      }
    });
  }, [elapsed, beatMap, gameState, onMiss]);

  const tapLane = useCallback((lane) => {
    if (gameState !== "playing") return;
    // Flash the lane
    activeLanesRef.current[lane] = true;
    setTimeout(() => {
      activeLanesRef.current[lane] = false;
    }, 120);

    // Find a matching beat
    const beat = beatMap.find(
      (b) => b.lane === lane && !hitBeatsRef.current.has(b.id) && Math.abs(b.time - elapsed) <= HIT_WINDOW
    );

    if (beat) {
      hitBeatsRef.current.add(beat.id);
      const diff = Math.abs(beat.time - elapsed);
      const points = diff < 0.07 ? 300 : diff < 0.14 ? 200 : 100;
      onHit(lane, beat.id, points);
    }
  }, [gameState, beatMap, elapsed, onHit]);

  // Keyboard handler
  useEffect(() => {
    const down = (e) => {
      const idx = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (idx !== -1) tapLane(idx);
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [tapLane]);

  // Visible beats (in transit)
  const visibleBeats = beatMap.filter((b) => {
    if (hitBeatsRef.current.has(b.id)) return false;
    const timeUntil = b.time - elapsed;
    return timeUntil > -HIT_WINDOW && timeUntil < NOTE_TRAVEL_TIME;
  });

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col relative overflow-hidden">
      {/* Lane lines */}
      <div className="flex-1 flex relative">
        {LANE_COLORS.map((lc, i) => (
          <div
            key={i}
            className={cn(
              "flex-1 border-r border-border/20 last:border-r-0 relative transition-colors duration-100",
              lc.bg
            )}
          >
            {/* Key hint */}
            {gameState !== "finished" && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-xs text-muted-foreground/50 font-mono uppercase">
                {LANE_KEYS[i]}
              </div>
            )}
          </div>
        ))}

        {/* Notes */}
        {visibleBeats.map((beat) => {
          const timeUntil = beat.time - elapsed;
          const progress = 1 - (timeUntil / NOTE_TRAVEL_TIME); // 0 = top, 1 = hit zone
          const topPercent = progress * (100 - HIT_ZONE_BOTTOM);

          return (
            <div
              key={beat.id}
              className={cn(
                "absolute w-[20%] h-10 rounded-xl border-2 border-white/20 transition-none z-10",
                LANE_COLORS[beat.lane].note
              )}
              style={{
                left: `${beat.lane * 25 + 2.5}%`,
                top: `${topPercent}%`,
                width: "20%",
              }}
            />
          );
        })}

        {/* Hit zone line */}
        <div
          className="absolute left-0 right-0 h-px bg-white/20 z-20"
          style={{ bottom: `${HIT_ZONE_BOTTOM}%` }}
        />
      </div>

      {/* Hit buttons */}
      <div className="flex h-24 relative z-20" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {LANE_COLORS.map((lc, i) => (
          <button
            key={i}
            onPointerDown={() => tapLane(i)}
            className={cn(
              "flex-1 border-t-2 flex items-center justify-center transition-all duration-75 active:scale-95 select-none",
              lc.border,
              lc.bg,
              "hover:brightness-125"
            )}
          >
            <div className={cn(
              "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all",
              lc.border,
              "bg-background/40"
            )}>
              <span className="text-xs font-mono text-muted-foreground/60 hidden md:block">{LANE_KEYS[i].toUpperCase()}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}