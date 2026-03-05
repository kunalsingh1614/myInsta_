import prisma from "../config/prisma.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"

const createOrGetPrivateConversation = async (req, res) => {
    try {

        const userId = req.user.id
        const { otherUserId } = req.params

        if (!otherUserId) {
            return res.status(400).json({
                message: "otherUserId is required"
            })
        }

        const existingConversation = await prisma.conversation.findFirst({
            where: {
                participants: {
                    every: {
                        userId: {
                            in: [userId, otherUserId]
                        }
                    }
                }
            },
            include: {
                participants: true
            }
        })

        if (existingConversation) {
            return res.status(200).json(existingConversation)
        }

        const createConversation = await prisma.conversation.create({
            data: {
                participants: {
                    create: [
                        { userId },
                        { userId: otherUserId }
                    ]
                }
            },
            include: {
                participants: true
            }
        })

        return res.json(createConversation)

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const sendMessage = async (req, res) => {
    try {

        const userId = req.user.id
        const { content, mediaType } = req.body
        const { conversationId } = req.params

        if (!conversationId) {
            return res.status(400).json({
                message: "conversationId is required"
            })
        }

        if (!content && !req.file) {
            return res.status(400).json({
                message: "Message text or media is required"
            })
        }

        const allowMediaType = ["IMAGE", "VIDEO"]

        if (mediaType && !allowMediaType.includes(mediaType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media type"
            })
        }

        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId
            },
            include: {
                participants: true
            }
        })

        if (!conversation) {
            return res.status(404).json({
                message: "conversation is not found"
            })
        }

        const participant = conversation.participants.some(
            p => p.userId === userId
        )

        if (!participant) {
            return res.status(403).json({
                message: "You are not part of this conversation"
            })
        }

        let uploadUrl = null

        if (req.file) {
            uploadUrl = await uploadOnCloudinary(req.file.path)

            if (!uploadUrl) {
                return res.json({
                    message: "Upload failed"
                })
            }
        }

        const message = await prisma.message.create({
            data: {
                conversationId,
                senderId: userId,
                content: content || "",
                mediaType: mediaType || "",
                media: uploadUrl ? uploadUrl.secure_url : null
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                }
            }
        })

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getMessages = async (req, res) => {
    try {
        
        const {conversationId} = req.params
        const {page = 1 , limit = 20} = req.query

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const skip = (pageNumber - 1) * limitNumber

        const messages = await prisma.message.findMany({
            where: {
                conversationId
            },
            orderBy: {
                createdAt: "desc"
            },
            take: 20,
            skip: skip,
            include: {
                sender : {
                    select: {
                        id: true,
                        userName: true,
                        profileImage: true
                    }
                }
            }
        })

          res.status(200).json(messages)

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}


export {
    createOrGetPrivateConversation,
    sendMessage,
    getMessages
}