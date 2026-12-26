import mongoose from "mongoose";

const hallBookingSchema = new mongoose.Schema({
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
    day: {
        type: String,
        enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ]
    },

    slot_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Slot"
    },
     status: {
        type: String,
        enum: ["Reserved", "Completed", "Cancelled"],
        default: "Reserved"
    },

    timetable_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TimeTable",
        required: true
    }


});
export const HallBookings = mongoose.model("HallBooking", hallBookingSchema)