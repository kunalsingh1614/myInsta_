import prisma from "../config/prisma.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"


// reel upload, getReels, deleteReel, getAllReelsOfUser

const uploadReel = async (req, res) => {
    try {
        const userId = req.user.id
        const { caption } = req.body

        if (!req.file) {
            return res.status(400).json({
                message: "Video file is required"
            })
        }

        const videoUrl = await uploadOnCloudinary(req.file.path)

        if (!videoUrl) {
            return res.status(500).json({
                message: "Failed to upload video"
            })
        }

        const reel = await prisma.reel.create({
            data: {
                caption: caption || "",
                media: videoUrl.secure_url,
                userId
            }
        })

        return res.status(201).json({
            message: "Reel uploaded successfully",
            data: reel,
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getReels = async (req, res) => {
    try {

        const { page = 1, limit = 1 } = req.query

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        if (isNaN(pageNumber) || isNaN(limitNumber) || pageNumber < 1 || limitNumber < 1) {
            return res.status(400).json({
                message: "Invalid page or limit number"
            })
        }

        const reels = await prisma.reel.findMany({
            where: {
                isDeleted: false
            },
            include: {
                user: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                },
                _count: {
                    select: {
                        reelLikes: true,
                        reelComments: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            },
            skip: (pageNumber - 1) * limitNumber,
            take: limitNumber
        })

        const totalReels = await prisma.reel.count({
            where: {
                isDeleted: false
            }
        })

        return res.status(200).json({
            message: "Reels fetched successfully",
            data: reels,
            pagination: {
                currentPage: pageNumber,
                totalPages: Math.ceil(totalReels / limitNumber)
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getAllReelsOfUser = async (req, res) => {
    try {

        const userId = req.user.id
        const { page = 1, limit = 10 } = req.query

        const pageName = Number(page)
        const limitNumber = Number(limit)

        if (isNaN(pageName) || isNaN(limitNumber) || pageName < 1 || limitNumber < 1) {
            return res.status(400).json({
                message: "Invalid page or limit number"
            })
        }

        const reels = await prisma.reel.findMany({
            where: {
                userId,
                isDeleted: false
            },
            include: {
                _count: {
                    select: {
                        reelLikes: true,
                        reelComments: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            },
            skip: (pageName - 1) * limitNumber,
            take: limitNumber
        })

        const totalReels = await prisma.reel.count({
            where: {
                userId,
                isDeleted: false
            }
        })

        return res.status(200).json({
            message: "User's reels fetched successfully",
            data: reels,
            currentPage: pageName,
            totalPages: Math.ceil(totalReels / limitNumber)
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deleteReel = async (req, res) => {
    try {

        const userId = req.user.id
        const { reelId } = req.params

        if (!reelId) {
            return res.status(400).json({
                message: "reelId is required"
            })
        }

        const existingReel = await prisma.reel.findFirst({
            where: {
                id: reelId,
                isDeleted: false
            }
        })

        if (!existingReel) {
            return res.status(404).json({
                message: "Reel not found"
            })
        }

        if (userId !== existingReel.userId) {
            return res.status(403).json({
                message: "Unauthorized to delete this reel"
            })
        }

        await prisma.reel.update({
            where: {
                id: reelId
            },
            data: {
                isDeleted: true
            }
        })

        return res.status(200).json({
            message: "Reel successfully deleted"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

// reel toggle like and unlike

const reelToggleLike = async (req, res) => {
    try {

        const userId = req.user.id
        const { reelId } = req.params

        if (!reelId) {
            return res.status(400).json({
                message: "reelId is required"
            })
        }

        const reel = await prisma.reel.findFirst({
            where: {
                id: reelId,
                isDeleted: false
            }
        })

        if (!reel) {
            return res.status(404).json({
                message: "reel not found"
            })
        }


        const existingLike = await prisma.reelLike.findUnique({
            where: {
                userId_reelId: {
                    userId,
                    reelId
                }
            }
        })

        let likeStatus

        if (existingLike) {
            await prisma.reelLike.delete({
                where: {
                    id: existingLike.id
                }
            })

            likeStatus = false

        } else {
            await prisma.reelLike.create({
                data: {
                    userId,
                    reelId
                }
            })

            likeStatus = true
        }

        const totalLikes = await prisma.reelLike.count({
            where: {
                reelId
            }
        })

        return res.status(200).json({
            message: existingLike ? "Reel unliked" : "Reel liked",
            totalLikes,
            likeStatus
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

// reel comment create, update, delete and get all comments of a reel 

const createReelComment = async (req, res) => {
    try {

        const userId = req.user.id
        const { reelId } = req.params
        const { content } = req.body

        if (!reelId) {
            return res.status(400).json({
                message: "reelId is required"
            })
        }

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "comment is required"
            })
        }

        const reel = await prisma.reel.findFirst({
            where: {
                id: reelId,
                isDeleted: false
            }
        })

        if (!reel) {
            return res.status(400).json({
                message: "Reel not found"
            })
        }

        const createComment = await prisma.reelComment.create({
            data: {
                userId,
                reelId,
                content: content.trim()
            },
            include: {
                user: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true,
                    }
                }
            }
        })

        const totalComment = await prisma.reelComment.count({
            where: {
                reelId
            }
        })

        return res.status(201).json({
            message: "Comment created successfully",
            createComment,
            totalComment

        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const updateReelComment = async (req, res) => {
    try {

        const userId = req.user.id
        const { commentId } = req.params
        const { content } = req.body

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "comment is required"
            })
        }

        const comment = await prisma.reelComment.findFirst({
            where: {
                id: commentId,
                isDeleted: false,
                userId
            }
        })

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            })
        }

        if (userId !== comment.userId) {
            return res.status(403).json({
                message: "Unauthorized to update this comment"
            })
        }

        const updatedComment = await prisma.reelComment.update({
            where: {
                id: commentId
            },
            data: {
                content: content.trim()
            }
        })

        return res.status(200).json({
            message: "Comment updated successfully",
            updatedComment
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deleteReelComment = async (req, res) => {
    try {

        const userId = req.user.id
        const { commentId } = req.params

        const comment = await prisma.reelComment.findFirst({
            where: {
                id: commentId,
                userId
            }
        })

        if (!comment) {
            return res.status(404).json({
                message: "Comment not Found"
            })
        }

        if (userId !== comment.userId) {
            return res.status(403).json({
                message: "Unauthorized to delete this comment"
            })
        }

        const deleteComment = await prisma.reelComment.update({
            where: {
                id: commentId
            },
            data: {
                isDeleted: true
            }
        })

        return res.status(200).json({
            message: "Comment deleted successfully",
            deleteComment
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getCommentsByReelId = async (req, res) => {
    try {

        const { reelId } = req.params
        const { page = 1, limit = 10 } = req.query

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        if (isNaN(pageNumber) || isNaN(limitNumber) || pageNumber < 1 || limitNumber < 1) {
            return res.status(400).json({
                message: "Invalid page or limit number"
            })
        }

        if (!reelId) {
            return res.status(400).json({
                message: "reelId is required"
            })
        }

        const reel = await prisma.reel.findFirst({
            where: {
                id: reelId,
                isDeleted: false
            }
        })

        if (!reel) {
            return res.status(404).json({
                message: "Reel not found"
            })
        }

        const reelComments = await prisma.reelComment.findMany({
            where: {
                reelId,
                isDeleted: false
            },
            select: {
                id: true,
                content: true,
                createdAt: true,
                user: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                },
            },
            orderBy: {
                createdAt: "desc"
            },
            skip: (pageNumber - 1) * limitNumber,
            take: limitNumber

        })

        const totalComments = await prisma.reelComment.count({
            where: {
                reelId,
                isDeleted: false
            }
        })

        return res.status(200).json({
            message: "Comments fetched successfully",
            data: reelComments,
            totalComments,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalComments / limitNumber)
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}


export {
    uploadReel,
    getReels,
    deleteReel,
    getAllReelsOfUser,
    reelToggleLike,
    createReelComment,
    updateReelComment,
    deleteReelComment,
    getCommentsByReelId
}