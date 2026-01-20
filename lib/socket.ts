"use client";

import { io, Socket } from "socket.io-client";

let _socket: Socket | null = null;

export function getSocket(): Socket {
  if (_socket) return _socket;

  const url =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  _socket = io(url, {
    path: "/socket.io",
    transports: ["websocket"],
  });

  return _socket;
}
