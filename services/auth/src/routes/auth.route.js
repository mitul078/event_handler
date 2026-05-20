import { get_me_controller, login_controller, logout_controller, register_controller, rotate_refresh_token_controller } from "../controllers/auth.controller.js";
import { authHook } from "../hooks/auth.hook.js";

async function authRoutes(fastify, options) {
    fastify.post("/register", register_controller)
    fastify.post("/login", login_controller)
    fastify.post("/refresh-token", rotate_refresh_token_controller)
    fastify.get("/me", { preHandler: authHook }, get_me_controller)
    fastify.post("/logout", { preHandler: authHook }, logout_controller)
}

export default authRoutes