import mongoose from "mongoose";

const hallSchema = new mongoose.Schema(
  {
    hallName: {
      type: String,
      required: true,
      trim: true
    },

    hallCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    type: {
      type: String,
      enum: [
        "Classroom",
        "Computer Lab",
        "Science Lab",
        "Seminar Hall",
        "Auditorium"
      ],
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 1
    },

    status: {
      type: String,
      enum: ["Active", "Maintenance", "InActive"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

export const Halls= mongoose.model("Hall", hallSchema);