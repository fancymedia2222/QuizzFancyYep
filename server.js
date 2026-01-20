import "dotenv/config";
import http from "http";
import next from "next";
import { Server } from "socket.io";
import { customAlphabet } from "nanoid";
import { safeDbOp } from "./lib/mongodb.js";


safeDbOp(async (db) => {
  await db.collection("ping").insertOne({ at: new Date(), ok: true });
  console.log("[mongo] inserted ping");
});
// =====================
// Realtime Quiz Server
// =====================
const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);

const nanoid = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
const QUESTION_DURATION_MS = 15000;
const REVEAL_DURATION_MS = 5000;
console.log("MONGODB_URI?", !!process.env.MONGODB_URI);
const app = next({ dev, port });
const handle = app.getRequestHandler();

// In-memory rooms
// rooms[code] = {
//   adminSocketId, questions, players: Map(socketId => player),
//   state: { phase, qIndex, qStartAt, durationMs },
//   timers: { questionTimeout, revealTimeout }
// }
const rooms = Object.create(null);

// ---------------------
// MongoDB persistence (optional)
// Enable by setting env MONGODB_URI
// ---------------------
function sessionDoc(code) {
  return { code };
}

async function dbEvent(code, type, payload = {}) {
  await safeDbOp((db) =>
    db.collection("quiz_sessions").updateOne(
      sessionDoc(code),
      {
        $setOnInsert: { code, createdAt: new Date() },
        $push: { events: { type, payload, at: new Date() } },
      },
      { upsert: true }
    )
  );
}

function computePoints({ durationMs, startAt, answeredAt, isDouble }) {
  const elapsed = Math.max(0, answeredAt - startAt);
  const remaining = Math.max(0, durationMs - elapsed);
  const t = remaining / durationMs; // 1 -> 0
  const max = isDouble ? 2000 : 1000;
  const min = isDouble ? 1400 : 400;
  return Math.round(min + (max - min) * t);
}

function getRoomSnapshot(room) {
  const players = [...room.players.values()].map((p) => ({
    id: p.id,
    name: p.name,
    score: p.score,
    lastCorrect: p.lastCorrect ?? null,
    lastAnswer: p.lastAnswer ?? null,
  }));
  players.sort((a, b) => b.score - a.score);
  return { phase: room.state.phase, qIndex: room.state.qIndex, players };
}

function sanitizeQuestionForPlayer(q) {
  return {
    id: q.id,
    text: q.text,
    imageUrl: q.imageUrl || "",
    answers: q.answers.map((x) => ({ text: x.text })),
  };
}

