import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

export const uploadOnCloudinary = async (filePath) => {
    try {
        if (!filePath) return null

        const response = await cloudinary.uploader.upload(filePath, {
            resource_type: "auto"
        })

        console.log("file is successfully upload on cloudinary", response.url);

        fs.unlinkSync(filePath)
        return response

    } catch (error) {
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }
        console.error("Cloudinary upload error:", error)
        return null
    }
}

export const deleteFromCloudinary = async (url) => {
    if (!url) return
    const publicId = url.split("/").pop().split(".")[0]
    await cloudinary.uploader.destroy(`products/${publicId}`)
}
