import express from "express"
import { changePassword, editProfile, forgotPassword, getAllUsers, getCurrentUser, loginUser, logoutUser, registerUser, resetPassword, searchUsers } from "../controllers/user.controller.js"
import { upload } from "../middlewares/multer.middleware.js"
import verifyJwt from "../middlewares/auth.middleware.js"

const router = express.Router()

router.post("/register-user", upload.single("profileImage"), registerUser)
router.post("/login-user", loginUser)
router.post("/logout-user", verifyJwt, logoutUser)

router.post("/forgot-password", forgotPassword)
router.post("/reset-password", resetPassword)

router.patch("/edit-profile", verifyJwt, upload.single("profileImage"), editProfile)
router.put("/change-password", verifyJwt, changePassword)

router.get("/search", verifyJwt, searchUsers)

router.get("/get-current-user", verifyJwt, getCurrentUser)
router.get("/get-all-users", verifyJwt, getAllUsers)

export default router