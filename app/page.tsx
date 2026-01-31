"use client";

import { useGameStore } from "@/lib/store";
import { SetupScreen } from "@/components/setup-screen";
import { CountdownScreen } from "@/components/countdown-screen";
import { GameScreen } from "@/components/game-screen";
import { ResultScreen } from "@/components/result-screen";

export default function Home() {
  const { gamePhase } = useGameStore();

  switch (gamePhase) {
    case "setup":
      return <SetupScreen />;
    case "countdown":
      return <CountdownScreen />;
    case "playing":
      return <GameScreen />;
    case "result":
      return <ResultScreen />;
    default:
      return <SetupScreen />;
  }
}
