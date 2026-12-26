import mongoose from "mongoose";

const FacultyAttendanceSchema = new mongoose.Schema({
    faculty_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Faculty",
        required: true
    },
    lectureSession_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LectureSession",
        required: true
    },
    status: {
        type: String,
        enum: ["Present", "Absent", "Leave"],
        default: "Present"
    },

    checkIn: Date,
    checkOut: Date
});
export const FacultyAttendances=mongoose.model("facultyAttendance",FacultyAttendanceSchema)