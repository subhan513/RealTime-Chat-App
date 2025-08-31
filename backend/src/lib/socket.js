import http from "http";
import express from "express"
import { Server } from "socket.io";

const app = express()
const server = http.createServer(app)
//to store the online users


export const getRecieverSocket = (userId) =>{
  return userSocketMap[userId]
}

let userSocketMap = {};

const io = new Server(server,{
  cors : {
    origin : ["http://localhost:5173"],
  }
})
io.on("connection", (socket) => {
  console.log("Connection successful", socket.id);
  const userId = socket.handshake.query.userId;
  if (userId) {
    userSocketMap[userId] = socket.id;
    io.emit("getOnlineUsers", Object.keys(userSocketMap)); // Emit on connect
  }

  socket.on("disconnect", () => {
    console.log("A User Disconnected", socket.id);
    // Remove user from map
    for (const id in userSocketMap) {
      if (userSocketMap[id] === socket.id) {
        delete userSocketMap[id];
        break;
      }
    }
    io.emit("getOnlineUsers", Object.keys(userSocketMap)); // Emit on disconnect
  });
});


export {io,server,app}
