import Link from "next/link";
import { FaCrown, FaUsers } from "react-icons/fa";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="glass rounded-3xl p-8 md:p-12 shadow-2xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="badge badge-primary badge-lg">Quizz FancyMedia</div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Top <span className="text-primary">câu hỏi</span> khó nhất FancyMedia
            </h1>
            <p className="opacity-80 max-w-xl">
              *project lần đầu nên tránh xảy ra lỗi các bạn chỉ click 1 lần đến khi server fản hồi            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/admin" className="btn btn-primary btn-lg gap-2">
              <FaCrown /> Tôi là Admin
            </Link>
            <Link href="/join" className="btn btn-outline btn-lg gap-2">
              <FaUsers /> Tôi là Member
            </Link>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <div className="glass rounded-2xl p-5">
            <div className="text-lg font-bold">⏱️ Timer 15s</div>
            <div className="opacity-70 mt-1">Hiển thị vòng đếm + cảnh báo cuối giờ.</div>
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="text-lg font-bold">📉 Điểm rơi theo thời gian</div>
            <div className="opacity-70 mt-1">1000→400, câu cuối double 2000→1400.</div>
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="text-lg font-bold">🏆 Podium TOP 3</div>
            <div className="opacity-70 mt-1">Top 3 ở bảng xếp hạng là có quà</div>
          </div>
        </div>
      </div>
    </div>
  );
}
