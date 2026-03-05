import express from "express"
import verifyJwt from "../middlewares/auth.middleware.js"
import { getAllSavedPost, toggleSavePost } from "../controllers/savePost.controller.js"

const router = express.Router()

router.post("/toggle-post-saved", verifyJwt, toggleSavePost)
router.get("/get-all-saved-posts", verifyJwt, getAllSavedPost)

export default router