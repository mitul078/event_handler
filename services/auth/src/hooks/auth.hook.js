import jwt from "jsonwebtoken"

export async function authHook(request, reply) {
    try {

        const token = request.headers?.authorization?.split(" ")[1]
        if (!token) {
            return reply.code(401).send({
                message: "TOKEN MISSING"
            })
        }

        const decode = jwt.verify(token, process.env.ACCESS_TOKEN_JWT_SECRET)
        request.user = decode

    } catch (error) {
        return reply.code(401).send({ message: "INVALID TOKEN" })

    }
}