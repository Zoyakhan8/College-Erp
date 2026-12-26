import mongoose from "mongoose";

const studentAttendanceSchema = new mongoose.Schema({

    student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    status: {
        type: String,
        enum: ["Present", "Absent"],
        default: "Absent"
    }
});
const attendanceSchema = new mongoose.Schema({

    lectureSession_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LectureSession",
        required: true,
        unique: true
    },

    faculty_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
        required: true
    },

    subject_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true
    },

    course_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    attendance: [studentAttendanceSchema],

    totalStudents: {
        type: Number,
        default: 0
    },

    totalPresent: {
        type: Number,
        default: 0
    },

    totalAbsent: {
        type: Number,
        default: 0
    },

    submitted: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

export const Attendances = mongoose.model("Attendance", attendanceSchema);