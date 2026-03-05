import express from "express"
import { upload } from "../middlewares/multer.middleware.js"
import verifyJwt from "../middlewares/auth.middleware.js"
import {
    createReelComment,
    deleteReel,
    deleteReelComment,
    getAllReelsOfUser,
    getCommentsByReelId,
    getReels,
    reelToggleLike,
    updateReelComment,
    uploadReel
} from "../controllers/reels.controller.js"

const router = express.Router()

router.post("/upload-reel", verifyJwt, upload.single("media"), uploadReel)
router.put("/delete-reel/:reelId", verifyJwt, deleteReel)

router.get("/get-reels", verifyJwt, getReels)
router.get("/get-reels-of-user", verifyJwt, getAllReelsOfUser)

router.post("/reel-toggle-like/:reelId", verifyJwt, reelToggleLike)

router.post("/create-reel-comment/:reelId", verifyJwt, createReelComment)
router.put("/update-reel-comment/:commentId", verifyJwt, updateReelComment)
router.put("/delete-reel-comment/:commentId", verifyJwt, deleteReelComment)
router.get("/get-comments-by-reelid/:reelId", verifyJwt, getCommentsByReelId)

export default router