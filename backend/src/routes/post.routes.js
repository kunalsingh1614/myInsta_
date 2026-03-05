import express from "express"
import { upload } from "../middlewares/multer.middleware.js"
import { createPost, deletePost, getAllPostsOfUser, getSinglePost, updatePost } from "../controllers/post.controller.js"
import verifyJwt from "../middlewares/auth.middleware.js"

const router = express.Router()

router.post("/create-post", verifyJwt, upload.single("media"), createPost)
router.put("/update-post/:postId", verifyJwt, updatePost)
router.put("/delete-post/:postId", verifyJwt, deletePost)

router.get("/get-single-post/:postId", verifyJwt, getSinglePost)
router.get("/get-all-posts", verifyJwt, getAllPostsOfUser)

export default router