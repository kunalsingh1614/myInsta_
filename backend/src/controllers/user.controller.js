import prisma from "../config/prisma.js"
import bcrypt from "bcryptjs"
import crypto from "crypto";
import { deleteFromCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js"
import generateToken from "../utils/generateToken.js"
import sendEmail from "../utils/mail.js"

const registerUser = async (req, res) => {
    try {

        const { name, userName, email, password } = req.body

        if (!name || !userName || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                email: email
            }
        })

        if (existingUser) {
            return res.status(400).json({
                message: "try with new email"
            })
        }

        const hashPassword = await bcrypt.hash(password, 10)

        let imageUrl = ""

        if (req.file) {
            const userProfileImage = await uploadOnCloudinary(req.file.path)

            if (!userProfileImage) {
                return res.status(400).json({
                    message: "user profile image upload failed"
                })
            }
            imageUrl = userProfileImage?.secure_url || ""
        }

        const createUser = await prisma.user.create({
            data: {
                name,
                userName,
                email,
                password: hashPassword,
                profileImage: imageUrl
            }
        })

        return res.status(201).json({
            success: true,
            message: "Register user successfully",
            data: createUser
        })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

const loginUser = async (req, res) => {
    try {

        const { userName, password } = req.body

        if (!userName || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const user = await prisma.user.findUnique({
            where: {
                userName
            }
        })

        if (!user) {
            return res.status(400).json({
                message: "User does not exist"
            })
        }

        const comparePassword = await bcrypt.compare(password, user.password)

        if (!comparePassword) {
            return res.status(400).json({
                message: "password is invalid"
            })
        }

        const token = generateToken(user)

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 2 * 24 * 60 * 60 * 1000
        })

        return res.json({
            status: 200,
            message: "User logged in successfully",
            user: {
                id: user.id,
                name: user.name,
                userName: user.userName,
                email: user.email,
                profileImage: user.profileImage,

            }
        })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

const logoutUser = async (req, res) => {
    try {

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict"
        })

        return res.status(200).json({
            success: true,
            message: "User logged out successfully"
        })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

const getCurrentUser = async (req, res) => {

    const userId = req.user.id

    const user = await prisma.user.findFirst({
        where: {
            id: userId
        },
        select: {
            id: true,
            name: true,
            userName: true,
            email: true,
            profileImage: true,
            bio: true,
            gender: true,
            dob: true,
            isActive: true,
            isPrivate: true,
            posts: {
                where: {
                    isDeleted: false
                },
                select: {
                    id: true,
                    caption: true,
                    media: true,
                    createdAt: true
                },
                orderBy: {
                    createdAt: "desc"
                }
            },
            savePosts: {
                select: {
                    id: true,
                    post: {
                        select: {
                            media: true,
                            caption: true
                        }
                    }
                }
            },
            stories: {
                select: {
                    id: true,
                    media: true,
                    createdAt: true
                }
            },
            _count: {
                select: {
                    posts: { where: { isDeleted: false } },
                    followers: true,
                    following: true
                }
            }
        }
    })

    if (!user) {
        return res.status(400).json({
            message: "user is not found"
        })
    }

    return res.json({
        status: 200,
        message: "Current user fetch successfully",
        data: user
    })
}

const getAllUsers = async (req, res) => {
    try {

        const users = await prisma.user.findMany({
            where: {
                isActive: true
            },
            select: {
                id: true,
                name: true,
                userName: true,
                profileImage: true,
                isPrivate: true,
                followersCount: true,
                followingCount: true,
                postsCount: true
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return res.json({
            status: 200,
            message: "All users fetched successfully",
            data: users
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const forgotPassword = async (req, res) => {
    try {

        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                message: "Email is required",
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email
            }
        })

        if (!user) {
            return res.status(400).json({
                message: "If this email exists, OTP has been sent.",
            });
        }

        const otp = crypto.randomInt(100000, 999999).toString()

        const hashOtp = await bcrypt.hash(otp, 10)

        const expiryTime = new Date(Date.now() + 5 * 60 * 1000)

        await prisma.user.update({
            where: {
                email
            },
            data: {
                resetOtp: hashOtp,
                resetOtpExpiry: expiryTime
            }
        })

        await sendEmail(email, otp)

        return res.status(200).json({
            message: " OTP has been sent!"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const resetPassword = async (req, res) => {
    try {

        const { email, otp, newPassword } = req.body

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.resetOtp || !user.resetOtpExpiry || user.resetOtpExpiry < new Date()) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            })
        }

        const validOtp = await bcrypt.compare(otp, user.resetOtp)

        if (!validOtp) {
            return res.status(400).json({
                message: "Invalid or expired OTP",
            })
        }

        const hashPassword = await bcrypt.hash(newPassword, 10)

        await prisma.user.update({
            where: {
                email
            },
            data: {
                password: hashPassword,
                resetOtp: null,
                resetOtpExpiry: null
            }
        })

        return res.status(200).json({
            message: "Password reset successfully"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const editProfile = async (req, res) => {
    try {

        const userId = req.user.id

        const { name, userName, bio, gender, dob, email, isPrivate } = req.body

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }
        })

        if (!user) {
            return res.status(400).json({
                message: "User is not found"
            })
        }

        if (userName && userName !== user.userName) {

            const existUserName = await prisma.user.findFirst({
                where: {
                    userName,
                    isActive: true,
                }
            })

            if (existUserName) {
                return res.status(400).json({
                    message: "Username already taken"
                })
            }
        }

        let imageUrl = user.profileImage

        if (req.file) {

            const uploadImage = await uploadOnCloudinary(req.file.path)

            if (!uploadImage) {
                return res.status(400).json({
                    message: "Profile image upload failed"
                })
            }

            if (user.profileImage) {
                await deleteFromCloudinary(user.profileImage)
            }

            imageUrl = uploadImage.secure_url

        }

        const updatedUser = await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                ...(name !== undefined && { name }),
                ...(userName !== undefined && { userName }),
                ...(bio !== undefined && { bio }),
                ...(gender !== undefined && { gender }),
                ...(dob !== undefined && { dob: dob ? new Date(dob) : null }),
                ...(email !== undefined && { email }),
                ...(isPrivate !== undefined && {
                    isPrivate: isPrivate === "true" || isPrivate === true
                }),
                profileImage: imageUrl
            }
        })

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const changePassword = async (req, res) => {
    try {

        const userId = req.user.id

        const { currentPassword, newPassword, confirmNewPAssword } = req.body

        if (!currentPassword || !newPassword || !confirmNewPAssword) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }
        })

        const comparePassword = await bcrypt.compare(currentPassword, user.password)

        if (!comparePassword) {
            return res.status(400).json({
                message: "Current password is invalid"
            })
        }

        const hashPassword = await bcrypt.hash(newPassword, 10)

        if (newPassword !== confirmNewPAssword) {
            return res.status(400).json({
                message: "New password and confirm new password does't match"
            })
        }

        await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                password: hashPassword
            }
        })

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        })


    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }
}

