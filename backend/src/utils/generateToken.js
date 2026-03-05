import jwt from "jsonwebtoken"

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            userName: user.userName
        },
        process.env.TOKEN_SECRET,
        {
            expiresIn: process.env.TOKEN_EXPIRE
        }
    )
}

export default generateToken