"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/lib/store";

export function CountdownScreen() {
  const [count, setCount] = useState(3);
  const { setGamePhase, generateQuestion } = useGameStore();

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      generateQuestion();
      setGamePhase("playing");
    }
  }, [count, setGamePhase, generateQuestion]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div
          className="text-9xl font-bold text-primary animate-pulse"
          style={{
            textShadow: "0 0 40px var(--primary)",
          }}
        >
          {count}
        </div>
        <p className="text-2xl text-muted-foreground mt-8">準備はいいですか？</p>
      </div>
    </div>
  );
}
