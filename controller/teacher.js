import { Courses } from "../model/admin/courseSchema.js";
import { Hods } from "../model/hod/hodSchema.js";
import { loadStudents, saveStudents, findStudent, updateStudentMarks, loadStudentsCountByYear, loadStudentsCount, loadStudentsByYear, loadStudentsByYearByCourse, loadStudentsCountByYearCourse } from "../model/students/studentModel.js";
import { Teachers } from "../model/teacherSchema.js";
import { INVITATION_SECRET_KEY } from "../config/env.js";
import jwt from "jsonwebtoken";
import { sendMail } from "../config/sendMail.js";
import { Invitations } from "../model/invitationSchema.js";
import { Departments } from "../model/hod/departmentSchema.js";
import { Activities } from "../model/activitySchema.js";
import { Subjects } from "../model/hod/subjectSchema.js";
import { Exams } from "../model/hod/examSchema.js";
import { Slots } from "../model/admin/slotSchema.js";
import { Halls } from "../model/admin/hallSchema.js";
import { TimeTables } from "../model/hod/timeTableSchema.js";
import { HallBookings } from "../model/hod/hallBookingSchema.js";
import { ExamHallManagements } from "../model/hod/examHallBookingSchema.js";
import { LectureRequests } from "../model/faculty/lectureRequest.js";
import { FacultyAttendances } from "../model/faculty/facultyAttendance.js";
import { Students } from "../model/students/studentSchema.js";
import { Attendances } from "../model/faculty/lectureAttendance.js";
import { LectureSessions } from "../model/faculty/lectureSession.js";
export const getTeacherPage = async (req, res) => {
    const user_id = req.user.id;
    const hod = await Hods.findOne({ user_id })
    const course_id = hod.courseId;
    const department = await Departments.findOne({ hod_id: user_id })
    const departmentId = department._id
    const page = parseInt(req.query.page) || 1;
    const limit = 3;
    const totalActivities = await Activities.countDocuments({
        course_id,
        $or: [
            { type: "hodExam" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "hod" },
            { to: "both" }
        ]
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        $or: [
            { type: "hodExam" },
            { type: "requestLecture" }
        ],
        $or: [
            { to: "hod" },
            { to: "both" }
        ]
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    const totalStudents = await Students.countDocuments({ courseId: course_id })
    const totalFaculty = await Teachers.countDocuments({ departmentId })
    res.render("teacherDashboard", { activities, totalStudents, totalFaculty, page, totalPages })
}
export const getHodAccount = async (req, res) => {
    res.render("account", { role: req.user.role })
}
export const getLecture = async (req, res) => {
    const user_id = req.user.id;
    const hod = await Hods.findOne({ user_id })
    const courseId = hod.courseId;
    const course = await Courses.findOne({ _id: courseId })
    const department = await Departments.findOne({ hod_id: user_id })
    const departmentId = department._id
    const activeFaculty = await Teachers.find({ departmentId, status: { $in: ["Active"] } })
    const subjects = await Subjects.find({ courseId })
    const today = new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });
    const date = new Date().getDate()
    const month = new Date().toLocaleDateString("en-US", { month: "long" })
    const requests = await LectureRequests.find({
        status: "Pending"
    })
        .populate("faculty_id", "name")
    const teachers = await Teachers.find(
        { departmentId },
        "_id"
    );
    const teacherIds = teachers.map(t => t._id);
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const todayLectures = await LectureSessions.countDocuments({
        faculty_id: { $in: teacherIds },
        date: {
            $gte: start,
            $lte: end
        }
    });
    const completed = await LectureSessions.countDocuments({
        faculty_id: { $in: teacherIds },
        date: {
            $gte: start,
            $lte: end
        },
        status: "Completed"
    });
    const cancelled = await LectureSessions.countDocuments({
        faculty_id: { $in: teacherIds },
        date: {
            $gte: start,
            $lte: end
        },
        status: {
            $in: ["Cancelled"]
        }
    });
    const postPone = await LectureSessions.countDocuments({
        faculty_id: { $in: teacherIds },
        date: {
            $gte: start,
            $lte: end
        },
        status: {
            $in: ["Postponed"]
        }
    });
    res.render("lecture", {
        todayLectures, completed, cancelled, postPone,
        course, requests, activeFaculty, subjects, today, date, month
    })
}
export const todaySchedule = async (req, res) => {
    try {

        const {
            programLevel,
            degreeType,
            year,
            semester
        } = req.query;

        const user_id = req.user.id;

        const hod = await Hods.findOne({ user_id });
        const timetable = await TimeTables.findOne({

            course_id: hod.courseId,

            programLevel,

            degreeType,

            year,

            semester

        })
            .populate("lectures.slot_id")
            .populate("lectures.subject_id")
            .populate("lectures.hall_id")
            .populate("lectures.faculty_id")
        if (!timetable) {
            return res.status(404).json({
                success: true,
                schedule: []
            });

        }

        let today = new Date().toLocaleDateString("en-US", {
            weekday: "long"
        });
        const lectures = timetable.lectures.filter(
            lecture => lecture.day === today
        );
        const halls = await Halls.find();

        const slots = await Slots.find().sort({ startTime: 1 });

        return res.status(200).json({ success: true, halls, slots, lectures });
    } catch (error) {
        return res.status(500).json({ success: "Server Error" })
    }
};
export const assignSubject = async (req, res) => {
    try {
        const { faculty, semester, assignSubject } = req.body;
        const subject = await Subjects.findOne({ _id: assignSubject });
        const subjectName = subject.subjectName
        await Teachers.updateOne({ _id: faculty }, {
            $push: {
                subjects: {
                    semester,
                    subjectId: assignSubject,
                    subjectName
                }
            }
        })
        return res.send("Subject Assign Successfully")
    } catch (error) {
        return res.send("Server Error")
    }
}
export const getSubject = async (req, res) => {
    const user_id = req.user.id;
    const hod = await Hods.findOne({ user_id })
    const departmentId = hod.departmentId
    const courseId = hod.courseId;
    const course = await Courses.findOne({ _id: courseId })
    const totalFaculty = await Teachers.countDocuments({ departmentId })
    const assignedSubjects = await Teachers.aggregate([
        { $unwind: "$subjects" },
        {
            $group: {
                _id: "$subjects.subjectId"
            }
        },
        {
            $count: "total"
        }
    ]);
    const totalSubjects = await Subjects.countDocuments({ courseId })
    const assigned = assignedSubjects.length
        ? assignedSubjects[0].total
        : 0;

    let unassigned = totalSubjects - assigned;
    const page = Number(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;
    const subjects = await Subjects.find({ courseId }).skip(skip).limit(limit)
    const totalPages = Math.ceil(totalSubjects / limit);
    return res.render("createSubject", {
        course, subjects, currentPage: page, totalPages,
        totalFaculty, totalSubjects, unassigned, assigned
    })
}
export const createSubject = async (req, res) => {
    try {
        const { programLevel, degreeType, year, semester, subject, credit } = req.body;
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id })
        const courseId = hod.courseId;
        const course = await Courses.findById({ _id: courseId });
        const sequence = await Subjects.countDocuments({
            courseId: hod.courseId,
            programLevel,
            degreeType,
            year: Number(year),
            semester: Number(semester)
        });
        const subjectCode =
            `${course.courseName.toUpperCase()}${semester}${String(sequence).padStart(2, "0")}`;
        await Subjects.create({
            programLevel, degreeType, year, semester,
            subjectName: subject, subjectCode, credits: credit, courseId
        })
        return res.status(200).json({ message: "Subject created successfully" })
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }
}
export const deleteSubject = async (req, res) => {
    try {
        const { subjectId } = req.body;

        await Subjects.findByIdAndDelete(subjectId);

        return res.status(200).json({ success: true, message: "Subject deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }
}
export const updateSubject = async (req, res) => {
    try {
        const {
            subjectId,
            subject,
            credit,
            programLevel,
            degreeType,
            year,
            semester
        } = req.body;

        await Subjects.findByIdAndUpdate(
            subjectId,
            {
                subjectName: subject,
                credits: Number(credit),
                programLevel,
                degreeType,
                year: Number(year),
                semester: Number(semester)
            }
        );

        return res.status(200).json({ success: true, message: "Subject updated successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }
}
export const hodFillDetails = async (req, res) => {
    try {
        const {
            firstname, middlename, lastname, gender, dob, phoneNumber,
            highestQualification, degreeName, specialization, passingYear, score,
            experience
        } = req.body;
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id })
        if (!hod) {
            return res.status(404).json({
                message: "HOD not found"
            });
        }

        if (hod.profile_complete) {
            return res.status(200).json({
                profile_complete: true,
                message: "Profile already completed"
            });
        }
        const hodName = `${firstname} ${middlename} ${lastname}`;
        const profile_complete = true;
        const hod_id = await Departments.findOne({ hod_id: user_id })
        const departmentId = hod_id._id;

        await Hods.updateOne(
            { user_id },
            {
                $set: {
                    departmentId,
                    hodName, gender, dob, phoneNumber,
                    highestQualification, degreeName, specialization, passingYear, score,
                    experience, profile_complete
                }
            }
        )
        return res.status(200).json({ profile_complete: profile_complete, message: "Hod Account created successfully" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Server Error' })
    }
}
export const teacherDetails = async (req, res) => {
    try {
        const user_id = req.user.id;
        const department = await Departments.findOne({ hod_id: user_id })
        const departmentId = department._id;
        const findHod = await Hods.findOne({ user_id });
        const course_id = findHod.courseId
        const page = Number(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;
        const totalFaculty = await Teachers.countDocuments({ departmentId })
        const totalPages = Math.ceil(totalFaculty / limit);
        const Faculty = await Teachers.find({ departmentId }).skip(skip).limit(limit)
        const designationData = await Teachers.aggregate([
            {
                $group: {
                    _id: "$roleAssign",
                    total: { $sum: 1 }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);
        const activities = await Activities.find({
            course_id,
            type: "addfaculty",
            to: "hod",
        }).sort({ createdAt: -1 });
        res.render("teacherindepart", { activities, designationData, Faculty, currentPage: page, totalPages, limit })
    } catch (error) {
        console.log(error)
    }
}
export const addfaculty = async (req, res) => {
    try {
        const user_id = req.user.id
        const findHod = await Hods.findOne({ user_id });
        const courseId = findHod.courseId
        const department = await Departments.findOne({ hod_id: user_id })
        const departmentId = department._id;
        const course = await Courses.findOne(courseId)
        const courseName = course.courseName
        const { name, gender, email, qualification, roleAssign } = req.body;
        const teacherCount = await Teachers.countDocuments({
            departmentId
        });
        const faculty = teacherCount + 1
        const teacherId = "EP" + courseName + faculty.toString().padStart(3, "0");
        await Teachers.create({ name, gender, email, qualification, roleAssign, teacherId, departmentId, status: "Pending" })
        const token = jwt.sign(
            {
                email,
                departmentId,
                role: "teacher"
            },
            INVITATION_SECRET_KEY,
            { expiresIn: "24h" }
        );
        const inviteToken =
            `http://localhost:3000/invite-teacher/${token}`;

        await sendMail(
            email,
            "Faculty Invitation",
            inviteToken
        );
        await Invitations.create({
            email,
            departmentId,
            token,
            used: false
        });
        await Activities.create({
            message: `${teacherId} is requested added to your ${courseName} department`,
            type: "addfaculty",
            to: "hod",
            course_id: courseId
        })
        return res.status(200).send("Faculty added and invited successfully")
    } catch (error) {
        console.log(error)
    }

}
export const getStudentByYearByCourse = async (req, res) => {
    try {
        const year = req.params.year
        const user_id = req.user.id
        const findHod = await Hods.findOne({ user_id });
        const courseId = findHod.courseId
        const course = await Courses.findOne(courseId)
        const courseName = course.courseName
        const stats = await loadStudentsCountByYearCourse({ year, course: courseName });
        const genderStats = stats[0].genderStats;
        const courseStats = stats[0].courseStats;

        const genderData = Object.fromEntries(
            genderStats.map(item => [item._id, item.count])
        );
        const male = genderData.Male || 0;
        const female = genderData.Female || 0;
        const dashboardData = {
            gender: { male, female },
            courses: courseStats
        };
        const page = Number(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;
        const totalEnrollments = await loadStudentsCount()
        const totalPages = Math.ceil(totalEnrollments / limit);
        const students = await loadStudentsByYearByCourse(year, courseName, skip, limit)
        return res.render("studentByYearCourse", { dashboardData, students, currentPage: page, totalPages, year })
    } catch (error) {
        console.log(error)
    }
}
export const getTeacherAssignPage = async (req, res) => {
    res.render("teacher")
}
export const addStudentDetails = async (req, res) => {
    const students = await loadStudents();
    const { stname, strollNo } = req.body;
    const rollNo = await findStudent(strollNo)
    if (!stname) {
        return res.status(400).send("Student's name is required")
    } else if (!strollNo) {
        return res.status(400).send("Student's roll no is required")
    }
    return res.status(200).json({ _id: details.insertedId })
}
export const assignStudentMarks = async (req, res) => {
    const students = await loadStudents();
    const { studentId, marks } = req.body;
    console.log("BODY:", req.body);
    if (!studentId) {
        return res.status(400).send("Student not found")
    }
    if (marks?.english === undefined || marks?.english === "") {
        return res.status(400).send("Assign English Marks")
    } if (marks?.maths === undefined || marks?.maths === "") {
        return res.status(400).send("Assign Maths marks")
    } if (marks?.science === undefined || marks?.science === "") {
        return res.status(400).send("Assign Science marks")
    }
    const formattedMarks = {
        english: Number(marks.english),
        maths: Number(marks.maths),
        science: Number(marks.science)
    };
    const calculation = (formattedMarks.english + formattedMarks.maths + formattedMarks.science)
    const percentageCalculation = Math.floor(((formattedMarks.english + formattedMarks.maths + formattedMarks.science) / 300) * 100)
    let grade = ""
    if (percentageCalculation >= 90) {
        grade = "A+";
    } else if (percentageCalculation >= 80) {
        grade = "A";
    } else if (percentageCalculation >= 70) {
        grade = "B";
    } else if (percentageCalculation >= 50) {
        grade = "C";
    } else if (percentageCalculation >= 35) {
        grade = "D";
    } else {
        grade = "Fail";
    }
    const formattedGrade = {
        totalMarks: calculation,
        percentage: percentageCalculation,
        grade: grade
    }
    console.log("hello :-", { studentId, marks: formattedMarks, grades: formattedGrade })
    await updateStudentMarks({ studentId, marks: formattedMarks, grades: formattedGrade })
    return res.status(200).send("Marks assign successfully")

}
export const getStudentPage = async (req, res) => {
    res.render("students")
}
export const checkResult = async (req, res) => {
    const students = await loadStudents();
    const { stname, strollNo } = req.body;
    const student = await findStudent(strollNo);
    if (!strollNo) {
        res.status(400).send("Roll no is required")
    } if (!stname) {
        res.status(400).send("Name is required")
    }
    if (!student) {
        return res.status(400).send("Roll no is invalid");
    }

    if (student.stname !== stname) {
        return res.status(400).send("Name does not match");
    }
    if (!student.grades) {
        return res.status(400).send("No grades")
    }
    return res.status(200).send(student)
}
export const saveDraft = async (req, res) => {
    try {
        const {
            programLevel,
            degreeType,
            year,
            semester,
            lectures
        } = req.body;
        if (!lectures || lectures.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No lectures provided."
            });
        }
        await TimeTables.deleteMany({
            programLevel,
            degreeType,
            year,
            semester,
            status: "Draft"
        });

        const docs = lectures.map(lecture => ({
            day: lecture.day,
            programLevel,
            degreeType,
            year,
            semester,
            startTime: lecture.startTime,
            endTime: lecture.endTime,
            subjectId: lecture.subjectId,
            facultyId: lecture.facultyId,
            status: "Draft"
        }));

        await TimeTables.insertMany(docs);

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to save draft."
        });
    }
};
export const updateExamStatus = async (exam) => {

    if (exam.status !== "Published" && exam.status !== "Ongoing")
        return;

    const firstExam = exam.exams.reduce((a, b) =>
        new Date(`${a.examDate}T${a.startTime}`) <
            new Date(`${b.examDate}T${b.startTime}`) ? a : b
    );

    const lastExam = exam.exams.reduce((a, b) =>
        new Date(`${a.examDate}T${a.endTime}`) >
            new Date(`${b.examDate}T${b.endTime}`) ? a : b
    );

    const now = new Date();

    const firstStart = new Date(`${firstExam.examDate}T${firstExam.startTime}`);
    const lastEnd = new Date(`${lastExam.examDate}T${lastExam.endTime}`);

    if (now >= firstStart && now < lastEnd && exam.status === "Published") {

        exam.status = "Ongoing";
        await exam.save();

    } else if (now >= lastEnd && exam.status === "Ongoing") {

        exam.status = "Completed";
        await exam.save();

    }
};
export const examManage = async (req, res) => {
    const user_id = req.user.id;
    const hod = await Hods.findOne({ user_id })
    const course_id = hod.courseId;
    const totalExams = await Exams.find({ course_id }).countDocuments();
    const upcomingExams = await Exams.find({ course_id, status: "Upcoming" }).countDocuments()
    const completedExams = await Exams.find({ course_id, status: "Completed" }).countDocuments()
    const onGoingExams = await Exams.find({ course_id, status: "Ongoing" }).countDocuments()
    const page = Number(req.query.page) || 1;
    const limit = 3;
    const skip = (page - 1) * limit;
    const totalPagesExam = Math.ceil(totalExams / limit);
    const examsPagination = await Exams.find({ course_id })
        .skip(skip)
        .limit(limit);
    const courses = await Courses.findOne({ _id: course_id });
    const exam = await Exams.find()
    const totalActivities = await Activities.countDocuments({
        course_id,
        type: "hodExam",
        to: "hod"
    })
    const totalPages = Math.ceil(totalActivities / limit);
    const activities = await Activities.find({
        course_id,
        type: "hodExam",
        to: "hod"
    }).sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);;
    const monthlyExamData = await Exams.aggregate([
        {
            $unwind: "$exams"
        },
        {
            $group: {
                _id: {
                    month: { $month: "$exams.examDate" },
                    examType: "$examType"
                },
                total: { $sum: 1 }
            }
        },
        {
            $sort: {
                "_id.month": 1
            }
        }
    ]);
    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const internal = Array(12).fill(0);
    const midSemester = Array(12).fill(0);
    const practical = Array(12).fill(0);
    const endSemester = Array(12).fill(0);

    monthlyExamData.forEach(item => {
        const index = item._id.month - 1;

        switch (item._id.examType) {

            case "Internal":
                internal[index] = item.total;
                break;

            case "Mid Semester":
                midSemester[index] = item.total;
                break;

            case "Practical":
                practical[index] = item.total;
                break;

            case "End Semester":
                endSemester[index] = item.total;
                break;
        }
    });
    res.render("hodExam", {
        chartData: {
            months,
            internal,
            midSemester,
            practical,
            endSemester
        },totalPagesExam,page,
        exam, onGoingExams, examsPagination, currentPage: page, totalPages, activities, totalExams, upcomingExams, completedExams, courses
    })
}
export const fetchExams = async (req, res) => {
    try {
        const { programLevel, degreeType, year, semester, examType } = req.query;
        if (!programLevel) {
            return res.status(400).json({
                success: false,
                message: "Please select program"
            })
        }
        if (!degreeType) {
            return res.status(400).json({
                success: false,
                message: "Please select degree"
            })
        }
        if (!year) {
            return res.status(400).json({
                success: false,
                message: "Please select year"
            })
        }
        if (!semester) {
            return res.status(400).json({
                success: false,
                message: "Please select semester"
            })
        }
        if (!examType) {
            return res.status(400).json({
                success: false,
                message: "Please select exam Type"
            })
        }
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id })
        const courseId = hod.courseId
        const schedule = await Exams.findOneAndUpdate(
            {
                course_id: courseId,
                programLevel,
                degreeType,
                year,
                semester,
                examType
            },
            {
                $setOnInsert: {
                    status: "Draft",
                    exams: []
                }
            },
            {
                upsert: true,
                returnDocument: "after"
            }
        );
        if (
            schedule.status === "Published" &&
            schedule.exams.length
        ) {

            const firstExam = schedule.exams.reduce((a, b) =>
                new Date(`${a.examDate}T${a.startTime}`) <
                    new Date(`${b.examDate}T${b.startTime}`) ? a : b
            );

            const lastExam = schedule.exams.reduce((a, b) =>
                new Date(`${a.examDate}T${a.endTime}`) >
                    new Date(`${b.examDate}T${b.endTime}`) ? a : b
            );

            const now = new Date();

            const firstStart = new Date(
                `${firstExam.examDate}T${firstExam.startTime}`
            );

            const lastEnd = new Date(
                `${lastExam.examDate}T${lastExam.endTime}`
            );

            if (now >= firstStart && now < lastEnd) {

                schedule.status = "OnGoing";

                await schedule.save();

            } else if (
                schedule.status === "OnGoing" &&
                now >= lastEnd
            ) {

                schedule.status = "Completed";

                await schedule.save();

            }

        }
        const subjects = await Subjects.find({
            programLevel,
            degreeType,
            year: Number(year),
            semester: Number(semester),
            courseId
        });
        const halls = await Halls.find()
        const data = {
            schedule,
            subjects,
            halls
        }
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server Error" })
    }
}
export const saveExam = async (req, res) => {
    try {
        const {
            examId,
            programLevel,
            degreeType,
            year,
            semester,
            examType,
            exams
        } = req.body;
        if (!programLevel) {
            return res.status(400).json({ message: "Please select a program." });
        }

        if (!degreeType) {
            return res.status(400).json({ message: "Please select a degree." });
        }

        if (!year) {
            return res.status(400).json({ message: "Please select a year." });
        }

        if (!semester) {
            return res.status(400).json({ message: "Please select a semester." });
        }

        if (!examType) {
            return res.status(400).json({ message: "Please select an exam type." });
        }
        if (!Array.isArray(exams) || exams.length === 0) {
            return res.status(400).json({
                message: "Please add at least one exam."
            });
        }
        for (const exam of exams) {
            if (!exam.examDate) {
                return res.status(400).json({
                    message: "Exam date is required."
                });
            }

            if (!exam.startTime) {
                return res.status(400).json({
                    message: "Start time is required."
                });
            }

            if (!exam.endTime) {
                return res.status(400).json({
                    message: "End time is required."
                });
            }

            if (!exam.subject_id) {
                return res.status(400).json({
                    message: "Please select a subject."
                });
            }

            if (!exam.hall_id) {
                return res.status(400).json({
                    message: "Please select a hall."
                });
            }
        }
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id });
        const courseId = hod.courseId;

        const formattedExams = [];

        // Validate halls & prepare lectures
        for (const examDetail of exams) {

            const hallQuery = {
                hall_id: examDetail.hall_id,
                examDate: examDetail.examDate,
                startTime: examDetail.startTime,
                endTime: examDetail.endTime,
                status: "Reserved"
            };

            // Ignore current timetable while updating
            if (examId) {
                hallQuery.exam_id = { $ne: examId };
            }
            const booked = await ExamHallManagements.findOne(hallQuery);

            if (booked) {
                return res.status(400).json({
                    success: false,
                    message: "Hall already occupied."
                });
            }
            formattedExams.push({
                examDate: examDetail.examDate,
                startTime: examDetail.startTime,
                endTime: examDetail.endTime,
                hall_id: examDetail.hall_id,
                subject_id: examDetail.subject_id,
            });
        }

        // Save timetable
        const examTimetable = await Exams.findOneAndUpdate(
            {
                course_id: courseId,
                programLevel,
                degreeType,
                year: Number(year),
                semester: Number(semester),
                examType,
                status: "Draft"
            },
            {
                $set: {
                    course_id: courseId,
                    programLevel,
                    degreeType,
                    year: Number(year),
                    semester: Number(semester),
                    examType,
                    status: "Draft",
                    exams: formattedExams
                }
            },
            {
                upsert: true,
                new: true
            }
        );
        await updateExamStatus(examTimetable)
        await Activities.create({
            message: `${examType}Exam for semester ${semester} created successfully`,
            type: "hodExam",
            to: "hod",
            course_id: courseId
        })
        // Update hall bookings
        if (examId) {
            await ExamHallManagements.deleteMany({
                exam_id: examId
            });
        }

        for (const exams of formattedExams) {
            await ExamHallManagements.create({
                exam_id: examTimetable._id,
                course_id: courseId,
                hall_id: exams.hall_id,
                examDate: exams.examDate,
                startTime: exams.startTime,
                endTime: exams.endTime,
                status: "Reserved"
            });
        }
        return res.json({
            success: true,
            examId: examTimetable._id,
            message: examId
                ? "Timetable updated successfully."
                : "Timetable saved successfully."
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
export const publishExam = async (req, res) => {

    try {
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id });
        const courseId = hod.courseId;
        const { exam_id } = req.body;

        const exam = await Exams.findById(exam_id);

        if (!exam) {

            return res.status(404).json({
                success: false,
                message: "Exam schedule not found."
            });

        }

        if (exam.status === "Published") {

            return res.status(400).json({
                success: false,
                message: "Exam already published."
            });

        }

        if (!exam.exams.length) {

            return res.status(400).json({
                success: false,
                message: "Add exams before publishing."
            });

        }

        exam.status = "Published";

        await exam.save();
        updateExamStatus(exam)
        await Activities.create({
            message: `${exam.examType}Exam for semester ${exam.semester} published successfully`,
            type: "hodExam",
            to: "hod",
            course_id: courseId
        })
        return res.json({
            success: true,
            message: "Exam schedule published successfully."
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};
export const getSingleExam = async (req, res) => {
    try {
        const { id } = req.params;

        const exam = await Exams.findById(id);

        const subjects = await Subjects.find({
            courseId: exam.course_id
        });
        const halls = await Halls.find();
        return res.json({
            success: true,
            data: {
                exam,
                subjects,
                halls
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }

};
export const deleteExam = async (req, res) => {
    try {
        const { exam_id } = req.body;
        await Exams.findByIdAndDelete({ _id: exam_id })
        await ExamHallManagements.deleteMany({
            exam_id: exam_id
        });
        return res.json({
            success: true,
            message: "Exam Deleted Successfully"
        })
    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}
export const getTimeTable = async (req, res) => {
    const user_id = req.user.id;
    const hod = await Hods.findOne({ user_id })
    const courseId = hod.courseId
    const course = await Courses.findById({ _id: courseId })
    const timeTable = await TimeTables.find({ course_id: courseId })
    const timetableStats = timeTable.map(tt => ({
        facultyCount: new Set(tt.lectures.map(l => String(l.faculty_id))).size,
        subjectCount: new Set(tt.lectures.map(l => String(l.subject_id))).size,
        lectureCount: tt.lectures.filter(l => l.lectureType === "Lecture").length,
        practicalCount: tt.lectures.filter(l => l.lectureType === "Practical").length
    }));
    const page = Number(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;
    const totalTimeTable = await TimeTables.countDocuments()
    const totalPages = Math.ceil(totalTimeTable / limit);
    const timetables = await TimeTables.find()
        .skip(skip)
        .limit(limit);
    return res.render("timeTable", { currentPage: page, totalPages, course, timeTable, timetables, timetableStats })
}
export const fetchSubjects = async (req, res) => {
    try {
        const { programLevel, degreeType, year, semester } = req.query;
        if (!programLevel) {
            return res.status(400).json({
                success: false,
                message: "Please select program"
            })
        }
        if (!degreeType) {
            return res.status(400).json({
                success: false,
                message: "Please select degree"
            })
        }
        if (!year) {
            return res.status(400).json({
                success: false,
                message: "Please select year"
            })
        }
        if (!semester) {
            return res.status(400).json({
                success: false,
                message: "Please select semester"
            })
        }
        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id })
        const department = await Departments.findOne({ hod_id: user_id })
        const departmentId = department._id
        const faculty = await Teachers.find({ departmentId })
        const courseId = hod.courseId
        const subjects = await Subjects.find({
            programLevel,
            degreeType,
            year: Number(year),
            semester: Number(semester),
            courseId
        });
        const halls = await Halls.find()
        const slots = await Slots.find()
        const timetable = await TimeTables.findOne({

            course_id: courseId,
            programLevel,
            degreeType,
            year: Number(year),
            semester: Number(semester),
            status: "Draft"

        });
        const data = {
            subjects,
            halls,
            slots,
            faculty,
            timetable,
        }
        console.log(data)
        return res.status(200).json({ data, message: "Fetch successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server Error" })
    }
}
export const saveTimeTable = async (req, res) => {
    try {
        const {
            timetableId,
            programLevel,
            degreeType,
            year,
            semester,
            lectures
        } = req.body;

        const user_id = req.user.id;
        const hod = await Hods.findOne({ user_id });
        const courseId = hod.courseId;

        const formattedLectures = [];

        // Validate halls & prepare lectures
        for (const lecture of lectures) {

            const hallQuery = {
                hall_id: lecture.hall_id,
                day: lecture.day,
                slot_id: lecture.slot_id,
                status: "Reserved"
            };

            // Ignore current timetable while updating
            if (timetableId) {
                hallQuery.timetable_id = { $ne: timetableId };
            }
            const booked = await HallBookings.findOne(hallQuery);

            if (booked) {
                return res.status(400).json({
                    success: false,
                    message: "Hall already occupied."
                });
            }
            const faculty = await Teachers.findOne({
                "subjects.subjectId": lecture.subject_id
            });
            const existing = await TimeTables.findById(timetableId);
            const oldLecture = existing?.lectures.find(l =>
                l.day === lecture.day &&
                String(l.slot_id) === String(lecture.slot_id) &&
                String(l.subject_id) === String(lecture.subject_id)
            );

            formattedLectures.push({
                _id: oldLecture?._id,
                day: lecture.day,
                slot_id: lecture.slot_id,
                subject_id: lecture.subject_id,
                hall_id: lecture.hall_id,
                faculty_id: faculty?._id,
                lectureType: lecture.lectureType
            });
        }

        // Save timetable
        const timetable = await TimeTables.findOneAndUpdate(
            {
                course_id: courseId,
                programLevel,
                degreeType,
                year: Number(year),
                semester: Number(semester)
            },
            {
                $set: {
                    course_id: courseId,
                    programLevel,
                    degreeType,
                    year: Number(year),
                    semester: Number(semester),
                    status: "Draft",
                    lectures: formattedLectures
                }
            },
            {
                upsert: true,
                new: true
            }
        );
        // Update hall bookings
        if (timetableId) {
            await HallBookings.deleteMany({
                timetable_id: timetableId
            });
        }

        for (const lecture of formattedLectures) {
            await HallBookings.create({
                timetable_id: timetable._id,
                course_id: courseId,
                hall_id: lecture.hall_id,
                day: lecture.day,
                slot_id: lecture.slot_id,
                status: "Reserved"
            });
        }

        return res.json({
            success: true,
            timetableId: timetable._id,
            message: timetableId
                ? "Timetable updated successfully."
                : "Timetable saved successfully."
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
export const getSingleTimeTable = async (req, res) => {

    try {
        const { id } = req.params;

        const timetable = await TimeTables.findById(id);

        const subjects = await Subjects.find({
            courseId: timetable.course_id
        });

        const halls = await Halls.find();

        const slots = await Slots.find();

        return res.json({
            success: true,
            data: {
                timetable,
                subjects,
                halls,
                slots
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }

};
export const publishTable = async (req, res) => {

    try {

        const { tt_id } = req.body;

        const timeTable = await TimeTables.findById(tt_id);

        if (!timeTable) {

            return res.status(200).json({
                success: false,
                message: "Time Table schedule not found."
            });

        }

        if (timeTable.status === "Published") {

            return res.status(200).json({
                success: false,
                message: "Time Table already published."
            });

        }

        if (!timeTable.lectures.length) {

            return res.status(400).json({
                success: false,
                message: "Add lectures before publishing."
            });

        }

        timeTable.status = "Published";

        await timeTable.save();

        return res.json({
            success: true,
            message: "Time-Table schedule published successfully."
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};
export const approveLectureRequest = async (req, res) => {

    try {
        const request = await LectureRequests.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        request.status = "Approved";
        request.reviewedBy = "Hod";
        request.reviewedAt = new Date();

        await request.save();

        if (request.requestType === "Cancel") {

            await LectureSessions.findByIdAndUpdate(
                request.lectureSession_id,
                {
                    status: "Cancelled"
                }
            );

        }
        if (request.requestType === "Postpone") {

            await LectureSessions.findByIdAndUpdate(
                request.lectureSession_id,
                {
                    status: "Postponed"
                }
            );

        }
        return res.status(200).json({ message: "Request approved" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }

}
export const rejectLectureRequest = async (req, res) => {

    try {
        const request = await LectureRequests.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        request.status = "Rejected";
        request.reviewedBy = "Hod";
        request.reviewedAt = new Date();

        await request.save();

        return res.status(200).json({
            message: "Request rejected"
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error" })
    }

}
export const getHodAttendancePage = async (req, res) => {
    res.render("hodAttendance");
};
export const getFacultyAttendance = async (req, res) => {
    try {
        const faculty = await Teachers.find({
            status: "Active"
        });

        const result = [];

        for (const teacher of faculty) {
            const total = await FacultyAttendances.countDocuments({
                faculty_id: teacher._id
            });

            const present = await FacultyAttendances.countDocuments({
                faculty_id: teacher._id,
                status: "Present"
            });

            result.push({
                name: teacher.name,
                status: teacher.status,
                attendance:
                    total === 0
                        ? 0
                        : ((present / total) * 100).toFixed(1)
            });
        }

        res.json(result);

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Server Error"
        });
    }
};
export const getStudentAttendance = async (req, res) => {
    try {
        const { type } = req.query;

        const students = await Students.find();

        // One query instead of one query per student
        const records = await Attendances.find();

        const result = [];

        for (const student of students) {

            let total = 0;
            let present = 0;

            records.forEach(record => {

                const attendance = record.attendance.find(a =>
                    String(a.student_id) === String(student._id)
                );

                if (!attendance) return;

                total++;

                if (attendance.status === "Present")
                    present++;
            });

            const percentage =
                total === 0
                    ? 0
                    : Number(((present / total) * 100).toFixed(1));

            if (
                (type === "defaulters" && percentage < 75) ||
                (type === "high" && percentage >= 90)
            ) {
                result.push({
                    stname: student.stname,
                    strollNo: student.strollNo,
                    degreeType: student.degreeType,
                    course: student.course,
                    attendance: percentage
                });
            }
        }

        return res.json(result);

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Server Error"
        });
    }
};