import mongoose from "mongoose";
const teacherSchema = mongoose.Schema({
    name: { type: String },
    gender: { type: String, enum: ['Male', "Female"] },
    email: { type: String },
    roleAssign: { type: String },
    qualification: { type: String },
    teacherId: { type: String },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    status: { type: String, enum: ['Pending', 'Active', 'InActive'], default: 'Pending' },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    subjects: [{
        semester: { type: Number },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject"
        },
        subjectName: { type: String }
    }],
    dob: { type: Date },
    phoneNumber: { type: Number },
    highestQualification: { type: String },
    degreeName: { type: String },
    specialization: { type: String },
    passingYear: { type: Number },
    score: { type: String },
    experience: { type: Number },
    profile_complete: { type: Boolean, default: false }
})
export const Teachers = mongoose.model("Teacher", teacherSchema)