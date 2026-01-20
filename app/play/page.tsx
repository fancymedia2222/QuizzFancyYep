import { Suspense } from "react";
import PlayerClient from "./player-client";

// Server wrapper so Next can prerender /play and defer useSearchParams() to client.
export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-14">
          <div className="glass rounded-3xl p-8">
            <div className="loading loading-spinner loading-lg" />
            <div className="mt-4 opacity-80">Đang tải…</div>
          </div>
        </div>
      }
    >
      <PlayerClient />
    </Suspense> 
  );
}