const searchUsers = async (req, res) => {
    try {

        const userId = req.user.id

        const { query, limit = 10, page = 1 } = req.query

        if (!query || query.trim() === "") {
            return res.status(400).json({
                message: "Query is required"
            })
        }

        const users = await prisma.user.findMany({
            where: {
                AND: [
                    {
                        userName: {
                            contains: query,
                            mode: "insensitive"
                        },
                        isActive: true
                    },
                    {
                        NOT: {
                            id: userId
                        }
                    }
                ]
            },
            select: {
                id: true,
                name: true,
                userName: true,
                profileImage: true,
            },
            skip: (page - 1) * limit,
            take: Number(limit)
        })

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getSuggestedUsers = async (req, res) => {
    try {

        const currentUserId = req.user.id

        const following = await prisma.follow.findUnique({
            where: {
                followingId: currentUserId
            },
            select: {
                followerId: true
            }
        })

        const followerIds = following.map(follow => follow.followerId)

        const suggestedUsers = await prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: currentUserId } },
                    { id: { notIn: followerIds } }
                ]
            },
            select: {
                id: true,
                name: true,
                userName: true,
                profileImage: true
            },
            take: 5
        })


        return res.json({
            status: 200,
            message: "Suggested users fetched successfully",
            data: suggestedUsers
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword,
    resetPassword,
    getSuggestedUsers,
    editProfile,
    changePassword,
    searchUsers,
    getAllUsers
}