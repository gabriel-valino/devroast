"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useState } from "react";

interface HomeStatsClientProps {
  totalRoasts: number;
  avgScore: number;
}

export function HomeStatsClient({
  totalRoasts: targetTotal,
  avgScore: targetAvg,
}: HomeStatsClientProps) {
  const [totalRoasts, setTotalRoasts] = useState(0);
  const [avgScore, setAvgScore] = useState(0);

  useEffect(() => {
    setTotalRoasts(targetTotal);
    setAvgScore(targetAvg);
  }, [targetTotal, targetAvg]);

  return (
    <div className="flex items-center gap-6 font-sans text-[12px] text-text-tertiary">
      <span>
        <NumberFlow value={totalRoasts} /> codes roasted
      </span>
      <span>·</span>
      <span>
        avg score:{" "}
        <NumberFlow
          value={avgScore}
          format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
        />
        /10
      </span>
    </div>
  );
}
