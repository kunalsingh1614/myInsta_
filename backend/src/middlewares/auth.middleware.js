
import jwt from "jsonwebtoken"

const verifyJwt = (req, res, next) => {
    try {

        const token = req.cookies.token

        if (!token) {
            return res.status(401).json({
                message: "Access token missing"
            })
        }

        const decoded = jwt.verify(
            token, process.env.TOKEN_SECRET
        )

        req.user = decoded
        next()

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        })
    }

}

export default verifyJwt