import express from "express"
import verifyJwt from "../middlewares/auth.middleware.js"
import { createComment, deleteComment, getCommentsByPostId, updateComment } from "../controllers/comment.controller.js"


const router = express.Router()

router.post("/add-comment/:postId", verifyJwt, createComment)
router.put("/update-comment/:commentId", verifyJwt, updateComment)
router.put("/delete-comment/:commentId", verifyJwt, deleteComment)

router.get("/get-comments/:postId", verifyJwt, getCommentsByPostId)

export default router