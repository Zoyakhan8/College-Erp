import { Applicants } from "../model/students/applicantDetailsSchema.js"
import { existingEnrollment, fetchEnrollment } from "../model/enrollmentModel.js"
import { Enrollments } from "../model/students/enrollmentSchema.js"
import { loadStudents, saveStudents, findStudentProfile } from "../model/students/studentModel.js"
import { Courses } from "../model/admin/courseSchema.js"
import { Activities } from "../model/activitySchema.js"
import { Exams } from "../model/hod/examSchema.js"
import { Students } from "../model/students/studentSchema.js"
export const getStudentDashboard = async (req, res) => {
    const user_id = req.user.id;
    const currentApplicant = await fetchEnrollment({ user_id })
    const applicant = await Applicants.findOne({ user_id })
    const course=await Students.findOne({user_id})
    const course_id=course._id;
    const courseName=course.courseName
    const totalUpcomingExam=await Exams.countDocuments({course_id,status:"Upcoming"})
    console.log(courseName,totalUpcomingExam)
    res.render("studentDashboard", {
        currentApplicant: currentApplicant || [],
        applicant: applicant || [],
        courseName,totalUpcomingExam
    });
}
export const getStudentAccount = async (req, res) => {
    const user_id = req.user.id;
    const applicant = await Applicants.findOne({ user_id })
    if (applicant) {
        return res.redirect("/student/course-enroll?message=Profile already completed")
    }
    res.render("studentAccount")
}
export const getCourseEnroll = async (req, res) => {
    const user_id = req.user.id;
    const courses = await Courses.find()
    const existEnrollment = await existingEnrollment({ user_id })
    if (existEnrollment && existEnrollment.status == "pending") { return res.redirect("/student?message=You already have a pending enrollment") }
    if (existEnrollment && existEnrollment.status == "approved") { return res.redirect("/student?message=Your enrollment for this course is approved") }
    res.render("courseEnroll", { courses })
    console.log(courses)
}
export const studentfillDetails = async (req, res) => {

    try {

        const { firstname, middlename, lastname,
            gender, dob, phoneNumber,
            address, area, landMark, city,
            district, state, country, pincode,
            altMobile, email } = req.body;
        console.log(req.body)
        const user_id = req.user.id;
        const applicant = await Applicants.findOne({ user_id })
        if (applicant) {
            return res.json({
                profile_complete: applicant.profile_complete,
                message: "Profile already completed"
            })
        }
        const name = `${firstname} ${middlename} ${lastname}`;
        const profile_complete = true;
        await Applicants.create({
            user_id, name, gender, dob,phoneNumber,
            correspondence: [{
                addressLine1: address,
                area, landMark, city, district, state, country,
                pincode, alternateMobile: altMobile, email
            }],
            profile_complete
        })
        return res.status(200).json({ message: "Details registerd successfully" })

    } catch (error) {

        console.log(error);

        return res.status(500).json({ message: error });
    }
};
export const applyForCourse = async (req, res) => {
    const { qualify, examAuthority, authorityName,
        passYear, marksObtain, totalMarks,
        course_id, programLevel, degreeType, year,
        declaration } = req.body;
    console.log(req.body)
    const user_id = req.user.id;
    const existEnrollment = await existingEnrollment({ user_id })
    if (existEnrollment && existEnrollment.status == "pending") {
        return res.status(400).json({ message: "You already have a pending enrollment" })
    }
    if (existEnrollment && existEnrollment.status == "approved") {
        return res.status(400).json({ message: "Your enrollment for this course is approved" })
    }
   const percentage = ((Number(marksObtain) / Number(totalMarks)) * 100).toFixed(2);
    console.log(percentage)
    const applicant = await Applicants.findOneAndUpdate({ user_id }, {
        qualification:[{
            qualify,examAuthority,authorityName,
            passYear:Number(passYear),
            percentage
        }],
        courseEnroll:[{
            course_id,programLevel,
            degreeType,year,
            declaration
        }]
    })
    let randomNumber = Math.random() * 9
    let random = randomNumber.toString().replace('.', '').slice(0, 2)
    const enrollment_id = "EO" + random + Date.now()
    await Enrollments.create({ user_id,enrollment_id, applicant: applicant._id, status: "pending" })
    return res.status(200).json({ status: "pending", message: "Course enrolled successfully" })
}
