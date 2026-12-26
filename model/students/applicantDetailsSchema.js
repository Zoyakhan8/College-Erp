import mongoose from "mongoose"
const correspondenceSchema = new mongoose.Schema({
  addressLine1: {
    type: String,
    required: true,
    trim: true,
  },
  area: {
    type: String,
    required: true,
    trim: true,
  },
  landMark: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    required: true,
    trim: true,
  },
  district: {
    type: String,
    required: true,
    trim: true,
  },
  state: {
    type: String,
    required: true,
    trim: true,
  },
  country: {
    type: String,
    default: "India",
  },
  pincode: {
    type: String,
    required: true,
    match: /^[1-9][0-9]{5}$/,
  },
  alternateMobile: String,
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
});
const qualificationSchema=new mongoose.Schema({
  qualify:{type:String, required:true},
  examAuthority:{type:String, required:true},
  authorityName:{type:String, required:true},
  passYear:{type:Number, required:true},
  percentage:{type:Number, required:true},
})
const courseEnrollSchema=new mongoose.Schema({
  course_id:{type:mongoose.Schema.Types.ObjectId,ref:"Course"},
  programLevel:{type:String, required:true},
  degreeType:{type:"String"},
  year:{type:Number, required:true},
  declaration:{type:Boolean, required:true},
})
const applicantDetailsSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" ,unique:"true"},
  name: { type: String, required: true, },
  gender:{type:String},
  dob: { type: String },
  phoneNumber:{ type: String,
    required: true,
    match: /^[6-9][0-9]{9}$/},
  correspondence:[correspondenceSchema],
  profile_complete: { type: Boolean, default: false },
  qualification:[qualificationSchema],
  courseEnroll:[courseEnrollSchema]
},
{ timestamps: true, }
)
export const Applicants = mongoose.model("Applicant", applicantDetailsSchema)
