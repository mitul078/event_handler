import "dotenv/config"
import fastify from "./src/fastify.js";
import { connectDB } from './src/configurations/db.js'
const requiredEnv = [
    "ACCESS_TOKEN_JWT_SECRET",
    "REFRESH_TOKEN_JWT_SECRET",
    "MONGO_URI",
    "PORT"
]


for (const key of requiredEnv) {
    if (!process.env[key]) throw new Error(`MISSING ENV VARIABLE: ${key}`)
}

async function bootstrap() {
    await connectDB()
    await fastify.listen({ port: process.env.PORT, host: "0.0.0.0" })
    console.log("AUTH-EVENTHANDLER SERVER RUNNING")
}

bootstrap().catch(err => {
    console.error("AUTH-EVENTHANDLER SERVER ERROR: ", err)
    process.exit(1)
})