"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";

type P = { name: string; score: number };

export default function Podium({ leaderboard }: { leaderboard: P[] }) {
  const top = leaderboard.slice(0, 3);
  const [p1, p2, p3] = [top[0], top[1], top[2]];

  useEffect(() => {
    if (p1) {
      confetti({ particleCount: 140, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => confetti({ particleCount: 90, spread: 55, origin: { y: 0.6 } }), 500);
    }
  }, [p1]);

  return (
    <div className="glass rounded-3xl p-8 md:p-12 shadow-2xl">
      <div className="text-center">
        <div className="badge badge-primary badge-lg">KẾT QUẢ</div>
        <h2 className="mt-3 text-3xl md:text-5xl font-extrabold">🏆 TOP 3 VINH DANH</h2>
        <p className="opacity-70 mt-2">Chúc mừng những người chơi xuất sắc nhất!</p>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-3 items-end">
        <PodiumCard place={2} player={p2} heightClass="h-36 md:h-44" />
        <PodiumCard place={1} player={p1} heightClass="h-44 md:h-56" highlight />
        <PodiumCard place={3} player={p3} heightClass="h-28 md:h-40" />
      </div>

      <div className="mt-8">
        <h3 className="font-bold text-lg">Bảng xếp hạng</h3>
        <div className="mt-3 space-y-2">
          {leaderboard.map((p, i) => (
            <div key={i} className="flex items-center justify-between bg-base-100/10 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="badge badge-outline">{i + 1}</div>
                <div className="font-semibold">{p.name}</div>
              </div>
              <div className="badge badge-primary">{p.score}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PodiumCard({
  place,
  player,
  heightClass,
  highlight,
}: {
  place: 1 | 2 | 3;
  player?: P;
  heightClass: string;
  highlight?: boolean;
}) {
  const title = place === 1 ? "🥇 TOP 1" : place === 2 ? "🥈 TOP 2" : "🥉 TOP 3";
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: place === 1 ? 0.1 : place === 2 ? 0.2 : 0.3 }}
      className={`rounded-3xl ${highlight ? "bg-primary/20 border border-primary/40" : "bg-base-100/10"} p-4 md:p-5 shadow-xl`}
    >
      <div className="text-center">
        <div className={`text-sm font-bold ${highlight ? "text-primary" : ""}`}>{title}</div>
        <div className="mt-2 text-lg md:text-xl font-extrabold">
          {player ? player.name : <span className="opacity-50">—</span>}
        </div>
        <div className="opacity-80">{player ? `${player.score} điểm` : ""}</div>
      </div>
      <div className={`mt-4 rounded-2xl bg-base-100/10 ${heightClass}`} />
    </motion.div>
  );
}
