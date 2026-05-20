import mongoose from "mongoose";

export async function connectDB() {
    try {

        await mongoose.connect(process.env.MONGO_URI)
        console.log("AUTH-EVENTHANDLER DATABASE CONNECTED")

    } catch (err) {
        console.error("AUTH-EVENTHANDLER MONGODB ERROR", err)
        throw err
    }
}