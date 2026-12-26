import mongoose from "mongoose";
const hodSchema=mongoose.Schema({
    courseId:{type:mongoose.Schema.Types.ObjectId,ref:"Course"},
    user_id:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    departmentId:{type:mongoose.Schema.Types.ObjectId,ref:"Department"},
    hodName:{type:String},
    gender:{type:String,enum:['Male','Female']},
    dob:{type:Date},
    phoneNumber:{type:Number},
    highestQualification:{type:String},
    degreeName:{type:String},
    specialization:{type:String},
    passingYear:{type:Number},
    score:{type:String},
    experience:{type:Number},
    profile_complete:{type:Boolean,default:false}
    
})
export const Hods=mongoose.model("Hods",hodSchema)