"use client";

import { useMemo, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";

export type Q = {
  id: string;
  text: string;
  imageUrl?: string;
  answers: { text: string }[];
  correctIndex: number;
};

const uid = () => Math.random().toString(36).slice(2, 10);

export default function QuestionBuilder({
  questions,
  onChange,
}: {
  questions: Q[];
  onChange: (qs: Q[]) => void;
}) {
  const [draft, setDraft] = useState<Q>({
    id: uid(),
    text: "",
    imageUrl: "",
    answers: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
    correctIndex: 0,
  });

  const isValid = useMemo(() => {
    if (draft.text.trim().length < 3) return false;
    if (draft.answers.some((a) => a.text.trim().length < 1)) return false;
    return true;
  }, [draft]);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="glass rounded-2xl p-5">
        <h3 className="font-bold text-lg">Thêm câu hỏi</h3>

        <label className="form-control mt-3">
          <div className="label"><span className="label-text">Nội dung câu hỏi</span></div>
          <textarea
            className="textarea textarea-bordered min-h-24"
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            placeholder="Ví dụ: Đâu là thủ đô của Việt Nam?"
          />
        </label>

        <label className="form-control mt-3">
          <div className="label"><span className="label-text">Ảnh (URL)</span></div>
          <input
            className="input input-bordered"
            value={draft.imageUrl || ""}
            onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
            placeholder="https://..."
          />
          <div className="label"><span className="label-text-alt opacity-70">Có thể để trống</span></div>
        </label>

        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {draft.answers.map((a, idx) => (
            <label key={idx} className="form-control">
              <div className="label flex justify-between">
                <span className="label-text">Đáp án {idx + 1}</span>
                <label className="cursor-pointer label gap-2">
                  <span className="label-text text-xs">Đúng</span>
                  <input
                    type="radio"
                    name="correct"
                    className="radio radio-primary"
                    checked={draft.correctIndex === idx}
                    onChange={() => setDraft({ ...draft, correctIndex: idx })}
                  />
                </label>
              </div>
              <input
                className="input input-bordered"
                value={a.text}
                onChange={(e) => {
                  const next = [...draft.answers];
                  next[idx] = { text: e.target.value };
                  setDraft({ ...draft, answers: next });
                }}
                placeholder={`Nhập đáp án ${idx + 1}`}
              />
            </label>
          ))}
        </div>

        <button
          className="btn btn-primary mt-4 w-full gap-2"
          disabled={!isValid}
          onClick={() => {
            onChange([...questions, draft]);
            setDraft({
              id: uid(),
              text: "",
              imageUrl: "",
              answers: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
              correctIndex: 0,
            });
          }}
        >
          <FaPlus /> Thêm câu hỏi
        </button>
      </div>

      <div className="glass rounded-2xl p-5">
        <h3 className="font-bold text-lg">Danh sách câu hỏi ({questions.length})</h3>
        <div className="mt-3 space-y-3 max-h-[520px] overflow-auto pr-1">
          {questions.length === 0 && <div className="opacity-60">Chưa có câu hỏi</div>}
          {questions.map((q, i) => (
            <div key={q.id} className="bg-base-100/10 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="badge badge-outline">Q{i + 1}</div>
                  <div className="font-semibold mt-1">{q.text}</div>
                  {q.imageUrl ? <div className="text-xs opacity-70 mt-1 break-all">{q.imageUrl}</div> : null}
                </div>
                <button
                  className="btn btn-sm btn-ghost text-error"
                  onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
                >
                  <FaTrash />
                </button>
              </div>

              <div className="mt-3 grid sm:grid-cols-2 gap-2">
                {q.answers.map((a, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-3 py-2 ${
                      idx === q.correctIndex ? "bg-success/15 border border-success/30" : "bg-base-100/10"
                    }`}
                  >
                    <div className="text-sm">
                      <span className="opacity-70">{idx + 1}.</span> {a.text}
                    </div>
                  </div>
                ))}
              </div>

              {i === questions.length - 1 && questions.length > 0 && (
                <div className="mt-3 badge badge-warning">Câu cuối: DOUBLE điểm</div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            className="btn btn-outline w-1/2"
            onClick={() => {
              const json = JSON.stringify(questions, null, 2);
              navigator.clipboard.writeText(json);
              alert("Đã copy JSON câu hỏi vào clipboard!");
            }}
          >
            Export JSON
          </button>
          <button
            className="btn btn-outline w-1/2"
            onClick={() => {
              const raw = prompt("Paste JSON câu hỏi:");
              if (!raw) return;
              try {
                const parsed = JSON.parse(raw);
                onChange(parsed);
              } catch {
                alert("JSON không hợp lệ");
              }
            }}
          >
            Import JSON
          </button>
        </div>
      </div>
    </div>
  );
}
