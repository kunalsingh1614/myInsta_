import { json } from "stream/consumers"
import prisma from "../config/prisma.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"


const createStory = async (req, res) => {
    try {

        const userId = req.user.id
        const { mediaType } = req.body

        if (!mediaType) {
            return res.status(400).json({
                message: "media type is required"
            })
        }

        if (req.file) {
            return res.status(400).json({
                message: "media is required"
            })
        }

        const mediaUrl = await uploadOnCloudinary(req.file.path)

        if (!mediaUrl) {
            return res.status(400).json({
                message: "Failed to create story"
            })
        }

        const story = await prisma.story.create({
            data: {
                userId,
                mediaType,
                media: mediaUrl.secure_url,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
            }
        })

        return res.status(201).json({
            message: "Story created successfully",
            story
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deleteStory = async (req, res) => {
    try {

        const userId = req.user.id
        const { storyId } = req.params

        if (!storyId) {
            return res.status(400).json({
                message: "storyId is required"
            })
        }

        const story = await prisma.story.findFirst({
            where: {
                id: storyId,
            }
        })

        if (!story) {
            return res.status(404).json({
                message: "story not found"
            })
        }
        if (story.userId !== userId) {
            return res.status(403).json({
                message: "Not allowed"
            })
        }

        await prisma.story.delete({
            where: {
                id: storyId,
            }
        })

        return res.status(200).json({
            message: "Story deleted successfully"
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getMyStories = async (req, res) => {
    try {

        const userId = req.user.id

        const stories = await prisma.story.findMany({
            where: {
                userId,
                expiresAt: {
                    gt: new Date()
                }
            },
            select: {
                id: true,
                mediaType: true,
                media: true,
                createdAt: true,
                expiresAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return res.status(200).json({
            message: "stories fetch successfully",
            count: stories.length,
            stories
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getFollowingStories = async (req, res) => {
    try {

        const userId = req.user.id

        const following = await prisma.follow.findMany({
            where: {
                followerId: userId,
                status: "ACCEPTED"
            },
            select: {
                followingId: true
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        const followingIds = following.map(f => f.followingId)

        const stories = await prisma.story.findMany({
            where: {
                userId: {
                    in: followingIds
                },
                expiresAt: {
                    gt: new Date()
                }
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
            }
        })

        return res.status(200).json({
            message: "Following stories fetched successfully",
            stories
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getStoryViewers = async (req, res) => {
    try {

        const userId = req.user.id
        const { storyId } = req.params

        if (!storyId) {
            return res.status(403).json({
                message: "storyId is required"
            })
        }

        const story = await prisma.story.findFirst({
            where: {
                id: storyId
            }
        })

        if (!story || story.userId !== userId) {
            return res.status(403).json({
                message: "Not allowed"
            })
        }

        const storyViews = await prisma.storyView.findMany({
            where: {
               storyId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        userName: true,
                        name: true,
                        profileImage: true
                    }
                }
            },
            orderBy: {
                viewedAt: "desc"
            }
        })

        return res.status(200),json({
            message: "Story views fetched successfully",
            storyViews
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

export {
    createStory,
    deleteStory,
    getMyStories,
    getFollowingStories,
    getStoryViewers
}