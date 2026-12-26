import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    courseName: {
        type: String,
        required: true,
    },
    program: [{
        programLevel: { type: String , required: true},
        degree: [{
            degreeType: { type: String , required: true},
            duration:{type: Number , required: true},
            totalSeats: {
                    type: Number,
                    required: true,
                    min: 1
                },
            years: [{
                year: { type: Number, required: true },
                availableSeatsinYear: {
                    type: Number,
                    required: true
                },
                totalSeatsinYear: {
                    type: Number,
                    required: true,
                    min: 1
                },
                semesters: [
                    {
                        semester: Number,
                    }
                ]
            }],
            status:{type:String, enum:["Active","Deactive","Pending"],default:"Pending"},
        }]
    }]
});

export const Courses = mongoose.model("Course", courseSchema);
