import express from "express"
import verifyJwt from "../middlewares/auth.middleware.js"
import { acceptFollowRequest, getAllFollowers, getAllFollowing, getPendingRequests, rejectFollowRequest, removeFollower, toggleFollow } from "../controllers/follow.controller.js"

const router = express.Router()

router.post("/:userId", verifyJwt, toggleFollow)

router.put("/accept/:requestId", verifyJwt, acceptFollowRequest)
router.delete("/reject-request/:requestId", verifyJwt, rejectFollowRequest)

router.get("/get-followers", verifyJwt, getAllFollowers)
router.get("/get-following", verifyJwt, getAllFollowing)
router.get("/get-pending-requests", verifyJwt, getPendingRequests)
router.delete("/remove-follower/:followerId", verifyJwt, removeFollower)
export default router