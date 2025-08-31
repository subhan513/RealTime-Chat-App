import express from "express";
import { singup, login, logout, updateProfile,CheckAuth } from "../controllers/user.controller.js";
import { ProtectedRoute } from "../middlewares/auth.middleware.js";
const router = express.Router()

router.post('/signup', singup)
router.post('/login', login)
router.post('/logout', logout)
router.put('/updateProfile',ProtectedRoute,updateProfile)
router.get('/check',ProtectedRoute,CheckAuth)

export default router
