import { get_me, login, logout, register, rotate_refresh_token } from "../services/auth.service.js";

export async function register_controller(request, reply) {
    try {

        const { username, email, password } = request.body

        const result = await register(username, email, password)

        if (result.success === false) {
            return reply.code(result.code).send({
                success: false,
                message: result.message
            })
        }

        return reply.code(201).send(result.user)

    } catch (error) {
        return reply.code(500).send({
            message: "INTERNAL SERVER ERROR"
        })
    }
}

export async function login_controller(request, reply) {
    try {

        const { username, password } = request.body

        if (!username || !password) {
            return reply.code(400).send({
                message: "FIELDS REQUIRED"
            })
        }

        const result = await login(username, password)

        if (result.success === false) {
            return reply.code(result.code).send({
                success: false,
                message: result.message
            })
        }

        reply.setCookie("refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 15 * 24 * 60 * 60
        })

        return reply.code(200).send({
            success: true,
            message: result.message,
            access_token: result.access_token
        })

    } catch (error) {
        return reply.code(500).send({
            message: "INTERNAL SERVER ERROR"
        })

    }
}

export async function rotate_refresh_token_controller(request, reply) {
    try {

        const refresh_token = request.cookies?.refresh_token

        const result = await rotate_refresh_token(refresh_token)

        if (result.success === false) {
            return reply.code(result.code).send({ message: result.message })
        }

        reply.setCookie("refresh_token", result.new_refresh_token, {
            httpOnly: true,
            sameSite: "strict",
            secure: true,
            maxAge: 15 * 24 * 60 * 60
        })

        return reply.code(200).send({
            message: result.message,
            access_token: result.access_token
        })

    } catch (error) {
        return reply.code(500).send({
            message: "INTERNAL SERVER ERROR"
        })

    }
}

export async function get_me_controller(request, reply) {
    try {


        const result = await get_me(request.user.userId)

        if (result.success === false) {
            return reply.code(result.code).send({
                success: false,
                message: result.message
            })
        }

        return reply.code(200).send({
            message: result.message,
            user: result.user
        })

    } catch (error) {
        return reply.code(500).send({
            message: "INTERNAL SERVER ERROR"
        })

    }
}

export async function logout_controller(request, reply) {
    try {

        const token = request.cookies?.refresh_token
        if (!token) {
            return reply.code(400).send({ message: "REFRESH TOKEN MISSING" })
        }

        const result = await logout(request.user.userId, token)
        if (result.success === false) {
            return reply.code(result.code).send({
                success: false,
                message: result.message
            })
        }

        reply.clearCookie("refresh_token", {
            httpOnly: true,
            secure: true,
            sameSite: "strict"
        })

        return reply.code(200).send({ message: result.message })

    } catch (error) {
        return reply.code(500).send({
            message: "INTERNAL SERVER ERROR"
        })
    }
}