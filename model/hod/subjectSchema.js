import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
    programLevel: { type: String, ref: "Course", },
    degreeType: { type: String, ref: "Course", },
    year: { type: Number, ref: "Course", },
    semester: { type: Number, ref: "Course", },
    subjectName: {
        type: String,
        required: true
    },
    subjectCode: {
        type: String,
        required: true,
        unique: true
    },
    credits: {
        type: Number,
        required: true
    },

    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    }
});

export const Subjects = mongoose.model("Subject", subjectSchema);