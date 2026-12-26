import mongoose from "mongoose";

const lectureRequestSchema = new mongoose.Schema({

    lecture_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    faculty_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
        required: true
    },

    requestType: {
        type: String,
        enum: ["Postpone", "Cancel"],
        required: true
    },

    requestedDate: {
        type: Date
    },

    reason: {
        type: String,
        trim: true
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },

    reviewedBy: {
        type:String
    },

    reviewedAt: Date,

    remarks: String

}, {
    timestamps: true
});

export const LectureRequests = mongoose.model("LectureRequest",lectureRequestSchema);