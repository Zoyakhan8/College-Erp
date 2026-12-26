import mongoose from "mongoose";

const slotSchema = new mongoose.Schema({
    slotName: {
        type: String,
        required: true,
        unique: true,
        trim: true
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
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, {
    timestamps: true
});
export const Slots=mongoose.model("Slot",slotSchema)