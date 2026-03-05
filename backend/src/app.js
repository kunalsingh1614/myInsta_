import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
const app = express()


app.use(cors({ origin: "*" }))
app.use(express.json({ limit: "100mb" }))
app.use(express.urlencoded({ extended: true, limit: "100mb" }))
app.use(cookieParser())

app.get("/", (req, res) => {
    res.send("running")
})

import userRoutes from "./routes/user.routes.js"
import postRoutes from "./routes/post.routes.js"
import likeRoutes from "./routes/like.routes.js"
import commentRoutes from "./routes/comment.routes.js"
import reelRoutes from "./routes/reels.routes.js"
import followRoutes from "./routes/follow.routes.js"
import storyRoutes from "./routes/story.routes.js"
import savePostRoutes from "./routes/savedPost.routes.js"

app.use("/api/v1/user", userRoutes)
app.use("/api/v1/post", postRoutes)
app.use("/api/v1/like", likeRoutes)
app.use("/api/v1/comment", commentRoutes)
app.use("/api/v1/reel", reelRoutes)
app.use("/api/v1/follow", followRoutes)
app.use("/api/v1/story", storyRoutes)
app.use("/api/v1/savePost", savePostRoutes)

export default app