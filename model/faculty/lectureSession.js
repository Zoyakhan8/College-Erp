import mongoose from "mongoose";

const lectureSessionSchema = new mongoose.Schema({
    lecture_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    timetable_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TimeTable",
        required: true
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

    hall_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hall",
        required: true
    },

    slot_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Slot",
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: [
            "Scheduled",
            "Ongoing",
            "Completed",
            "Cancelled",
            "Postponed"
        ],
        default: "Scheduled"
    },

    startedAt: Date,

    endedAt: Date,

    remarks: String

}, {
    timestamps: true
});

export const LectureSessions = mongoose.model("LectureSession", lectureSessionSchema);