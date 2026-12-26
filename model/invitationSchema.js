import mongoose from "mongoose";
const invitationSchema = new mongoose.Schema({
  email: String,
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course"
  },
  token: String,
  used: {
    type: Boolean,
    default: false
  },
  expiresAt: Date
}, { timestamps: true });

export const Invitations = mongoose.model("Invitation", invitationSchema);