import { Enrollments } from "./students/enrollmentSchema.js"
export const existingEnrollment = async ({user_id}) => {
    return await Enrollments.findOne({
        user_id,
        status:{$in:["pending","approved"]}
    })
}
export const fetchEnrollment=async({user_id})=>{
    return await Enrollments.findOne({user_id})
}
export const totalEnrollmentCount=async()=>{
    return await Enrollments.countDocuments();
}
export const loadEnrollments = async (skip, limit) => {
  return await Enrollments.find()
    .populate({
      path: "applicant",
      select: "name gender dob correspondence qualification courseEnroll",
      populate: {
        path: "courseEnroll.course_id",
        select: "courseName"
      }
    })
    .skip(skip)
    .limit(limit);
};
export const updateEnrollments=async(enrollment_id,status,reason)=>{
    return await Enrollments.updateOne(
        { enrollment_id:enrollment_id },
        {$set:{status,reason}}
    )
}
export const deleteEnrollment=async(user_id)=>{
    return await Enrollments.deleteOne({user_id})
}
export const viewEnrollement=async(enrollment_id)=>{
    await Enrollments.find({enrollment_id}).populate("applicant")
}