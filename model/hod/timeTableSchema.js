import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
    day: {
        type: String,
        enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ],
        required: true
    },

    slot_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Slot",
        required: true
    },

    subject_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true
    },

    faculty_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
        required: true
    },

    hall_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hall",
        required: true
    },

    lectureType: {
        type: String,
        enum: ["Lecture", "Practical"],
        default: "Lecture"
    }
});

const timetableSchema = new mongoose.Schema({

    course_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },

    programLevel: {
        type: String,
        required: true
    },

    degreeType: {
        type: String,
        required: true
    },

    year: {
        type: Number,
        required: true
    },

    semester: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: ["Draft", "Published"],
        default: "Draft"
    },

    lectures: [lectureSchema]

}, { timestamps: true });

export const TimeTables = mongoose.model("TimeTable", timetableSchema);