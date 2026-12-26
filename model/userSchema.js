import mongoose from "mongoose"
const userSchema = mongoose.Schema({
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    role: { type:String,enum: ["student", "teacher","admin","hod"], default: "student", },
}, { timestamps: true, }
)
export const Users=mongoose.model("User",userSchema)