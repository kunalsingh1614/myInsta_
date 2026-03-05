import express from "express"
import { upload } from "../middlewares/multer.middleware.js"
import verifyJwt from "../middlewares/auth.middleware.js"
import { createStory, deleteStory, getFollowingStories, getMyStories, getStoryViewers } from "../controllers/story.controller.js"

const router = express.Router()

router.post("/upload-story", verifyJwt, upload.single("media"), createStory)
router.delete("/delete-story/:storyId", verifyJwt, deleteStory)

router.get("/get-following-stories", verifyJwt, getFollowingStories)
router.get("/get-user-story", verifyJwt, getMyStories)
router.get("/get-story-viewers/:storyId", verifyJwt, getStoryViewers)

export default router