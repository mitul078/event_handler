import Fastify from "fastify"
import fastifyCookie from "@fastify/cookie"
import fastifyRateLimit from "@fastify/rate-limit"
import authRoutes from "./routes/auth.route.js"
const fastify = Fastify()


fastify.register(fastifyCookie)
fastify.register(fastifyRateLimit, {
    max: 5,
    timeWindow: "1 minute",
    keyGenerator: (req) => req.ip
})

fastify.register(authRoutes, {
    prefix: "/api/v1/auth"
})

export default fastify