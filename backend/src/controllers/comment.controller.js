import prisma from "../config/prisma.js"

const createComment = async (req, res) => {
    try {

        const userId = req.user.id
        const { postId } = req.params

        const { content } = req.body

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "comment is required"
            })
        }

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

        const createComment = await prisma.comment.create({
            data: {
                userId,
                postId,
                content
            },
            include: {
                user: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                }
            }
        })

        const commentCount = await prisma.comment.count({
            where: {
                postId
            }
        })

        return res.status(201).json({
            message: "Comment created successfully",
            comment: createComment,
            commentCount
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const updateComment = async (req, res) => {
    try {

        const userId = req.user.id

        const { commentId } = req.params
        const { content } = req.body

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "comment is required"
            })
        }

        const comment = await prisma.comment.findFirst({
            where: {
                id: commentId,
                isDeleted: false
            }
        })

        if (!comment) {
            return res.status(404).json({
                message: "comment not found"
            })
        }

        if (userId !== comment.userId) {
            return res.status(403).json({
                message: "You are not authorized to update this comment"
            })
        }

        const updateComment = await prisma.comment.update({
            where: {
                id: commentId
            },
            data: {
                content: content.trim()
            }
        })

        return res.status(200).json({
            message: "Comment updated successfully",
            comment: updateComment
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deleteComment = async (req, res) => {
    try {

        const userId = req.user.id
        const { commentId } = req.params

        const comment = await prisma.comment.findFirst({
            where: {
                id: commentId,
                isDeleted: false
            }
        })

        if (!comment) {
            return res.status(404).json({
                message: "comment not found"
            })
        }

        if (userId !== comment.userId) {
            return res.status(403).json({
                message: "You are not authorized to delete this comment"
            })
        }

        await prisma.comment.update({
            where: {
                id: commentId
            },
            data: {
                isDeleted: true
            }
        })

        return res.status(200).json({
            message: "Comment deleted successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getCommentsByPostId = async (req, res) => {
    try {
        const { postId } = req.params
        const { page = 1, limit = 10 } = req.query

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        if (isNaN(pageNumber) || isNaN(limitNumber) || pageNumber < 1 || limitNumber < 1) {
            return res.status(400).json({
                message: "Invalid page or limit number"
            })
        }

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

        const comments = await prisma.comment.findMany({
            where: {
                postId,
                isDeleted: false
            },
            include: {
                user: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            },
            skip: (pageNumber - 1) * limitNumber,
            take: limitNumber
        })

        const totalComments = await prisma.comment.count({
            where: {
                postId,
                isDeleted: false
            }
        })

        return res.status(200).json({
            message: "Comments fetched successfully",
            data: comments,
            totalComments,
            totalPages: Math.ceil(totalComments / limitNumber),
            currentPage: pageNumber
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

export {
    createComment,
    updateComment,
    deleteComment,
    getCommentsByPostId
}