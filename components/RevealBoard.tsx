"use client";

import { motion } from "framer-motion";

type P = { name: string; score: number };

export default function RevealBoard({
  correctIndex,
  correctList,
  wrongList,
}: {
  correctIndex: number;
  correctList: P[];
  wrongList: P[];
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-2 gap-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">✅ Trả lời đúng</h3>
          <div className="badge badge-success">Đáp án: {correctIndex + 1}</div>
        </div>
        <div className="mt-3 space-y-2">
          {correctList.length === 0 && <div className="opacity-60">Chưa ai đúng 😅</div>}
          {correctList.map((p, i) => (
            <div key={i} className="flex items-center justify-between bg-base-100/10 rounded-xl px-3 py-2">
              <div className="font-semibold">{p.name}</div>
              <div className="badge badge-success badge-outline">{p.score}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <h3 className="text-lg font-bold">❌ Trả lời sai / không trả lời</h3>
        <div className="mt-3 space-y-2">
          {wrongList.length === 0 && <div className="opacity-60">Không ai sai 👀</div>}
          {wrongList.map((p, i) => (
            <div key={i} className="flex items-center justify-between bg-base-100/10 rounded-xl px-3 py-2">
              <div className="font-semibold">{p.name}</div>
              <div className="badge badge-ghost">{p.score}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
