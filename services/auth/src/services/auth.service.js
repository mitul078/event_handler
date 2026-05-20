import { Auth } from "../models/auth.model.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const register = async (username, email, password) => {

    if (!username || !email || !password) {
        return {
            success: false,
            message: "FIELDS ARE REQUIRED",
            code: 400
        }
    }

    const user = await Auth.findOne({
        $or: [{ email }, { username }]
    })

    if (user) {
        return {
            success: false,
            message: "User or email already exists",
            code: 400
        };
    }

    const hash_pass = await bcrypt.hash(password, 10)

    const new_user = await Auth.create({
        username,
        email,
        password: hash_pass
    })

    return {
        success: true,
        message: "REGISTER SUCCESS",
        user: {
            id: new_user._id,
            username: new_user.username,
            email: new_user.email,
            role: new_user.role
        }
    };

}


export const login = async (username, password) => {

    if (!username || !password) {
        return {
            success: false,
            message: "FIELDS REQUIRED",
            code: 400
        }
    }

    const user = await Auth.findOne({ username }).select("+password")
    if (!user) {
        return {
            success: false,
            message: "USER NOT FOUND",
            code: 404
        }
    }


    const check_pass = await bcrypt.compare(password, user.password)
    if (!check_pass) {
        return {
            success: false,
            message: "CREDENTIALS WRONG",
            code: 400
        }
    }

    const access_token_payload = {
        username: user.username,
        email: user.email,
        role: user.role,
        userId: user._id
    }

    const refresh_token_payload = {
        userId: user._id
    }

    const refresh_token = jwt.sign(refresh_token_payload, process.env.REFRESH_TOKEN_JWT_SECRET, { expiresIn: "15d" })
    const access_token = jwt.sign(access_token_payload, process.env.ACCESS_TOKEN_JWT_SECRET, { expiresIn: "15m" })


    await Auth.findByIdAndUpdate(user._id, {
        refreshToken: refresh_token,
        lastLogin: Date.now()
    })

    return {
        success: true,
        message: "LOGIN SUCCESS",
        access_token,
        refresh_token
    }

}

export const rotate_refresh_token = async (token) => {
    if (!token) {
        return {
            success: false,
            message: "REFRESH TOKEN NOT FOUND",
            code: 401
        }
    }

    try {
        const decode = jwt.verify(token, process.env.REFRESH_TOKEN_JWT_SECRET)
        const user = await Auth.findOne({ _id: decode.userId, refreshToken: token })
        if (!user) {
            return {
                success: false,
                message: "TOKEN REUSE DETECTED",
                code: 401
            }
        }

        const new_refresh_token = jwt.sign({ userId: user._id }, process.env.REFRESH_TOKEN_JWT_SECRET, { expiresIn: "15d" })

        const access_token = jwt.sign({
            userId: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        }, process.env.ACCESS_TOKEN_JWT_SECRET, { expiresIn: "15m" })


        await Auth.findByIdAndUpdate(user._id, {
            refreshToken: new_refresh_token
        })

        return {
            success: true,
            message: "TOKEN REFRESHED",
            access_token,
            new_refresh_token
        }
    } catch (error) {
        return { success: false, message: "INVALID OR EXPIRED TOKEN", code: 401 }
    }
}

export const get_me = async (userId) => {
    const user = await Auth.findById(userId)
    if (!user) {
        return { success: false, message: "USER NOT FOUND", code: 404 }
    }
    return {
        success: true,
        message: "USER FETCHED",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            lastLogin: user.lastLogin,
            isVerified: user.isVerified
        }
    }
}

export const logout = async (userId, token) => {
    const user = await Auth.findByIdAndUpdate(userId, {
        refreshToken:null
    })

    if (!user) {
        return {
            success: false,
            message: "USER NOT FOUND",
            code: 404
        }
    }

    return { success: true, message: "LOGOUT SUCCESS" }
}