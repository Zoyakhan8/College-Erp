import mongoose from"mongoose";
const departmentSchema=mongoose.Schema({
    course_id:{type:mongoose.Schema.Types.ObjectId,ref:"Course"},
    courseName:{type:String,ref:"Course"},
    hod_id:{type:mongoose.Schema.Types.ObjectId,ref:"Hod"}
})
export const Departments=mongoose.model("Department",departmentSchema)