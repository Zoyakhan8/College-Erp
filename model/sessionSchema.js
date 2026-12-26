import mongoose from "mongoose";
const sessionSchema=mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    refreshToken:{type:String,required:true},
    ipAddress:{type:String},
    expiresAt:{type:Date}
},{timestamps:true}
)
export const Sessions=mongoose.model("Session",sessionSchema)