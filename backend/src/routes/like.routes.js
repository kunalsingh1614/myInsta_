import express from "express"
import verifyJwt from "../middlewares/auth.middleware.js"
import { toggleLike } from "../controllers/like.controller.js"

const router = express.Router()

router.post("/toggle/:postId", verifyJwt, toggleLike)

export default router