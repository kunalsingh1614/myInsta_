import dotenv from "dotenv"
import primsaClient from "@prisma/client"
import app from "./app.js"
dotenv.config()


const port = process.env.PORT || 4000


app.listen(port, () => {
  console.log(`http://localhost:${port}`)
})
