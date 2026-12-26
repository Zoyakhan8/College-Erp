import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["hodExam","facultyexam","stexam","addfaculty","course",
            "stAttend","facultySchedule","facultyAttendance","requestLecture"
        ],
    },
    to:{type:String,enum:["hod","faculty","student","both","admin"]},
    course_id: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    createdAt: {
        type: Date,
        default: Date.now
    },
});

export const Activities = mongoose.model("Activity", activitySchema);