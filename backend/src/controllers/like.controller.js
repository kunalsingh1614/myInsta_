import prisma from "../config/prisma.js"

const toggleLike = async (req, res) => {
    try {

        const userId = req.user.id
        const { postId } = req.params

        const post = await prisma.post.findFirst({
            where: {
                id: postId,
                isDeleted: false
            }
        })

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        const existingLike = await prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId
                }
            }
        })

        let likeStatus

        if (existingLike) {
            await prisma.like.delete({
                where: {
                    id: existingLike.id
                }
            })
            likeStatus = false
        } else {
            await prisma.like.create({
                data: {
                    userId,
                    postId
                }
            })
            likeStatus = true
        }

        const totalLikes = await prisma.like.count({
            where: {
                postId
            }
        })

        return res.status(200).json({
            message: existingLike ? "Post unliked" : "Post liked",
            totalLikes,
            likeStatus
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }

}

export {
    toggleLike
}