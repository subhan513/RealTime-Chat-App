import 'dotenv/config'
import express from "express";
import authRoutes from "./routes/user.route.js";
import messageRoutes from "./routes/message.route.js";
import { connectDB } from "./lib/db.js";
import cookieParser from "cookie-parser";
import { app,server } from './lib/socket.js';
import cors from "cors"

app.use(express.json({ limit: '5mb' })); // Sahi syntax
// ...existing code...
app.use(cookieParser());
app.use(cors({
    origin : "http://localhost:5173",
    credentials : true,
}));
app.use('/api/auth', authRoutes)
app.use('/api/message', messageRoutes)

// Connect to database first, then start server
const startServer = async () => {
    try {
        await connectDB();
        server.listen(3000, () => {
            console.log("Server is running on the port 3000");
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
