"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import QuestionBuilder, { Q } from "@/components/QuestionBuilder";
import { motion } from "framer-motion";

type Snapshot = { phase: string; qIndex: number; players: { name: string; score: number }[] };

export default function AdminPage() {
  const [code, setCode] = useState<string>("");
  const [questions, setQuestions] = useState<Q[]>([]);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const socket = getSocket();

    socket.emit("admin:create_room");
    socket.on("room:created", (d: any) => setCode(d.code));
    socket.on("room:update", (s: any) => setSnapshot(s));
    socket.on("room:error", (e: any) => setError(e.message || "Lỗi"));

    return () => {
      socket.off("room:created");
      socket.off("room:update");
      socket.off("room:error");
    };
  }, []);

  useEffect(() => {
    if (!code) return;
    const socket = getSocket();
    socket.emit("admin:set_questions", { code, questions });
  }, [code, questions]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="badge badge-primary badge-lg">ADMIN PANEL</div>
            <h1 className="text-2xl md:text-4xl font-extrabold mt-2">
              Room Code: <span className="text-primary">{code || "..."}</span>
            </h1>
            <div className="opacity-70 mt-1">
              Phase: <span className="font-semibold">{snapshot?.phase || "..."}</span>
            </div>
            {error ? <div className="mt-2 alert alert-error py-2">{error}</div> : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => getSocket().emit("admin:start", { code })} disabled={!code}>
              Start
            </button>
            <button className="btn btn-secondary" onClick={() => getSocket().emit("admin:next", { code })} disabled={!code}>
              Next
            </button>
            <button className="btn btn-outline btn-error" onClick={() => getSocket().emit("admin:end", { code })} disabled={!code}>
              End
            </button>
          </div>
        </div>

        <div className="mt-6 grid lg:grid-cols-3 gap-4">
          <div className="glass rounded-2xl p-5 lg:col-span-1">
            <h3 className="font-bold text-lg">Người chơi</h3>
            <div className="mt-3 space-y-2 max-h-[420px] overflow-auto pr-1">
              {(snapshot?.players || []).length === 0 && <div className="opacity-60">Chưa ai vào</div>}
              {(snapshot?.players || []).map((p, i) => (
                <div key={i} className="flex items-center justify-between bg-base-100/10 rounded-xl px-3 py-2">
                  <div className="font-semibold">{p.name}</div>
                  <div className="badge badge-primary">{p.score}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <QuestionBuilder questions={questions} onChange={setQuestions} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
