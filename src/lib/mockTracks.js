// Mock tracks for demo purposes — will be replaced by real Audiotool project data
// when user authenticates with their Audiotool account

export const MOCK_TRACKS = [
  {
    id: "track-001",
    name: "Cyber Chase",
    artist: "NexusBeat",
    bpm: 140,
    duration: 180,
    genre: "Electronic",
    coverColor: "from-purple-600 to-cyan-500",
    difficulty: "medium",
    description: "A high-energy electronic track perfect for speed runs",
  },
  {
    id: "track-002",
    name: "Neon Pulse",
    artist: "WaveRider",
    bpm: 128,
    duration: 210,
    genre: "Synthwave",
    coverColor: "from-pink-600 to-purple-700",
    difficulty: "easy",
    description: "Chill synthwave with punchy beats",
  },
  {
    id: "track-003",
    name: "Dragon Circuit",
    artist: "PixelWitch",
    bpm: 175,
    duration: 150,
    genre: "Drum & Bass",
    coverColor: "from-cyan-500 to-blue-700",
    difficulty: "hard",
    description: "Blazing fast drum & bass for expert players",
  },
  {
    id: "track-004",
    name: "Void Walker",
    artist: "ShadowSync",
    bpm: 95,
    duration: 240,
    genre: "Lo-fi",
    coverColor: "from-indigo-700 to-slate-800",
    difficulty: "easy",
    description: "Moody lo-fi beats to chill and play to",
  },
  {
    id: "track-005",
    name: "Hyperion",
    artist: "StarForge",
    bpm: 160,
    duration: 195,
    genre: "Trance",
    coverColor: "from-yellow-500 to-orange-600",
    difficulty: "hard",
    description: "Epic trance anthem with escalating complexity",
  },
  {
    id: "track-006",
    name: "Grid Runner",
    artist: "NexusBeat",
    bpm: 135,
    duration: 170,
    genre: "House",
    coverColor: "from-emerald-500 to-teal-700",
    difficulty: "medium",
    description: "Groovy house track with steady rhythm patterns",
  },
];

export function generateBeatMap(track, durationSeconds) {
  const beatInterval = 60 / track.bpm; // seconds per beat
  const beats = [];
  const laneCount = 4;

  let time = 1.5; // start after 1.5s
  let prevLane = -1;

  while (time < durationSeconds - 2) {
    const lane = Math.floor(Math.random() * laneCount);

    // Avoid same lane twice in a row sometimes
    const skip = lane === prevLane && Math.random() > 0.3;
    if (!skip) {
      beats.push({ time, lane, id: `beat-${beats.length}` });
      prevLane = lane;
    }

    // Vary spacing based on difficulty
    const variance = track.difficulty === "hard" ? 0.4 : track.difficulty === "easy" ? 0.8 : 0.6;
    time += beatInterval * (0.5 + Math.random() * variance);
  }

  return beats;
}