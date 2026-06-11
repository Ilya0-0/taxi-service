import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

class SocketService {
  #socket = null;

  connect(userId, role) {
    if (this.#socket?.connected) return;

    this.#socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket"],
    });

    this.#socket.on("connect", () => {
      this.#socket.emit("join", { userId, role });
    });

    this.#socket.on("connect_error", (err) => {
      console.error("[SocketService] connect_error:", err.message);
    });

    this.#socket.on("disconnect", (reason) => {
      console.warn("[SocketService] disconnected:", reason);
    });
  }

  on(event, handler) {
    this.#socket?.on(event, handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    this.#socket?.off(event, handler);
  }

  disconnect() {
    this.#socket?.disconnect();
    this.#socket = null;
  }

  get isConnected() {
    return this.#socket?.connected ?? false;
  }
}

export default new SocketService();
