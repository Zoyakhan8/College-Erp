import mongoose from "mongoose"
const studentSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  stname: { type: String },
  stGender: { type: String },
  stDob: { type: String },
  courseId:{type: mongoose.Schema.Types.ObjectId, ref: "Course"},
  course: { type:String},
  degreeType: {type:String },
  year: { type: Number },
  profile_complete: { type: Boolean },
  strollNo: { type: String },
},
  { timestamps: true, }
)
export const Students = mongoose.model("Student", studentSchema)
