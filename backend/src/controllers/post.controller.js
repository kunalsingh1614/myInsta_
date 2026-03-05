import prisma from "../config/prisma.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"

const createPost = async (req, res) => {
    try {

        const userId = req.user.id
        const { caption, mediaType } = req.body

        if (!mediaType) {
            return res.status(400).json({
                message: "Media type is required"
            })
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Media file is required"
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                id: userId
            }
        })

        if (!existingUser) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const uploadImage = await uploadOnCloudinary(req.file.path)

        if (!uploadImage) {
            return res.json({
                message: "image upload failed"
            })
        }

        const post = await prisma.post.create({
            data: {
                userId,
                caption: caption || "",
                mediaType,
                media: uploadImage.secure_url
            }
        })

        return res.status(201).json({
            message: "Post created successfully",
            data: post
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const updatePost = async (req, res) => {
    try {

        const userId = req.user.id

        const { postId } = req.params
        const { caption } = req.body

        const existingPost = await prisma.post.findFirst({
            where: {
                id: postId,
                isDeleted: false
            }
        })

        if (!existingPost) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        if (existingPost.userId !== userId) {
            return res.status(400).json({
                message: "Unauthorized to update this post"
            })
        }

        const updatePost = await prisma.post.update({
            where: {
                id: postId
            },
            data: {
                caption: caption || ""
            }
        })

        return res.status(200).json({
            message: "Post updated successfully",
            data: updatePost
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getSinglePost = async (req, res) => {
    try {

        const { postId } = req.params

        if (!postId) {
            return res.status(400).json({
                message: "Post id is required"
            })
        }

        const existingPost = await prisma.post.findFirst({
            where: {
                id: postId,
                isDeleted: false
            },
            select: {
                caption: true,
                media: true,
                mediaType: true,
                createdAt: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        userName: true,
                        profileImage: true
                    }
                },
                comments: {
                    where: {
                        isDeleted: false
                    },
                    select: {
                        id: true,
                        content: true,
                        createdAt: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                                userName: true,
                                profileImage: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        likes: true,
                        comments: {
                            where: {
                                isDeleted: false
                            }
                        }
                    }
                }
            },

        })

        if (!existingPost) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        return res.status(200).json({
            message: "Post fetched successfully",
            data: existingPost
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getAllPostsOfUser = async (req, res) => {
    try {

        const userId = req.user.id

        const { page = 1, limit = 10 } = req.query

        const posts = await prisma.post.findMany({
            where: {
                userId,
                isDeleted: false
            },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
            select: {
                id: true,
                caption: true,
                media: true,
                mediaType: true,
                createdAt: true,
                _count: {
                    select: {
                        likes: true,
                        comments: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return res.status(200).json({
            message: "Posts fetched successfully",
            data: posts
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deletePost = async (req, res) => {
    try {

        const userId = req.user.id
        const { postId } = req.params

        const existingPost = await prisma.post.findFirst({
            where: {
                id: postId,
                isDeleted: false
            }
        })

        if (!existingPost) {
            return res.status(404).json({
                message: "Post not found"
            })
        }

        if (existingPost.userId !== userId) {
            return res.status(400).json({
                message: "Unauthorized to delete this post"
            })
        }

        await prisma.post.update({
            where: {
                id: postId
            },
            data: {
                isDeleted: true
            }
        })

        return res.status(200).json({
            message: "Post deleted successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

export {
    createPost,
    updatePost,
    getAllPostsOfUser,
    deletePost,
    getSinglePost
}