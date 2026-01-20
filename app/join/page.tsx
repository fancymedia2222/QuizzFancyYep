"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function JoinPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8 shadow-2xl">
        <div className="badge badge-primary badge-lg">MEMBER</div>
        <h1 className="text-3xl font-extrabold mt-2">Tham gia Room</h1>

        <div className="mt-6 space-y-3">
          <input className="input input-bordered w-full" placeholder="Nhập tên của bạn" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input input-bordered w-full" placeholder="Nhập room code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <button
            className="btn btn-primary w-full btn-lg"
            onClick={() => router.push(`/play?name=${encodeURIComponent(name)}&code=${encodeURIComponent(code)}`)}
          >
            Vào chơi
          </button>
          <div className="opacity-70 text-sm">* Bắt buộc nhập tên trước khi tham gia.</div>
        </div>
      </motion.div>
    </div>
  );
}
