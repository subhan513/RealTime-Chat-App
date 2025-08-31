import express from "express";
import { ProtectedRoute } from "../middlewares/auth.middleware.js";
import { getUsersBySidebar,getUserbyId,sendMessage} from "../controllers/message.controller.js";

const router = express.Router();

router.get('/users',ProtectedRoute, getUsersBySidebar)
router.get('/:id',ProtectedRoute, getUserbyId)
router.post('/send/:id',ProtectedRoute, sendMessage)

export default router;