import { appParams } from "@/lib/app-params";

let currentAudio = null;

export async function speak(text) {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }

    const { appId, token, appBaseUrl, functionsVersion } = appParams;
    const base = appBaseUrl || "";
    const version = functionsVersion || "prod";
    const url = `${base}/api/apps/${version}/${appId}/functions/elevenlabsTts`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) return;

    const blob = await res.blob();
    const audioUrl = URL.createObjectURL(blob);
    currentAudio = new Audio(audioUrl);
    currentAudio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      currentAudio = null;
    };
    await currentAudio.play();
  } catch (e) {
    console.warn("Voice host error:", e);
  }
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

export const CALLOUTS = {
  gameStart: (trackName, bpm) =>
    `Get ready! Playing ${trackName} at ${bpm} beats per minute. Let's go!`,
  highCombo: (combo) =>
    `${combo} combo! You're on fire! Keep it up!`,
  gameOver: (score, accuracy) =>
    `Game over! You scored ${score.toLocaleString()} points with ${accuracy}% accuracy. Great run!`,
};