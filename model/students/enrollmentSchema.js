import mongoose from "mongoose";
const enrollmentSchema = mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    enrollment_id: { type: String, required: true },
    applicant:{type: mongoose.Schema.Types.ObjectId, ref: "Applicant" },
    status:{type:String,enum:["pending","Approved","Rejected"]},
    reason:{type:String}
},{ timestamps: true, })
export const Enrollments=mongoose.model("Enrollment",enrollmentSchema)