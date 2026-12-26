import { Router } from "express";
import { isStudent, isHod, verifyToken, isTeacher, isAdmin } from "../middleware/auth.js";
import { changePass, getForgetPage, getLoginPage, globalSearch, userLogin, userRegister, verifyEmail, verifyOtp } from "../controller/login.js"
import { addfaculty, addStudentDetails, approveLectureRequest, assignStudentMarks, assignSubject, checkResult, createSubject, deleteExam, deleteSubject, examManage, fetchExams, fetchSubjects, getFacultyAttendance, getHodAccount, getHodAttendancePage, getLecture, getSingleExam, getSingleTimeTable, getStudentAttendance, getStudentByYearByCourse, getStudentPage, getSubject, getTeacherAssignPage, getTeacherPage, getTimeTable, hodFillDetails, publishExam, publishTable, rejectLectureRequest, saveDraft, saveExam, saveTimeTable, teacherDetails, todaySchedule, updateSubject } from "../controller/teacher.js";
import {  createHall, createSlot, deleteHall, deleteSlot, downloadTimeTable, generateCourse, generateHodInvite, getAdminPage, getCourse, getEnrollmentPage, getExam, getHall, getSlot, getStudentByYear, getTeacherDetails, searchController, updateCourse, updateCourseStatus, updateHall, updateSlot, updateStatus } from "../controller/admin.js";
import { getStudentDashboard, getStudentAccount, studentfillDetails, getCourseEnroll, applyForCourse } from "../controller/student.js";
import { logout } from "../controller/logout.js";
import { validate } from "../middleware/validate.js";
import { AddFacultySchema, assignLectureSchema, changePasswordSchema, courseSchema, createSubjectSchema, DetailsSchema, fetchExamSchema, hallSchema, saveExamTimeTableSchema, saveTimeTableSchema, slotSchema, UserSchema, verifyEmailSchema, verifyOtpSchema } from "../validators/validationSchema.js";
import { verifyInviteToken } from "../middleware/verifyInviteToken.js";
import { editAttendance, endLecture, getAttendance, getGrading, getScheduleFaculty, getTeacherAccount, getTeacherDashboard, requestCancelLecture, requestLecture, startLecture, submitAttendance, teacherFillDetails, viewAttendance } from "../controller/faculty.js";
export const router = Router();
router.get("/time-table-download", downloadTimeTable)
// login page 
router.get("/", getLoginPage)
router.post("/userLogin", userLogin)
router.post("/userRegister", validate(UserSchema), userRegister)
router.get(
    "/invite-hod/:token",
    verifyInviteToken,
    getLoginPage
);
router.get(
    "/invite-teacher/:token",
    verifyInviteToken,
    getLoginPage
);
router.get("/forget-password",getForgetPage)
router.post("/verify-email",validate(verifyEmailSchema),verifyEmail)
router.post("/verify-otp",validate(verifyOtpSchema),verifyOtp)
router.post("/change-pass",validate(changePasswordSchema),changePass)
router.post("/resend-otp",validate(verifyEmailSchema),verifyEmail)
router.get("/search/",verifyToken,globalSearch)
//admin page
router.get("/admin",verifyToken,isAdmin, getAdminPage)
router.get("/admin/enrollment",verifyToken,isAdmin, getEnrollmentPage)
router.post("/admin/enrollment-remark",verifyToken,isAdmin, updateStatus)
router.get("/admin/student/:year", verifyToken,isAdmin,getStudentByYear)
router.get("/admin/course",verifyToken,isAdmin, getCourse)
router.get("/admin/slot",verifyToken,isAdmin,getSlot)
router.post("/admin/create-slot",verifyToken,isAdmin,validate(slotSchema),createSlot)
router.put("/admin/update-slot",verifyToken,isAdmin,validate(slotSchema),updateSlot)
router.delete("/admin/delete-slot",verifyToken,isAdmin,deleteSlot)
router.get("/admin/hall",verifyToken,isAdmin,getHall)
router.post("/admin/create-hall",verifyToken,isAdmin,validate(hallSchema),createHall)
router.put("/admin/update-hall",verifyToken,validate(hallSchema),isAdmin,updateHall)
router.delete("/admin/delete-hall",verifyToken,isAdmin,deleteHall)
router.get("/admin/exam", verifyToken,isAdmin,getExam)
router.post("/admin/create-course",verifyToken,isAdmin,validate(courseSchema), generateCourse)
router.put("/admin/update-course/:id", verifyToken,isAdmin,validate(courseSchema),updateCourse)
router.put("/admin/course-status/:id", verifyToken,isAdmin,updateCourseStatus)
router.get("/admin/teacher",verifyToken,isAdmin, getTeacherDetails)
router.post("/admin/teacher/invite",verifyToken,isAdmin, generateHodInvite)
//student page
router.get(
    "/student",
    verifyToken,
    isStudent,
    getStudentDashboard
);
router.get(
    "/student/account",
    verifyToken,
    isStudent,
    getStudentAccount
);
router.post(
    "/student/details",
    verifyToken,
    isStudent,
    studentfillDetails
);
router.get(
    "/student/course-enroll",
    verifyToken,
    isStudent,
    getCourseEnroll
)
router.post("/student/course", verifyToken, isStudent, applyForCourse)
router.get(
    "/student/marks",
    verifyToken,
    isStudent,
    getStudentPage
);
router.post(
    "/student/result",
    verifyToken,
    isStudent,
    checkResult
);
router.post(
    "/logout",
    logout
);
//teacher page
router.get("/hod", verifyToken,
    isHod, getTeacherPage)
