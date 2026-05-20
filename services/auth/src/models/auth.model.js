import mongoose from "mongoose";

const authSchema = new mongoose.Schema({

    email: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    isVerified: { type: Boolean, default: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    lastLogin: { type: Date },
    refreshToken: { type: String, default: null }

}, { timestamps: true })

export const Auth = mongoose.model("Auth", authSchema)