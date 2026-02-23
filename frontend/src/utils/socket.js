import { io } from "socket.io-client";
import { getToken } from "./auth.js";

let socket;
let currentToken;

export function getSocket(tokenOverride) {
  const token = tokenOverride || getToken();
  if (!socket || token !== currentToken) {
    if (socket) socket.disconnect();
    socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
      auth: { token }
    });
    currentToken = token;
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
}