router.get("/hod/student/:year", verifyToken,
    isHod, getStudentByYearByCourse)
router.get("/hod/account", verifyToken,
    isHod, getHodAccount)
router.post("/hod/details", verifyToken,
    isHod,validate(DetailsSchema), hodFillDetails)
router.post("/hod/save-draft", verifyToken,
    isHod,saveDraft)
router.get("/hod/time-table",verifyToken,
    isHod,getTimeTable)
router.post("/hod/save-timetable",verifyToken,
    isHod,validate(saveTimeTableSchema),saveTimeTable
)
router.get("/hod/fetch-subject",
     verifyToken,
    isHod,fetchSubjects)
router.get("/hod/timetable/:id",verifyToken,isHod,
    getSingleTimeTable
)
router.put("/hod/publish-table",verifyToken,isHod,publishTable)
router.get("/hod/lecture", verifyToken,
    isHod, getLecture)
router.get("/hod/today-schedule",verifyToken,isHod,todaySchedule)
router.post("/hod/assign-subject",validate(assignLectureSchema), verifyToken,
    isHod, assignSubject)
router.get("/hod/subject", verifyToken,
    isHod, getSubject)
router.post("/hod/create-subject",validate(createSubjectSchema), verifyToken,
    isHod, createSubject)
router.put("/hod/update-subject", verifyToken,
    isHod,validate(createSubjectSchema), updateSubject)
router.delete("/hod/delete-subject", verifyToken,
    isHod, deleteSubject)
router.get("/hod/teachers", verifyToken,
    isHod, teacherDetails)
router.post("/addfaculty", verifyToken,
    isHod,validate(AddFacultySchema), addfaculty)
router.get("/hod/assign-marks", verifyToken,
    isHod, getTeacherAssignPage)
router.post(
    "/addStudentDetails",
    addStudentDetails
);
router.post(
    "/assignStudentMarks",
    assignStudentMarks
);
router.get("/hod/exam", verifyToken,
    isHod,examManage)
router.get("/hod/fetch-exam",
     verifyToken,
    isHod,fetchExams)
router.post("/hod/save-exam",verifyToken,
    isHod,validate(saveExamTimeTableSchema),saveExam
)
router.get("/hod/update-exam/:id",verifyToken,isHod,
    getSingleExam
)
router.delete("/hod/delete-exam",verifyToken,isHod,
    deleteExam
)
router.put("/hod/publish-exam", verifyToken,isHod, publishExam);
router.get("/hod/view-exam/:id", verifyToken, getSingleExam);
router.put(
    "/hod/lecture/:id/reject",
    verifyToken,
    isHod,
    rejectLectureRequest
);
router.put(
    "/hod/lecture/:id/approve",
    verifyToken,
    isHod,
    approveLectureRequest
);
// ---------------Faculty-----------
router.get("/teacher", verifyToken,
    isTeacher, getTeacherDashboard)
router.get("/teacher/lecture", verifyToken,
    isTeacher, getScheduleFaculty)
router.post("/teacher/start-lecture",verifyToken,isTeacher,startLecture)
router.put("/teacher/end-lecture",verifyToken,isTeacher,endLecture)
router.post(
    "/teacher/request-lecture",
    verifyToken,
    isTeacher,
    requestLecture
);
router.post(
    "/teacher/request-cancel",
    verifyToken,
    isTeacher,
    requestCancelLecture
);
router.get("/teacher/account", verifyToken,
    isTeacher, getTeacherAccount)
router.post("/teacher/details", verifyToken,
    isTeacher,validate(DetailsSchema), teacherFillDetails)
router.get("/teacher/attendance",verifyToken,isTeacher,getAttendance)
router.get("/teacher/attendance/:sessionId",verifyToken,isTeacher, getAttendance);
router.post("/teacher/submit-attendance",verifyToken,isTeacher,submitAttendance)
router.put("/teacher/attendance-view/:attendanceId",verifyToken,
    isTeacher,editAttendance
)
router.get("/teacher/attendance-view/:attendanceId",verifyToken,
    isTeacher,viewAttendance
)
router.get("/teacher/exam",verifyToken,isTeacher,getGrading)
//att
router.get(
    "/hod/attendance",
    verifyToken,
    isHod,
    getHodAttendancePage
);
router.get(
    "/hod/faculty-attendance",
    verifyToken,
    isHod,
    getFacultyAttendance
);
router.get(
    "/hod/student-attendance",
    verifyToken,
    isHod,
    getStudentAttendance
);