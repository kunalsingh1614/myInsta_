
import prisma from "../config/prisma.js"

const toggleFollow = async (req, res) => {
    try {

        const followerId = req.user.id
        const { userId } = req.params

        if (followerId === userId) {
            return res.status(400).json({
                message: "You can't follow yourself"
            })
        }

        const userToFollow = await prisma.user.findUnique({
            where: {
                id: userId
            }
        })

        if (!userToFollow) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const existingFollow = await prisma.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId,
                    followingId: userId
                }
            }
        })

        if (existingFollow && existingFollow.status === "ACCEPTED") {

            await prisma.$transaction([
                prisma.follow.delete({
                    where: {
                        id: existingFollow.id
                    }
                }),

                prisma.user.update({
                    where: {
                        id: followerId
                    },
                    data: {
                        followingCount: {
                            decrement: 1
                        }
                    }
                }),

                prisma.user.update({
                    where: {
                        id: userId
                    },
                    data: {
                        followersCount: {
                            decrement: 1
                        }
                    }
                })
            ])

            return res.status(200).json({
                message: "Unfollow successfully"
            })
        }

        if (existingFollow && existingFollow.status === "PENDING") {
            await prisma.follow.delete({
                where: {
                    id: existingFollow.id
                }
            })

            return res.json({
                message: "Follow request cancelled"
            })
        }

        if (userToFollow.isPrivate) {
            await prisma.follow.create({
                data: {
                    followerId,
                    followingId: userId,
                    status: "PENDING"
                }
            })

            return res.json({ message: "Follow request sent" })
        } else {
            await prisma.$transaction([

                prisma.follow.create({
                    data: {
                        followerId,
                        followingId: userId,
                        status: "ACCEPTED"
                    }
                }),
                prisma.user.update({
                    where: {
                        id: followerId
                    },
                    data: {
                        followingCount: {
                            increment: 1
                        }
                    }
                }),
                prisma.user.update({
                    where: {
                        id: userId
                    },
                    data: {
                        followersCount: {
                            increment: 1
                        }
                    }
                })

            ])
            return res.json({ message: "Followed successfully" })
        }



    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const acceptFollowRequest = async (req, res) => {
    try {

        const currentUser = req.user.id
        const { requestId } = req.params

        const request = await prisma.follow.findUnique({
            where: {
                id: requestId
            }
        })

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            })
        }

        if (request.followingId !== currentUser) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        await prisma.$transaction([
            prisma.follow.update({
                where: {
                    id: requestId
                },
                data: {
                    status: "ACCEPTED"
                }
            }),
            prisma.user.update({
                where: {
                    id: request.followerId
                },
                data: {
                    followingCount: {
                        increment: 1
                    }
                }
            }),
            prisma.user.update({
                where: {
                    id: currentUser
                },
                data: {
                    followersCount: {
                        increment: 1
                    }
                }
            })
        ])

        res.json({ message: "Follow request accepted" })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const rejectFollowRequest = async (req, res) => {
    try {

        const currentUser = req.user.id
        const { requestId } = req.params

        const request = await prisma.follow.findUnique({
            where: {
                id: requestId
            }
        })

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            })
        }

        if (request.followingId !== currentUser) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        await prisma.follow.delete({
            where: {
                id: requestId
            }
        })

       return res.json({ message: "Follow request rejected" })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getAllFollowers = async (req, res) => {
    try {

        const userId = req.user.id
    
        const followers = await prisma.follow.findMany({
            where: {
                followingId: userId,
                status: "ACCEPTED"
            },
            orderBy: {
                createdAt: "desc"
            },
            select: {
                id: true,
                createdAt: true,
                follower: {
                    select: {
                        id: true,
                        name: true,
                        userName: true,
                        profileImage: true
                    }
                }
            }
        })

        return res.json({
            success: true,
            data: followers
            
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getAllFollowing = async (req, res) => {
    try {

        const userId = req.user.id

        const following = await prisma.follow.findMany({
            where: {
                followerId: userId,
                status: "ACCEPTED"
            },
            orderBy: {
                createdAt: "desc"
            },
            include: {
                following: {
                    select: {
                        id: true,
                        name: true,
                        userName: true,
                        profileImage: true
                    }
                }
            }
        })

        return res.status(200).json({
            message: "Following are fetched successfully",
            data: following
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const getPendingRequests = async (req, res) => {
    try {
        
        const currentUser = req.user.id

        const requests = await prisma.follow.findMany({
            where: {
                followingId: currentUser,
                status: "PENDING"
            },
           include: {
            follower: {
                select: {
                    id: true,
                    userName: true,
                    profileImage: true,
                }
            }
           },
           orderBy: {
            createdAt: "desc"
           }
        })

        return res.status(200).json({
            message: "Requests are fetched successfully",
            data: requests
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const removeFollower = async (req, res) => {
    try {
        
        const currentUser = req.user.id
        const {followerId} = req.params

        const removeFollower = await prisma.follow.delete({
            where: {
               followerId_followingId: {
                followerId,
                followingId: currentUser
               }
            }
        })

        return res.status(200).json({
            message: "Follower removed successfully",
            data: removeFollower
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

export {
    toggleFollow,
    acceptFollowRequest,
    rejectFollowRequest,
    getAllFollowers,
    getAllFollowing,
    getPendingRequests,
    removeFollower
}