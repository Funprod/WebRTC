import { io, type ManagerOptions, type SocketOptions } from "socket.io-client";

const options: Partial<ManagerOptions & SocketOptions> = {
  forceNew: true,
  reconnectionAttempts: Infinity,
  timeout: 10000,
  transports: ["websocket"],
};


const socket = io("http://localhost:3001", options);

export default socket