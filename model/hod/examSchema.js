import mongoose from "mongoose";
const examDetailsSchema = new mongoose.Schema({
    examDate: {
        type: Date,

    },
    startTime: {
        type: String,

    },
    endTime: {
        type: String
    },
    hall_id: {
        type: mongoose.Schema.Types.ObjectId, ref: "Hall",
        required: true
    },
    subject_id: {
        type: mongoose.Schema.Types.ObjectId, ref: "Subject",
        required: true
    }
}, { _id: false });
const examSchema = new mongoose.Schema({

    course_id: {
        type: mongoose.Schema.Types.ObjectId, ref: "Course"
    },
    programLevel: {
        type: String,

    },
    degreeType: {
        type: String,
    },
    year: {
        type: Number,

    },
    semester: {
        type: Number,

    },
    examType: { type: String, enum: ["Practical", "End Semester", "Mid Semester", "Internal"] },
    status: {
    type: String,
    enum: [
        "Draft",
        "Upcoming",
        "Published",
        "Ongoing",
        "Completed",
        "Cancelled",
        "Result"
    ],
    default: "Draft"
},
    exams: [examDetailsSchema]
}, {
    timestamps: true
});

export const Exams = mongoose.model("Exam", examSchema);