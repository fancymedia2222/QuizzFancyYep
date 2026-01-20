import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

let client;
let clientPromise;

export async function getDb() {
  if (!uri) return null;

  if (!clientPromise) {
    client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    clientPromise = client.connect();
  }

  const connectedClient = await clientPromise;

  // QUAN TRỌNG: in ra đang dùng DB nào (để tránh ghi nhầm "test")
  const db = connectedClient.db(); // thường lấy đúng DB từ URI
  console.log("[mongo] connected, db =", db.databaseName);

  return db;
}

export async function safeDbOp(fn) {
  try {
    const db = await getDb();
    if (!db) return;
    await fn(db);
  } catch (err) {
    console.error("[mongo] write failed:", err?.message || err);
  }
}
