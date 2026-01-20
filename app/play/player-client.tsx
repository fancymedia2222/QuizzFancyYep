"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSocket } from "@/lib/socket";
import TimerRing from "@/components/TimerRing";
import RevealBoard from "@/components/RevealBoard";
import Podium from "@/components/Podium";
import { motion } from "framer-motion";

type Question = {
  id: string;
  text: string;
  imageUrl?: string;
  answers: { text: string }[];
};

export default function PlayerPage() {
  const params = useSearchParams();
  const name = params.get("name") || "";
  const code = (params.get("code") || "").toUpperCase();

  const [phase, setPhase] = useState<
    "connecting" | "lobby" | "question" | "reveal" | "final" | "error"
  >("connecting");
  const [error, setError] = useState<string>("");

  const [question, setQuestion] = useState<Question | null>(null);
  const [qIndex, setQIndex] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [startAt, setStartAt] = useState<number>(0);
  const [durationMs, setDurationMs] = useState<number>(15000);
  const [isDouble, setIsDouble] = useState<boolean>(false);

  const [msLeft, setMsLeft] = useState<number>(15000);
  const [locked, setLocked] = useState<boolean>(false);

  const [reveal, setReveal] = useState<any>(null);
  const [finalLb, setFinalLb] = useState<any[]>([]);
  const [snapshot, setSnapshot] = useState<any>(null);

  useEffect(() => {
    if (!name || !code) {
      setPhase("error");
      setError("Thiếu tên hoặc room code.");
      return;
    }

    const socket = getSocket();
    socket.emit("player:join", { code, name });

    socket.on("room:error", (e: any) => {
      setPhase("error");
      setError(e.message || "Lỗi");
    });

    socket.on("player:joined", ({ snapshot }: any) => {
      setSnapshot(snapshot);
      setPhase("lobby");
    });

    socket.on("room:update", (s: any) => setSnapshot(s));

    socket.on("quiz:question", (d: any) => {
      setReveal(null);
      setPhase("question");
      setQuestion(d.question);
      setQIndex(d.qIndex);
      setTotal(d.total);
      setStartAt(d.startAt);
      setDurationMs(d.durationMs);
      setIsDouble(!!d.isDouble);
      setLocked(false);
    });

    socket.on("quiz:reveal", (d: any) => {
      setPhase("reveal");
      setReveal(d);
      setLocked(true);
    });

    socket.on("quiz:final", (d: any) => {
      setPhase("final");
      setFinalLb(d.leaderboard || []);
    });

    return () => {
      socket.off("room:error");
      socket.off("player:joined");
      socket.off("room:update");
      socket.off("quiz:question");
      socket.off("quiz:reveal");
      socket.off("quiz:final");
    };
  }, [name, code]);

  useEffect(() => {
    if (phase !== "question") return;
    const t = setInterval(() => {
      const left = Math.max(0, durationMs - (Date.now() - startAt));
      setMsLeft(left);
      if (left <= 0) {
        setLocked(true);
        clearInterval(t);
      }
    }, 50);
    return () => clearInterval(t);
  }, [phase, startAt, durationMs]);

  const pointsHint = useMemo(() => {
    const pct = Math.max(0, Math.min(1, msLeft / durationMs));
    const max = isDouble ? 2000 : 1000;
    const min = isDouble ? 1400 : 400;
    return Math.round(min + (max - min) * pct);
  }, [msLeft, durationMs, isDouble]);

  if (phase === "error") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {phase === "lobby" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8"
        >
          <div className="badge badge-primary badge-lg">WAITING ROOM</div>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-2">
            Xin chào <span className="text-primary">{name}</span>
          </h1>
          <p className="opacity-80 mt-2">
            Bạn đã vào room <span className="font-bold">{code}</span>. Chờ admin
            bắt đầu nhé!
          </p>

          <div className="mt-6 glass rounded-2xl p-5">
            <div className="font-bold">Bảng điểm hiện tại</div>
            <div className="mt-3 space-y-2">
              {(snapshot?.players || []).slice(0, 8).map((p: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-base-100/10 rounded-xl px-3 py-2"
                >
                  <div className="font-semibold">{p.name}</div>
                  <div className="badge badge-primary">{p.score}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {phase === "question" && question && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="badge badge-outline">
                  Q{qIndex + 1}/{total}
                </div>
                {isDouble && (
                  <div className="badge badge-warning">DOUBLE</div>
                )}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-2">
                {question.text}
              </h2>
              <div className="opacity-70 mt-1">
                Điểm hiện tại (ước tính):{" "}
                <span className="font-bold">{pointsHint}</span>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4">
              <TimerRing msLeft={msLeft} durationMs={durationMs} />
            </div>
          </div>

          {question.imageUrl && (
            <div className="mt-5">
              <img
                src={question.imageUrl}
                alt="question"
                className="w-full max-h-[360px] object-cover rounded-2xl shadow-xl"
              />
            </div>
          )}

          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            {question.answers.map((a, idx) => (
              <button
                key={idx}
                className={`btn btn-lg rounded-2xl justify-start text-left whitespace-normal h-auto py-5 ${
                  locked ? "btn-disabled" : "btn-primary"
                }`}
                onClick={() => {
                  setLocked(true);
                  getSocket().emit("player:answer", {
                    code,
                    answerIndex: idx,
                  });
                }}
              >
                <span className="badge badge-neutral mr-3">{idx + 1}</span>
                <span className="font-bold">{a.text}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 opacity-70 text-sm">
            * Mỗi câu chỉ ghi nhận câu trả lời đầu tiên.
          </div>
        </motion.div>
      )}

      {phase === "reveal" && reveal && (
        <div className="space-y-4">
          <div className="glass rounded-3xl p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="badge badge-outline">
                  Q{reveal.qIndex + 1}/{reveal.total}
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold mt-2">
                  Hết giờ! ✅ Hiển thị đáp án
                </h2>
              </div>
              <div className="badge badge-primary">Leaderboard</div>
            </div>

            <div className="mt-4">
              <RevealBoard
                correctIndex={reveal.correctIndex}
                correctList={reveal.correctList}
                wrongList={reveal.wrongList}
              />
            </div>

            <div className="mt-6 glass rounded-2xl p-5">
              <div className="font-bold">Top hiện tại</div>
              <div className="mt-3 space-y-2">
                {(reveal.leaderboard || [])
                  .slice(0, 10)
                  .map((p: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-base-100/10 rounded-xl px-3 py-2"
                    >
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

          <div className="alert alert-info">
            <span>Chờ admin bấm Next để sang câu tiếp theo…</span>
          </div>
        </div>
      )}

      {phase === "final" && <Podium leaderboard={finalLb} />}
    </div>
  );
}