function startQuestion(io, code, room) {
  clearTimeout(room.timers.questionTimeout);
  clearTimeout(room.timers.revealTimeout);

  room.state.phase = "question";
  room.state.qStartAt = Date.now();
  room.state.durationMs = QUESTION_DURATION_MS;

  safeDbOp((db) =>
    db.collection("quiz_sessions").updateOne(
      sessionDoc(code),
      {
        $set: {
          status: "question",
          qIndex: room.state.qIndex,
          qStartAt: new Date(room.state.qStartAt),
          durationMs: room.state.durationMs,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    )
  );
  dbEvent(code, "question_started", { qIndex: room.state.qIndex });

  for (const p of room.players.values()) {
    p.answeredThisQ = false;
    p.lastCorrect = null;
    p.lastAnswer = null;
  }

  const q = room.questions[room.state.qIndex];
  io.to(code).emit("quiz:question", {
    qIndex: room.state.qIndex,
    total: room.questions.length,
    question: sanitizeQuestionForPlayer(q),
    startAt: room.state.qStartAt,
    durationMs: room.state.durationMs,
    isDouble: room.state.qIndex === room.questions.length - 1,
  });

  io.to(code).emit("room:update", getRoomSnapshot(room));

  room.timers.questionTimeout = setTimeout(() => {
    revealAnswer(io, code, room);
  }, room.state.durationMs);

  dbEvent(code, "question_start", {
    qIndex: room.state.qIndex,
    total: room.questions.length,
    startAt: room.state.qStartAt,
    durationMs: room.state.durationMs,
  });
}

function revealAnswer(io, code, room) {
  clearTimeout(room.timers.revealTimeout);
  room.state.phase = "reveal";
  const q = room.questions[room.state.qIndex];
  const correctIndex = q.correctIndex;

  const playersArr = [...room.players.values()]
    .map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      answered: p.answeredThisQ,
      correct: p.lastCorrect === true,
      lastAnswer: p.lastAnswer,
    }))
    .sort((a, b) => b.score - a.score);

  const correctList = playersArr.filter((p) => p.correct);
  const wrongList = playersArr.filter((p) => !p.correct);

  io.to(code).emit("quiz:reveal", {
    qIndex: room.state.qIndex,
    total: room.questions.length,
    correctIndex,
    correctList,
    wrongList,
    leaderboard: playersArr,
    autoNextInMs: REVEAL_DURATION_MS,
  });

  safeDbOp((db) =>
    db.collection("quiz_sessions").updateOne(
      sessionDoc(code),
      {
        $set: {
          status: "reveal",
          qIndex: room.state.qIndex,
          lastReveal: {
            qIndex: room.state.qIndex,
            correctIndex,
            correctCount: correctList.length,
            wrongCount: wrongList.length,
            at: new Date(),
          },
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    )
  );
  dbEvent(code, "reveal", { qIndex: room.state.qIndex, correctIndex, correctCount: correctList.length, wrongCount: wrongList.length });

  io.to(code).emit("room:update", getRoomSnapshot(room));

  // Auto next after showing reveal board for a few seconds
  room.timers.revealTimeout = setTimeout(() => {
    if (!rooms[code]) return; // room might have been closed
    if (room.state.phase !== "reveal") return;

    if (room.state.qIndex < room.questions.length - 1) {
      room.state.qIndex += 1;
      startQuestion(io, code, room);
    } else {
      endQuiz(io, code, room);
    }
  }, REVEAL_DURATION_MS);
}

function endQuiz(io, code, room) {
  clearTimeout(room.timers.questionTimeout);
  clearTimeout(room.timers.revealTimeout);
  room.state.phase = "final";

  const leaderboard = [...room.players.values()]
    .map((p) => ({ id: p.id, name: p.name, score: p.score }))
    .sort((a, b) => b.score - a.score);

  io.to(code).emit("quiz:final", { leaderboard });
  io.to(code).emit("room:update", getRoomSnapshot(room));

  safeDbOp((db) =>
    db.collection("quiz_sessions").updateOne(
      sessionDoc(code),
      { $set: { status: "final", leaderboard, updatedAt: new Date() } },
      { upsert: true }
    )
  );
  dbEvent(code, "final", { leaderboard });
}

await app.prepare();

const server = http.createServer((req, res) => handle(req, res));

const io = new Server(server, {
  path: "/socket.io",
  cors: { origin: "*", methods: ["GET", "POST"] },
});

io.on("connection", (socket) => {
  // ADMIN: create room
  socket.on("admin:create_room", () => {
    const code = nanoid();
    rooms[code] = {
      adminSocketId: socket.id,
      questions: [],
      players: new Map(),
      state: { phase: "lobby", qIndex: -1, qStartAt: null, durationMs: QUESTION_DURATION_MS },
      timers: { questionTimeout: null, revealTimeout: null },
    };
    socket.join(code);
    socket.emit("room:created", { code });

    // persist
    safeDbOp((db) =>
      db.collection("quiz_sessions").updateOne(
        sessionDoc(code),
        {
          $setOnInsert: { code, createdAt: new Date() },
          $set: { status: "lobby", updatedAt: new Date() },
        },
        { upsert: true }
      )
    );
    dbEvent(code, "room_created", { adminSocketId: socket.id });
  });

  // ADMIN: set questions
  socket.on("admin:set_questions", ({ code, questions }) => {
    const room = rooms[code];
    if (!room || room.adminSocketId !== socket.id) return;
    room.questions = questions || [];

    safeDbOp((db) =>
      db.collection("quiz_sessions").updateOne(
        sessionDoc(code),
        { $set: { questions: room.questions, updatedAt: new Date() } },
        { upsert: true }
      )
    );
    dbEvent(code, "set_questions", { count: room.questions.length });

    socket.to(code).emit("room:update", getRoomSnapshot(room));
    socket.emit("room:update", getRoomSnapshot(room));
  });

  // PLAYER: join with name
  socket.on("player:join", ({ code, name }) => {
    const room = rooms[code];
    if (!room) return socket.emit("room:error", { message: "Room không tồn tại" });
    if (!name || String(name).trim().length < 2) return socket.emit("room:error", { message: "Tên không hợp lệ" });

    socket.join(code);

    room.players.set(socket.id, {
      id: socket.id,
      name: String(name).trim(),
      score: 0,
      answeredThisQ: false,
      lastCorrect: null,
      lastAnswer: null,
    });

    safeDbOp((db) =>
      db.collection("quiz_sessions").updateOne(
        sessionDoc(code),
        {
          $set: { updatedAt: new Date() },
          $addToSet: { players: { name: String(name).trim() } },
        },
        { upsert: true }
      )
    );
    dbEvent(code, "player_joined", { name: String(name).trim() });

    io.to(code).emit("room:update", getRoomSnapshot(room));
    socket.emit("player:joined", { code, name: String(name).trim(), snapshot: getRoomSnapshot(room) });

    // sync if game already running
    if (room.state.phase === "question" && room.state.qIndex >= 0) {
      const q = room.questions[room.state.qIndex];
      socket.emit("quiz:question", {
        qIndex: room.state.qIndex,
        total: room.questions.length,
        question: sanitizeQuestionForPlayer(q),
        startAt: room.state.qStartAt,
        durationMs: room.state.durationMs,
        isDouble: room.state.qIndex === room.questions.length - 1,
      });
    }
    if (room.state.phase === "reveal") {
      // players joining during reveal will just see updated snapshot; admin can click next soon
      socket.emit("room:update", getRoomSnapshot(room));
    }
  });

  // ADMIN: start quiz
  socket.on("admin:start", ({ code }) => {
    const room = rooms[code];
    if (!room || room.adminSocketId !== socket.id) return;
    if (!room.questions.length) return socket.emit("room:error", { message: "Chưa có câu hỏi" });
    if (room.state.phase !== "lobby") return;

    room.state.qIndex = 0;
    startQuestion(io, code, room);
  });

  // ADMIN: next
  socket.on("admin:next", ({ code }) => {
    const room = rooms[code];
    if (!room || room.adminSocketId !== socket.id) return;

    if (room.state.phase === "reveal") {
      if (room.state.qIndex < room.questions.length - 1) {
        room.state.qIndex += 1;
        startQuestion(io, code, room);
      } else {
        endQuiz(io, code, room);
      }
    }
  });

  // ADMIN: end
  socket.on("admin:end", ({ code }) => {
    const room = rooms[code];
    if (!room || room.adminSocketId !== socket.id) return;
    endQuiz(io, code, room);
  });

  // PLAYER: answer
  socket.on("player:answer", ({ code, answerIndex }) => {
    const room = rooms[code];
    if (!room) return;

    const player = room.players.get(socket.id);
    if (!player) return;
    if (room.state.phase !== "question") return;
    if (player.answeredThisQ) return;

    const q = room.questions[room.state.qIndex];
    if (!q) return;

    const answeredAt = Date.now();
    const isDouble = room.state.qIndex === room.questions.length - 1;
    const correct = Number(answerIndex) === Number(q.correctIndex);

    player.answeredThisQ = true;
    player.lastAnswer = Number(answerIndex);
    player.lastCorrect = correct;

    if (correct) {
      const pts = computePoints({
        durationMs: room.state.durationMs,
        startAt: room.state.qStartAt,
        answeredAt,
        isDouble,
      });
      player.score += pts;
    }

    // persist per-answer event (best-effort)
    dbEvent(code, "answer", {
      name: player.name,
      qIndex: room.state.qIndex,
      answerIndex: Number(answerIndex),
      correct,
      answeredAt,
    });

    io.to(code).emit("room:update", getRoomSnapshot(room));
  });

  socket.on("disconnect", () => {
    for (const [code, room] of Object.entries(rooms)) {
      if (room.adminSocketId === socket.id) {
        io.to(code).emit("room:error", { message: "Admin đã thoát. Room đóng." });
        clearTimeout(room.timers.questionTimeout);
        delete rooms[code];
        continue;
      }
      if (room.players.has(socket.id)) {
        room.players.delete(socket.id);
        io.to(code).emit("room:update", getRoomSnapshot(room));
      }
    }
  });
});

server.listen(port, () => {
  console.log(`> Ready on http://localhost:${port}  (dev=${dev})`);
});
