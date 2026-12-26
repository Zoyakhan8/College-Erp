import mongoose from "mongoose";

const examHallManagementSchema = new mongoose.Schema({
    exam_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Exam",
        required: true
    },
    course_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },

    hall_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hall",
        required: true
    },
    examDate: {
        type: Date,
        required: true
    },

    startTime: {
        type: String,
        required: true
    },

    endTime: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["Reserved", "Completed", "Cancelled"],
        default: "Reserved"
    }
});
export const ExamHallManagements = mongoose.model("ExamHallManagement", examHallManagementSchema)