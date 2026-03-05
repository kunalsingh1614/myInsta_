
import prisma from "../config/prisma.js"

const toggleSavePost = async (req, res) => {
    try {

        const userId = req.user.id
        const { postId } = req.params

        if (!postId) {
            return res.status(400).json({
                message: "postId is requried"
            })
        }

        const post = await prisma.post.findUnique({
            where: {
                id: postId
            }
        })

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        const alreadySaved = await prisma.savePost.findFirst({
            where: {
                userId,
                postId
            }
        })

        if (alreadySaved) {
            await prisma.savePost.delete({
                where: {
                    userId_postId: {
                        userId,
                        postId,
                    },
                }
            })
        } else {
            await prisma.savePost.create({
                data: {
                    userId,
                    postId,
                    isSaved: true
                }
            })
        }

        return res.status(201).json({
            message: alreadySaved ? "Post remove from saved" : "Post saved successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getAllSavedPost = async (req, res) => {
    try {

        const userId = req.user.id

        const savedPosts = await prisma.savePost.findMany({
            where: {
                userId
            },
            include: {
                post: {
                    select: {
                        id: true,
                        caption: true,
                        media: true,
                        mediaType: true,
                    }
                }
            }
        })

    return res.status(200).json({
        message: "Saved post fetched successfully",
        savedPosts
    })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

export {
    toggleSavePost,
    getAllSavedPost
}